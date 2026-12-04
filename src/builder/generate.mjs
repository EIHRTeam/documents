import {
  cp,
  mkdir,
  readFile,
  readdir,
  readlink,
  rm,
  symlink,
  unlink,
  writeFile,
} from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

import {
  docsPage,
  localeLayout,
  markdownEndpoint,
  notFoundPage,
  rootEndpoint,
  rootEntry,
  searchEndpoint,
} from "../../template/routes.mjs";
import { localePrefix, pageHref } from "../routing/paths.mjs";
import { frameworkRoot } from "./toolchain.mjs";

const require = createRequire(import.meta.url);
const print = JSON.stringify;
const internal = "@eihrteam/documents/internal";

function missingFile(error) {
  if (error.code !== "ENOENT") throw error;
}

async function writeGenerated(app, file, code) {
  const destination = path.join(app, file);
  await mkdir(path.dirname(destination), { recursive: true });
  if ((await readFile(destination, "utf8").catch(missingFile)) !== code) {
    await writeFile(destination, code);
  }
}

function relativeImport(from, to) {
  const relative = path.relative(from, to).split(path.sep).join("/");
  return relative.startsWith(".") ? relative : `./${relative}`;
}

async function linkToolchain(app) {
  // Next resolves its own package and loaders from the generated app. pnpm keeps
  // these dependencies private to the framework's installation.
  const names = [
    "next",
    "react",
    "react-dom",
    "fumadocs-mdx",
    "typescript",
    "@types/react",
    "@types/react-dom",
    "@types/node",
    "babel-plugin-react-compiler",
    "@tailwindcss/postcss",
  ];
  await Promise.all(
    names.map(async (name) => {
      const location = path.join(app, "node_modules", name);
      const directory = path.dirname(location);
      const target =
        name === "@tailwindcss/postcss"
          ? path.resolve(require.resolve(name), "../..")
          : path.dirname(require.resolve(name + "/package.json"));
      const relative = path.relative(directory, target);
      await mkdir(directory, { recursive: true });
      const previous = await readlink(location).catch(missingFile);
      if (previous === relative) return;
      if (previous) await unlink(location);
      await symlink(relative, location, "dir");
    }),
  );
}

async function updateSourceFiles(app, files) {
  const name = ".generated-files.json";
  const previous = JSON.parse(
    (await readFile(path.join(app, name), "utf8").catch(missingFile)) ?? "[]",
  );
  await Promise.all(Object.entries(files).map(([file, code]) => writeGenerated(app, file, code)));
  await Promise.all(
    previous
      .filter(
        (file) =>
          !Object.hasOwn(files, file) &&
          /^app\/[a-zA-Z0-9_./[\]()-]+\.tsx?$/.test(file) &&
          !file.split("/").includes(".."),
      )
      .map((file) => unlink(path.join(app, file)).catch(missingFile)),
  );
  await writeGenerated(app, name, print(Object.keys(files)));
}

async function syncPublic(app, publicDir) {
  const destination = path.join(app, "public");
  const entries = (await readdir(publicDir).catch(missingFile)) ?? [];
  await mkdir(destination, { recursive: true });
  for (const name of await readdir(destination)) {
    if (!entries.includes(name)) await rm(path.join(destination, name), { recursive: true });
  }
  const copyDir = async (from, to) => {
    const source = await readdir(from, { withFileTypes: true });
    await mkdir(to, { recursive: true });
    for (const name of await readdir(to)) {
      if (!source.some((item) => item.name === name && (item.isDirectory() || item.isFile()))) {
        await rm(path.join(to, name), { recursive: true });
      }
    }
    for (const item of source) {
      if (item.isDirectory()) await copyDir(path.join(from, item.name), path.join(to, item.name));
      if (item.isFile())
        await cp(path.join(from, item.name), path.join(to, item.name), { force: true });
    }
  };
  if (entries.length) await copyDir(publicDir, destination);
  if (!entries.includes("favicon.svg"))
    await cp(
      path.join(frameworkRoot, "src/assets/favicon.svg"),
      path.join(destination, "favicon.svg"),
    );
}

function addRoutes(files, app, config, target) {
  const { defaultLocale, prefixStrategy, locales } = config.i18n;
  const generated = path.join(app, "generated");
  for (const locale of Object.keys(locales)) {
    const group = `app/(docs-${locale})${localePrefix(config, locale)}`;
    const from = path.join(app, group);
    const siteImport = relativeImport(from, path.join(generated, "site"));
    const styleImport = relativeImport(from, path.join(app, "app/styles.css"));
    files[`${group}/layout.tsx`] = localeLayout(siteImport, styleImport, locale);
    files[`${group}/not-found.tsx`] = notFoundPage(siteImport, locale);
    files[`${group}/[[...slug]]/page.tsx`] = docsPage(
      relativeImport(path.join(from, "[[...slug]]"), path.join(generated, "site")),
      locale,
      target,
    );
  }
  if (prefixStrategy === "always") {
    if (target === "static") {
      files["app/(entry)/layout.tsx"] = localeLayout(
        "../../generated/site",
        "../styles.css",
        defaultLocale,
      );
      files["app/(entry)/page.tsx"] = rootEntry;
    } else {
      files["app/(entry)/route.ts"] = rootEndpoint;
    }
  }
  files["app/global-not-found.tsx"] = notFoundPage(
    "../generated/site",
    defaultLocale,
    true,
    "./styles.css",
  );
  if (config.features.search) files["app/search-index.json/route.ts"] = searchEndpoint;
  if (config.features.markdownExport) files["app/markdown/[...slug]/route.ts"] = markdownEndpoint;
}

export async function generateApp(project, manifest) {
  const { config, workspace, target, app, content, components, componentEntry, publicDir } =
    project;
  const { routing, features } = config;
  const pathname = (route, logical) => pageHref(config, route.locale, logical);
  const redirects = manifest.routes
    .filter((route) => route.kind === "redirect")
    .map((route) => ({
      source: pathname(route, route.path).replace(/\/$/, "") || "/",
      destination: pathname(route, route.destination),
      permanent: route.permanent,
    }));
  const nextConfig = {
    target,
    workspace,
    basePath: config.site.basePath,
    trailingSlash: routing.trailingSlash,
    redirects,
    localeDetection: config.i18n.localeDetection,
  };
  const componentImport = componentEntry
    ? `import * as components from ${print(relativeImport(path.join(app, "generated"), componentEntry))};\n`
    : "const components = {};\n";
  const tsPaths = {
    react: ["./node_modules/@types/react"],
    "react/*": ["./node_modules/@types/react/*"],
    "react-dom": ["./node_modules/@types/react-dom"],
    "react-dom/*": ["./node_modules/@types/react-dom/*"],
  };
  const cssDir = path.join(app, "app");
  const tocDir = path.dirname(require.resolve("@fumadocs/base-ui/components/toc"));
  const cssSource = [
    content,
    components,
    path.join(frameworkRoot, "src/components"),
    path.join(frameworkRoot, "src/runtime"),
    tocDir,
  ]
    .map((directory) => `@source ${print(relativeImport(cssDir, directory))};\n`)
    .join("");
  const files = {
    "package.json": print({ private: true, type: "module" }, null, 2),
    "next.config.mjs": `import { createNextConfig } from "${internal}/next-config";\nexport default createNextConfig(${print(nextConfig)});\n`,
    "postcss.config.mjs": 'export default { plugins: { "@tailwindcss/postcss": {} } };\n',
    "source.config.mjs": `import { createSourceConfig } from "${internal}/source-config";\nexport default createSourceConfig(${print({ math: features.math, mermaid: features.mermaid })});\n`,
    "tsconfig.json": print(
      {
        compilerOptions: {
          target: "ESNext",
          lib: ["DOM", "DOM.Iterable", "ESNext"],
          strict: true,
          skipLibCheck: true,
          noEmit: true,
          esModuleInterop: true,
          module: "esnext",
          moduleResolution: "bundler",
          isolatedModules: true,
          jsx: "react-jsx",
          incremental: true,
          allowJs: true,
          allowImportingTsExtensions: true,
          resolveJsonModule: true,
          paths: tsPaths,
          plugins: [{ name: "next" }],
        },
        include: [
          "next-env.d.ts",
          "app/**/*.ts",
          "app/**/*.tsx",
          "generated/**/*.ts",
          "open-next.config.ts",
          ".next/types/**/*.ts",
          ".next/dev/types/**/*.ts",
          relativeImport(app, components) + "/**/*.ts",
          relativeImport(app, components) + "/**/*.tsx",
        ],
        exclude: ["node_modules", "public", "out", ".open-next"],
      },
      null,
      2,
    ),
    "generated/source.ts": `import { defineDocs } from "fumadocs-mdx/macro";
import { frontmatterSchema } from "${internal}/frontmatter";
export const source = defineDocs({ dir: ${print(relativeImport(app, content))},
  docs: { schema: frontmatterSchema, postprocess: { includeProcessedMarkdown: { headingIds: false } } } });
`,
    "generated/components.ts": componentImport + "export default components;\n",
    "generated/config.json": print(config),
    "generated/manifest.json": print(manifest),
    "generated/site.ts": `import { createSite } from "${internal}/site";
import type { Config, Manifest } from "${internal}/types";
import config from "./config.json";
import manifest from "./manifest.json";
import { source } from "./source";
import components from "./components";

export const site = createSite(config as Config, manifest as Manifest, source, components);
`,
    "app/styles.css": `@import "${internal}/base.css";\n${features.math ? `@import "${internal}/math.css";\n` : ""}${cssSource}`,
  };
  addRoutes(files, app, config, target);
  if (target === "cloudflare") {
    const {
      name = "documents-site",
      compatibilityDate = "2026-11-19",
      observability = true,
    } = config.deployment?.cloudflare ?? {};
    files["open-next.config.ts"] = `export { default } from "${internal}/cloudflare-config";\n`;
    files["wrangler.jsonc"] = print(
      {
        name,
        compatibility_date: compatibilityDate,
        compatibility_flags: ["nodejs_compat", "global_fetch_strictly_public"],
        main: ".open-next/worker.js",
        assets: { directory: ".open-next/assets", binding: "ASSETS" },
        services: [{ binding: "WORKER_SELF_REFERENCE", service: name }],
        observability: { enabled: observability },
      },
      null,
      2,
    );
  }
  await linkToolchain(app);
  await updateSourceFiles(app, files);
  await syncPublic(app, publicDir);
}
