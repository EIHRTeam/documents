"use client";

import { useEffect } from "react";

import { docsHref } from "@/config/site";
import { browserLocale } from "@/lib/browser-locale";

export function BrowserLocaleRedirect() {
  useEffect(() => {
    const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
    const { search, hash } = window.location;
    window.location.replace(`${docsHref(browserLocale(languages))}${search}${hash}`);
  }, []);

  return null;
}
