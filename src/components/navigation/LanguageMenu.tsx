"use client";

import Link from "next/link";
import { CheckIcon, ChevronDownIcon, LanguagesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface LanguageOption {
  href: string;
  label: string;
  lang: string;
  current: boolean;
}

export function LanguageMenu({ label, options }: { label: string; options: LanguageOption[] }) {
  const current = options.find((option) => option.current);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" aria-label={label} />}>
        <LanguagesIcon data-icon="inline-start" aria-hidden="true" />
        <span className="hidden min-[50rem]:inline" lang={current?.lang}>
          {current?.label}
        </span>
        <ChevronDownIcon
          data-icon="inline-end"
          className="hidden min-[50rem]:inline"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          {options.map((option) => (
            <DropdownMenuItem
              key={option.lang}
              label={option.label}
              render={
                <Link
                  href={option.href}
                  hrefLang={option.lang}
                  lang={option.lang}
                  aria-current={option.current ? "page" : undefined}
                />
              }
            >
              {option.label}
              {option.current && <CheckIcon className="ms-auto" aria-hidden="true" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
