import { cp, mkdir, mkdtemp, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import { generateApp } from "./generate.mjs";
import { nextBin, packageBin, runNode } from "./toolchain.mjs";

async function exists(file) {
  return stat(file).then(
    () => true,
    (error) => {
      if (error.code === "ENOENT") return false;
      throw error;
    },
  );
}

export async function withLock(lock, operation) {
  await mkdir(path.dirname(lock), { recursive: true });
  const deadline = Date.now() + 300_000;
  for (;;) {
    try {
      await mkdir(lock);
      break;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      if (Date.now() >= deadline)
        throw new Error(
          `Timed out waiting for ${lock}. Run docs clean after any interrupted builds.`,
        );
      await setTimeout(200);
    }
  }
  try {
    await writeFile(path.join(lock, "pid"), String(process.pid));
    return await operation();
  } finally {
    await rm(lock, { recursive: true, force: true });
  }
}

async function publish(output, prepare) {
  await mkdir(path.dirname(output), { recursive: true });
  const staging = await mkdtemp(path.join(path.dirname(output), ".publish-"));
  const current = path.join(staging, "current");
  const previous = path.join(staging, "previous");
  let keepBackup = false;
  try {
    await mkdir(current);
    await prepare(current);
    if (await exists(output)) {
      await rename(output, previous);
      keepBackup = true;
    }
    try {
      await rename(current, output);
      keepBackup = false;
    } catch (error) {
      if (keepBackup) {
        try {
          await rename(previous, output);
          keepBackup = false;
        } catch (restoreError) {
          throw new AggregateError([error, restoreError], `Previous build saved at ${previous}.`);
        }
      }
      throw error;
    }
  } finally {
    if (!keepBackup) await rm(staging, { recursive: true, force: true });
  }
}

export async function build(project, manifest) {
  const { app, target, workspace, output, config } = project;
  await withLock(`${app}.lock`, async () => {
    if (config.build?.cache === false)
      await rm(path.join(app, ".next", "cache"), { force: true, recursive: true });
    await generateApp(project, manifest);
    await runNode(nextBin, ["build"], app);
    // Vercel packages the Next.js output at its original path.
    if (target === "vercel") return;
    if (target === "cloudflare") {
      await runNode(
        await packageBin("@opennextjs/cloudflare", "opennextjs-cloudflare"),
        ["build", "--skipNextBuild"],
        app,
      );
    }
    await publish(output, async (staging) => {
      if (target === "static") {
        await cp(path.join(app, "out"), staging, { recursive: true });
        await writeFile(
          path.join(staging, ".documents-preview.json"),
          JSON.stringify({
            basePath: config.site.basePath === "/" ? "" : (config.site.basePath ?? ""),
            trailingSlash: config.routing?.trailingSlash ?? true,
          }),
        );
      } else if (target === "node") {
        const relativeApp = path.relative(workspace, app);
        const standalone = path.join(app, ".next", "standalone");
        await cp(standalone, staging, { recursive: true, verbatimSymlinks: true });
        const appOutput = path.join(staging, relativeApp);
        await cp(path.join(app, ".next", "static"), path.join(appOutput, ".next", "static"), {
          recursive: true,
        });
        await cp(path.join(app, "public"), path.join(appOutput, "public"), { recursive: true });
        if (relativeApp) {
          const entry = JSON.stringify(`./${relativeApp.split(path.sep).join("/")}/server.js`);
          await writeFile(path.join(staging, "server.cjs"), `require(${entry});\n`);
        }
      } else {
        await cp(path.join(app, ".open-next"), path.join(staging, ".open-next"), {
          recursive: true,
        });
        await cp(path.join(app, "wrangler.jsonc"), path.join(staging, "wrangler.jsonc"));
      }
    });
  });
  console.log(`Built ${target} to ${output}`);
}
