import type { MetadataRoute } from "next";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { EXTRAS, NIGHTSTAND, PRODUCTS } from "@/lib/data";
import { isLocale, LOCALES, localePath } from "@/lib/i18n";
import { LEGAL_DOCS } from "@/lib/legal/docs";
import { absolute, alternates, isPublic } from "@/lib/site";

export const dynamic = "force-dynamic";

const PAGES = ["/", "/about", "/nightstand", "/shop", "/collections", "/ritual", "/quiz", "/news"];

/** Every page once per language it exists in, each pointing at the others. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isPublic()) return [];
  const stories = await fetchQuery(api.news.list, { locale: "en" }, { url: process.env.NEXT_PUBLIC_CONVEX_URL! }).catch(() => []);
  const all = LOCALES.map((l) => l.id);
  const entries = [
    ...[...PAGES, ...[...PRODUCTS, ...EXTRAS, ...NIGHTSTAND].map((p) => `/shop/${p.id}`)].map((path) => ({ path, locales: all, updated: undefined as number | undefined })),
    ...stories.map((s) => ({ path: `/news/${s.slug}`, locales: s.translated.filter(isLocale), updated: s.updatedAt })),
    ...Object.values(LEGAL_DOCS).filter((d) => !("store" in d)).map((d) => ({ path: d.path, locales: all, updated: undefined })),
  ];
  return entries.flatMap(({ path, locales, updated }) =>
    locales.map((locale) => ({
      url: absolute(localePath(locale, path)),
      lastModified: updated ? new Date(updated) : undefined,
      alternates: locales.length > 1 ? { languages: alternates(path, locales) } : undefined,
    })),
  );
}
