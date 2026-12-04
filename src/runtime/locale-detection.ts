export type LanguageOption = { locale: string; lang: string; aliases?: string[] };

export function preferredLocale(
  languages: readonly string[],
  options: readonly LanguageOption[],
  defaultLocale: string,
) {
  const tags = options.flatMap(({ locale, lang, aliases = [] }) =>
    [locale, lang, ...aliases].map((tag) => ({ locale, tag: tag.toLowerCase() })),
  );
  for (const value of languages) {
    const tag = value.trim().replaceAll("_", "-").toLowerCase();
    const parts = tag.split("-");
    while (parts.length > 0) {
      const exact = tags.find((option) => option.tag === parts.join("-"));
      if (exact) return exact.locale;
      parts.pop();
    }
    const family = tags.find((option) => option.tag.startsWith(tag + "-"));
    if (family) return family.locale;
  }
  return defaultLocale;
}

export function acceptLanguages(header: string | null) {
  return (header ?? "")
    .split(",")
    .map((part) => {
      const [tag, quality] = part.trim().split(/\s*;\s*q\s*=\s*/i, 2);
      return { tag, quality: quality === undefined ? 1 : Number(quality) };
    })
    .filter(({ tag, quality }) => tag && quality > 0 && quality <= 1)
    .sort((a, b) => b.quality - a.quality)
    .map(({ tag }) => tag);
}

export const localeCookie = "documents_locale";
