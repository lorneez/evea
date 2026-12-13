/** Languages. English is the source text and the default: every lookup is keyed
 *  by the English string, so anything untranslated shows in English. */
export const LOCALES = [
  { id: "en", name: "English", tag: "en" },
  { id: "es", name: "Español", tag: "es" },
  { id: "ko", name: "한국어", tag: "ko" },
  { id: "zh", name: "简体中文", tag: "zh-Hans" },
  { id: "ja", name: "日本語", tag: "ja" },
  { id: "fr", name: "Français", tag: "fr" },
  { id: "de", name: "Deutsch", tag: "de" },
  { id: "pt", name: "Português", tag: "pt-BR" },
  { id: "vi", name: "Tiếng Việt", tag: "vi" },
] as const;

export type Locale = (typeof LOCALES)[number]["id"];
export type Dictionary = Record<string, string>;
export const LOCALE_COOKIE = "lang";

export const toLocale = (value: string | undefined): Locale =>
  LOCALES.find((l) => l.id === value)?.id ?? "en";

export type Vars = Record<string, string | number>;

/** Look up `text` and fill its {placeholders}. */
export function translate(dict: Dictionary, text: string, vars?: Vars): string {
  const out = dict[text] ?? text;
  return vars ? out.replace(/\{(\w+)\}/g, (m, key) => String(vars[key] ?? m)) : out;
}
