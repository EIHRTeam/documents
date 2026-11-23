import en from "@/content/i18n/en.json";
import zhCN from "@/content/i18n/zh-CN.json";
import zhTW from "@/content/i18n/zh-TW.json";

import type { Locale } from "./site";

const search = { en, "zh-cn": zhCN, "zh-hant": zhTW };

export const labels = {
  en: {
    nav: "Main",
    skip: "Skip to content",
    menu: "Menu",
    language: "Select language",
    search: "Search",
    notFound: "Page not found. Check the URL or try using the search bar.",
    cancel: "Cancel",
    ctrl: "Ctrl",
    previous: "Previous",
    next: "Next",
    toc: "On this page",
    overview: "Overview",
    fallback: "This page is not available in your language yet.",
    section: "Section titled",
    copy: "Copy to clipboard",
    copied: "Copied!",
    pageActions: {
      label: "Page actions",
      more: "More page actions",
      download: "Download Page",
      markdown: "View as Markdown",
      chatgpt: "Open in ChatGPT",
      claude: "Open in Claude",
    },
    guides: "Guides",
    reference: "Reference",
    literature: "External Literature",
    about: "About",
  },
  "zh-cn": {
    nav: "主要",
    skip: "跳转到内容",
    menu: "菜单",
    language: "选择语言",
    search: "搜索",
    notFound: "找不到此页面。请检查网址，或使用搜索栏。",
    cancel: "取消",
    ctrl: "Ctrl",
    previous: "上一页",
    next: "下一页",
    toc: "目录",
    overview: "概述",
    fallback: "此页面尚未翻译。",
    section: "章节",
    copy: "复制到剪贴板",
    copied: "复制成功！",
    pageActions: {
      label: "页面操作",
      more: "更多页面操作",
      download: "下载页面",
      markdown: "查看 Markdown",
      chatgpt: "在 ChatGPT 中打开",
      claude: "在 Claude 中打开",
    },
    guides: "指南",
    reference: "参考",
    literature: "外部文献",
    about: "关于",
  },
  "zh-hant": {
    nav: "主要",
    skip: "跳到內容",
    menu: "選單",
    language: "選擇語言",
    search: "搜尋",
    notFound: "找不到此頁面。請檢查網址，或使用搜尋欄。",
    cancel: "取消",
    ctrl: "Ctrl",
    previous: "前一則",
    next: "下一則",
    toc: "本頁內容",
    overview: "概述",
    fallback: "本頁內容尚未翻譯。",
    section: "章節",
    copy: "複製到剪貼簿",
    copied: "複製成功！",
    pageActions: {
      label: "頁面操作",
      more: "更多頁面操作",
      download: "下載頁面",
      markdown: "檢視 Markdown",
      chatgpt: "在 ChatGPT 中開啟",
      claude: "在 Claude 中開啟",
    },
    guides: "指南",
    reference: "參考",
    literature: "外部文獻",
    about: "關於",
  },
} as const;

export function searchLabels(locale: Locale) {
  const strings = search[locale];
  return {
    search: labels[locale].search,
    cancel: labels[locale].cancel,
    ctrl: labels[locale].ctrl,
    searching: strings["search.searching"],
    empty: strings["search.zero_results"],
    one: strings["search.one_result"],
    many: strings["search.many_results"],
    loadMore: strings["search.load_more"],
    error: strings["search.unavailable"],
  };
}

export function paginationLabel(locale: Locale) {
  return search[locale]["navigation.pagination"];
}
