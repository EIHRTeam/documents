# SKLAND XML Docs

## Development

```sh
pnpm install
pnpm astro dev --background
```

Open <http://localhost:4321/>. Use `pnpm astro dev status`, `pnpm astro dev logs`, and `pnpm astro dev stop` to manage the background server.

Run `pnpm build` to generate the static site in `dist/` and `pnpm preview` to preview it locally.

## Documentation structure

| Language            | Content directory           | URL prefix  | HTML language tag |
| ------------------- | --------------------------- | ----------- | ----------------- |
| English             | `src/content/docs/en/`      | `/en/`      | `en`              |
| Simplified Chinese  | `src/content/docs/zh-cn/`   | `/zh-cn/`   | `zh-CN`           |
| Traditional Chinese | `src/content/docs/zh-hant/` | `/zh-hant/` | `zh-TW`           |

The site root opens the English homepage. Starlight serves English content with a notice when a translation is missing. The `zh-TW` language tag selects Starlight's built-in Traditional Chinese interface while the URL uses `/zh-hant/`.

Give corresponding pages the same relative path in each language folder, such as `guides/example.mdx`. The language menu uses that path to open the equivalent page in the selected language. Starlight builds the Guides and Reference sidebar groups from the `guides/` and `reference/` directories.

Starlight supplies the interface translations. To override a label, add it to a JSON dictionary in `src/content/i18n/` named for the HTML language tag, such as `zh-TW.json`. The scaffold includes `en.json` as a starting point for overrides and uses Starlight's English defaults.

## React components

Keep shared React components in `src/components/`. Use `.mdx` when a documentation page needs to import a component. Add `client:load` to hydrate an interactive example as the page loads, as shown in the three Getting Started pages.

`astro.config.mjs` enables the experimental Oxc React Compiler through `@astrojs/react`. It compiles eligible React components for the browser.
