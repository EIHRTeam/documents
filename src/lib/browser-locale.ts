import { defaultLocale, type Locale } from "@/config/site";

const traditionalChinese = new Set(["hant", "hk", "tw", "mo"]);

export function browserLocale(languages: readonly string[]): Locale {
  for (const tag of languages) {
    const [language, variant] = tag.trim().toLowerCase().split("-");
    if (language === "en") return "en";
    if (language === "zh") return traditionalChinese.has(variant) ? "zh-hant" : "zh-cn";
  }

  return defaultLocale;
}

export function acceptLanguageLocale(header: string | null): Locale {
  const languages = (header ?? "")
    .split(",")
    .map((preference) => {
      const [tag, quality] = preference.trim().split(/\s*;\s*q\s*=\s*/i, 2);
      return { tag, weight: quality === undefined ? 1 : Number(quality) };
    })
    .filter(({ weight }) => weight > 0 && weight <= 1)
    .sort((a, b) => b.weight - a.weight)
    .map(({ tag }) => tag);

  return browserLocale(languages);
}
