# SKLAND XML Docs

Documentation site for the [SKLAND Wiki XML format](https://github.com/EIHRTeam/xml).<br>
Built on Next.js, React, TypeScript, and Fumadocs.

## Development

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
```

Open <http://localhost:3000/>. The site root opens the homepage matching the visitor's browser language preferences and defaults to Simplified Chinese if none match. Development and production use the same MDX source, React layout, and search index.

Run `pnpm lint` to check the code with Oxlint. Use `pnpm format` to apply Oxfmt or `pnpm format:check` to check formatting. These commands use the project configuration, which excludes the authored docs in `src/content/docs/` from formatting.

Production builds run `pnpm check:schema` to validate the XML fixtures and Schema reference examples. This check requires `xmllint` with XML Schema support. macOS provides it at `/usr/bin/xmllint`. On Debian or Ubuntu, install `libxml2-utils`.

## Static deployment

```sh
pnpm build:spa
pnpm preview
```

The preview command requires Python 3 and serves `dist/` at <http://127.0.0.1:3000/>.

`pnpm build` also produces the static site. Publish the whole `dist/` directory, including `_next/` and the route data files next to each page. The host must serve `index.html` for directory URLs and return `404.html` with HTTP status 404 for missing paths.

```nginx
root /var/www/documents/dist;
index index.html;
error_page 404 /404.html;

location / {
    try_files $uri $uri/ =404;
}
```

## Node deployment

```sh
pnpm build:ssr
HOSTNAME=0.0.0.0 PORT=3000 node .next-ssr/standalone/server.js
```

Deploy the complete `.next-ssr/standalone/` directory on a compatible Node.js host. The build copies the public files and Next.js static resources into it. The document pages render on incoming requests. To verify rendering, start the server with `DOCS_VERIFY_SSR=1`. Two direct GETs to the same document should return different `data-docs-render` values in the HTML and both responses should include `Cache-Control: no-store` among their cache directives.

## Cloudflare Workers deployment

GitHub Actions deploys the SSR site to the `skland-xml-docs` Worker after each push to `main`. It also supports manual runs from `main`. [Deployment workflow](.github/workflows/deploy-worker.yml)

Enable a `workers.dev` subdomain for the deployment account and add `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` as repository Actions secrets. Use the **Edit Cloudflare Workers** token template scoped to the deployment account.

For a local preview in the Workers runtime, run `pnpm build:worker` followed by `pnpm exec opennextjs-cloudflare preview`.

## Documentation structure

| Language            | Content directory           | URL prefix  | HTML language tag |
| ------------------- | --------------------------- | ----------- | ----------------- |
| English             | `src/content/docs/en/`      | `/en/`      | `en`              |
| Simplified Chinese  | `src/content/docs/zh-cn/`   | `/zh-cn/`   | `zh-CN`           |
| Traditional Chinese | `src/content/docs/zh-hant/` | `/zh-hant/` | `zh-TW`           |

Give corresponding pages the same relative path in each language directory, such as `guides/example.mdx`. When a translation is missing, the site displays a translation notice and uses the Simplified Chinese version if available. English-only pages also serve as fallbacks. The sidebar follows the `guides/`, `reference/`, `schema/`, and `literature/` directories. Edit localized interface labels in `src/config/messages.ts` and result messages in `src/content/i18n/`.

Use `.mdx` to import React components into content. Interactive components such as `Counter` declare `"use client"` in their own module.

## Navigation

Same-tab page links use the App Router and a 180ms React view transition on supporting browsers. Links to sections scroll to their targets. The reduced-motion setting disables the route animation and smooth section scrolling. Browser Back and Forward restore the history entry and its scroll position with an immediate page change. To reproduce the difference, scroll on `/en/literature/smart-questions/`, choose Language Reference in the sidebar, then use Back and Forward. [Next.js view transitions](https://nextjs.org/docs/app/guides/view-transitions#browser-history-navigation)

## Legal

Copyright © 2026 Endfield Industries Human Resource Team.

The code of this website licensed under [Apache License, Version 2.0](https://www.apache.org/licenses/LICENSE-2.0).

The documentation content are licensed under [Creative Commons Attribution-ShareAlike 3.0 China Mainland](https://creativecommons.org/licenses/by-sa/3.0/cn/).

The `@eihrteam/xml` library is licensed under the [MIT license](https://github.com/EIHRTeam/xml/blob/main/LICENSE).

The Endfield Industries Human Resource Team (EIHRTeam) is a organisation formed by players; it has no financial ties or affiliation with Shanghai Hypergryph Network Technology Co., Ltd. or its associated entities (Hypergryph); it is not endorsed by Hypergryph, and its actions do not represent the views of Hypergryph.
