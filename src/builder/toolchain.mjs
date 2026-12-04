import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);

export const nextBin = require.resolve("next/dist/bin/next");
export const frameworkRoot = path.resolve(import.meta.dirname, "../..");

export async function packageBin(name, bin) {
  const manifest = require.resolve(`${name}/package.json`);
  const { bin: entry } = JSON.parse(await readFile(manifest, "utf8"));
  return path.resolve(path.dirname(manifest), typeof entry === "string" ? entry : entry[bin]);
}

export function startNode(script, args, cwd, env = {}) {
  return spawn(process.execPath, [script, ...args], {
    cwd,
    env: { NEXT_TELEMETRY_DISABLED: "1", ...process.env, ...env },
    stdio: "inherit",
  });
}

export function waitForChild(child) {
  return new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`Tool exited with ${code ?? signal}.`));
    });
  });
}

export async function runNode(script, args, cwd, env, graceful = false) {
  const child = startNode(script, args, cwd, env);
  let interrupted = false;
  const interrupt = () => {
    interrupted = true;
    child.kill("SIGTERM");
  };
  process.once("SIGINT", interrupt);
  process.once("SIGTERM", interrupt);
  try {
    await waitForChild(child);
  } catch (error) {
    if (!graceful || !interrupted) throw error;
  } finally {
    process.off("SIGINT", interrupt);
    process.off("SIGTERM", interrupt);
  }
}
