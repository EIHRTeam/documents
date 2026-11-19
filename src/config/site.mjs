export const locales = {
  en: { label: "English", lang: "en" },
  "zh-cn": { label: "简体中文", lang: "zh-CN" },
  // Starlight's built-in Traditional Chinese UI strings use zh-TW.
  "zh-hant": { label: "繁體中文", lang: "zh-TW" },
};

/**
 * @typedef {object} SocialLink
 * @property {import("@astrojs/starlight/types").StarlightIcon | "bilibili"} icon
 * @property {string} label
 * @property {string} href
 */

/** @type {SocialLink[]} */
export const social = [
  { icon: "github", label: "GitHub", href: "https://github.com/EIHRTeam" },
  { icon: "youtube", label: "YouTube", href: "https://youtube.com/@EIHRTeam" },
  { icon: "bilibili", label: "Bilibili", href: "https://space.bilibili.com/3546749463431245" },
];
