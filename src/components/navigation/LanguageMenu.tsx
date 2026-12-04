"use client";

import Link from "next/link";

import { localeCookie } from "../../runtime/locale-detection";
import { CheckIcon, ChevronDownIcon, LanguagesIcon } from "lucide-react";

import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

interface LanguageOption {
  locale: string;
  href: string;
  label: string;
  lang: string;
  current: boolean;
}

export function LanguageMenu({
  label,
  options,
  cookiePath,
}: {
  label: string;
  options: LanguageOption[];
  cookiePath?: string;
}) {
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
              key={option.locale}
              label={option.label}
              render={
                <Link
                  href={option.href}
                  prefetch={cookiePath ? false : undefined}
                  onClick={
                    cookiePath
                      ? () => {
                          document.cookie = `${localeCookie}=${option.locale}; Path=${cookiePath}; SameSite=Lax`;
                        }
                      : undefined
                  }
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
