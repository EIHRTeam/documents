# EIHRTeam Documents

`@eihrteam/documents` builds documentation sites from JSON configuration, Markdown, and MDX. It provides a shared design system, localized navigation and search, Markdown exports, and an XML Playground. Build the same site for static hosting, Node.js, or Cloudflare Workers.

Use Node.js 26.13 or later and pnpm 12. The commands below use a local npm package archive.

Built on Next.js, React, TypeScript, and Fumadocs.

## Start a site

Install the archive into a pnpm project, then initialize its `docs/` directory.

```sh
pnpm add -D --allow-build=esbuild,workerd @eihrteam/documents@latest
pnpm exec docs init
pnpm exec docs dev
```

The install command approves the build scripts for `esbuild` and `workerd`. For projects that already allow these scripts, use `pnpm add -D <tarball>`.

Open <http://127.0.0.1:3000/>. Edit `docs/content/index.md` to change the homepage. Each document needs a `title` in its front matter. Add a `description` for search results and page metadata.

Use `docs init ./manual` to initialize a different directory. Pass the same directory to later commands. Without a directory, the CLI looks for `docs.config.json` in the current directory, then in `./docs`.

## Configure the site

Set `site.title` in `docs.config.json`. The generated `$schema` reference enables validation and autocompletion in supported editors.

```json
{
  "site": {
    "title": "Project documentation",
    "basePath": "/manual"
  },
  "routing": {
    "routes": [{ "path": "/quick-start", "source": "guides/installation.mdx" }],
    "rewrites": { "/install": "/quick-start" },
    "redirects": [{ "from": "/setup", "to": "/quick-start", "permanent": true }]
  },
  "navigation": {
    "sidebar": { "mode": "auto" },
    "sidebars": {
      "/reference": {
        "mode": "manual",
        "items": [{ "type": "directory", "directory": "reference" }]
      }
    }
  }
}
```

The document directory defaults to `content/`. File paths become routes, and an `index.md` or `index.mdx` becomes its directory's landing page. Use `routing.routes` to map a different path to a document, including the homepage. Write route and sidebar paths without the locale or base path. `routing.rewrites` renders the document at the alias URL and points its Canonical URL to the formal address. `routing.redirects` generates a jump page for static builds and HTTP 307 or 308 for SSR.

Copy site assets into `public/` and reference them with site-relative paths such as `/logo.svg`. Set `site.url` to the origin when the site has a single canonical domain. Without it, Canonical URLs resolve against the current origin.

The default locale is `zh-cn`. For a multilingual site, put content under `content/<locale>/`, list locales in `i18n.locales`, and keep translations at matching paths. Each locale can specify a display label, an HTML language tag, an ordered `fallback` list, and `messages` overrides. The URL strategy `always` prefixes every locale. `except-default` leaves the default language unprefixed. `never` is for a single language.

Automatic sidebars use the document directory, then order pages by front matter `order` and path. Manual sidebars render the configured items in order. Hybrid sidebars append unlisted pages from their configured directory. For a document, the sidebar with the longest matching path prefix takes precedence. [Configuration schema](schemas/docs.schema.json) · [Multilingual site example](examples/skland-xml/docs.config.json)

## Use React components in MDX

Name documents that contain JSX or imports with the `.mdx` extension. Import components directly or register them across the site with named exports from `components/index.ts`. A global component can also be used from a document in `content/<locale>/`.

```mdx
import { ApiExample } from "../components/ApiExample";

<ApiExample />
```

Add `"use client"` to a component module that uses hooks or browser APIs. Install third-party packages used by custom components in the consuming pnpm project.

`Callout`, `Mermaid`, `Playground`, and `TryIt` are available in MDX. Custom code can import these components through individual `@eihrteam/documents/components/*` entry points, import UI primitives through `@eihrteam/documents/ui/*`, and call `useDocsLocale()` from `@eihrteam/documents/i18n`.

## Check, build, and preview

```sh
pnpm exec docs check
pnpm exec docs typecheck
pnpm exec docs build --target static
pnpm exec docs preview --target static
```

| Command                 | Result                                                     |
| ----------------------- | ---------------------------------------------------------- |
| `docs init [root]`      | Create a starter config and homepage.                      |
| `docs dev [root]`       | Run a development server with hot updates.                 |
| `docs check [root]`     | Check configuration, Markdown/MDX, routes, and references. |
| `docs typecheck [root]` | Check project component types.                             |
| `docs build [root]`     | Build the selected target.                                 |
| `docs preview [root]`   | Serve the selected local build.                            |
| `docs clean [root]`     | Clear generated apps and caches in `.documents/`.          |
| `docs info`             | Show framework and toolchain versions.                     |

Set `build.target` to `static`, `node`, or `cloudflare`. The `--target` option overrides it for `build` and `preview`. For `dev` and `preview`, use `--host` and `--port` to change the listening address.

## Deploy a build

- **Static.** Publish `docs/dist/static/` at the configured `site.basePath`. Configure the host to serve directory indexes when `routing.trailingSlash` is enabled, or resolve page URLs to `.html` files when disabled. Serve `404.html` with HTTP status 404 for missing paths.
- **Node.js.** Deploy the whole `docs/dist/node/` directory. Start it with `HOSTNAME=0.0.0.0 PORT=3000 node docs/dist/node/server.cjs`.
- **Cloudflare Workers.** Set `deployment.cloudflare.name` to your Worker name and build the `cloudflare` target. Preview it with `docs preview --target cloudflare`. Deploy `docs/dist/cloudflare/` with a compatible Wrangler version and the generated `wrangler.jsonc`. [Cloudflare deployment guide](https://opennext.js.org/cloudflare/howtos/dev-deploy)

## Develop the framework

The [SKLAND XML example](examples/skland-xml/) serves the production documentation and exercises the full framework. The repository scripts start that example by default.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
pnpm lint
pnpm format:check
pnpm check:docs
pnpm check:schema
pnpm check:package
```

The XML Schema check uses `xmllint`. macOS provides it at `/usr/bin/xmllint`. On Debian or Ubuntu, install `libxml2-utils`.

Run `pnpm build:spa`, `pnpm build:ssr`, or `pnpm build:worker` to build the example. Its outputs are under `examples/skland-xml/dist/`. The [deployment workflow](.github/workflows/deploy-worker.yml) publishes pushes to `main` to the existing `skland-xml-docs` Worker.

Run `pnpm pack --pack-destination dist/release` to create a local package archive.

## License

Copyright © 2026 Endfield Industries Human Resource Team.

The framework code is licensed under the [Apache License, Version 2.0](LICENSE). The SKLAND XML documentation is licensed under [Creative Commons Attribution-ShareAlike 3.0 China Mainland](https://creativecommons.org/licenses/by-sa/3.0/cn/). The `@eihrteam/xml` library is [MIT-licensed](https://github.com/EIHRTeam/xml/blob/main/LICENSE).

The Endfield Industries Human Resource Team (EIHRTeam) is an independent, player-led non-commercial organisation. It has no financial ties to or corporate affiliation with Shanghai Hypergryph Network Technology Co., Ltd. or its affiliated entities (collectively, “Hypergryph”).

EIHRTeam is not endorsed by Hypergryph. Its activities, projects, and publications do not represent the views or positions of Hypergryph.
