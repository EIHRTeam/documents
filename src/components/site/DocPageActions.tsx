"use client";

import { ArrowUpRightIcon, ChevronDownIcon, DownloadIcon } from "lucide-react";
import { useState } from "react";

import chatgptLogo from "../../assets/chatgpt.svg";
import claudeLogo from "../../assets/claude.svg";
import markdownLogo from "../../assets/markdown.svg";
import { Button, buttonVariants } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import type { InterfaceLabels } from "../../config/messages";

export function DocPageActions({
  markdownHref,
  filename,
  strings,
  ai,
}: {
  markdownHref: string;
  filename: string;
  strings: InterfaceLabels["pageActions"];
  ai: boolean;
}) {
  const [origin, setOrigin] = useState("");
  const prompt = `Read ${origin}${markdownHref} and answer questions about the content.`;
  const links = [
    { label: strings.markdown, href: markdownHref, logo: markdownLogo },
    ...(ai
      ? [
          {
            label: strings.chatgpt,
            href: `https://chatgpt.com/?${new URLSearchParams({ prompt, hints: "search" })}`,
            logo: chatgptLogo,
          },
          {
            label: strings.claude,
            href: `https://claude.ai/new?${new URLSearchParams({ q: prompt })}`,
            logo: claudeLogo,
          },
        ]
      : []),
  ];

  return (
    <div
      className="ms-auto inline-flex shrink-0 print:hidden"
      role="group"
      aria-label={strings.label}
    >
      <a
        className={buttonVariants({
          variant: "outline",
          className: "relative rounded-e-none focus-visible:z-10",
        })}
        href={markdownHref}
        download={filename}
      >
        <DownloadIcon aria-hidden="true" />
        {strings.download}
      </a>
      <DropdownMenu
        onOpenChange={(open) => {
          if (open) setOrigin(window.location.origin);
        }}
      >
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              className="relative -ms-px rounded-s-none focus-visible:z-10"
              aria-label={strings.more}
            />
          }
        >
          <ChevronDownIcon aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-max min-w-44 print:hidden">
          {links.map(({ label, href, logo }) => (
            <DropdownMenuLinkItem
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              closeOnClick
              className="gap-2 px-2"
            >
              <span
                className="size-4 shrink-0 bg-current"
                style={{ mask: `url("${logo.src}") center / contain no-repeat` }}
                aria-hidden="true"
              />
              <span>{label}</span>
              <ArrowUpRightIcon
                className="ms-auto size-3.5 text-muted-foreground"
                aria-hidden="true"
              />
            </DropdownMenuLinkItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
