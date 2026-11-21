import { createFromSource } from "fumadocs-core/search/server";

import { docsHref, isLocale } from "@/config/site";
import { source } from "@/lib/source";

export const dynamic = "force-static";

const search = createFromSource(source, {
  buildIndex(page) {
    if (!page.locale || !isLocale(page.locale)) {
      throw new Error(`Missing locale for search page ${page.path}.`);
    }
    const url = docsHref(page.locale, page.slugs);
    return {
      id: url,
      url,
      title: page.data.title,
      description: page.data.description,
      structuredData: page.data.structuredData,
    };
  },
});

export const { staticGET: GET } = search;
