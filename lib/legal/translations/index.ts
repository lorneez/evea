import type { LEGAL_DOCS } from "../docs";

// The policy pages in every language but English (the source, in ../docs.ts).
// [BRACKETED] blanks stay in English so they can be found and filled in all files.
export type Translation = Record<
  keyof typeof LEGAL_DOCS,
  { title: string; description: string; notice?: string; body: string }
>;

const LOADERS: Record<string, () => Promise<{ default: Translation }>> = {
  es: () => import("./es"),
  ko: () => import("./ko"),
  zh: () => import("./zh"),
  ja: () => import("./ja"),
  fr: () => import("./fr"),
  de: () => import("./de"),
  pt: () => import("./pt"),
  vi: () => import("./vi"),
};

/** The translated documents for a language, or null for English. */
export async function legalTranslation(lang: string): Promise<Translation | null> {
  return (await LOADERS[lang]?.())?.default ?? null;
}
