import { NextResponse, type NextRequest } from "next/server";

import { canonicalDocsPath } from "@/lib/source";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/" || pathname === "/404/" || canonicalDocsPath(pathname)) {
    return NextResponse.next();
  }

  return NextResponse.rewrite(new URL("/404/", request.url), { status: 404 });
}

export const config = {
  matcher: ["/((?!_next/|favicon\\.svg$|search-index\\.json$).*)"],
};
