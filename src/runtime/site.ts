import type { MDXComponents } from "mdx/types";

import { createReferences } from "../routing/references.mjs";
import type { Config, Document, Localized, Manifest, PageRoute, Site } from "./types";

export function translate(
  config: Config,
  text: Localized | undefined,
  locale: string,
): string | undefined {
  if (typeof text === "string" || !text) return text;
  for (const code of [
    locale,
    ...(config.i18n.locales[locale]?.fallback ?? []),
    config.i18n.defaultLocale,
  ]) {
    if (Object.hasOwn(text, code)) return text[code];
  }
  return Object.values(text)[0];
}

export function createSite(
  config: Config,
  manifest: Manifest,
  documents: { getPage(path: string): Document | undefined },
  components: MDXComponents,
): Site {
  const index = new Map(manifest.routes.map((route) => [route.locale + ":" + route.path, route]));
  const pages = manifest.routes.filter((route) => route.kind === "page");
  const route = (locale: string, path: string) => index.get(locale + ":" + path);
  return {
    config,
    manifest,
    pages,
    components,
    route,
    page(locale, path) {
      const record = route(locale, path);
      if (record?.kind === "alias") {
        const canonical = route(locale, record.destination);
        if (canonical?.kind === "page") return canonical;
      }
      if (record?.kind === "page") return record;
    },
    document(record: PageRoute) {
      const result = documents.getPage(record.source);
      if (!result) throw new Error(`Compiled document '${record.source}' is missing.`);
      return result;
    },
    relativeLink: createReferences(config, manifest),
  };
}
