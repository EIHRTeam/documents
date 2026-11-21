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
    guides: "Guides",
    reference: "Reference",
    literature: "External Literature",
  },
  "zh-cn": {
    nav: "主要",
    skip: "跳转到内容",
    menu: "菜单",
    language: "选择语言",
    search: "搜索",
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
    guides: "指南",
    reference: "参考",
    literature: "外部文献",
  },
  "zh-hant": {
    nav: "主要",
    skip: "跳到內容",
    menu: "選單",
    language: "選擇語言",
    search: "搜尋",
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
    guides: "指南",
    reference: "參考",
    literature: "外部文獻",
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
