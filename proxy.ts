import { NextResponse, type NextRequest } from "next/server";
import { convexAuthNextjsProxy } from "@/lib/convex-auth";
import { GATE_COOKIE, safeEqual, sessionToken } from "@/lib/gate";
import { isLocale, LOCALE_COOKIE, localePath, stripLocale, toLocale } from "@/lib/i18n";

/**
 * Three jobs: keep the signed-in session fresh, keep the preview private, and
 * give every language its own address (/es/shop; English has no prefix).
 *
 * The gate fails closed: with no SITE_PASSWORD configured, nothing but the
 * policy pages loads, unless SITE_PUBLIC=1 opens the whole site.
 */

/** Icons, textures and logos, which the password and policy pages show. */
const OPEN_FILES = new Set([
  "/icon.png",
  "/apple-icon.png",
  "/manifest.webmanifest",
  "/opengraph-image.png",
  "/twitter-image.png",
  "/robots.txt",
  "/sitemap.xml",
]);
const OPEN_DIRS = ["/brand/", "/materials/"];

/** Policies stay readable without a password. */
const OPEN_PAGES = new Set([
  "/unlock",
  "/privacy",
  "/privacy/store",
  "/terms",
  "/terms/store",
  "/shipping",
  "/returns",
  "/accessibility",
  "/product-safety",
  "/contact",
]);

async function unlocked(request: NextRequest): Promise<boolean> {
  if (process.env.SITE_PUBLIC === "1") return true;
  const password = process.env.SITE_PASSWORD;
  const token = request.cookies.get(GATE_COOKIE)?.value;
  return !!password && !!token && safeEqual(token, await sessionToken(password));
}

function locked(request: NextRequest) {
  if (!process.env.SITE_PASSWORD) {
    return new NextResponse("this site is locked and not configured yet.", { status: 503 });
  }
  const { pathname, search } = request.nextUrl;
  if (request.method === "GET" && request.headers.get("accept")?.includes("text/html")) {
    const first = pathname.split("/")[1];
    const url = new URL(localePath(toLocale(first), "/unlock"), request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return new NextResponse("locked", { status: 401 });
}

export default convexAuthNextjsProxy(async (request) => {
  const { pathname } = request.nextUrl;

  // route handlers and files have no language
  if (pathname.startsWith("/api/")) {
    if (pathname === "/api/unlock" || (await unlocked(request))) return NextResponse.next();
    return locked(request);
  }
  if (OPEN_FILES.has(pathname) || OPEN_DIRS.some((d) => pathname.startsWith(d))) return NextResponse.next();
  if (/\.[a-z0-9]+$/i.test(pathname)) {
    return (await unlocked(request)) ? NextResponse.next() : locked(request);
  }

  const first = pathname.split("/")[1];
  const prefix = isLocale(first) ? first : null;
  const bare = stripLocale(pathname);
  const url = request.nextUrl.clone();

  // one address per page: /en/shop is /shop
  if (prefix === "en") {
    url.pathname = bare;
    return NextResponse.redirect(url, 308);
  }
  if (!OPEN_PAGES.has(bare) && !(await unlocked(request))) return locked(request);

  if (!prefix) {
    // someone who chose a language stays in it
    const chosen = toLocale(request.cookies.get(LOCALE_COOKIE)?.value);
    if (chosen !== "en" && request.method === "GET") {
      url.pathname = localePath(chosen, bare);
      return NextResponse.redirect(url, 307);
    }
    url.pathname = `/en${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
});

export const config = {
  // Static build assets stay open (they hold no content). The /auth handlers
  // set their own cookies.
  matcher: ["/((?!_next/static|favicon.ico|auth(?:/|$)).*)"],
};
