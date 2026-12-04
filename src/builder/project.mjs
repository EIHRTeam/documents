import { existsSync, realpathSync } from "node:fs";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { ConfigSchema, resolveConfig } from "../config/schema.mjs";

const configFile = "docs.config.json";

export function findRoot(input, initialize = false) {
  return path.resolve(input ?? (initialize || !existsSync(configFile) ? "docs" : "."));
}

export function findWorkspace(root) {
  let workspace = root;
  let foundPackage = false;
  for (let directory = root; ; directory = path.dirname(directory)) {
    if (existsSync(path.join(directory, "pnpm-lock.yaml"))) return directory;
    if (!foundPackage && existsSync(path.join(directory, "package.json"))) {
      workspace = directory;
      foundPackage = true;
    }
    if (directory === path.dirname(directory)) return workspace;
  }
}

export function within(root, file) {
  const rel = path.relative(root, file);
  return rel !== ".." && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
}

function resolveProjectPath(root, value, key, { allowRoot = false } = {}) {
  const file = path.resolve(root, value);
  let existing = file;
  while (!existsSync(existing) && existing !== path.dirname(existing))
    existing = path.dirname(existing);
  const real = path.resolve(realpathSync(existing), path.relative(existing, file));
  if (!within(root, real) || (!allowRoot && real === root)) {
    throw new Error(`${key}: '${value}' must be inside the docs project.`);
  }
  return real;
}

export async function walk(directory, prefix = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const results = await Promise.all(
    entries.map((entry) => {
      const relative = prefix + entry.name;
      if (entry.isDirectory()) return walk(path.join(directory, entry.name), relative + "/");
      return entry.isFile() ? [relative] : [];
    }),
  );
  return results.flat().sort();
}

export async function readProject(input, command, overrideTarget) {
  const root = realpathSync(findRoot(input));
  const file = path.join(root, configFile);
  let data;
  try {
    data = JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    throw new Error(`${file}: ${error.message}`);
  }
  const result = ConfigSchema.safeParse(data);
  if (!result.success) {
    throw new Error(
      `${file}\n` +
        result.error.issues
          .map(({ path, message }) => `  ${path.join(".")}: ${message}`)
          .join("\n"),
    );
  }
  const config = resolveConfig(result.data);
  const target = overrideTarget ?? config.build?.target ?? "static";
  const workspace = findWorkspace(root);
  const app = path.join(
    root,
    ".documents",
    ["dev", "typecheck"].includes(command) ? command : target,
  );
  const content = resolveProjectPath(
    root,
    config.content?.directory ?? "content",
    "content.directory",
  );
  const components = resolveProjectPath(
    root,
    config.components?.directory ?? "components",
    "components.directory",
  );
  const outDir = resolveProjectPath(root, config.build?.outDir ?? "dist", "build.outDir");
  const publicDir = resolveProjectPath(root, "public", "public");
  const defaultEntry = path.join(config.components?.directory ?? "components", "index.ts");
  const entry = resolveProjectPath(
    root,
    config.components?.entry ?? defaultEntry,
    "components.entry",
  );
  if (config.components?.entry && !existsSync(entry))
    throw new Error(`components.entry: missing '${entry}'.`);
  if (existsSync(entry) && !(await stat(entry)).isFile())
    throw new Error(`components.entry: '${entry}' is not a file.`);
  const writable = [outDir, path.join(root, ".documents")];
  for (const directory of [content, components, publicDir, entry]) {
    if (
      writable.some((generated) => within(generated, directory) || within(directory, generated))
    ) {
      throw new Error(`Project input '${directory}' overlaps a generated directory.`);
    }
  }
  if (within(writable[0], writable[1]) || within(writable[1], writable[0])) {
    throw new Error("build.outDir: must be separate from .documents.");
  }
  if (
    existsSync(path.join(root, ".documents")) &&
    realpathSync(path.join(root, ".documents")) !== path.join(root, ".documents")
  ) {
    throw new Error(".documents must be a directory inside the docs project.");
  }
  return {
    root,
    workspace,
    config,
    target,
    app,
    content,
    components,
    publicDir,
    componentEntry: existsSync(entry) ? entry : undefined,
    output: target === "vercel" ? path.join(app, ".next") : path.join(outDir, target),
  };
}
