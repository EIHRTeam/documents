import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { SidebarGroup } from "../navigation/SidebarGroup";
import { buttonVariants } from "../ui/button";
import { Pagination, PaginationContent, PaginationItem } from "../ui/pagination";
import { Separator } from "../ui/separator";
import { builtinLocale, getInterfaceLabels, paginationLabel } from "../../config/messages";
import type { Site } from "../../runtime/types";
import type { getNavigation, NavItem } from "../../navigation/sidebar";
import { cn } from "../../lib/utils";

import { MobileSidebar } from "./MobileSidebar";
import { SocialLinks } from "./SiteFrame";

type Navigation = ReturnType<typeof getNavigation>;

function SidebarLink({ href, label, current }: { href: string; label: string; current: string }) {
  return (
    <Link
      href={href}
      aria-current={href === current ? "page" : undefined}
      data-slot="button"
      className={cn(
        buttonVariants({ variant: "sidebar" }),
        "h-auto min-h-8 w-full justify-start py-1.5 text-start whitespace-normal",
      )}
    >
      <span className="min-w-0 wrap-anywhere">{label}</span>
    </Link>
  );
}

function SidebarItems({
  items,
  current,
  storageKey,
}: {
  items: NavItem[];
  current: string;
  storageKey: string;
}) {
  return items.map((item, index) => {
    const key = `${storageKey}/${index}`;
    switch (item.type) {
      case "link":
        return (
          <li key={key}>
            <SidebarLink {...item} current={current} />
          </li>
        );
      case "external":
        return (
          <li key={key}>
            <a href={item.href} className={buttonVariants({ variant: "sidebar" })}>
              {item.label}
            </a>
          </li>
        );
      case "label":
        return (
          <li key={key} className="px-3 pt-2 text-xs font-semibold text-muted-foreground">
            {item.label}
          </li>
        );
      case "separator":
        return (
          <li key={key}>
            <Separator />
          </li>
        );
      case "group":
        return (
          <li key={key}>
            <SidebarGroup label={item.label} initialOpen={!item.collapsed} storageKey={key}>
              <ul className="m-0 ms-4 flex list-none flex-col gap-1 border-s border-sidebar-border ps-2">
                <SidebarItems items={item.items} current={current} storageKey={key} />
              </ul>
            </SidebarGroup>
          </li>
        );
    }
  });
}

export function DocsSidebar({
  locale,
  site,
  current,
  items,
}: Pick<Navigation, "current" | "items"> & { locale: string; site: Site }) {
  const storageKey = `docs-sidebar:${site.config.site.basePath}/${locale}`;
  return (
    <MobileSidebar label={getInterfaceLabels(site.config, locale).nav}>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        <SidebarItems items={items} current={current} storageKey={storageKey} />
      </ul>
      {!!site.config.social?.length && (
        <div className="mt-auto flex flex-col gap-2 pb-2 min-[50rem]:hidden">
          <Separator />
          <SocialLinks site={site} locale={locale} />
        </div>
      )}
    </MobileSidebar>
  );
}

export function DocsPagination({
  locale,
  site,
  previous,
  next,
}: Pick<Navigation, "previous" | "next"> & { locale: string; site: Site }) {
  const strings = getInterfaceLabels(site.config, locale);
  const links = [
    { rel: "prev", page: previous, text: strings.previous, Icon: ArrowLeftIcon },
    { rel: "next", page: next, text: strings.next, Icon: ArrowRightIcon },
  ] as const;

  if (!previous && !next) return null;

  return (
    <Pagination
      aria-label={paginationLabel(builtinLocale(locale, site.config.i18n.defaultLocale))}
      className="print:hidden"
    >
      <PaginationContent className="m-0 grid w-full list-none gap-2 p-0 min-[35rem]:grid-cols-2">
        {links.map(
          ({ rel, page, text, Icon }) =>
            page && (
              <PaginationItem
                key={rel}
                className={rel === "next" ? "min-[35rem]:col-start-2" : undefined}
              >
                <Link
                  href={page.href}
                  rel={rel}
                  data-slot="button"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-auto min-h-8 w-full gap-2 py-2 whitespace-normal",
                    rel === "next"
                      ? "flex-row-reverse justify-start text-end"
                      : "justify-start text-start",
                  )}
                >
                  <Icon
                    data-icon={rel === "next" ? "inline-end" : "inline-start"}
                    aria-hidden="true"
                  />
                  <span className="flex min-w-0 flex-col gap-0.5 wrap-anywhere">
                    <span className="text-xs text-muted-foreground">{text}</span>
                    <span>{page.label}</span>
                  </span>
                </Link>
              </PaginationItem>
            ),
        )}
      </PaginationContent>
    </Pagination>
  );
}
