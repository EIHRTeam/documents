import { CornerDownRightIcon, FileTextIcon, SearchIcon, XIcon } from "lucide-react";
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
import { scrollToSection } from "@/lib/section-navigation";

import { searchPages, type SearchSection } from "./pagefind";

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

type SearchResponse = Awaited<ReturnType<typeof searchPages>>;
type SearchState = { term: string; response?: SearchResponse };
const pageSize = 5;

function SearchResult({
  result,
  section,
  onSelect,
}: {
  result: SearchSection;
  section?: boolean;
  onSelect: (url: string) => void;
}) {
  const Icon = section ? CornerDownRightIcon : FileTextIcon;
  return (
    <CommandItem value={result.url} onSelect={onSelect} className="items-start">
      <Icon className="mt-0.5 text-muted-foreground" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block font-medium wrap-anywhere">{result.title}</span>
        {/* Pagefind escapes indexed text and emits only the match highlighting markup. */}
        <span
          className="line-clamp-2 text-xs wrap-anywhere text-muted-foreground [&_mark]:rounded-xs [&_mark]:bg-primary [&_mark]:text-primary-foreground"
          dangerouslySetInnerHTML={{ __html: result.excerpt }}
        />
      </span>
    </CommandItem>
  );
}

export function SearchDialog({
  labels,
  devWarning,
}: {
  labels: SearchLabels;
  devWarning?: string;
}) {
  const [open, setOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const [state, setState] = useState<SearchState>();
  const input = useRef<HTMLInputElement>(null);
  const term = query.trim();
  const response = state?.term === term ? state.response : undefined;
  const status = !term
    ? ""
    : state?.term !== term
      ? labels.searching
      : !response
        ? labels.error
        : response.count === 0
          ? labels.empty
          : response.count === 1
            ? labels.one
            : labels.many;

  function changeOpen(next: boolean) {
    if (next) {
      const sidebar = document.getElementById("starlight__sidebar");
      if (sidebar?.matches(":popover-open")) sidebar.hidePopover();
    }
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

  useEffect(() => {
    if (!open || !term || devWarning) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const response = await searchPages(term, limit);
        if (!cancelled) setState({ term, response });
      } catch {
        if (!cancelled) setState({ term });
      }
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [devWarning, limit, open, term]);

  function navigate(url: string) {
    setOpen(false);
    if (!scrollToSection(url)) window.location.assign(url);
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={changeOpen}
      title={labels.search}
      description={null}
      initialFocus={devWarning ? undefined : input}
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
      {devWarning ? (
        <p className="p-4 pe-11 whitespace-pre-line text-muted-foreground">{devWarning}</p>
      ) : (
        <Command shouldFilter={false} vimBindings={false} label={labels.search}>
          <div className="shrink-0 pe-9 pb-1">
            <CommandInput
              ref={input}
              placeholder={labels.search}
              value={query}
              onValueChange={(value) => {
                setQuery(value);
                setLimit(pageSize);
              }}
            />
          </div>
          <p
            role="status"
            className={status ? "px-3 pt-2 pb-1 text-xs text-muted-foreground" : "sr-only"}
          >
            {status
              .replaceAll("[COUNT]", String(response?.count ?? 0))
              .replaceAll("[SEARCH_TERM]", () => term)}
          </p>
          <CommandList label={labels.search} className="max-h-[60dvh]">
            {response && response.pages.length > 0 && (
              <CommandGroup>
                {response.pages.map((page) => (
                  <div key={page.url}>
                    <SearchResult
                      result={{ ...page, title: page.meta.title ?? page.url }}
                      onSelect={navigate}
                    />
                    {page.sub_results
                      .filter(({ url }) => url !== page.url && url !== `${page.url}#_top`)
                      .map((section) => (
                        <div key={section.url} className="ms-5">
                          <SearchResult result={section} section onSelect={navigate} />
                        </div>
                      ))}
                  </div>
                ))}
                {response.count > response.pages.length && (
                  <CommandItem value="load-more" onSelect={() => setLimit(limit + pageSize)}>
                    {labels.loadMore}
                  </CommandItem>
                )}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      )}
    </CommandDialog>
  );
}
