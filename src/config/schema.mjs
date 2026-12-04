import { z } from "zod";

export const targets = ["static", "node", "cloudflare", "vercel"];
const nonempty = z.string().min(1);
const record = (value) => z.record(nonempty, value);
const object = (shape) => z.strictObject(shape);
const localized = z.union([nonempty, record(nonempty)]);
const optionalString = nonempty.optional();
const relativePath = nonempty.refine((value) => {
  const parts = value.split("/");
  return (
    !value.startsWith("/") &&
    !value.includes("\\") &&
    !value.includes(":") &&
    !parts.includes("..") &&
    !/[?#\0]/.test(value)
  );
}, "Use a project-relative path.");
const logicalPath = nonempty.refine(
  (value) =>
    value.startsWith("/") &&
    !value.includes("//") &&
    !/[?#\\\0:]/.test(value) &&
    value.split("/").every((part) => {
      try {
        const decoded = decodeURIComponent(part);
        return ![".", ".."].includes(decoded) && !/[/\\\0?#:]/.test(decoded);
      } catch {
        return false;
      }
    }),
  "Use a site path starting with /, with no query or fragment.",
);
const httpUrl = z.url({ protocol: /^https?$/ });
const localeKey = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const locale = object({
  label: nonempty,
  lang: nonempty,
  aliases: z.array(nonempty).optional(),
  fallback: z.array(localeKey).optional(),
  messages: record(z.union([z.string(), record(z.string())])).optional(),
});
const nodeOptions = { label: localized.optional(), hidden: z.boolean().optional() };

const sidebarNode = z.discriminatedUnion("type", [
  object({ type: z.literal("link"), href: logicalPath, ...nodeOptions }),
  object({
    type: z.literal("external"),
    href: httpUrl,
    label: localized,
    hidden: nodeOptions.hidden,
  }),
  object({
    type: z.literal("group"),
    label: localized,
    collapsed: z.boolean().optional(),
    hidden: nodeOptions.hidden,
    get items() {
      return z.array(sidebarNode);
    },
  }),
  object({ type: z.literal("directory"), directory: relativePath, ...nodeOptions }),
  object({ type: z.literal("separator"), hidden: nodeOptions.hidden }),
  object({ type: z.literal("label"), label: localized, hidden: nodeOptions.hidden }),
]);
const sidebar = object({
  mode: z.enum(["auto", "manual", "hybrid"]).optional(),
  directory: relativePath.optional(),
  items: z.array(sidebarNode).optional(),
});

const siteLink = object({
  label: localized,
  href: z.union([logicalPath, httpUrl]),
  icon: optionalString,
});

export const ConfigSchema = object({
  $schema: optionalString,
  site: object({
    title: localized,
    description: localized.optional(),
    url: httpUrl
      .refine(
        (value) => URL.canParse(value) && new URL(value).href === new URL(value).origin + "/",
        "Use an origin with no path.",
      )
      .optional(),
    basePath: logicalPath.optional(),
    logo: z.union([logicalPath, httpUrl]).optional(),
    favicon: z.union([logicalPath, httpUrl]).optional(),
  }),
  content: object({
    directory: relativePath.optional(),
    layout: z.enum(["flat", "localized"]).optional(),
  }).optional(),
  i18n: object({
    defaultLocale: localeKey.optional(),
    localeDetection: z.boolean().optional(),
    prefixStrategy: z.enum(["always", "except-default", "excep-default", "never"]).optional(),
    locales: z.record(localeKey, locale).optional(),
  }).optional(),
  routing: object({
    mode: z.literal("filesystem").optional(),
    trailingSlash: z.boolean().optional(),
    routes: z.array(object({ path: logicalPath, source: relativePath })).optional(),
    rewrites: z.record(logicalPath, logicalPath).optional(),
    redirects: z
      .array(object({ from: logicalPath, to: logicalPath, permanent: z.boolean().optional() }))
      .optional(),
  }).optional(),
  navigation: object({
    sidebar: sidebar.optional(),
    sidebars: z.record(logicalPath, sidebar).optional(),
  }).optional(),
  social: z.array(siteLink).optional(),
  footer: object({
    copyright: localized.optional(),
    lang: optionalString,
    links: z.array(siteLink).optional(),
  }).optional(),
  features: object({
    search: z.boolean().optional(),
    tableOfContents: z.boolean().optional(),
    pagination: z.boolean().optional(),
    markdownExport: z.boolean().optional(),
    aiPageActions: z.boolean().optional(),
    mermaid: z.boolean().optional(),
    math: z.boolean().optional(),
    playground: z.boolean().optional(),
  }).optional(),
  components: object({
    directory: relativePath.optional(),
    entry: relativePath.optional(),
  }).optional(),
  build: object({
    target: z.enum(targets).optional(),
    outDir: relativePath.optional(),
    cache: z.boolean().optional(),
  }).optional(),
  deployment: object({
    cloudflare: object({
      name: nonempty.regex(/^[a-z0-9][a-z0-9-]*$/).optional(),
      compatibilityDate: z.iso.date().optional(),
      observability: z.boolean().optional(),
    }).optional(),
  }).optional(),
});

export const builtinLocales = {
  en: { label: "English", lang: "en" },
  "zh-cn": { label: "简体中文", lang: "zh-CN", aliases: ["zh", "zh-Hans", "zh-SG"] },
  "zh-hant": { label: "繁體中文", lang: "zh-TW", aliases: ["zh-Hant", "zh-HK", "zh-MO"] },
};

export function resolveConfig(config) {
  const defaultLocale =
    config.i18n?.defaultLocale ?? Object.keys(config.i18n?.locales ?? {})[0] ?? "zh-cn";
  const locales = config.i18n?.locales ?? {
    [defaultLocale]: Object.hasOwn(builtinLocales, defaultLocale)
      ? builtinLocales[defaultLocale]
      : undefined,
  };
  if (!Object.hasOwn(locales, defaultLocale) || !locales[defaultLocale]) {
    throw new Error(`i18n.defaultLocale: locale '${defaultLocale}' is missing from i18n.locales.`);
  }
  for (const [key, definition] of Object.entries(locales)) {
    const fallback = definition.fallback ?? [];
    if (fallback.includes(key) || new Set(fallback).size !== fallback.length) {
      throw new Error(`i18n.locales.${key}.fallback: list other locales at most once.`);
    }
    for (const translation of fallback) {
      if (!Object.hasOwn(locales, translation)) {
        throw new Error(`i18n.locales.${key}.fallback: unknown locale '${translation}'.`);
      }
    }
  }
  const prefix =
    config.i18n?.prefixStrategy ?? (Object.keys(locales).length === 1 ? "never" : "always");
  const prefixStrategy = prefix === "excep-default" ? "except-default" : prefix;
  if (prefixStrategy === "never" && Object.keys(locales).length !== 1) {
    throw new Error("i18n.prefixStrategy: 'never' requires exactly one locale.");
  }
  return {
    ...config,
    site: { ...config.site, basePath: config.site.basePath?.replace(/\/$/, "") ?? "" },
    i18n: {
      defaultLocale,
      locales,
      prefixStrategy,
      localeDetection: config.i18n?.localeDetection ?? Object.keys(locales).length > 1,
    },
    routing: { ...config.routing, trailingSlash: config.routing?.trailingSlash ?? true },
    features: {
      search: true,
      tableOfContents: true,
      pagination: true,
      markdownExport: true,
      aiPageActions: true,
      mermaid: true,
      math: true,
      playground: true,
      ...config.features,
    },
  };
}
