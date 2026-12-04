import { containsPath, logicalPath, pageHref } from "../routing/paths.mjs";
import { translate } from "../runtime/site";
import type { PageRoute, SidebarItem, Site } from "../runtime/types";

type NavLink = { type: "link"; href: string; label: string };
export type NavItem =
  | NavLink
  | { type: "external"; href: string; label: string }
  | { type: "group"; label: string; collapsed: boolean; items: NavItem[] }
  | { type: "separator" }
  | { type: "label"; label: string };

export function getNavigation(site: Site, current: PageRoute) {
  const { config, pages } = site;
  const { locale } = current;
  const defaultSidebar = config.navigation?.sidebar;
  const scoped = Object.entries(config.navigation?.sidebars ?? {})
    .map(([prefix, sidebar]) => [logicalPath(prefix), sidebar] as const)
    .filter(([prefix]) => containsPath(prefix, current.path))
    .sort(([a], [b]) => b.length - a.length)[0]?.[1];
  const sidebar = scoped ?? defaultSidebar;
  const mode = sidebar?.mode ?? "auto";
  const visible = pages.filter(
    (page) => page.locale === locale && !page.hidden && page.path !== "/",
  );
  const comparePages = (a: PageRoute, b: PageRoute) =>
    (a.order ?? Infinity) - (b.order ?? Infinity) || a.id.localeCompare(b.id, "en");
  const seen = new Set<string>();
  const link = (page: PageRoute, label = page.title): NavLink => ({
    type: "link",
    href: pageHref(config, locale, page.path),
    label,
  });

  function directory(directoryPath: string): NavItem[] {
    const prefix = directoryPath.replace(/^\.\//, "").replace(/^\.$|\/$/g, "");
    const dir = prefix ? prefix + "/" : "";
    const descendants = visible.filter((page) => !seen.has(page.id) && page.id.startsWith(dir));
    const children = new Map<string, PageRoute[]>();
    for (const page of descendants) {
      const first = page.id.slice(dir.length).split("/")[0];
      if (!children.has(first)) children.set(first, []);
      children.get(first)?.push(page);
    }
    return [...children.values()]
      .map((group) => group.sort(comparePages))
      .sort(([a], [b]) => comparePages(a, b))
      .flatMap((group): NavItem[] => {
        const first = group[0].id.slice(dir.length).split("/")[0];
        if (group.length === 1 && group[0].id === dir + first) {
          seen.add(group[0].id);
          return [link(group[0])];
        }
        const index = group.find((page) => page.id === dir + first + "/index");
        const items = directory(dir + first);
        return items.length
          ? [{ type: "group", label: index?.title ?? first, items, collapsed: false }]
          : [];
      });
  }

  function manual(items: SidebarItem[]): NavItem[] {
    return items.flatMap((item): NavItem[] => {
      if (item.hidden) return [];
      if (item.type === "separator") return [{ type: "separator" }];
      const label = translate(config, item.label, locale);
      switch (item.type) {
        case "label":
          return [{ type: "label", label: label ?? "" }];
        case "external":
          return [{ type: "external", href: item.href, label: label ?? item.href }];
        case "directory": {
          const items = directory(item.directory);
          return label && items.length
            ? [{ type: "group", label, items, collapsed: false }]
            : items;
        }
        case "group": {
          const items = manual(item.items);
          return items.length
            ? [{ type: "group", label: label ?? "", items, collapsed: item.collapsed ?? false }]
            : [];
        }
        case "link": {
          const page = site.page(locale, logicalPath(item.href));
          if (!page || page.hidden || seen.has(page.id)) return [];
          seen.add(page.id);
          return [link(page, label)];
        }
      }
    });
  }

  const items = mode === "auto" ? [] : manual(sidebar?.items ?? []);
  if (mode !== "manual") items.push(...directory(sidebar?.directory ?? "."));
  const flatten = (nodes: NavItem[]): NavLink[] =>
    nodes.flatMap((node) =>
      node.type === "link" ? [node] : node.type === "group" ? flatten(node.items) : [],
    );
  const links = flatten(items);
  const href = pageHref(config, locale, current.path);
  const index = links.findIndex((item) => item.href === href);
  return {
    items,
    current: href,
    previous: index > 0 ? links[index - 1] : undefined,
    next: index >= 0 ? links[index + 1] : undefined,
  };
}
