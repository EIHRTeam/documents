import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

import sklandIcon from "../../assets/skland.svg";
import { LanguageMenu } from "../navigation/LanguageMenu";
import { SearchDialog } from "../search/SearchDialog";
import { buttonVariants } from "../ui/button";
import { Separator } from "../ui/separator";
import { getInterfaceLabels, getSearchLabels } from "../../config/messages";
import { assetHref, pageHref } from "../../routing/paths.mjs";
import { translate } from "../../runtime/site";
import type { Site } from "../../runtime/types";
import { cn } from "../../lib/utils";

import { MobileMenuToggle } from "./MobileSidebar";

const socialIcons = {
  github: {
    children: (
      <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.08 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3Z" />
    ),
  },
  skland: {
    viewBox: "0 0 44.4 35.9",
    className: "size-4.5",
    children: <use href={`${sklandIcon.src}#_图层_1`} />,
  },
  bilibili: {
    children: (
      <path d="M17.813 4.653h.854c1.51.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.56 3.76v7.36c-.036 1.51-.556 2.769-1.56 3.773s-2.262 1.524-3.773 1.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036 18.858 0 17.347v-7.36c.036-1.511.556-2.765 1.56-3.76 1.004-.996 2.262-1.52 3.773-1.574h.774l-1.174-1.12a1.234 1.234 0 0 1-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347 0 .653.124.92.373L9.653 4.44c.071.071.134.142.187.213h4.267a.836.836 0 0 1 .16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347 0 .662.151.929.4.267.249.391.551.391.907 0 .355-.124.657-.373.906zM5.333 7.24c-.746.018-1.373.276-1.88.773-.506.498-.769 1.13-.786 1.894v7.52c.017.764.28 1.395.786 1.893.507.498 1.134.756 1.88.773h13.334c.746-.017 1.373-.275 1.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773zM8 11.107c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c0-.373.129-.689.386-.947.258-.257.574-.386.947-.386zm8 0c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373Z" />
    ),
  },
} satisfies Record<string, ComponentPropsWithoutRef<"svg">>;

export function SocialLinks({ site, locale }: { site: Site; locale: string }) {
  const { config } = site;
  return (
    <div className="flex flex-wrap items-center gap-1">
      {config.social?.map(({ href, label, icon }) => {
        const artwork =
          icon && Object.hasOwn(socialIcons, icon)
            ? socialIcons[icon as keyof typeof socialIcons]
            : undefined;
        return (
          <a
            key={href}
            href={assetHref(config, href)}
            rel="me"
            aria-label={translate(config, label, locale)}
            data-slot="button"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            {artwork ? (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...artwork} />
            ) : icon?.startsWith("/") ? (
              <img className="size-4" src={assetHref(config, icon)} alt="" />
            ) : (
              <ExternalLinkIcon aria-hidden="true" />
            )}
          </a>
        );
      })}
    </div>
  );
}

export function SiteFrame({
  site,
  locale,
  path = "/",
  hasSidebar = false,
  children,
}: {
  site: Site;
  locale: string;
  path?: string;
  hasSidebar?: boolean;
  children: ReactNode;
}) {
  const { config } = site;
  const strings = getInterfaceLabels(config, locale);
  const title = translate(config, config.site.title, locale);
  const options = Object.entries(config.i18n.locales).map(([code, definition]) => ({
    locale: code,
    href: pageHref(config, code, site.page(code, path) ? path : "/"),
    label: definition.label,
    lang: definition.lang,
    current: code === locale,
  }));

  return (
    <>
      <a
        href="#_top"
        data-slot="button"
        className={cn(buttonVariants(), "site-skip-link sr-only focus:not-sr-only")}
      >
        {strings.skip}
      </a>
      <header className={cn("site-header", hasSidebar && "site-header-with-sidebar")}>
        <div className="flex h-full items-center gap-1 min-[50rem]:gap-3">
          <Link
            href={pageHref(config, locale)}
            aria-label={title}
            translate="no"
            data-slot="button"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "min-w-0 shrink justify-start px-1 text-base font-semibold",
            )}
          >
            {config.site.logo && (
              <img
                src={assetHref(config, config.site.logo)}
                alt=""
                className="size-6 shrink-0 object-contain"
              />
            )}
            <span className="truncate">{title}</span>
          </Link>
          <div className="ms-auto flex min-w-0 shrink-0 items-center gap-1 lg:ms-0 lg:flex-1 print:hidden">
            {config.features.search && (
              <SearchDialog
                locale={locale}
                labels={getSearchLabels(config, locale)}
                indexUrl={assetHref(config, "/search-index.json")}
                basePath={config.site.basePath}
              />
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1 min-[50rem]:gap-2 print:hidden">
            <div className="hidden items-center gap-2 min-[50rem]:flex">
              {!!config.social?.length && (
                <>
                  <SocialLinks site={site} locale={locale} />
                  {options.length > 1 && <Separator orientation="vertical" className="h-5" />}
                </>
              )}
            </div>
            {options.length > 1 && (
              <LanguageMenu
                label={strings.language}
                options={options}
                cookiePath={config.i18n.localeDetection ? config.site.basePath || "/" : undefined}
              />
            )}
          </div>
        </div>
        {hasSidebar && <MobileMenuToggle label={strings.menu} />}
      </header>
      {children}
    </>
  );
}
