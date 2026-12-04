import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import os from "node:os";
import path from "node:path";
import { setTimeout } from "node:timers/promises";
import { z } from "zod";

import { ConfigSchema } from "../src/config/schema.mjs";

const repository = path.resolve(import.meta.dirname, "..");
const scratch = await mkdtemp(path.join(os.tmpdir(), "documents-ci-"));
const consumer = path.join(scratch, "consumer");
const local = path.join(scratch, "relocated");
const docs = path.join(consumer, "docs");
const configFile = path.join(docs, "docs.config.json");
let cli;

function run(command, args, cwd, { fail = false, capture = false } = {}) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    stdio: fail || capture ? "pipe" : "inherit",
    env: { ...process.env, CI: "1" },
  });
  if (result.error) throw result.error;
  const output = (result.stdout ?? "") + (result.stderr ?? "");
  assert.equal(result.status === 0, !fail, `${command} ${args.join(" ")}\n${output}`);
  return output;
}

async function write(directory, name, value) {
  const file = path.join(directory, name);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, value);
}

async function acquirePort() {
  const server = createServer();
  const port = await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function withServer(args, cwd, test, route = "/") {
  const port = await acquirePort();
  const origin = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, [cli, ...args, "--port", String(port)], {
    cwd,
    stdio: "inherit",
    env: { ...process.env, DOCS_VERIFY_SSR: "1" },
  });
  const exit = new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", resolve);
  });
  try {
    const deadline = Date.now() + 45_000;
    for (;;) {
      if (child.exitCode !== null) throw new Error(`Preview exited (${child.exitCode}).`);
      try {
        await fetch(origin + route, { signal: AbortSignal.timeout(2000), redirect: "manual" });
        break;
      } catch (error) {
        if (Date.now() > deadline) throw error;
        await setTimeout(150);
      }
    }
    await test(origin);
  } finally {
    child.kill("SIGTERM");
    await Promise.race([exit, setTimeout(6000, undefined, { ref: false })]);
    if (child.exitCode === null && child.signalCode === null) child.kill("SIGKILL");
  }
}

function command(args, options) {
  return run(process.execPath, [cli, ...args], consumer, options);
}

async function setConfig(data) {
  await writeFile(configFile, JSON.stringify(data, null, 2));
}

async function response(origin, url, status = 200, init) {
  const result = await fetch(origin + url, { ...init, redirect: "manual" });
  assert.equal(result.status, status, url);
  return result;
}

async function checkSsr(origin, target) {
  const a = await response(origin, "/manual/intro");
  const first = (await a.text()).match(/data-docs-render="([^"]+)"/)?.[1];
  const second = (await (await response(origin, "/manual/intro")).text()).match(
    /data-docs-render="([^"]+)"/,
  )?.[1];
  assert(first && second && first !== second, `${target} should render each request.`);
  assert.match(a.headers.get("cache-control"), /no-store/);
  assert.equal(
    (await response(origin, "/manual/start", 308)).headers.get("location"),
    "/manual/intro",
  );
  await response(origin, "/manual/later", 307);
  await response(origin, "/manual/missing", 404);
  const locale = await response(origin, "/manual", 307, {
    headers: { "Accept-Language": "fr-FR" },
  });
  assert.match(locale.headers.get("location"), /\/manual\/fr$/);
  assert.match(locale.headers.get("cache-control"), /no-store/i);
  const selected = await response(origin, "/manual", 200, {
    headers: { "Accept-Language": "fr-FR", Cookie: "documents_locale=en" },
  });
  assert.match(await selected.text(), /Framework fixture/);
}

async function buildTargets() {
  const tasks = ["static", "node", "cloudflare"].map(
    (target) =>
      new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [cli, "build", "--target", target], {
          cwd: consumer,
          stdio: "inherit",
        });
        child.once("error", reject);
        child.once("exit", (status) => {
          if (status === 0) resolve();
          else reject(new Error(`${target} exited with ${status}.`));
        });
      }),
  );
  const results = await Promise.allSettled(tasks);
  const failures = results.filter((result) => result.status === "rejected");
  if (failures.length)
    throw new AggregateError(
      failures.map((entry) => entry.reason),
      "Package build failed.",
    );
}

const config = {
  site: { title: { en: "Framework fixture", fr: "Documentation" }, basePath: "/manual" },
  i18n: {
    defaultLocale: "en",
    prefixStrategy: "except-default",
    locales: {
      en: { label: "English", lang: "en" },
      fr: {
        label: "Français",
        lang: "fr-FR",
        fallback: ["en"],
        messages: { fallback: "Traduction en attente." },
      },
    },
  },
  routing: {
    trailingSlash: false,
    routes: [{ source: "guides/start.mdx", path: "/intro" }],
    rewrites: { "/old-intro": "/intro" },
    redirects: [
      { from: "/start", to: "/intro", permanent: true },
      { from: "/later", to: "/intro" },
    ],
  },
  navigation: {
    sidebar: {
      mode: "manual",
      items: [
        {
          type: "external",
          label: "Framework repository",
          href: "https://github.com/EIHRTeam/documents",
        },
      ],
    },
    sidebars: {
      "/": { mode: "auto" },
      "/intro": {
        mode: "hybrid",
        directory: "guides",
        items: [
          { type: "label", label: "Scoped navigation" },
          { type: "separator" },
          {
            type: "group",
            label: "Start here",
            collapsed: false,
            items: [{ type: "link", href: "/intro" }],
          },
        ],
      },
    },
  },
};

try {
  const schema = JSON.parse(
    await readFile(path.join(repository, "schemas/docs.schema.json"), "utf8"),
  );
  assert.deepEqual(schema, z.toJSONSchema(ConfigSchema));
  let archive = process.argv[2] && path.resolve(process.argv[2]);
  if (!archive) {
    run("pnpm", ["pack", "--pack-destination", scratch], repository, { capture: true });
    const packed = (await readdir(scratch)).find((file) => file.endsWith(".tgz"));
    assert(packed, "Missing npm tarball.");
    archive = path.join(scratch, packed);
  }
  await write(
    consumer,
    "package.json",
    '{"name":"documents-smoke","version":"0.0.0","private":true,"packageManager":"pnpm@12.26.0"}',
  );
  run(
    "pnpm",
    ["add", "-D", archive, "nanoid@6.0.2", "--allow-build=esbuild,workerd", "--prefer-offline"],
    consumer,
  );
  cli = path.join(consumer, "node_modules/@eihrteam/documents/src/cli/bin.mjs");
  assert.match(command(["info"], { capture: true }), /@eihrteam\/documents \d/);
  command(["init"]);
  assert.match(command(["init"], { capture: true }), /Already initialized/);
  command(["check"]);
  await withServer(["dev"], consumer, async (origin) => {
    assert.match(await (await response(origin, "/")).text(), /项目文档/);
    await write(docs, "content/index.md", "---\ntitle: 热更新测试\n---\n\n新的文档。\n");
    const deadline = Date.now() + 15_000;
    while (!(await (await response(origin, "/")).text()).includes("热更新测试")) {
      if (Date.now() > deadline) throw new Error("Markdown hot update timed out.");
      await setTimeout(150);
    }
  });

  await rm(path.join(docs, "content", "index.md"));
  await setConfig(config);
  await write(
    docs,
    "content/en/index.md",
    "---\ntitle: Framework fixture\n---\n\n[Start](guides/start.mdx)\n",
  );
  await write(docs, "content/fr/index.md", "---\ntitle: Documentation\n---\n");
  await write(
    docs,
    "content/en/guides/start.mdx",
    `---
title: Start guide
order: 1
---

import { Direct } from "../../../components/Example";

## A searchable heading

<Direct />
<GlobalExample />

[Next](/guides/related)

A formula: $x^2$.
`,
  );
  await write(
    docs,
    "content/en/guides/related.md",
    "---\ntitle: Related guide\norder: 2\n---\n\nA second document.\n",
  );
  await write(docs, "components/index.ts", 'export { GlobalExample } from "./Example";\n');
  const example = `"use client";
import { useState } from "react";
import { nanoid } from "nanoid";
import style from "./example.module.css";
export function Direct() {
  const [count, setCount] = useState(0);
  const run = () => {
    const worker = new Worker(new URL("./example.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = () => { setCount((value) => value + 1); worker.terminate(); };
    worker.postMessage(null);
  };
  return <button className={style.button + " hue-rotate-[13deg]"} onClick={run}>Direct component {count}</button>;
}
export function GlobalExample() {
  return <span>Registered component {nanoid(0)}</span>;
}
`;
  await write(docs, "components/Example.tsx", example);
  await write(
    docs,
    "components/example.worker.ts",
    `export {};
const worker = globalThis as unknown as { onmessage: () => void; postMessage(message: string): void };
worker.onmessage = async () => {
  await WebAssembly.instantiate(Uint8Array.of(0, 97, 115, 109, 1, 0, 0, 0));
  worker.postMessage("ready");
};
`,
  );
  await write(docs, "components/example.module.css", ".button { color: rebeccapurple; }\n");
  command(["check"]);
  command(["typecheck"]);
  await withServer(
    ["dev"],
    consumer,
    async (origin) => {
      assert.match(await (await response(origin, "/manual/intro")).text(), /Direct component/);
      await write(
        docs,
        "components/Example.tsx",
        example.replace("Direct component", "Updated component"),
      );
      const deadline = Date.now() + 15_000;
      while (
        !(await (await response(origin, "/manual/intro")).text()).includes("Updated component")
      ) {
        if (Date.now() > deadline) throw new Error("TSX hot update timed out.");
        await setTimeout(150);
      }
    },
    "/manual/intro",
  );

  await buildTargets();
  await withServer(
    ["preview", "--target", "static"],
    consumer,
    async (origin) => {
      const page = await (await response(origin, "/manual/old-intro")).text();
      assert.match(page, /<link rel="canonical" href="\/manual\/intro"/);
      assert.match(page, /Updated component/);
      assert.match(page, /Registered component/);
      assert.match(page, /class="katex"/);
      assert.match(page, /Scoped navigation/);
      assert.match(page, /Related guide/);
      assert.match(
        await (await response(origin, "/manual/fr/intro")).text(),
        /Traduction en attente/,
      );
      assert.match(
        await (await response(origin, "/manual/markdown/intro/index.txt")).text(),
        /A searchable heading/,
      );
      assert.match(
        await (await response(origin, "/manual/search-index.json")).text(),
        /A searchable heading/i,
      );
      assert.match(await (await response(origin, "/manual/start")).text(), /\/manual\/intro/);
      await response(origin, "/intro", 404);
      await response(origin, "/manual/missing", 404);
    },
    "/manual/intro",
  );

  await write(local, "docs.config.json", JSON.stringify(config));
  for (const target of ["node", "cloudflare"]) {
    await mkdir(path.join(local, "dist"), { recursive: true });
    await cp(path.join(docs, "dist", target), path.join(local, "dist", target), {
      recursive: true,
      verbatimSymlinks: true,
    });
    await withServer(
      ["preview", local, "--target", target],
      local,
      (origin) => checkSsr(origin, target),
      "/manual/intro",
    );
  }

  assert.match(
    command(["preview", "--target", "vercel"], { fail: true }),
    /Run docs build --target vercel first/,
  );
  await setConfig({ ...config, build: { target: "vercel" } });
  command(["build"]);
  const native = JSON.parse(
    await readFile(path.join(docs, ".documents/vercel/.next/required-server-files.json"), "utf8"),
  );
  assert.equal(native.config.distDir, ".next");
  assert.equal(native.config.output, undefined);
  await withServer(["preview"], consumer, (origin) => checkSsr(origin, "vercel"), "/manual/intro");
  await setConfig(config);

  command(["build", "--target", "static"]);
  await setConfig({ ...config, routing: { ...config.routing, rewrites: { "/intro": "/intro" } } });
  assert.match(command(["build"], { fail: true }), /Route collision/);
  assert.match(
    await readFile(path.join(docs, "dist/static/intro.html"), "utf8"),
    /Updated component/,
  );
  await setConfig(config);
  const invalidComponent = path.join(docs, "components", "Example.tsx");
  await writeFile(
    invalidComponent,
    'import { missing } from "./missing"; export const Direct = missing; export const GlobalExample = missing;',
  );
  assert.match(command(["build"], { fail: true }), /Can.t resolve|Module not found/);
  assert.match(
    await readFile(path.join(docs, "dist/static/intro.html"), "utf8"),
    /Updated component/,
  );
  await setConfig({ ...config, i18n: { ...config.i18n, prefixStrategy: "invalid" } });
  assert.match(command(["check"], { fail: true }), /i18n.prefixStrategy/);
  await setConfig(config);
  command(["clean"]);
  assert.match(
    await readFile(path.join(docs, "dist/static/intro.html"), "utf8"),
    /Updated component/,
  );
  console.log("Packed consumer passed the CLI and four deployment smoke tests.");
} finally {
  await rm(scratch, { recursive: true, force: true });
}
