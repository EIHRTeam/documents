"use client";

import { TOCProvider, TOCScrollArea } from "@fumadocs/base-ui/components/toc";
import { TOCItem, TOCItems } from "@fumadocs/base-ui/components/toc/default";
import type { TOCItemType } from "fumadocs-core/toc";
import { ChevronDownIcon, TextIcon } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

interface TocProps {
  items: TOCItemType[];
  label: string;
  overview: string;
}

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(listener: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

function prefersReducedMotion() {
  return window.matchMedia(motionQuery).matches;
}

function MobileToc({ items, label, overview }: TocProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#_top");

  useEffect(() => {
    let frame = 0;
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (window.innerWidth >= 1280) return;
        const offset =
          (document.querySelector(".site-mobile-toc-bar")?.getBoundingClientRect().bottom ?? 0) +
          32;
        const match = items.findLast(({ url }) => {
          const heading = document.getElementById(url.slice(1));
          return heading && heading.getBoundingClientRect().top <= offset;
        });
        let fragment = location.hash;
        try {
          fragment = decodeURIComponent(fragment);
        } catch {
          // A malformed fragment cannot match a generated heading.
        }
        setActive(match?.url ?? (items.some(({ url }) => url === fragment) ? fragment : "#_top"));
      });
    }

    const events = ["scroll", "resize", "hashchange"] as const;
    for (const event of events) window.addEventListener(event, update, { passive: true });
    update();
    return () => {
      for (const event of events) window.removeEventListener(event, update);
      cancelAnimationFrame(frame);
    };
  }, [items]);
  const links = [{ url: "#_top", depth: 2, title: overview }, ...items];

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="site-mobile-toc">
      <div className="site-mobile-toc-bar">
        <CollapsibleTrigger render={<Button variant="outline" size="sm" className="group" />}>
          {label}
          <ChevronDownIcon
            data-icon="inline-end"
            className="group-aria-expanded:rotate-180 motion-safe:transition-transform"
            aria-hidden="true"
          />
        </CollapsibleTrigger>
        <span className="min-w-0 truncate text-xs text-muted-foreground" aria-hidden="true">
          {links.find(({ url }) => url === active)?.title ?? overview}
        </span>
      </div>
      <CollapsibleContent
        inert={!open}
        className="overflow-hidden motion-safe:h-(--collapsible-panel-height) motion-safe:transition-[height] motion-safe:duration-180 motion-safe:ease-in-out motion-safe:data-ending-style:h-0 motion-safe:data-starting-style:h-0"
      >
        <nav
          aria-label={label}
          className="max-h-[70dvh] overflow-y-auto overscroll-contain border-t border-border px-4 py-1"
        >
          <ul className="m-0 flex list-none flex-col p-0">
            {links.map(({ url, title, depth }) => {
              const current = url === active;
              return (
                <li
                  key={url}
                  className={depth > 2 ? "border-s border-border ps-1" : undefined}
                  style={depth > 2 ? { marginInlineStart: `${(depth - 2) * 0.5}rem` } : undefined}
                >
                  <a
                    href={url}
                    aria-current={current ? "location" : undefined}
                    data-slot="button"
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "sm" }),
                      "h-auto min-h-7 w-full justify-start wrap-anywhere py-1 text-start whitespace-normal",
                      current ? "bg-accent text-accent-foreground" : "text-muted-foreground",
                    )}
                    onClick={() => {
                      setActive(url);
                      setOpen(false);
                    }}
                  >
                    {title}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function TableOfContents({ items, label, overview }: TocProps) {
  const reducedMotion = useSyncExternalStore(subscribeToMotion, prefersReducedMotion, () => false);
  return (
    <TOCProvider toc={items}>
      <MobileToc items={items} label={label} overview={overview} />
      {items.length > 0 && (
        <nav aria-label={label} className="site-desktop-toc">
          <h2 className="inline-flex items-center gap-1.5 text-sm text-fd-muted-foreground">
            <TextIcon className="size-4" aria-hidden="true" />
            {label}
          </h2>
          <TOCScrollArea className="ms-px">
            <TOCItems>
              {items.map((item) => (
                <TOCItem key={item.url} item={item} autoScroll={!reducedMotion} />
              ))}
            </TOCItems>
          </TOCScrollArea>
        </nav>
      )}
    </TOCProvider>
  );
}
