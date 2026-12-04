import { existsSync, realpathSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

import { build, withLock } from "../builder/build.mjs";
import { buildCatalog } from "../builder/catalog.mjs";
import { checkReferences } from "../builder/check.mjs";
import { dev } from "../builder/dev.mjs";
import { generateApp } from "../builder/generate.mjs";
import { preview } from "../builder/preview.mjs";
import { findRoot, findWorkspace, readProject } from "../builder/project.mjs";
import { frameworkRoot, nextBin, packageBin, runNode } from "../builder/toolchain.mjs";
import { targets } from "../config/schema.mjs";

const require = createRequire(import.meta.url);
const projectCommands = ["init", "dev", "build", "preview", "check", "typecheck", "clean"];
const help = `Usage: docs <${projectCommands.join("|")}|info> [root]

  --target <static|node|cloudflare>  Override the build or preview target
  --host <host>                     Dev or preview host (default: 127.0.0.1)
  --port <port>                     Dev or preview port (default: 3000)
  --help                            Show this help
`;

async function init(input) {
  const root = findRoot(input, true);
  if (existsSync(path.join(root, "docs.config.json"))) {
    console.log(`Already initialized at ${root}`);
    return;
  }
  await mkdir(path.join(root, "content"), { recursive: true });
  const workspace = findWorkspace(root);
  const installed = path.join(
    workspace,
    "node_modules/@eihrteam/documents/schemas/docs.schema.json",
  );
  const schema = existsSync(installed)
    ? installed
    : path.join(frameworkRoot, "schemas/docs.schema.json");
  const relative = path.relative(root, schema).split(path.sep).join("/");
  async function create(name, data) {
    try {
      await writeFile(path.join(root, name), data, { flag: "wx" });
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }
  await create(
    "docs.config.json",
    JSON.stringify(
      {
        $schema: relative.startsWith(".") ? relative : "./" + relative,
        site: { title: "项目文档" },
      },
      null,
      2,
    ) + "\n",
  );
  await create("content/index.md", "---\ntitle: 项目文档\n---\n\n欢迎阅读项目文档。\n");
  await create(".gitignore", ".documents/\ndist/\n");
  console.log(`Initialized ${root}`);
}

async function clean(input) {
  const root = realpathSync(findRoot(input));
  const directory = path.join(root, ".documents");
  if (!existsSync(directory)) return;
  if (realpathSync(directory) !== directory)
    throw new Error(".documents must be inside the docs project.");
  for (const entry of await readdir(directory)) {
    if (!entry.endsWith(".lock")) continue;
    const ownerFile = path.join(directory, entry, "pid");
    const owner = Number(await readFile(ownerFile, "utf8").catch(() => ""));
    if (!owner) throw new Error(`A docs command may be starting: ${entry}.`);
    try {
      process.kill(owner, 0);
    } catch (error) {
      if (error.code === "ESRCH") continue;
      throw error;
    }
    throw new Error(`A docs command is still active: ${entry}.`);
  }
  await rm(directory, { recursive: true });
  console.log(`Cleaned ${directory}`);
}

async function info() {
  const versions = [
    "@eihrteam/documents",
    "next",
    "react",
    "react-dom",
    "fumadocs-core",
    "fumadocs-mdx",
    "typescript",
    "tailwindcss",
    "@opennextjs/cloudflare",
    "wrangler",
  ];
  console.log(`Node.js ${process.version}`);
  for (const name of versions) {
    const manifest =
      name === "@eihrteam/documents"
        ? path.join(frameworkRoot, "package.json")
        : require.resolve(name + "/package.json");
    console.log(`${name} ${JSON.parse(await readFile(manifest, "utf8")).version}`);
  }
}

export async function main(args) {
  const { positionals, values } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      target: { type: "string" },
      port: { type: "string" },
      host: { type: "string" },
      help: { type: "boolean", short: "h" },
    },
  });
  const [command, input, ...extra] = positionals;
  if (values.help || !command) {
    console.log(help);
    return;
  }
  if (extra.length || (command === "info" && input))
    throw new Error("Expected at most one document root.");
  if (!projectCommands.includes(command) && command !== "info")
    throw new Error(`Unknown command '${command}'.`);
  if (
    values.target &&
    (!targets.includes(values.target) || !["build", "preview"].includes(command))
  ) {
    throw new Error("--target is for build or preview and must be static, node, or cloudflare.");
  }
  if ((values.host || values.port) && !["dev", "preview"].includes(command))
    throw new Error("--host and --port are for dev or preview.");
  const port = Number(values.port ?? 3000);
  const host = values.host ?? "127.0.0.1";
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Expected a port between 1 and 65535.");
  if (command === "info") return info();
  if (command === "init") return init(input);
  if (command === "clean") return clean(input);
  const project = await readProject(input, command, values.target);
  if (command === "dev") return dev(project, host, port);
  if (command === "preview") return preview(project, host, port);
  const catalog = await buildCatalog(project);
  if (command === "check") {
    const { pages, routes } = checkReferences(project, catalog);
    const checkApp = {
      ...project,
      app: path.join(project.root, ".documents", "check"),
      target: "dev",
    };
    await withLock(`${checkApp.app}.lock`, async () => {
      await generateApp(checkApp, catalog.manifest);
      await runNode(nextBin, ["typegen"], checkApp.app);
      await runNode(await packageBin("typescript", "tsc"), ["--noEmit"], checkApp.app);
    });
    console.log(`Checked ${pages} documents and ${routes} routes.`);
    return;
  }
  if (command === "typecheck") {
    return withLock(`${project.app}.lock`, async () => {
      await generateApp({ ...project, target: "dev" }, catalog.manifest);
      await runNode(nextBin, ["typegen"], project.app);
      await runNode(await packageBin("typescript", "tsc"), ["--noEmit"], project.app);
    });
  }
  return build(project, catalog.manifest);
}
