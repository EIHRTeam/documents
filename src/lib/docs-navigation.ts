import { labels } from "@/config/messages";
import { docsHref, type Locale } from "@/config/site";
import { source } from "./source";

export function getDocsNavigation(locale: Locale, slugs: string[]) {
  const current = docsHref(locale, slugs);
  const pages = source.getPages(locale);
  const groups = (["guides", "reference", "literature"] as const).map((id) => ({
    id,
    label: labels[locale][id],
    links: pages
      .filter((page) => page.slugs[0] === id)
      .map((page) => ({
        href: docsHref(locale, page.slugs),
        label: page.data.title,
      })),
  }));
  const links = groups.flatMap((group) => group.links);
  const index = links.findIndex(({ href }) => href === current);

  return {
    current,
    groups,
    previous: index > 0 ? links[index - 1] : undefined,
    next: index >= 0 ? links[index + 1] : undefined,
  };
}
