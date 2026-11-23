import type { Metadata } from "next";
import type { ReactNode } from "react";
import "katex/dist/katex.css";

import { RouteTransition } from "@/components/site/RouteTransition";
import { defaultLocale, isLocale, localeCodes, locales } from "@/config/site";

import "@/styles/global.css";
import "@/styles/page-transitions.css";

export const dynamicParams = false;
export const metadata: Metadata = { icons: "/favicon.svg" };

export function generateStaticParams() {
  return localeCodes.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const language = isLocale(locale) ? locale : defaultLocale;

  return (
    <html lang={locales[language].lang} data-theme="dark">
      <body>
        <RouteTransition>{children}</RouteTransition>
      </body>
    </html>
  );
}
