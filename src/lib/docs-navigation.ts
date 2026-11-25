import { labels } from "@/config/messages";
import { docsHref, type Locale } from "@/config/site";
import { source } from "./source";

const sectionOrder = [
  "guides",
  "elements",
  "package",
  "lsp",
  "errors",
  "mapping",
  "schema",
  "glossary",
  "changelog",
  "literature",
] as const;

export function getDocsNavigation(locale: Locale, slugs: string[]) {
  const current = docsHref(locale, slugs);
  const pages = source.getPages(locale);
  const groups = sectionOrder.map((id) => ({
    id,
    label: labels[locale][id],
    links: pages
      .filter((page) => page.slugs[0] === id)
      .toSorted((a, b) => {
        const orderA = a.data.order ?? Number.MAX_SAFE_INTEGER;
        const orderB = b.data.order ?? Number.MAX_SAFE_INTEGER;
        if (orderA !== orderB) return orderA - orderB;
        return a.slugs.join("/").localeCompare(b.slugs.join("/"));
      })
      .map((page) => ({
        href: docsHref(locale, page.slugs),
        label: page.data.title,
      })),
  }));
  const about = source.getPage(["about"], locale)
    ? { href: docsHref(locale, ["about"]), label: labels[locale].about }
    : undefined;
  const links = groups.flatMap((group) => group.links);
  if (about) links.push(about);
  const index = links.findIndex(({ href }) => href === current);

  return {
    current,
    groups,
    about,
    previous: index > 0 ? links[index - 1] : undefined,
    next: index >= 0 ? links[index + 1] : undefined,
  };
}
