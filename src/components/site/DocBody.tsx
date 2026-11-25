import { LinkIcon } from "lucide-react";
import Link from "next/link";
import type { MDXComponents } from "mdx/types";
import type { ComponentPropsWithoutRef } from "react";

import { labels } from "@/config/messages";
import { docsHref, locales, type Locale } from "@/config/site";
import { canonicalDocsPath, contentLocale, source } from "@/lib/source";

import { TryIt } from "@/components/playground/Playground";

import { Callout } from "./Callout";
import { CodeBlock } from "./CodeBlock";
import { Mermaid } from "./Mermaid";

type Doc = NonNullable<ReturnType<typeof source.getPage>>;

export function DocBody({
  page,
  locale,
  duplicateTitleId,
}: {
  page: Doc;
  locale: Locale;
  duplicateTitleId?: string;
}) {
  const strings = labels[locale];
  const language = contentLocale(page.data.info.path);
  const Body = page.data.body;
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
    Callout,
    Mermaid,
    TryIt,
    a({ href, id, ...props }) {
      if (!href || href.startsWith("#")) return <a href={href} id={id} {...props} />;
      const resolved = source.resolveHref(href, page);
      const current = docsHref(locale, page.slugs);
      const relative = new URL(resolved, `https://docs.invalid${current}`);
      const canonical =
        relative.origin === "https://docs.invalid"
          ? canonicalDocsPath(relative.pathname)
          : undefined;
      if (!canonical) return <a href={resolved} id={id} {...props} />;
      if (canonical === current && !relative.search && relative.hash)
        return <a href={relative.hash} id={id} {...props} />;
      return <Link href={canonical + relative.search + relative.hash} id={id} {...props} />;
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
    <div className="doc-prose" lang={locales[language].lang}>
      <Body components={components} />
    </div>
  );
}
