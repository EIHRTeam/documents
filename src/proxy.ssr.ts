import { NextResponse, type NextRequest } from "next/server";

import { docsHref } from "@/config/site";
import { acceptLanguageLocale } from "@/lib/browser-locale";
import { canonicalDocsPath } from "@/lib/source";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = docsHref(acceptLanguageLocale(request.headers.get("accept-language")));
    return NextResponse.redirect(url, {
      headers: { "Cache-Control": "private, no-store", Vary: "Accept-Language" },
    });
  }

  if (pathname === "/404/" || canonicalDocsPath(pathname)) {
    return NextResponse.next();
  }

  return NextResponse.rewrite(new URL("/404/", request.url), { status: 404 });
}

export const config = {
  matcher: ["/((?!_next/|assets/|markdown/|schema/|favicon\\.svg$|search-index\\.json$).*)"],
};
