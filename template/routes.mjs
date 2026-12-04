const pkg = "@eihrteam/documents/internal";

export function localeLayout(site, style, locale) {
  return `import type { ReactNode } from "react";
import { DocsLayout } from "${pkg}/render";
import { site } from ${JSON.stringify(site)};
import ${JSON.stringify(style)};

export default function Layout({ children }: { children: ReactNode }) {
  return <DocsLayout site={site} locale={${JSON.stringify(locale)}}>{children}</DocsLayout>;
}
`;
}

export function docsPage(site, locale, target) {
  return `import { createPage } from "${pkg}/render";
import { site } from ${JSON.stringify(site)};

const page = createPage(site, ${JSON.stringify(locale)}, ${JSON.stringify(target)});
export const dynamicParams = false;
export function generateStaticParams() { return page.staticParams(); }
export const generateMetadata = page.metadata;
export default page.render;
`;
}

export function notFoundPage(site, locale, global, css) {
  return `import { NotFound, fallbackMetadata } from "${pkg}/render";
import { site } from ${JSON.stringify(site)};
${css ? `import ${JSON.stringify(css)};\n` : ""}
const locale = ${JSON.stringify(locale)};
export const metadata = fallbackMetadata(site, locale);
export default function Page() { return <NotFound site={site} locale={locale} global={${global}} />; }
`;
}

export const rootEntry = `import { RootEntry } from "${pkg}/render";
import { site } from "../../generated/site";

export const metadata = { robots: { index: false } };
export default function Page() { return <RootEntry site={site} />; }
`;

export const rootEndpoint = `import { redirectRoot } from "${pkg}/entry";
import type { Config } from "${pkg}/types";
import config from "../../generated/config.json";

export const dynamic = "force-dynamic";
export function GET(request: Request) { return redirectRoot(config as Config, request); }
`;

export const markdownEndpoint = `import { createMarkdownEndpoint } from "${pkg}/endpoints";
import { site } from "../../../generated/site";

const handler = createMarkdownEndpoint(site);
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() { return handler.params(); }
export const GET = handler.get;
`;

export const searchEndpoint = `import { searchIndex } from "${pkg}/endpoints";
import { site } from "../../generated/site";

export const dynamic = "force-static";
export const GET = searchIndex(site);
`;
