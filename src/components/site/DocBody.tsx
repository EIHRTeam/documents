import { LinkIcon } from "lucide-react";
import Link from "next/link";
import type { MDXComponents } from "mdx/types";
import type { ComponentPropsWithoutRef } from "react";

import { getInterfaceLabels } from "../../config/messages";
import { assetHref, pageHref } from "../../routing/paths.mjs";
import type { Document, PageRoute, Site } from "../../runtime/types";

import { Playground, TryIt } from "./LazyPlayground";

import { Callout } from "./Callout";
import { CodeBlock } from "./CodeBlock";
import { Mermaid } from "./Mermaid";

export function DocBody({
  site,
  page,
  route,
  duplicateTitleId,
}: {
  site: Site;
  page: Document;
  route: PageRoute;
  duplicateTitleId?: string;
}) {
  const { config } = site;
  const { locale, contentLocale } = route;
  const strings = getInterfaceLabels(config, locale);
  const Body = page.body;
  const heading = (Tag: "h1" | "h2" | "h3" | "h4" | "h5" | "h6") =>
    function Heading({ id, children, ...props }: ComponentPropsWithoutRef<typeof Tag>) {
      // Keep deep links to the original title working after removing its duplicate heading.
      if (Tag === "h1" && id && id === duplicateTitleId) return <div id={id} tabIndex={-1} />;
      return (
        <Tag tabIndex={id ? -1 : undefined} {...props} id={id}>
          {children}
          {id && (
            <a
              href={`#${encodeURIComponent(id)}`}
              className="site-heading-link"
              aria-label={`${strings.section} ${id}`}
            >
              <LinkIcon size={16} aria-hidden="true" />
            </a>
          )}
        </Tag>
      );
    };

  const components: MDXComponents = {
    ...site.components,
    Callout,
    ...(config.features.mermaid && { Mermaid }),
    ...(config.features.playground && { Playground, TryIt }),
    a({ href, id, ...props }) {
      if (!href || href.startsWith("#")) return <a href={href} id={id} {...props} />;
      const result = site.relativeLink(href, route);
      if (result?.kind !== "page") {
        return (
          <a
            href={result?.kind === "asset" ? result.href : assetHref(config, href)}
            id={id}
            {...props}
          />
        );
      }
      const current = pageHref(config, locale, route.path);
      if (result.hash && result.href === current + result.hash) {
        return <a href={result.hash} id={id} {...props} />;
      }
      return <Link href={result.href} id={id} {...props} />;
    },
    img({ src, ...props }) {
      const result = typeof src === "string" ? site.relativeLink(src, route) : undefined;
      return <img src={result?.kind === "asset" ? result.href : src} {...props} />;
    },
    h1: heading("h1"),
    h2: heading("h2"),
    h3: heading("h3"),
    h4: heading("h4"),
    h5: heading("h5"),
    h6: heading("h6"),
    pre: (props) => <CodeBlock {...props} copyLabel={strings.copy} copiedLabel={strings.copied} />,
  };

  return (
    <div className="doc-prose" lang={config.i18n.locales[contentLocale].lang}>
      <Body components={components} />
    </div>
  );
}
