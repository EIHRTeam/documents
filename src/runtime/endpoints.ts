import { defineI18n } from "fumadocs-core/i18n";
import { createI18nSearchAPI } from "fumadocs-core/search/server";

import { logicalPath, markdownHref, pageHref } from "../routing/paths.mjs";
import type { Site } from "./types";

export function searchIndex(site: Site) {
  const { config } = site;
  return createI18nSearchAPI("advanced", {
    i18n: defineI18n({
      languages: Object.keys(config.i18n.locales),
      defaultLanguage: config.i18n.defaultLocale,
    }),
    indexes: () =>
      site.pages.map((route) => {
        const page = site.document(route);
        const href = pageHref(config, route.locale, route.path);
        return {
          id: href,
          url: href,
          locale: route.locale,
          title: page.title,
          description: page.description,
          structuredData: page.structuredData,
        };
      }),
  }).staticGET;
}

export function createMarkdownEndpoint(site: Site) {
  const routes = new Map(
    site.pages.map((page) => [markdownHref(site.config, page.locale, page.path), page]),
  );
  return {
    params: () =>
      [...routes.keys()].map((href) => ({
        slug: href.split("/").filter(Boolean).slice(1).map(decodeURIComponent),
      })),
    async get(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
      const slug = (await params).slug.map(encodeURIComponent);
      const path = logicalPath("/markdown/" + slug.join("/"));
      const route = routes.get(path);
      if (!route) return new Response(null, { status: 404 });
      const page = site.document(route);
      return new Response(`\uFEFF# ${page.title}\n\n${await page.getText("processed")}`, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    },
  };
}
