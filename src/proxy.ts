import { NextResponse, type NextRequest } from "next/server";

/** Redirect locale-less paths to /en or /ne based on Accept-Language. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (/^\/(en|ne)(\/|$)/.test(pathname)) return;
  const accept = request.headers.get("accept-language") ?? "";
  const lang = /\bne\b/i.test(accept) ? "ne" : "en";
  request.nextUrl.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|.*\\..*).*)"],
};
