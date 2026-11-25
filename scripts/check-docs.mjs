import fs from "node:fs";
import path from "node:path";
import { xmlToWikiJson } from "@eihrteam/xml";

const DOCS_ROOT = path.resolve("src/content/docs");
const ZH_ROOT = path.join(DOCS_ROOT, "zh-cn");

function walk(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (entry.isFile() && /\.(md|mdx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results.sort();
}

function fileToRoute(filePath, localeRoot) {
  const rel = path.relative(localeRoot, filePath).replace(/\\/g, "/");
  const withoutExt = rel.replace(/\.(md|mdx)$/, "");
  if (withoutExt === "index") return "/";
  if (withoutExt.endsWith("/index")) {
    return `/${withoutExt.slice(0, -"/index".length)}/`;
  }
  return `/${withoutExt}/`;
}

function stripFrontmatter(text) {
  const match = text.match(/^---\n[\s\S]*?\n---\n/);
  return match ? text.slice(match[0].length) : text;
}

const zhFiles = walk(ZH_ROOT);
const validRoutes = new Set(zhFiles.map((f) => fileToRoute(f, ZH_ROOT)));
// Also include routes that exist in any other locale or static files
for (const locale of ["en", "zh-hant"]) {
  const dir = path.join(DOCS_ROOT, locale);
  if (fs.existsSync(dir)) {
    for (const f of walk(dir)) {
      validRoutes.add(fileToRoute(f, dir));
    }
  }
}

const errors = [];
const warnings = [];
let xmlValidChecked = 0;
let xmlInvalidChecked = 0;
let tryItChecked = 0;
let linksChecked = 0;

const DIRECTIONAL_RE =
  /(?:上文|(?<!上)下文|如上|如下|见上|见下|下面(?:的|是|列出|展示)|上面(?:的|是))/g;

for (const file of zhFiles) {
  const rel = path.relative(ZH_ROOT, file);
  const isExternalLiterature = rel.startsWith("literature/") || rel === "about.md";
  const raw = fs.readFileSync(file, "utf8");
  const body = stripFrontmatter(raw);
  const route = fileToRoute(file, ZH_ROOT);

  // 1. Check XML fenced code blocks
  const fenceRe = /```([^\n]*)\n([\s\S]*?)```/g;
  let match;
  let blockIndex = 0;
  while ((match = fenceRe.exec(body)) !== null) {
    const info = match[1].trim();
    const code = match[2];
    if (!info.startsWith("xml")) continue;
    blockIndex += 1;

    const tokens = info.split(/\s+/);
    const isInvalid = tokens.includes("invalid");
    const isFragment = tokens.includes("fragment");
    if (isFragment) continue;

    if (isInvalid) {
      xmlInvalidChecked += 1;
      try {
        xmlToWikiJson(code);
        errors.push(`[XML invalid unexpectedly passed] ${rel} (block #${blockIndex})`);
      } catch {
        // Expected failure
      }
    } else {
      xmlValidChecked += 1;
      try {
        xmlToWikiJson(code);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`[XML valid failed] ${rel} (block #${blockIndex}): ${msg}`);
      }
    }
  }

  // 2. Check <TryIt initialInput={`...`} />
  const tryItRe = /<TryIt[\s\S]*?initialInput=\{`([\s\S]*?)`\}[\s\S]*?\/>/g;
  let tryItIndex = 0;
  while ((match = tryItRe.exec(body)) !== null) {
    tryItIndex += 1;
    tryItChecked += 1;
    const code = match[1];
    try {
      xmlToWikiJson(code);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`[TryIt initialInput failed] ${rel} (#${tryItIndex}): ${msg}`);
    }
  }

  // Replace fenced code blocks with a non-empty marker line so code blocks aren't mistaken for empty space between headings
  const noCode = body.replace(/```[\s\S]*?```/g, (s) => {
    const lineCount = s.split("\n").length;
    return ["[CODE_BLOCK]", ...Array(Math.max(0, lineCount - 1)).fill("")].join("\n");
  });

  // 3. Check internal Markdown links
  const linkRe = /(?<!!)\[[^\]]+\]\(([^)]+)\)/g;
  while ((match = linkRe.exec(noCode)) !== null) {
    const target = match[1].trim();
    if (
      target.startsWith("http://") ||
      target.startsWith("https://") ||
      target.startsWith("mailto:") ||
      target.startsWith("#") ||
      target.startsWith("/schemas/") ||
      target.includes("@") ||
      /^\{\{[A-Z0-9_]+\}\}$/.test(target)
    ) {
      continue;
    }
    linksChecked += 1;
    const [hrefPath] = target.split("#");
    const base = route.endsWith("/") ? route : `${route}/`;
    const resolved = path.posix.resolve(base, hrefPath);
    const normalized = resolved === "/" ? "/" : `${resolved.replace(/\/+$/, "")}/`;
    if (!validRoutes.has(normalized)) {
      errors.push(`[Broken link] ${rel}: (${target}) -> resolved "${normalized}"`);
    }
  }

  if (isExternalLiterature) continue;

  // 4. Heading checks: skipped levels, bumping heads, single subsections
  const lines = noCode.split("\n");
  let prevLevel = 1;
  let prevHeadingLine = -1;
  const headings = [];
  for (let i = 0; i < lines.length; i += 1) {
    const h = lines[i].match(/^(#{1,6})\s+(.+)$/);
    if (!h) continue;
    const level = h[1].length;
    if (level === 1) {
      errors.push(`[H1 in body] ${rel}:${i + 1} "${h[2]}"`);
    }
    if (level > prevLevel + 1) {
      errors.push(`[Skipped heading level] ${rel}:${i + 1} h${prevLevel} -> h${level} "${h[2]}"`);
    }
    if (prevHeadingLine >= 0) {
      const between = lines
        .slice(prevHeadingLine + 1, i)
        .join("")
        .trim();
      if (between === "") {
        errors.push(`[Bumping heads] ${rel}:${i + 1} "${h[2]}"`);
      }
    }
    headings.push({ level, line: i + 1, text: h[2] });
    prevLevel = level;
    prevHeadingLine = i;
  }

  // Check single subsections
  for (let i = 0; i < headings.length; i += 1) {
    const parent = headings[i];
    const directChildren = [];
    for (let j = i + 1; j < headings.length; j += 1) {
      if (headings[j].level <= parent.level) break;
      if (headings[j].level === parent.level + 1) {
        directChildren.push(headings[j]);
      }
    }
    if (directChildren.length === 1) {
      warnings.push(
        `[Single subsection] ${rel}:${directChildren[0].line} "${directChildren[0].text}" under "${parent.text}"`,
      );
    }
  }

  // 5. Directional words in prose (skip inline code and HTML/MDX attributes)
  const proseOnly = noCode.replace(/`[^`]*`/g, "").replace(/<TryIt[\s\S]*?\/>/g, "");
  const proseLines = proseOnly.split("\n");
  for (let i = 0; i < proseLines.length; i += 1) {
    const line = proseLines[i];
    if (line.trim().startsWith("|")) continue;
    const found = [...line.matchAll(DIRECTIONAL_RE)].map((m) => m[0]);
    if (found.length > 0) {
      warnings.push(`[Directional word] ${rel}:${i + 1} (${found.join(", ")}) -> ${line.trim()}`);
    }
  }
}

console.log(
  `Checked ${zhFiles.length} zh-cn docs: ${xmlValidChecked} valid XML blocks, ${xmlInvalidChecked} invalid XML blocks, ${tryItChecked} TryIt examples, ${linksChecked} internal links.`,
);

if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  - ${w}`);
}

if (errors.length > 0) {
  console.error(`\nErrors (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log("\nAll checks passed with 0 errors.");
