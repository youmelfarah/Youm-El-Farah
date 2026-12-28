import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { localizeHref, stripLocale, type Locale } from "@/i18n/config";

const PROTECTED_PATHS = ["/admin", "/dashboard", "/account"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const requestHeaders = new Headers(request.headers);

  // API routes are not rewritten; they answer in the language of the calling page.
  if (pathname.startsWith("/api/")) {
    const referer = request.headers.get("referer");
    const refererPath = referer && URL.canParse(referer) ? new URL(referer).pathname : "";
    requestHeaders.set("x-locale", /^\/ar(\/|$)/.test(refererPath) ? "ar" : "en");
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // "/en" is internal: the public English URL has no prefix.
  if (/^\/en(\/|$)/.test(pathname)) {
    return NextResponse.redirect(new URL(`${stripLocale(pathname)}${search}`, request.url));
  }

  const locale: Locale = /^\/ar(\/|$)/.test(pathname) ? "ar" : "en";
  const path = stripLocale(pathname);

  // Optimistic check: protected paths require a session cookie
  if (PROTECTED_PATHS.some((p) => path === p || path.startsWith(`${p}/`))) {
    const sessionCookie =
      request.cookies.get("youm-el-farah.session_token") ??
      request.cookies.get("__Secure-youm-el-farah.session_token");

    if (!sessionCookie?.value) {
      const loginUrl = new URL(localizeHref("/login", locale), request.url);
      loginUrl.searchParams.set("returnTo", path);
      return NextResponse.redirect(loginUrl);
    }
  }

  requestHeaders.set("x-locale", locale);
  if (locale === "ar") return NextResponse.next({ request: { headers: requestHeaders } });

  const url = request.nextUrl.clone();
  url.pathname = `/en${path === "/" ? "" : path}`;
  return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
};
