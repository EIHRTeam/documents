import { existsSync, statSync } from "node:fs";
import { findPackageJSON, isBuiltin } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { createReferences } from "../routing/references.mjs";

function importExists(specifier, from) {
  if (isBuiltin(specifier)) return true;
  if (!specifier.startsWith(".")) {
    try {
      findPackageJSON(specifier, pathToFileURL(from));
      return true;
    } catch (error) {
      if (error.code !== "ERR_MODULE_NOT_FOUND") throw error;
      return ["react", "react-dom", "next"].includes(specifier.split("/")[0]);
    }
  }
  const resolved = path.resolve(path.dirname(from), specifier.split(/[?#]/, 1)[0]);
  const extensions = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".mts", ".json", ".md", ".mdx"];
  const candidates = [resolved];
  for (const extension of extensions)
    candidates.push(resolved + extension, path.join(resolved, "index" + extension));
  if (/\.jsx?$/.test(resolved))
    candidates.push(resolved.replace(/\.jsx?$/, ".tsx"), resolved.replace(/\.jsx?$/, ".ts"));
  return candidates.some((candidate) => existsSync(candidate) && statSync(candidate).isFile());
}

function decodeFragment(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

export function checkReferences(project, { manifest, discovered }) {
  const resolve = createReferences(project.config, manifest);
  const pages = manifest.routes.filter((route) => route.kind === "page");
  const content = new Map(discovered.map((entry) => [entry.file, entry]));
  const errors = [];
  for (const entry of discovered) {
    const current = pages.find(
      (route) => route.source === entry.file && route.locale === entry.locale,
    );
    if (!current) continue;
    for (const { href, line } of entry.links) {
      const reference = resolve(href, current);
      if (reference?.kind === "missing") {
        errors.push(`${entry.file}:${line}: unresolved reference '${href}'.`);
      }
      if (reference?.kind === "page" && reference.hash) {
        const heading = decodeFragment(reference.hash.slice(1));
        if (!content.get(reference.route.source)?.headings.has(heading)) {
          errors.push(`${entry.file}:${line}: unresolved heading '${href}'.`);
        }
      }
    }
    for (const { specifier, line } of entry.imports) {
      if (!importExists(specifier, path.join(project.content, entry.file))) {
        errors.push(`${entry.file}:${line}: unresolved import '${specifier}'.`);
      }
    }
    for (const action of entry.metadata.hero?.actions ?? []) {
      if (resolve(action.link, current)?.kind === "missing") {
        errors.push(`${entry.file}: unresolved hero link '${action.link}'.`);
      }
    }
  }
  for (const name of ["logo", "favicon"]) {
    const href = project.config.site[name];
    if (href?.startsWith("/") && !manifest.assets.includes(href))
      errors.push(`site.${name}: missing public asset '${href}'.`);
  }
  if (errors.length > 0) throw new Error(errors.join("\n"));
  return { pages: content.size, routes: manifest.routes.length };
}
