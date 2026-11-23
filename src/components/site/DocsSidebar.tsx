import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { SidebarGroup } from "@/components/navigation/SidebarGroup";
import { buttonVariants } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination";
import { Separator } from "@/components/ui/separator";
import { labels, paginationLabel } from "@/config/messages";
import type { Locale } from "@/config/site";
import type { getDocsNavigation } from "@/lib/docs-navigation";
import { cn } from "@/lib/utils";

import { MobileSidebar } from "./MobileSidebar";
import { SocialLinks } from "./SiteFrame";

type Navigation = ReturnType<typeof getDocsNavigation>;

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

export function DocsSidebar({
  locale,
  current,
  groups,
  about,
}: Pick<Navigation, "current" | "groups" | "about"> & { locale: Locale }) {
  return (
    <MobileSidebar label={labels[locale].nav}>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {groups
          .filter((group) => group.links.length > 0)
          .map(({ id, label, links }) => (
            <li key={id}>
              <SidebarGroup label={label} initialOpen storageKey={`docs-sidebar:${locale}/${id}`}>
                <ul className="m-0 ms-4 flex list-none flex-col gap-1 border-s border-sidebar-border ps-2">
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <SidebarLink href={href} label={label} current={current} />
                    </li>
                  ))}
                </ul>
              </SidebarGroup>
            </li>
          ))}
        {about && (
          <li>
            <SidebarLink {...about} current={current} />
          </li>
        )}
      </ul>
      <div className="mt-auto flex flex-col gap-2 pb-2 min-[50rem]:hidden">
        <Separator />
        <SocialLinks />
      </div>
    </MobileSidebar>
  );
}

export function DocsPagination({
  locale,
  previous,
  next,
}: Pick<Navigation, "previous" | "next"> & { locale: Locale }) {
  const strings = labels[locale];
  const links = [
    { rel: "prev", page: previous, text: strings.previous, Icon: ArrowLeftIcon },
    { rel: "next", page: next, text: strings.next, Icon: ArrowRightIcon },
  ] as const;

  if (!previous && !next) return null;

  return (
    <Pagination aria-label={paginationLabel(locale)} className="print:hidden">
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
