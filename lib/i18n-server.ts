import { cookies } from "next/headers";
import { LOCALE_COOKIE, toLocale, type Dictionary, type Locale } from "@/lib/i18n";

/** The visitor's language and its dictionary (only that one reaches the browser). */
export async function getI18n(): Promise<{ locale: Locale; dict: Dictionary }> {
  const locale = toLocale((await cookies()).get(LOCALE_COOKIE)?.value);
  const dict: Dictionary = locale === "en" ? {} : (await import(`./messages/${locale}.json`)).default;
  return { locale, dict };
}
