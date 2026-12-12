import { NextResponse } from "next/server";
import { GATE_COOKIE, safeEqual, safeNext, sessionToken } from "@/lib/gate";

export async function POST(request: Request) {
  const form = await request.formData();
  const given = String(form.get("password") ?? "");
  const next = safeNext(String(form.get("next") ?? "/"));
  const password = process.env.SITE_PASSWORD;

  // Compare tokens, not raw strings, so lengths never leak.
  const ok =
    !!password && safeEqual(await sessionToken(given), await sessionToken(password));

  if (!ok) {
    const url = new URL("/unlock", request.url);
    url.searchParams.set("error", "1");
    url.searchParams.set("next", next);
    return NextResponse.redirect(url, 303);
  }

  const res = NextResponse.redirect(new URL(next, request.url), 303);
  res.cookies.set(GATE_COOKIE, await sessionToken(password), {
    httpOnly: true,
    secure: new URL(request.url).protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
