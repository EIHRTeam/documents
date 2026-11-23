export const locales = {
  en: { label: "English", lang: "en", title: "SKLAND XML Docs" },
  "zh-cn": { label: "简体中文", lang: "zh-CN", title: "森空岛 XML 文档" },
  "zh-hant": { label: "繁體中文", lang: "zh-TW", title: "森空島 XML 文件" },
} as const;

export type Locale = keyof typeof locales;
export const defaultLocale: Locale = "zh-cn";
export const localeCodes = Object.keys(locales) as Locale[];

export function isLocale(locale: string): locale is Locale {
  return Object.hasOwn(locales, locale);
}

export function docsHref(locale: Locale, slugs: readonly string[] = []) {
  return `/${[locale, ...slugs.map(encodeURIComponent)].join("/")}/`;
}

export function docsMarkdownHref(locale: Locale, slugs: readonly string[]) {
  return `/markdown${docsHref(locale, slugs)}index.txt`;
}

export const social = [
  { icon: "github", label: "GitHub", href: "https://github.com/EIHRTeam" },
  { icon: "skland", label: "森空岛", href: "https://www.skland.com/profile?id=5845145379946" },
  { icon: "bilibili", label: "Bilibili", href: "https://space.bilibili.com/3546749463431245" },
] as const;
