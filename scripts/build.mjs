import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { cp, mkdir, rename, rm } from "node:fs/promises";
import { createRequire } from "node:module";

const target = process.argv[2];
if (target !== "spa" && target !== "ssr") {
  throw new Error("Expected a build target of spa or ssr.");
}

const require = createRequire(import.meta.url);
const result = spawnSync(process.execPath, [require.resolve("next/dist/bin/next"), "build"], {
  env: { ...process.env, DOCS_BUILD_TARGET: target },
  stdio: "inherit",
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

if (target === "ssr") {
  const output = ".next-ssr/standalone";
  await mkdir(".next-ssr", { recursive: true });
  await rm(output, { recursive: true, force: true });
  await rename(".next/standalone", output);
  await cp(".next/static", `${output}/.next/static`, { recursive: true });
  if (existsSync("public")) await cp("public", `${output}/public`, { recursive: true });
}
