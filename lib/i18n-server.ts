import { lang } from "next/root-params";
import { toLocale, type Dictionary, type Locale } from "@/lib/i18n";

/** The page's language, from its address, and its dictionary (only that one
 *  reaches the browser). */
export async function getI18n(): Promise<{ locale: Locale; dict: Dictionary }> {
  const locale = toLocale(await lang());
  const dict: Dictionary = locale === "en" ? {} : (await import(`./messages/${locale}.json`)).default;
  return { locale, dict };
}
