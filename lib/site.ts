/** Where the site lives, and whether it is open to the public and to search.
 *
 *  SITE_PUBLIC=1 removes the password gate and lets search engines index.
 *  Leave it unset until the name is legally cleared (evelina_business_vision.md
 *  §8 and §10): everything fails closed without it. */
import type { Metadata } from "next";
import { LOCALES, localePath, type Locale } from "@/lib/i18n";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const isPublic = () => process.env.SITE_PUBLIC === "1";

export const absolute = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;

/** hreflang: every language a page exists in, plus the default. */
export function alternates(path: string, locales: readonly Locale[]) {
  return {
    ...Object.fromEntries(
      LOCALES.filter((l) => locales.includes(l.id)).map((l) => [l.tag, absolute(localePath(l.id, path))]),
    ),
    "x-default": absolute(path),
  };
}

/** One page's title, description, canonical address, translations and share card. */
export function pageMeta({
  locale,
  path,
  title,
  description,
  locales = LOCALES.map((l) => l.id),
  image,
  type = "website",
  index = true,
}: {
  locale: Locale;
  path: string;
  /** without the brand suffix, unless `absoluteTitle` */
  title: string | { absolute: string };
  description: string;
  locales?: readonly Locale[];
  image?: string;
  type?: "website" | "article";
  index?: boolean;
}): Metadata {
  // a page that isn't translated points every language at its English address
  const canonical = absolute(localePath(locales.includes(locale) ? locale : "en", path));
  const plain = typeof title === "string" ? `${title} — evéa` : title.absolute;
  const images = [image ?? "/opengraph-image.png"];
  return {
    title,
    description,
    alternates: { canonical, languages: locales.length > 1 ? alternates(path, locales) : undefined },
    openGraph: {
      title: plain,
      description,
      url: canonical,
      siteName: "evéa",
      type,
      locale: LOCALES.find((l) => l.id === locale)!.tag.replace("-", "_"),
      images,
    },
    twitter: { card: "summary_large_image", title: plain, description, images },
    robots: isPublic() && index ? { index: true, follow: true } : { index: false, follow: false },
  };
}
