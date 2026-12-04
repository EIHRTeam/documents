import en from "../content/i18n/en.json";
import zhCN from "../content/i18n/zh-CN.json";
import zhTW from "../content/i18n/zh-TW.json";

import type { DocsLocale } from "../runtime/locale";
import type { Config } from "../runtime/types";

type Locale = "en" | "zh-cn" | "zh-hant";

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
  },
} as const;

export const playgroundLabels = {
  en: {
    playground: "Online playground",
    tryIt: "Try it",
    direction: "Conversion direction",
    input: "input",
    output: "output",
    outputBadge: "Output",
    convert: "Convert",
    converting: "Converting…",
    converted: "Conversion complete.",
    reset: "Reset",
    copy: "Copy result",
    copied: "Result copied.",
    copyFailed: "Could not access the clipboard. Select and copy the result manually.",
    emptyOutput: "Run a conversion to see the result here.",
    workerFailed: "Could not run the conversion. Try again.",
    warnings: "Conversion warnings",
  },
  "zh-cn": {
    playground: "在线 Playground",
    tryIt: "试一试",
    direction: "转换方向",
    input: "输入",
    output: "转换结果",
    outputBadge: "输出",
    convert: "转换",
    converting: "正在转换…",
    converted: "转换完成。",
    reset: "重置",
    copy: "复制结果",
    copied: "已复制结果。",
    copyFailed: "无法访问剪贴板，请选中结果后手动复制。",
    emptyOutput: "运行转换后在此显示结果。",
    workerFailed: "无法运行转换，请重试。",
    warnings: "转换警告",
  },
  "zh-hant": {
    playground: "線上 Playground",
    tryIt: "試一試",
    direction: "轉換方向",
    input: "輸入",
    output: "轉換結果",
    outputBadge: "輸出",
    convert: "轉換",
    converting: "正在轉換…",
    converted: "轉換完成。",
    reset: "重設",
    copy: "複製結果",
    copied: "已複製結果。",
    copyFailed: "無法存取剪貼簿，請選取結果後手動複製。",
    emptyOutput: "執行轉換後在此顯示結果。",
    workerFailed: "無法執行轉換，請再試一次。",
    warnings: "轉換警告",
  },
} as const satisfies Record<Locale, object>;

export type PlaygroundLabels = { [K in keyof (typeof playgroundLabels)["en"]]: string };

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

export type InterfaceLabels = {
  [K in keyof typeof labels.en]: (typeof labels.en)[K] extends object
    ? { [P in keyof (typeof labels.en)[K]]: string }
    : string;
};

export function builtinLocale(locale: string, defaultLocale: string): Locale {
  if (Object.hasOwn(labels, locale)) return locale as Locale;
  if (Object.hasOwn(labels, defaultLocale)) return defaultLocale as Locale;
  return "en";
}

export function getInterfaceLabels(config: Config, locale: string): InterfaceLabels {
  const builtin = labels[builtinLocale(locale, config.i18n.defaultLocale)];
  const messages = config.i18n.locales[locale]?.messages ?? {};
  return {
    ...Object.fromEntries(
      Object.entries(builtin).map(([key, value]) => [
        key,
        typeof value === "string" && typeof messages[key] === "string" ? messages[key] : value,
      ]),
    ),
    pageActions: {
      ...builtin.pageActions,
      ...(typeof messages.pageActions === "object" ? messages.pageActions : {}),
    },
  } as InterfaceLabels;
}

export function getSearchLabels(config: Config, locale: string) {
  const builtin = searchLabels(builtinLocale(locale, config.i18n.defaultLocale));
  const strings = getInterfaceLabels(config, locale);
  const messages = config.i18n.locales[locale]?.messages?.searchResults;
  return {
    ...builtin,
    ...(typeof messages === "object" ? messages : {}),
    search: strings.search,
    cancel: strings.cancel,
    ctrl: strings.ctrl,
  };
}

export function getPlaygroundLabels(context: DocsLocale): {
  [K in keyof PlaygroundLabels]: string;
} {
  const builtin = playgroundLabels[builtinLocale(context.locale, context.defaultLocale)];
  const messages = context.messages.playground;
  return { ...builtin, ...(typeof messages === "object" ? messages : {}) };
}
