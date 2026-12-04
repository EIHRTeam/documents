import type { MacroDocEntry } from "fumadocs-mdx/runtime/macro";
import type { MDXComponents } from "mdx/types";
import type { z } from "zod";

import type { frontmatterSchema } from "../config/frontmatter.mjs";
import type { resolveConfig } from "../config/schema.mjs";
import type { createReferences } from "../routing/references.mjs";

export type Config = ReturnType<typeof resolveConfig>;
export type Locale = string;
export type Localized = string | Record<string, string>;
export type Sidebar = NonNullable<NonNullable<Config["navigation"]>["sidebar"]>;
export type SidebarItem = NonNullable<Sidebar["items"]>[number];
export type SiteLink = NonNullable<Config["social"]>[number];

export type PageRoute = {
  kind: "page";
  locale: string;
  contentLocale: string;
  source: string;
  id: string;
  path: string;
  order?: number;
  hidden?: boolean;
  title: string;
};

export type OtherRoute = {
  kind: "alias" | "redirect";
  locale: string;
  path: string;
  destination: string;
  permanent?: boolean;
};

export type Route = PageRoute | OtherRoute;
export type Manifest = { routes: Route[]; assets: string[] };
export type Document = MacroDocEntry<z.infer<typeof frontmatterSchema>>;

export type Site = {
  config: Config;
  manifest: Manifest;
  pages: PageRoute[];
  route(locale: string, path: string): Route | undefined;
  page(locale: string, path: string): PageRoute | undefined;
  document(route: PageRoute): Document;
  relativeLink: ReturnType<typeof createReferences>;
  components: MDXComponents;
};
