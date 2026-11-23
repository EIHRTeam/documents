import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { defaultLocale, docsHref, locales } from "@/config/site";
import { acceptLanguageLocale } from "@/lib/browser-locale";

import { BrowserLocaleRedirect } from "./BrowserLocaleRedirect";

export const metadata: Metadata = { robots: { index: false }, icons: "/favicon.svg" };

export default async function EntryPage() {
  if (process.env.DOCS_BUILD_TARGET === "worker") {
    const language = (await headers()).get("accept-language");
    redirect(docsHref(acceptLanguageLocale(language)));
  }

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
