import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import GithubSlugger from "github-slugger";
import { fromMarkdown } from "mdast-util-from-markdown";
import { mdxFromMarkdown } from "mdast-util-mdx";
import { mdxjs } from "micromark-extension-mdxjs";
import { parse } from "yaml";

import { frontmatterSchema } from "../config/frontmatter.mjs";
import { markdownAnchor } from "../content/anchors.mjs";
import { defaultPath, logicalPath, localePrefix, pageHref, sourceId } from "../routing/paths.mjs";
import { walk } from "./project.mjs";

function inspectMarkdown(raw, file) {
  const header = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(raw);
  try {
    const metadata = frontmatterSchema.parse(header ? parse(header[1]) : {});
    const markdown = raw.slice(header?.[0].length ?? 0);
    const ast = fromMarkdown(
      markdown,
      file.endsWith(".mdx")
        ? {
            extensions: [mdxjs()],
            mdastExtensions: [mdxFromMarkdown()],
          }
        : {},
    );
    const links = [];
    const imports = [];
    const headerLines = header?.[0].match(/\n/g)?.length ?? 0;
    const headings = new Set(["_top"]);
    const slugger = new GithubSlugger();
    function plain(node) {
      return node.value ?? node.alt ?? node.children?.map(plain).join("") ?? "";
    }
    function visit(node) {
      const line = (node.position?.start.line ?? 1) + headerLines;
      if (["link", "image", "definition"].includes(node.type)) links.push({ href: node.url, line });
      if (node.type === "heading") headings.add(slugger.slug(plain(node)));
      const anchor = markdownAnchor(node);
      if (anchor) headings.add(anchor);
      if (node.type === "mdxjsEsm") {
        for (const item of node.data.estree.body) {
          if (item.source?.type === "Literal" && typeof item.source.value === "string") {
            imports.push({ specifier: item.source.value, line });
          }
        }
      }
      if (node.type.startsWith("mdxJsx") && node.attributes) {
        for (const attribute of node.attributes) {
          if (typeof attribute.value !== "string") continue;
          if (attribute.name === "id") headings.add(attribute.value);
          if (
            (node.name === "a" && attribute.name === "href") ||
            (node.name === "img" && attribute.name === "src")
          ) {
            links.push({ href: attribute.value, line });
          }
        }
      }
      if (node.children) node.children.forEach(visit);
    }
    visit(ast);
    return { metadata, links, imports, headings };
  } catch (error) {
    throw new Error(`${file}: ${error.message}`);
  }
}

function localizedPaths(config, files) {
  const languages = Object.keys(config.i18n.locales);
  const localized =
    config.content?.layout === "localized" ||
    (config.content?.layout !== "flat" &&
      (languages.length > 1 ||
        files.some((file) => languages.includes(file.split("/")[0]) && file.includes("/"))));
  if (!localized && languages.length > 1)
    throw new Error("content.layout: multilingual sites require locale directories.");
  return files.map((file) => {
    if (!localized) return { file, id: sourceId(file), locale: languages[0] };
    const [locale, ...parts] = file.split("/");
    if (!languages.includes(locale) || parts.length === 0) {
      throw new Error(`${file}: place documents inside a configured locale directory.`);
    }
    return { file, id: sourceId(parts.join("/")), locale };
  });
}

function validateSidebar(sidebar, canonical, identities, scope, issues) {
  function directory(value) {
    const prefix = path.posix.normalize(value).replace(/^\.\//, "").replace(/\/$/, "");
    if (prefix !== "." && ![...identities].some((id) => id.startsWith(prefix + "/"))) {
      issues.push(`${scope}: unknown content directory '${value}'.`);
    }
  }
  if (sidebar.directory) directory(sidebar.directory);
  const inspect = (node) => {
    if (node.type === "directory") directory(node.directory);
    if (node.type === "link" && !canonical.has(logicalPath(node.href)))
      issues.push(`${scope}: unknown document '${node.href}'.`);
    if (node.type === "group") node.items.forEach(inspect);
  };
  sidebar.items?.forEach(inspect);
}

function checkRoute(href, publicFiles, occupied, trailingSlash) {
  const lower = href.toLowerCase();
  const segments = lower.split("/").filter(Boolean);
  const first = segments[0];
  if (["_next", "markdown", "search-index.json", "404", "404.html"].includes(first)) {
    throw new Error(`Reserved route '${href}'.`);
  }
  const existing = occupied.get(lower);
  if (existing) throw new Error(`Route collision at '${href}' between ${existing} and this route.`);
  const last = segments.at(-1);
  const file = href === "/" ? "/index.html" : trailingSlash ? href + "/index.html" : href + ".html";
  if (publicFiles.has(href) || publicFiles.has(file) || last === "index.html") {
    throw new Error(`Route '${href}' collides with a public asset or exported page.`);
  }
}

export async function buildCatalog(project) {
  const { config, content, publicDir } = project;
  const paths = (await walk(content)).filter((name) => /\.mdx?$/.test(name));
  if (!paths.length) throw new Error(`${content}: no Markdown or MDX documents found.`);
  const files = localizedPaths(config, paths);
  const assetList = existsSync(publicDir) ? await walk(publicDir) : [];
  const assets = new Set(
    assetList.map((file) => "/" + file.split("/").map(encodeURIComponent).join("/")),
  );
  for (const asset of assets) {
    const top = asset.split("/")[1].toLowerCase();
    if (["_next", "markdown", "search-index.json", "404", "404.html"].includes(top)) {
      throw new Error(`Public asset '${asset}' occupies a reserved path.`);
    }
  }
  const discovered = await Promise.all(
    files.map(async (entry) => ({
      ...entry,
      ...inspectMarkdown(await readFile(path.join(content, entry.file), "utf8"), entry.file),
    })),
  );
  const byLocale = new Map(Object.keys(config.i18n.locales).map((locale) => [locale, new Map()]));
  const identities = new Set();
  for (const item of discovered) {
    const index = byLocale.get(item.locale);
    if (index.has(item.id))
      throw new Error(`${item.file}: duplicated document '${item.id}' in locale '${item.locale}'.`);
    index.set(item.id, item);
    identities.add(item.id);
  }

  const overrides = new Map();
  for (const route of config.routing.routes ?? []) {
    const id = sourceId(route.source);
    if (!identities.has(id)) throw new Error(`routing.routes: unknown source '${route.source}'.`);
    if (overrides.has(id)) throw new Error(`routing.routes: duplicate source '${route.source}'.`);
    overrides.set(id, logicalPath(route.path));
  }
  const canonical = new Map();
  for (const id of identities) {
    const href = overrides.get(id) ?? defaultPath(id);
    if (canonical.has(href))
      throw new Error(`Route collision at '${href}' between '${canonical.get(href)}' and '${id}'.`);
    canonical.set(href, id);
  }
  if (!canonical.has("/"))
    throw new Error("The site needs an index.md, index.mdx, or document mapped to /.");

  const alternatives = [];
  const alternativePaths = new Set();
  function alternative(from, to, kind, permanent) {
    const alias = logicalPath(from);
    const destination = logicalPath(to);
    if (canonical.has(alias) || alternativePaths.has(alias))
      throw new Error(`Route collision at '${alias}'.`);
    if (!canonical.has(destination))
      throw new Error(`Unknown canonical destination '${destination}' for '${alias}'.`);
    alternativePaths.add(alias);
    alternatives.push({ path: alias, destination, kind, permanent });
  }
  for (const [from, to] of Object.entries(config.routing.rewrites ?? {}))
    alternative(from, to, "alias");
  for (const { from, to, permanent = false } of config.routing.redirects ?? [])
    alternative(from, to, "redirect", permanent);

  const navigationIssues = [];
  if (config.navigation?.sidebar)
    validateSidebar(
      config.navigation.sidebar,
      canonical,
      identities,
      "navigation.sidebar",
      navigationIssues,
    );
  const sidebars = new Set();
  for (const [prefix, sidebar] of Object.entries(config.navigation?.sidebars ?? {})) {
    const normalized = logicalPath(prefix);
    if (sidebars.has(normalized))
      navigationIssues.push(`navigation.sidebars: duplicate path '${normalized}'.`);
    sidebars.add(normalized);
    validateSidebar(
      sidebar,
      canonical,
      identities,
      `navigation.sidebars[${prefix}]`,
      navigationIssues,
    );
  }
  if (navigationIssues.length) throw new Error(navigationIssues.join("\n"));

  const routes = [];
  const occupied = new Map();
  function add(record) {
    const href = logicalPath(pageHref(config, record.locale, record.path));
    checkRoute(href, assets, occupied, config.routing.trailingSlash);
    occupied.set(href.toLowerCase(), record.source ?? record.destination);
    routes.push(record);
  }
  for (const [locale, definition] of Object.entries(config.i18n.locales)) {
    const fallback = [locale, ...(definition.fallback ?? [])];
    const localPaths = new Set();
    const prefixes = Object.keys(config.i18n.locales)
      .map((code) => localePrefix(config, code))
      .filter(Boolean);
    function ensureFreePrefix(routePath) {
      if (
        !localePrefix(config, locale) &&
        prefixes.some((prefix) => routePath === prefix || routePath.startsWith(prefix + "/"))
      ) {
        throw new Error(`Route '${routePath}' begins with a reserved locale prefix.`);
      }
    }
    for (const [routePath, id] of canonical) {
      const document = fallback.map((language) => byLocale.get(language).get(id)).find(Boolean);
      if (!document) continue;
      ensureFreePrefix(routePath);
      localPaths.add(routePath);
      add({
        kind: "page",
        locale,
        path: routePath,
        id,
        source: document.file,
        contentLocale: document.locale,
        title: document.metadata.title,
        order: document.metadata.order,
        hidden: document.metadata.hidden,
      });
    }
    if (!localPaths.has("/"))
      throw new Error(`Locale '${locale}' needs a homepage or fallback homepage.`);
    for (const entry of alternatives) {
      if (!localPaths.has(entry.destination)) continue;
      ensureFreePrefix(entry.path);
      add({ ...entry, locale });
    }
  }
  return { manifest: { routes, assets: [...assets] }, discovered };
}
