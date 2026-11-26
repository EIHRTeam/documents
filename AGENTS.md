# Repository Guidelines

This repository hosts the SKLAND Wiki XML documentation site, built with Next.js, React, TypeScript, and Fumadocs.

## Project structure

`src/app/` contains App Router pages and route handlers. Shared components live in `src/components/`, routing and content helpers in `src/lib/`, styles in `src/styles/`, and images in `src/assets/`.

Localized docs live under `src/content/docs/{en,zh-cn,zh-hant}/`. Keep translations at matching relative paths, such as `guides/example.mdx`. Edit interface labels in `src/config/messages.ts` and search messages in `src/content/i18n/`.

## Development commands

Run these commands from the repository root. CI uses Node.js 26.13.1 LTS and pnpm 12.11.2.

- `pnpm install --frozen-lockfile` installs the locked dependencies.
- `pnpm dev` starts the site at `http://localhost:3000/`.
- `pnpm build` (or `pnpm build:spa`) exports the static site to `dist/`.
- `pnpm build:ssr` produces the standalone Node.js server in `.next-ssr/standalone/`.
- `pnpm build:worker` builds the Cloudflare Workers bundle. See the [README](README.md) for preview commands.

## Code and content style

Use two-space indentation, `PascalCase` for React components, and `kebab-case` for utility filenames and new docs slugs. Keep `title` and `description` in page front matter. Use `.mdx` for pages that import React components. Run `pnpm format` to apply Oxfmt. Its configuration excludes authored docs under `src/content/docs/`.

## Verification

Run `pnpm typecheck`, `pnpm lint` (Oxlint), and `pnpm format:check`. The repository has no automated test suite or coverage target. Preview changed pages locally and check links, headings, and code rendering. For navigation or localization changes, also check language switching, fallback notices, and search in the affected locales.

## Commits and pull requests

Use short, imperative subjects with a prefix from recent history, such as `docs: refine English copy` or `fix: restore sidebar links`. In pull requests, summarize changes, list verification steps, and link related issues when available. Include screenshots for visible layout changes.

## Agent instructions

For library, framework, SDK, API, CLI, or cloud service questions, use Context7. Start with `resolve-library-id` unless the question supplies an exact `/org/project` ID. Select the best match for the requested version, then pass the full question to `query-docs` and use the retrieved docs. For refactoring, new scripts, business logic debugging, code review, and general programming questions, work from the task and repository context.
