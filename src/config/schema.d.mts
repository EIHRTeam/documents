import type { z } from "zod";

type Localized = string | Record<string, string>;
type Messages = Record<string, string | Record<string, string>>;
type LocaleDefinition = {
  label: string;
  lang: string;
  aliases?: string[];
  fallback?: string[];
  messages?: Messages;
};
type SiteLink = { label: Localized; href: string; icon?: string };
type Hidden = { hidden?: boolean };
type NavItem = Hidden &
  (
    | { type: "link"; href: string; label?: Localized }
    | { type: "external"; href: string; label: Localized }
    | { type: "group"; label: Localized; items: NavItem[]; collapsed?: boolean }
    | { type: "directory"; directory: string; label?: Localized }
    | { type: "separator" }
    | { type: "label"; label: Localized }
  );
type Sidebar = { mode?: "auto" | "manual" | "hybrid"; directory?: string; items?: NavItem[] };
type Features = Record<
  | "search"
  | "tableOfContents"
  | "pagination"
  | "markdownExport"
  | "aiPageActions"
  | "mermaid"
  | "math"
  | "playground",
  boolean
>;
type PrefixStrategy = "always" | "except-default" | "never";
export const targets: readonly ["static", "node", "cloudflare", "vercel"];
type ConfigInput = {
  $schema?: string;
  site: {
    title: Localized;
    description?: Localized;
    url?: string;
    basePath?: string;
    logo?: string;
    favicon?: string;
  };
  content?: { directory?: string; layout?: "flat" | "localized" };
  i18n?: {
    defaultLocale?: string;
    locales?: Record<string, LocaleDefinition>;
    prefixStrategy?: PrefixStrategy | "excep-default";
    localeDetection?: boolean;
  };
  routing?: {
    mode?: "filesystem";
    trailingSlash?: boolean;
    routes?: { path: string; source: string }[];
    rewrites?: Record<string, string>;
    redirects?: { from: string; to: string; permanent?: boolean }[];
  };
  navigation?: { sidebar?: Sidebar; sidebars?: Record<string, Sidebar> };
  social?: SiteLink[];
  footer?: { copyright?: Localized; lang?: string; links?: SiteLink[] };
  features?: Partial<Features>;
  components?: { directory?: string; entry?: string };
  build?: { target?: (typeof targets)[number]; outDir?: string; cache?: boolean };
  deployment?: {
    cloudflare?: { name?: string; compatibilityDate?: string; observability?: boolean };
  };
};
export const ConfigSchema: z.ZodType<ConfigInput>;
type Config = ConfigInput & {
  site: ConfigInput["site"] & { basePath: string };
  routing: NonNullable<ConfigInput["routing"]> & { trailingSlash: boolean };
  i18n: {
    defaultLocale: string;
    locales: Record<string, LocaleDefinition>;
    prefixStrategy: PrefixStrategy;
    localeDetection: boolean;
  };
  features: Features;
};
export function resolveConfig(input: ConfigInput): Config;
