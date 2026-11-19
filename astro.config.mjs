// @ts-check
import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

export default defineConfig({
  redirects: { "/": "/en/" },
  integrations: [
    react({ compiler: true }),
    starlight({
      title: {
        en: "SKLAND XML Docs",
        "zh-CN": "森空岛 XML 文档",
        "zh-TW": "森空島 XML 文件",
      },
      social: [
        { icon: "github", label: "GitHub", href: "https://github.com/EIHRTeam" },
        { icon: "youtube", label: "YouTube", href: "https://youtube.com/@EIHRTeam" },
		{ icon: "twitter", label: "Bilibili", href: "https://space.bilibili.com/3546749463431245" },
      ],
      defaultLocale: "en",
      locales: {
        en: { label: "English" },
        "zh-cn": { label: "简体中文", lang: "zh-CN" },
        // Starlight's built-in Traditional Chinese UI strings use zh-TW.
        "zh-hant": { label: "繁體中文", lang: "zh-TW" },
      },
      sidebar: [
        {
          label: "Guides",
          translations: { "zh-CN": "指南", "zh-TW": "指南" },
          items: [{ autogenerate: { directory: "guides" } }],
        },
        {
          label: "Reference",
          translations: { "zh-CN": "参考", "zh-TW": "參考" },
          items: [{ autogenerate: { directory: "reference" } }],
        },
      ],
    }),
  ],
});
