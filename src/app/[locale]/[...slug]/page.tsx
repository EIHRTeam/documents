import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Children, cloneElement, isValidElement, type ReactNode } from "react";

import { TableOfContents } from "@/components/navigation/TableOfContents";
import { DocBody } from "@/components/site/DocBody";
import { DocPageActions } from "@/components/site/DocPageActions";
import { DocsPagination, DocsSidebar } from "@/components/site/DocsSidebar";
import { SiteFrame } from "@/components/site/SiteFrame";
import { labels } from "@/config/messages";
import { defaultLocale, docsMarkdownHref, isLocale, locales } from "@/config/site";
import { getDocsNavigation } from "@/lib/docs-navigation";
import { getRequestRenderProbe } from "@/lib/request-render";
import { contentLocale, source } from "@/lib/source";

type DocProps = { params: Promise<{ locale: string; slug: string[] }> };

export const dynamicParams = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return source
    .getPages(params.locale)
    .filter((page) => page.slugs.length > 0)
    .map((page) => ({ slug: page.slugs }));
}

async function getDoc(params: DocProps["params"]) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return;

  const page = source.getPage(slug, locale);
  if (!page) return;
  return { locale, page };
}

export async function generateMetadata({ params }: DocProps): Promise<Metadata> {
  const doc = await getDoc(params);
  if (!doc) return { title: `404 | ${locales[defaultLocale].title}`, robots: { index: false } };
  const { locale, page } = doc;
  return {
    title: `${page.data.title} | ${locales[locale].title}`,
    description: page.data.description,
  };
}

// The TOC already renders each label inside an anchor. Keep inline formatting and unwrap links.
function tocLabel(label: ReactNode): ReactNode {
  return Children.map(label, (child) => {
    if (!isValidElement<{ children?: ReactNode }>(child) || !child.props.children) return child;
    const content = tocLabel(child.props.children);
    return child.type === "a" ? content : cloneElement(child, undefined, content);
  });
}

function headingText(label: ReactNode): string {
  return Children.toArray(label)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") return String(child);
      return isValidElement<{ children?: ReactNode }>(child)
        ? headingText(child.props.children)
        : "";
    })
    .join("");
}

export default async function DocPage({ params }: DocProps) {
  const doc = await getDoc(params);
  if (!doc) notFound();
  const { locale, page } = doc;
  const renderProbe = await getRequestRenderProbe();
  const navigation = getDocsNavigation(locale, page.slugs);
  const strings = labels[locale];
  const language = contentLocale(page.data.info.path);
  const firstH1 = page.data.toc.find(({ depth }) => depth === 1);
  const duplicateTitle =
    firstH1 && headingText(firstH1.title).trim() === page.data.title.trim()
      ? firstH1.url
      : undefined;
  const toc = page.data.toc
    .filter(({ url }) => url !== duplicateTitle)
    .map((item) => ({ ...item, title: tocLabel(item.title) }));

  return (
    <SiteFrame locale={locale} slugs={page.slugs} hasSidebar>
      <div className="site-docs">
        <DocsSidebar locale={locale} {...navigation} />
        <TableOfContents items={toc} label={strings.toc} overview={strings.overview} />
        <main className="site-doc-main" data-docs-render={renderProbe}>
          <div className="site-doc-title">
            <div className="site-doc-title-inner">
              <h1 id="_top" lang={locales[language].lang} tabIndex={-1}>
                {page.data.title}
              </h1>
              <DocPageActions
                markdownHref={docsMarkdownHref(locale, page.slugs)}
                filename={`${page.slugs.at(-1)}.md`}
                strings={strings.pageActions}
              />
            </div>
          </div>
          <div className="site-doc-inner">
            {language !== locale && (
              <p className="site-fallback" role="note">
                {strings.fallback}
              </p>
            )}
            <DocBody page={page} locale={locale} duplicateTitleId={duplicateTitle?.slice(1)} />
            <footer className="site-doc-footer">
              <DocsPagination locale={locale} {...navigation} />
            </footer>
          </div>
        </main>
      </div>
    </SiteFrame>
  );
}
