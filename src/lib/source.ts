import { defineI18n } from "fumadocs-core/i18n";
import { loader } from "fumadocs-core/source";
import { pageSchema } from "fumadocs-core/source/schema";
import { defineDocs } from "fumadocs-mdx/macro";
import { z } from "zod";

import { defaultLocale, docsHref, isLocale, localeCodes, type Locale } from "@/config/site";

const docs = defineDocs({
  dir: "src/content/docs",
  docs: {
    schema: pageSchema.extend({
      hero: z
        .object({
          title: z.string().optional(),
          tagline: z.string().optional(),
          actions: z.array(
            z.object({
              text: z.string(),
              link: z.string(),
              icon: z.literal("right-arrow").optional(),
              variant: z.enum(["primary", "secondary", "minimal"]).optional(),
            }),
          ),
        })
        .optional(),
    }),
  },
});

export const source = loader({
  baseUrl: "/",
  i18n: defineI18n({
    languages: localeCodes,
    defaultLanguage: defaultLocale,
    parser: "dir",
    hideLocale: "never",
  }),
  source: docs.toFumadocsSource(),
});

export function contentLocale(path: string): Locale {
  const locale = path.split("/", 1)[0];
  return isLocale(locale) ? locale : defaultLocale;
}

export function canonicalDocsPath(path: string) {
  if (!path.startsWith("/")) return;
  try {
    const [locale, ...slugs] = path.split("/").filter(Boolean).map(decodeURIComponent);
    if (isLocale(locale) && source.getPage(slugs, locale)) return docsHref(locale, slugs);
  } catch {
    // An invalid escape cannot match a document path.
  }
}
