import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { cp, mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { setTimeout } from "node:timers/promises";

const target = process.argv[2];
if (target !== "spa" && target !== "ssr") {
  throw new Error("Expected a build target of spa or ssr.");
}

const deployment = ".next-ssr";
const lock = `${deployment}/build.lock`;

async function acquireBuildLock() {
  const deadline = Date.now() + 5 * 60 * 1000;
  for (;;) {
    try {
      await mkdir(lock);
      return;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      if (Date.now() >= deadline) throw new Error(`Timed out waiting for build lock ${lock}.`);
      await setTimeout(250);
    }
  }
}

async function publishStandalone() {
  const output = `${deployment}/standalone`;
  const work = await mkdtemp(`${deployment}/.publish-`);
  const staged = `${work}/standalone`;
  const previous = `${work}/previous`;
  let restorePrevious = false;

  try {
    await rename(".next/standalone", staged);
    await cp(".next/static", `${staged}/.next/static`, { recursive: true });
    if (existsSync("public")) await cp("public", `${staged}/public`, { recursive: true });

    if (existsSync(output)) {
      await rename(output, previous);
      restorePrevious = true;
    }
    await rename(staged, output);
    restorePrevious = false;
  } catch (error) {
    if (restorePrevious) {
      try {
        await rename(previous, output);
        restorePrevious = false;
      } catch (restoreError) {
        throw new AggregateError([error, restoreError], `Previous build saved at ${previous}.`);
      }
    }
    throw error;
  } finally {
    if (!restorePrevious) await rm(work, { recursive: true, force: true });
  }
}

// Both targets use .next during compilation. Hold the lock through publication as well.
await mkdir(deployment, { recursive: true });
await acquireBuildLock();
try {
  const require = createRequire(import.meta.url);
  const result = spawnSync(process.execPath, [require.resolve("next/dist/bin/next"), "build"], {
    env: { ...process.env, DOCS_BUILD_TARGET: target },
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exitCode = result.status ?? 1;
  else if (target === "ssr") await publishStandalone();
} finally {
  await rm(lock, { recursive: true });
}
