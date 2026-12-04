import { ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Children, cloneElement, isValidElement, type ReactNode } from "react";

import { TableOfContents } from "../components/navigation/TableOfContents";
import { DocBody } from "../components/site/DocBody";
import { DocPageActions } from "../components/site/DocPageActions";
import { DocsPagination, DocsSidebar } from "../components/site/DocsSidebar";
import { RouteTransition } from "../components/site/RouteTransition";
import { SiteFrame } from "../components/site/SiteFrame";
import { buttonVariants } from "../components/ui/button";
import { getInterfaceLabels } from "../config/messages";
import { getRequestRenderProbe } from "../lib/request-render";
import { getNavigation } from "../navigation/sidebar";
import { assetHref, logicalPath, markdownHref, publicPageHref } from "../routing/paths.mjs";

import { BrowserRedirect } from "./BrowserRedirect";
import { localeRedirectProps } from "./entry";
import { DocsLocaleProvider } from "./locale";
import { acceptLanguages, localeCookie, preferredLocale } from "./locale-detection";
import { translate } from "./site";
import type { Document, PageRoute, Site } from "./types";

type Params = { params: Promise<{ slug?: string[] }> };

function routePath(slug: string[] = []) {
  return logicalPath("/" + slug.map(encodeURIComponent).join("/"));
}

function favicon(site: Site) {
  return assetHref(site.config, site.config.site.favicon ?? "/favicon.svg");
}

export function DocsLayout({
  site,
  locale,
  children,
}: {
  site: Site;
  locale: string;
  children: ReactNode;
}) {
  const { config } = site;
  const definition = config.i18n.locales[locale];
  return (
    <html lang={definition.lang} data-theme="dark">
      <body>
        <DocsLocaleProvider
          value={{
            locale,
            defaultLocale: config.i18n.defaultLocale,
            lang: definition.lang,
            basePath: config.site.basePath,
            messages: definition.messages ?? {},
          }}
        >
          <RouteTransition>{children}</RouteTransition>
        </DocsLocaleProvider>
      </body>
    </html>
  );
}

export function NotFound({
  site,
  locale,
  global,
}: {
  site: Site;
  locale: string;
  global?: boolean;
}) {
  const content = (
    <SiteFrame site={site} locale={locale}>
      <main className="site-home">
        <div className="site-home-inner">
          <div className="site-hero">
            <div className="flex flex-col gap-4">
              <h1 id="_top" tabIndex={-1}>
                404
              </h1>
              <p>{getInterfaceLabels(site.config, locale).notFound}</p>
            </div>
          </div>
        </div>
      </main>
    </SiteFrame>
  );
  return global ? (
    <DocsLayout site={site} locale={locale}>
      {content}
    </DocsLayout>
  ) : (
    content
  );
}

function translateTitle(site: Site, locale: string) {
  return translate(site.config, site.config.site.title, locale);
}

export function fallbackMetadata(site: Site, locale: string): Metadata {
  return {
    title: `404 | ${translateTitle(site, locale)}`,
    robots: { index: false },
    icons: favicon(site),
  };
}

const actionVariants = { primary: "default", secondary: "secondary", minimal: "ghost" } as const;

function SiteFooter({ site, locale }: { site: Site; locale: string }) {
  const { config } = site;
  const footer = config.footer;
  if (!footer || (!footer.copyright && !footer.links?.length)) return null;
  return (
    <footer
      lang={footer.lang}
      translate={footer.lang ? "no" : undefined}
      className="mt-6 flex flex-col items-center justify-center gap-2 pb-2 px-4 text-center text-sm text-muted-foreground *:[a]:hover:text-foreground min-[24rem]:flex-row"
    >
      {translate(config, footer.copyright, locale)}
      {footer.links?.map(({ href, label, icon }, index) => (
        <span key={href} className="inline-flex items-center gap-2">
          {index > 0 && (
            <span className="hidden min-[24rem]:inline" aria-hidden="true">
              ·
            </span>
          )}
          <a
            href={assetHref(config, href)}
            className="inline-flex items-center gap-1 hover:text-foreground"
          >
            {icon && <img src={assetHref(config, icon)} alt="" className="h-4 w-auto shrink-0" />}
            {translate(config, label, locale)}
          </a>
        </span>
      ))}
    </footer>
  );
}

async function detectedAlternative(site: Site) {
  if (!site.config.i18n.localeDetection) return;
  const { options, defaultLocale, destinations } = localeRedirectProps(site.config);
  const saved = (await cookies()).get(localeCookie)?.value;
  const requested =
    saved && Object.hasOwn(destinations, saved)
      ? saved
      : preferredLocale(
          acceptLanguages((await headers()).get("accept-language")),
          options,
          defaultLocale,
        );
  return requested !== defaultLocale ? destinations[requested] : undefined;
}

export function RootEntry({ site }: { site: Site }) {
  const props = localeRedirectProps(site.config);
  const { config } = site;
  const href = props.destinations[props.defaultLocale];
  return (
    <main>
      <BrowserRedirect {...props} />
      <noscript>
        <meta httpEquiv="refresh" content={`0;url=${href}`} />
      </noscript>
      <a href={href}>{config.i18n.locales[props.defaultLocale].label}</a>
    </main>
  );
}

function alternates(site: Site, route: PageRoute): Metadata["alternates"] {
  const { config } = site;
  const href = (page: PageRoute) => {
    const path = publicPageHref(config, page.locale, page.path);
    return config.site.url ? new URL(path, config.site.url).href : path;
  };
  return {
    canonical: href(route),
    languages: Object.fromEntries(
      site.pages
        .filter((page) => page.id === route.id && page.contentLocale === page.locale)
        .map((translation) => [config.i18n.locales[translation.locale].lang, href(translation)]),
    ),
  };
}

function FallbackNotice({ site, route }: { site: Site; route: PageRoute }) {
  return route.locale !== route.contentLocale ? (
    <p className="site-fallback" role="note">
      {getInterfaceLabels(site.config, route.locale).fallback}
    </p>
  ) : null;
}

async function Home({
  allowDetection,
  site,
  route,
  page,
  target,
}: {
  site: Site;
  route: PageRoute;
  page: Document;
  target: string;
  allowDetection: boolean;
}) {
  const { config } = site;
  const root =
    allowDetection &&
    config.i18n.prefixStrategy === "except-default" &&
    route.locale === config.i18n.defaultLocale;
  if (root && target !== "static") {
    const alternate = await detectedAlternative(site);
    if (alternate) redirect(alternate);
  }
  const renderProbe = await getRequestRenderProbe();
  return (
    <SiteFrame site={site} locale={route.locale}>
      {root && target === "static" && config.i18n.localeDetection && (
        <BrowserRedirect {...localeRedirectProps(site.config)} />
      )}
      <div className="site-home flex min-h-dvh flex-col pb-6 print:min-h-0">
        <main className="site-home-inner w-full flex-1" data-docs-render={renderProbe}>
          <div className="site-hero">
            <div className="flex flex-col gap-4">
              <h1 id="_top" tabIndex={-1}>
                {page.hero?.title ?? page.title}
              </h1>
              {page.hero?.tagline && <p>{page.hero.tagline}</p>}
            </div>
            {!!page.hero?.actions.length && (
              <div className="flex flex-wrap justify-center gap-2 min-[50rem]:justify-start print:hidden">
                {page.hero.actions.map(({ link, text, icon, variant = "primary" }) => {
                  const resolved = site.relativeLink(link, route);
                  const href =
                    resolved?.kind === "page" || resolved?.kind === "asset" ? resolved.href : link;
                  return (
                    <Link
                      key={link}
                      href={href}
                      data-slot="button"
                      className={buttonVariants({ variant: actionVariants[variant] })}
                    >
                      {text}
                      {icon && (
                        <ArrowRightIcon
                          className="size-3"
                          data-icon="inline-end"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
          <FallbackNotice site={site} route={route} />
          <DocBody site={site} page={page} route={route} />
        </main>
        <SiteFooter site={site} locale={route.locale} />
      </div>
    </SiteFrame>
  );
}

// Keep formatting in TOC labels while removing nested anchors.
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

async function Article({ site, route, page }: { site: Site; route: PageRoute; page: Document }) {
  const { config } = site;
  const { locale, contentLocale } = route;
  const renderProbe = await getRequestRenderProbe();
  const navigation = getNavigation(site, route);
  const strings = getInterfaceLabels(config, locale);
  const firstH1 = page.toc.find(({ depth }) => depth === 1);
  const duplicateTitle =
    firstH1 && headingText(firstH1.title).trim() === page.title.trim() ? firstH1.url : undefined;
  const toc = page.toc
    .filter(({ url }) => url !== duplicateTitle)
    .map((item) => ({ ...item, title: tocLabel(item.title) }));
  return (
    <SiteFrame site={site} locale={locale} path={route.path} hasSidebar>
      <div className={config.features.tableOfContents ? "site-docs" : "site-docs site-docs-no-toc"}>
        <DocsSidebar locale={locale} site={site} {...navigation} />
        {config.features.tableOfContents && (
          <TableOfContents items={toc} label={strings.toc} overview={strings.overview} />
        )}
        <main className="site-doc-main" data-docs-render={renderProbe}>
          <div className="site-doc-title">
            <div className="site-doc-title-inner">
              <h1 id="_top" lang={config.i18n.locales[contentLocale].lang} tabIndex={-1}>
                {page.title}
              </h1>
              {config.features.markdownExport && (
                <DocPageActions
                  markdownHref={assetHref(config, markdownHref(config, locale, route.path))}
                  filename={`${decodeURIComponent(route.path.split("/").at(-1) ?? "page")}.md`}
                  strings={strings.pageActions}
                  ai={config.features.aiPageActions}
                />
              )}
            </div>
          </div>
          <div className="site-doc-inner">
            <FallbackNotice site={site} route={route} />
            <DocBody
              site={site}
              page={page}
              route={route}
              duplicateTitleId={duplicateTitle?.slice(1)}
            />
            {config.features.pagination && (
              <footer className="site-doc-footer">
                <DocsPagination site={site} locale={locale} {...navigation} />
              </footer>
            )}
          </div>
        </main>
      </div>
    </SiteFrame>
  );
}

export function createPage(site: Site, locale: string, target: string) {
  const { config } = site;
  const staticParams = () =>
    site.manifest.routes
      .filter(
        (route) => route.locale === locale && (route.kind !== "redirect" || target === "static"),
      )
      .map((route) => ({ slug: route.path.split("/").filter(Boolean).map(decodeURIComponent) }));
  async function metadata({ params }: Params): Promise<Metadata> {
    const route = site.page(locale, routePath((await params).slug));
    if (!route) return fallbackMetadata(site, locale);
    const page = site.document(route);
    return {
      title: `${page.title} | ${translateTitle(site, locale)}`,
      description: page.description ?? translate(config, config.site.description, locale),
      icons: favicon(site),
      alternates: alternates(site, route),
    };
  }
  async function render({ params }: Params) {
    const path = routePath((await params).slug);
    const record = site.route(locale, path);
    if (record?.kind === "redirect") {
      const href = publicPageHref(config, locale, record.destination);
      if (target !== "static") redirect(href);
      const label = site.page(locale, record.destination)?.title;
      return (
        <main>
          <BrowserRedirect {...localeRedirectProps(site.config)} fixedHref={href} />
          <noscript>
            <meta httpEquiv="refresh" content={`0;url=${href}`} />
          </noscript>
          <a href={href}>{label}</a>
        </main>
      );
    }
    const route = site.page(locale, path);
    if (!route) notFound();
    const page = site.document(route);
    return route.path === "/" ? (
      <Home site={site} route={route} page={page} target={target} allowDetection={path === "/"} />
    ) : (
      <Article site={site} route={route} page={page} />
    );
  }
  return { staticParams, metadata, render };
}
