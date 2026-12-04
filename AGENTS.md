# Repository Guidelines

This repository contains EIHRTeam's internal documentation framework, built with Next.js, React, TypeScript, and Fumadocs.

## Project structure

`src/cli/` is the package entry point. Builders in `src/builder/` generate App Router entry points from `template/`. The reusable site lives in `src/runtime/`, `src/components/`, `src/styles/`, and `src/assets/`.

Edit interface labels in `src/config/messages.ts` and search messages in `src/content/i18n/`. The package smoke test in `tests/smoke.mjs` creates its own consumer site.

## Development commands

Run these commands from the repository root. CI uses Node.js 26.13.1 LTS and pnpm 12.26.0.

- `pnpm install --frozen-lockfile` installs the locked dependencies.
- `pnpm check:package` exercises the CLI and all three build targets in a temporary consumer project.
- `pnpm pack --pack-destination dist/release` creates an archive for testing in a separate documentation project.

## Code and content style

Use two-space indentation, `PascalCase` for React components, and `kebab-case` for utility filenames. Run `pnpm format` to apply Oxfmt.

## Verification

Run `pnpm typecheck`, `pnpm lint` (Oxlint), `pnpm format:check`, and `pnpm check:package`. Use `pnpm generate:schema` after changing the public configuration schema. For navigation or localization changes, use a consumer preview to check language switching, fallback notices, and search in the affected locales.

## Commits and pull requests

Use short, imperative subjects with a prefix from recent history, such as `docs: refine English copy` or `fix: restore sidebar links`. In pull requests, summarize changes, list verification steps, and link related issues when available. Include screenshots for visible layout changes.

## Agent instructions

For library, framework, SDK, API, CLI, or cloud service questions, use Context7. Start with `resolve-library-id` unless the question supplies an exact `/org/project` ID. Select the best match for the requested version, then pass the full question to `query-docs` and use the retrieved docs. For refactoring, new scripts, business logic debugging, code review, and general programming questions, work from the task and repository context.
