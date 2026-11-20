import type { StarlightRouteData } from "@astrojs/starlight/route-data";
import { ChevronDownIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

type TocItem = NonNullable<StarlightRouteData["toc"]>["items"][number];

interface TocProps {
  items: TocItem[];
  label: string;
  hasSidebar: boolean;
}

function flatten(items: TocItem[]): TocItem[] {
  return items.flatMap((item) => [item, ...flatten(item.children)]);
}

function TocLinks({
  items,
  active,
  onNavigate,
}: {
  items: TocItem[];
  active: string | undefined;
  onNavigate: (slug: string) => void;
}) {
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {items.map(({ slug, text, children }) => (
        <li key={slug}>
          <a
            href={`#${encodeURIComponent(slug)}`}
            aria-current={active === slug ? "location" : undefined}
            data-slot="button"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "h-auto min-h-7 w-full justify-start py-1 text-start whitespace-normal wrap-anywhere",
              active === slug ? "bg-accent text-accent-foreground" : "text-muted-foreground",
            )}
            onClick={() => onNavigate(slug)}
          >
            {text}
          </a>
          {children.length > 0 && (
            <div className="ms-2 border-s border-border ps-1">
              <TocLinks items={children} active={active} onNavigate={onNavigate} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function TableOfContents({ items, label, hasSidebar }: TocProps) {
  const [active, setActive] = useState(items[0]?.slug);
  const [open, setOpen] = useState(false);
  const mobileBar = useRef<HTMLDivElement>(null);
  const flatItems = flatten(items);
  const current = flatItems.find((item) => item.slug === active);

  useEffect(() => {
    const headings = flatten(items).flatMap(({ slug }) => {
      const element = document.getElementById(slug);
      return element ? [{ slug, element }] : [];
    });
    const header = document.querySelector("body header");
    let frame = 0;

    const getHashHeading = () =>
      headings.find(({ slug }) => location.hash === `#${encodeURIComponent(slug)}`);
    function trackScroll() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const root = document.documentElement;
        const offset =
          (header?.getBoundingClientRect().bottom ?? 0) +
          (mobileBar.current?.offsetHeight ?? 0) +
          32;
        const first = headings[0];
        const nearest =
          root.scrollHeight <= root.clientHeight
            ? (getHashHeading() ?? first)
            : (headings.findLast(({ element }) => element.getBoundingClientRect().top <= offset) ??
              first);
        setActive(nearest?.slug);
      });
    }

    function trackHash() {
      const heading = getHashHeading();
      if (heading) setActive(heading.slug);
      else trackScroll();
    }

    trackHash();
    window.addEventListener("hashchange", trackHash);
    window.addEventListener("scroll", trackScroll, { passive: true });
    window.addEventListener("resize", trackScroll);
    return () => {
      window.removeEventListener("hashchange", trackHash);
      window.removeEventListener("scroll", trackScroll);
      window.removeEventListener("resize", trackScroll);
      cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <>
      <nav
        aria-label={label}
        className="hidden w-(--sl-sidebar-width) max-w-[25vw] px-(--sl-sidebar-pad-x) py-3 min-[72rem]:block"
      >
        <h2 className="mb-1 px-2 text-sm font-medium">{label}</h2>
        <TocLinks items={items} active={active} onNavigate={setActive} />
      </nav>
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className={cn(
          "fixed inset-x-0 top-(--sl-nav-height) z-(--sl-z-index-toc) border-b border-border bg-background min-[72rem]:hidden",
          hasSidebar && "min-[50rem]:start-(--sl-sidebar-width)",
        )}
      >
        <div
          ref={mobileBar}
          className="flex h-(--sl-mobile-toc-height) items-center gap-2 px-(--sl-content-pad-x)"
        >
          <CollapsibleTrigger render={<Button variant="outline" size="sm" className="group" />}>
            {label}
            <ChevronDownIcon
              data-icon="inline-end"
              className="group-aria-expanded:rotate-180 motion-safe:transition-transform"
              aria-hidden="true"
            />
          </CollapsibleTrigger>
          <span className="min-w-0 truncate text-xs text-muted-foreground" aria-hidden="true">
            {current?.text}
          </span>
        </div>
        <CollapsibleContent
          inert={!open}
          className="overflow-hidden motion-safe:h-(--collapsible-panel-height) motion-safe:transition-[height] motion-safe:duration-180 motion-safe:ease-in-out motion-safe:data-ending-style:h-0 motion-safe:data-starting-style:h-0"
        >
          <nav
            aria-label={label}
            className="max-h-[70dvh] overflow-y-auto overscroll-contain border-t border-border px-(--sl-content-pad-x) py-1"
          >
            <TocLinks
              items={items}
              active={active}
              onNavigate={(slug) => {
                setActive(slug);
                setOpen(false);
              }}
            />
          </nav>
        </CollapsibleContent>
      </Collapsible>
    </>
  );
}
