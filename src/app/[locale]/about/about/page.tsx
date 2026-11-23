import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { labels } from "@/config/messages";
import { docsHref, isLocale } from "@/config/site";

export const metadata: Metadata = { robots: { index: false } };

export default async function LegacyAboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const href = docsHref(locale, ["about"]);
  if (process.env.DOCS_BUILD_TARGET !== "spa") permanentRedirect(href);

  return (
    <main>
      <meta httpEquiv="refresh" content={`0;url=${href}`} />
      <a href={href}>{labels[locale].about}</a>
    </main>
  );
}
