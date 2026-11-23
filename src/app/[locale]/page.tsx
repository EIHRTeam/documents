import { ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import policeBadge from "@/assets/police-badge.png";
import { DocBody } from "@/components/site/DocBody";
import { SiteFrame } from "@/components/site/SiteFrame";
import { buttonVariants } from "@/components/ui/button";
import { defaultLocale, isLocale, locales } from "@/config/site";
import { getRequestRenderProbe } from "@/lib/request-render";
import { source } from "@/lib/source";

type HomeProps = { params: Promise<{ locale: string }> };

async function getHome(params: HomeProps["params"]) {
  const { locale } = await params;
  if (!isLocale(locale)) return;

  const page = source.getPage([], locale);
  if (!page) return;
  return { locale, page };
}

export async function generateMetadata({ params }: HomeProps): Promise<Metadata> {
  const doc = await getHome(params);
  if (!doc) return { title: `404 | ${locales[defaultLocale].title}`, robots: { index: false } };
  const { locale, page } = doc;
  return {
    title: `${page.data.title} | ${locales[locale].title}`,
    description: page.data.description,
  };
}

const actionVariants = { primary: "default", secondary: "secondary", minimal: "ghost" } as const;

export default async function HomePage({ params }: HomeProps) {
  const doc = await getHome(params);
  if (!doc) notFound();
  const { locale, page } = doc;
  const renderProbe = await getRequestRenderProbe();
  const { title, hero } = page.data;

  return (
    <SiteFrame locale={locale}>
      <div className="site-home flex min-h-dvh flex-col pb-6 print:min-h-0">
        <main className="site-home-inner w-full flex-1" data-docs-render={renderProbe}>
          <div className="site-hero">
            <div className="flex flex-col gap-4">
              <h1 id="_top" tabIndex={-1}>
                {hero?.title ?? title}
              </h1>
              {hero?.tagline && <p>{hero.tagline}</p>}
            </div>
            {!!hero?.actions.length && (
              <div className="flex flex-wrap justify-center gap-2 min-[50rem]:justify-start print:hidden">
                {hero.actions.map(({ link, text, icon, variant = "primary" }) => (
                  <Link
                    key={link}
                    href={link}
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
                ))}
              </div>
            )}
          </div>
          <DocBody page={page} locale={locale} />
        </main>
        <footer
          lang="zh-CN"
          translate="no"
          className="mt-6 flex flex-col items-center justify-center gap-2 px-4 text-center text-sm text-muted-foreground *:[a]:hover:text-foreground *:[a]:hover:underline min-[24rem]:flex-row"
        >
          <a href="https://beian.miit.gov.cn/">鄂ICP备2026034141号-1</a>
          <span className="hidden min-[24rem]:inline" aria-hidden="true">
            ·
          </span>
          <a
            className="inline-flex items-center gap-1"
            href="https://beian.mps.gov.cn/#/query/webSearch?code=42011102006370"
          >
            <img
              src={policeBadge.src}
              width={policeBadge.width}
              height={policeBadge.height}
              alt=""
              className="h-4 w-auto shrink-0"
            />
            鄂公网安备42011102006370号
          </a>
        </footer>
      </div>
    </SiteFrame>
  );
}
