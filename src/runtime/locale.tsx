"use client";

import { createContext, useContext, type ReactNode } from "react";

export type DocsLocale = {
  locale: string;
  defaultLocale: string;
  lang: string;
  basePath: string;
  messages: Record<string, string | Record<string, string>>;
};

const LocaleContext = createContext<DocsLocale>({
  locale: "zh-cn",
  defaultLocale: "zh-cn",
  lang: "zh-CN",
  basePath: "",
  messages: {},
});

export function DocsLocaleProvider({
  value,
  children,
}: {
  value: DocsLocale;
  children: ReactNode;
}) {
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useDocsLocale() {
  return useContext(LocaleContext);
}
