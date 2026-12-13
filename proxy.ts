import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, safeEqual, sessionToken } from "@/lib/gate";

/**
 * The whole site is private: every request needs the session cookie set by
 * /api/unlock. Fails closed — with no SITE_PASSWORD configured, nothing loads.
 */
/** Icons and the logo, which browsers fetch without the session cookie or the
 *  password page shows. */
const OPEN_FILES = new Set([
  "/icon.png",
  "/apple-icon.png",
  "/manifest.webmanifest",
  "/brand/wordmark-burgundy.png",
  "/brand/app-icon-192.png",
  "/brand/app-icon-512.png",
  "/brand/app-icon-maskable-512.png",
]);

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/unlock" || pathname === "/api/unlock" || pathname === "/robots.txt" || OPEN_FILES.has(pathname)) {
    return NextResponse.next();
  }

  const password = process.env.SITE_PASSWORD;
  if (!password) {
    return new NextResponse("this site is locked and not configured yet.", { status: 503 });
  }

  const token = request.cookies.get(GATE_COOKIE)?.value;
  if (token && safeEqual(token, await sessionToken(password))) {
    return NextResponse.next();
  }

  if (request.method === "GET" && request.headers.get("accept")?.includes("text/html")) {
    const url = new URL("/unlock", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return new NextResponse("locked", { status: 401 });
}

export const config = {
  // Static build assets stay open (they hold no content); everything else is gated.
  matcher: ["/((?!_next/static|favicon.ico).*)"],
};
