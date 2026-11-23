import { isLocale, localeCodes } from "@/config/site";
import { source } from "@/lib/source";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return localeCodes.flatMap((locale) =>
    source
      .getPages(locale)
      .filter((page) => page.slugs.length > 0)
      .map((page) => ({ locale, slug: [...page.slugs, "index.txt"] })),
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string; slug: string[] }> },
) {
  const { locale, slug } = await params;
  const page =
    isLocale(locale) && slug.length > 1 && slug.at(-1) === "index.txt"
      ? source.getPage(slug.slice(0, -1), locale)
      : undefined;
  if (!page) return new Response(null, { status: 404 });

  const markdown = await page.data.getText("processed");
  // A UTF-8 BOM also lets browsers detect the encoding on static hosts that omit the charset.
  return new Response(`\uFEFF# ${page.data.title}\n\n${markdown}`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
