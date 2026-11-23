import type { Metadata } from "next";

import { defaultLocale, docsHref, locales } from "@/config/site";

import { BrowserLocaleRedirect } from "./BrowserLocaleRedirect";

export const metadata: Metadata = { robots: { index: false }, icons: "/favicon.svg" };

export default function EntryPage() {
  const href = docsHref(defaultLocale);

  return (
    <main>
      <BrowserLocaleRedirect />
      <noscript>
        <meta httpEquiv="refresh" content={`0;url=${href}`} />
      </noscript>
      <a href={href}>{locales[defaultLocale].label}</a>
    </main>
  );
}
