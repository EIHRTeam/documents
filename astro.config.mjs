// @ts-check
import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

import { locales } from "./src/config/site.mjs";

export default defineConfig({
  redirects: { "/": "/en/" },
  vite: { plugins: [tailwindcss()] },
  integrations: [
    react({ compiler: true }),
    starlight({
      customCss: ["./src/styles/global.css"],
      components: {
        Head: "./src/components/starlight/Head.astro",
        Header: "./src/components/starlight/Header.astro",
        Hero: "./src/components/starlight/HomeHero.astro",
        MobileMenuToggle: "./src/components/starlight/MobileMenuToggle.astro",
        PageSidebar: "./src/components/starlight/PageSidebar.astro",
        Pagination: "./src/components/starlight/Pagination.astro",
        Sidebar: "./src/components/starlight/Sidebar.astro",
        SkipLink: "./src/components/starlight/SkipLink.astro",
        ThemeProvider: "./src/components/starlight/FixedTheme.astro",
        ThemeSelect: "./src/components/starlight/FixedTheme.astro",
      },
      title: {
        en: "SKLAND XML Docs",
        "zh-CN": "森空岛 XML 文档",
        "zh-TW": "森空島 XML 文件",
      },
      defaultLocale: "en",
      locales,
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
		{
          label: "External Literature",
          translations: { "zh-CN": "外部文献", "zh-TW": "外部文獻" },
          items: [{ autogenerate: { directory: "literature" } }],
        },
      ],
    }),
  ],
});
