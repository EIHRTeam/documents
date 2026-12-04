"use client";

import { useEffect } from "react";

import { localeCookie, preferredLocale, type LanguageOption } from "./locale-detection";

export function BrowserRedirect({
  options,
  defaultLocale,
  destinations,
  detect,
  fixedHref,
}: {
  options: LanguageOption[];
  defaultLocale: string;
  destinations: Record<string, string>;
  detect: boolean;
  fixedHref?: string;
}) {
  useEffect(() => {
    const saved = document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith(localeCookie + "="))
      ?.split("=")[1];
    const locale = !detect
      ? defaultLocale
      : saved && Object.hasOwn(destinations, saved)
        ? saved
        : preferredLocale(navigator.languages, options, defaultLocale);
    const href = fixedHref ?? destinations[locale];
    if (href && new URL(href, location.href).pathname !== location.pathname) {
      location.replace(href + location.search + location.hash);
    }
  }, [options, defaultLocale, destinations, detect, fixedHref]);
  return null;
}
