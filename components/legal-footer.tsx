"use client";

import { openCookiePreferences } from "@/components/consent";
import { useLocale, useT } from "@/components/i18n";
import LanguageMenu from "@/components/language-menu";
import Link from "@/components/link";
import { FOOTER_COLUMNS } from "@/lib/footer";

const PAGES = FOOTER_COLUMNS.filter((c) => c.title === "customer care" || c.title === "legal").flatMap((c) => c.links);

export default function LegalFooter() {
  const t = useT();
  const locale = useLocale();
  return (
    <footer className="page border-t border-line py-8 text-center text-xs text-charcoal-soft">
      <nav aria-label={t("legal")} className="flex flex-wrap justify-center gap-x-5 gap-y-1">
        {PAGES.map((l) => (
          <Link key={l.href} href={l.href} className="link-u py-1.5 text-charcoal">{t(l.label)}</Link>
        ))}
        <button type="button" onClick={openCookiePreferences} className="link-u py-1.5 text-burgundy">{t("cookie preferences")}</button>
      </nav>
      <div className="mt-4 flex justify-center">
        <LanguageMenu locale={locale} label={t("language")} />
      </div>
      <p className="mt-4">© {new Date().getFullYear()} evéa. {t("all rights reserved.")}</p>
    </footer>
  );
}
