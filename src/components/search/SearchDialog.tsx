"use client";

import {
  useHighlightQuery,
  useStaticSearch,
  type SearchResultItem,
} from "fumadocs-core/search/client";
import { CornerDownRightIcon, FileTextIcon, SearchIcon, XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { DialogClose, DialogTrigger } from "@/components/ui/dialog";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import type { Locale } from "@/config/site";
import { scrollToSection } from "@/lib/section-navigation";

import { closeSidebar } from "@/components/site/MobileSidebar";

interface SearchLabels {
  search: string;
  cancel: string;
  ctrl: string;
  searching: string;
  empty: string;
  one: string;
  many: string;
  loadMore: string;
  error: string;
}

interface SearchSection {
  url: string;
  title: string;
  excerpt?: string;
}

interface SearchPage extends SearchSection {
  sections: Map<string, SearchSection>;
}

const pageSize = 5;

function groupResults(items: SearchResultItem[]) {
  const pages = new Map<string, SearchPage>();
  for (const item of items.flatMap((item) => (item.type === "table" ? item.rows : [item]))) {
    const [path, fragment] = item.url.split("#", 2);
    let page = pages.get(path);
    if (!page) {
      const slug = path.split("/").filter(Boolean).at(-1);
      page = { url: path, title: slug?.replaceAll("-", " ") ?? path, sections: new Map() };
      pages.set(path, page);
    }
    if (item.type === "page") {
      page.title = item.content;
      continue;
    }

    if (item.type === "text") page.excerpt ??= item.content;
    if (!fragment) continue;

    const current = page.sections.get(item.url);
    page.sections.set(item.url, {
      url: item.url,
      title:
        item.type === "heading" ? item.content : (current?.title ?? fragment.replaceAll("-", " ")),
      excerpt: item.type === "text" ? item.content : current?.excerpt,
    });
  }
  return [...pages.values()];
}

function SearchResult({
  result,
  section,
  query,
  onSelect,
}: {
  result: SearchSection;
  section?: boolean;
  query: string;
  onSelect: (url: string) => void;
}) {
  const Icon = section ? CornerDownRightIcon : FileTextIcon;
  const highlight = useHighlightQuery(query);
  return (
    <CommandItem value={result.url} onSelect={onSelect} className="items-start">
      <Icon className="mt-0.5 text-muted-foreground" aria-hidden="true" />
      <span ref={highlight} className="min-w-0 flex-1">
        <span className="block font-medium wrap-anywhere">{result.title}</span>
        {result.excerpt && (
          <span className="line-clamp-2 text-xs wrap-anywhere text-muted-foreground">
            {result.excerpt}
          </span>
        )}
      </span>
    </CommandItem>
  );
}

export function SearchDialog({ labels, locale }: { labels: SearchLabels; locale: Locale }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const input = useRef<HTMLInputElement>(null);
  const { data, error, onSearchChange } = useStaticSearch({
    from: "/search-index.json",
    locale,
    delayMs: 150,
  });
  const term = query.trim();
  const results = term && data?.query === term ? groupResults(data.items) : [];
  const status = !term
    ? ""
    : error
      ? labels.error
      : data?.query !== term
        ? labels.searching
        : results.length === 0
          ? labels.empty
          : results.length === 1
            ? labels.one
            : labels.many;

  function changeOpen(next: boolean) {
    if (next) closeSidebar();
    setOpen(next);
  }

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.platform));
    function shortcut(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== "k"
      )
        return;
      event.preventDefault();
      changeOpen(!open);
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [open]);

  function navigate(url: string) {
    setOpen(false);
    if (!scrollToSection(url)) router.push(url);
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={changeOpen}
      title={labels.search}
      description={null}
      initialFocus={input}
      className="top-[20dvh] flex max-h-[calc(80dvh-1rem)] flex-col gap-0 sm:max-w-xl"
      trigger={
        <DialogTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              className="max-lg:rounded-none max-lg:border-0 max-lg:bg-transparent! lg:w-full lg:max-w-80 lg:justify-start lg:gap-1.5 lg:px-2.5"
              aria-label={labels.search}
              aria-keyshortcuts="Control+K Meta+K"
            />
          }
        >
          <SearchIcon data-icon="inline-start" aria-hidden="true" />
          <span className="hidden lg:inline">{labels.search}</span>
          <KbdGroup className="ms-auto hidden lg:inline-flex" aria-hidden="true">
            <Kbd>{isMac ? "⌘" : labels.ctrl}</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </DialogTrigger>
      }
    >
      <DialogClose
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={labels.cancel}
            className="absolute end-2 top-2"
          />
        }
      >
        <XIcon aria-hidden="true" />
      </DialogClose>
      <Command shouldFilter={false} vimBindings={false} label={labels.search}>
        <div className="shrink-0 pe-9 pb-1">
          <CommandInput
            ref={input}
            placeholder={labels.search}
            value={query}
            onValueChange={(value) => {
              setQuery(value);
              onSearchChange(value.trim());
              setLimit(pageSize);
            }}
          />
        </div>
        <p
          role="status"
          className={status ? "px-3 pt-2 pb-1 text-xs text-muted-foreground" : "sr-only"}
        >
          {status
            .replaceAll("[COUNT]", String(results.length))
            .replaceAll("[SEARCH_TERM]", () => term)}
        </p>
        <CommandList label={labels.search} className="max-h-[60dvh]">
          {results.length > 0 && (
            <CommandGroup>
              {results.slice(0, limit).map((page) => (
                <div key={page.url}>
                  <SearchResult key={term} result={page} query={term} onSelect={navigate} />
                  {[...page.sections.values()].map((section) => (
                    <div key={section.url} className="ms-5">
                      <SearchResult
                        key={term}
                        result={section}
                        section
                        query={term}
                        onSelect={navigate}
                      />
                    </div>
                  ))}
                </div>
              ))}
              {results.length > limit && (
                <CommandItem value="load-more" onSelect={() => setLimit(limit + pageSize)}>
                  {labels.loadMore}
                </CommandItem>
              )}
            </CommandGroup>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
