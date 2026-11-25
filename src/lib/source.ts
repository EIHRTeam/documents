import { defineI18n } from "fumadocs-core/i18n";
import { loader } from "fumadocs-core/source";
import { pageSchema } from "fumadocs-core/source/schema";
import { defineDocs } from "fumadocs-mdx/macro";
import { z } from "zod";

import { defaultLocale, docsHref, isLocale, localeCodes, type Locale } from "@/config/site";

const docs = defineDocs({
  dir: "src/content/docs",
  docs: {
    postprocess: { includeProcessedMarkdown: { headingIds: false } },
    schema: pageSchema.extend({
      order: z.number().optional(),
      pageType: z.enum(["element", "api", "error", "guide", "glossary", "reference"]).optional(),
      elements: z.array(z.string()).optional(),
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

const docsSource = docs.toFumadocsSource();
const sourcePaths = new Set(docsSource.files.map(({ path }) => path.replace(/\.mdx?$/, "")));
// Keep English-only documents in the fallback catalog with their original content metadata.
const englishFallbacks = docsSource.files.flatMap((file) => {
  if (!file.path.startsWith("en/")) return [];
  const path = file.path.slice("en/".length);
  if (sourcePaths.has(`${defaultLocale}/${path}`.replace(/\.mdx?$/, ""))) return [];
  return [{ ...file, path, locale: defaultLocale }];
});

export const source = loader({
  baseUrl: "/",
  i18n: defineI18n({
    languages: localeCodes,
    defaultLanguage: defaultLocale,
    parser: "dir",
    hideLocale: "never",
  }),
  source: { ...docsSource, files: [...englishFallbacks, ...docsSource.files] },
});

export function contentLocale(path: string): Locale {
  const locale = path.split("/", 1)[0];
  return isLocale(locale) ? locale : defaultLocale;
}

export function canonicalDocsPath(path: string) {
  if (!path.startsWith("/")) return;
  try {
    const [locale, ...segments] = path.split("/").filter(Boolean).map(decodeURIComponent);
    const slugs =
      segments.length === 2 && segments[0] === "about" && segments[1] === "about"
        ? ["about"]
        : segments;
    if (isLocale(locale) && source.getPage(slugs, locale)) return docsHref(locale, slugs);
  } catch {
    // An invalid escape cannot match a document path.
  }
}
