"use client";

import { useT, useLocale } from "@/components/i18n";
import { openCookiePreferences } from "@/components/consent";
import LanguageMenu from "@/components/language-menu";
import Link from "@/components/link";
import NewsletterForm from "@/components/newsletter-form";
import { Button } from "@/components/ui/button";
import { useViewer } from "@/components/viewer";
import Wordmark from "@/components/wordmark";
import { FOOTER_COLUMNS } from "@/lib/footer";
import { stripLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useCatalog } from "@/lib/settings";

/** The sign-on bonus belongs to accounts; the letters need only an email. */
function Join() {
  const t = useT();
  // the nightstand has its own form for the same list
  const listed = stripLocale(usePathname()) !== "/nightstand";
  const viewer = useViewer();
  const { discountPct, discountCode, showPrices } = useCatalog();

  // the account is only worth a panel of its own while it carries an offer
  const offer = showPrices;
  if (!offer && !listed) return null;
  return (
    <div id="join" className={cn("glass scroll-mt-24 rounded-[36px] p-8 sm:p-14", offer && listed ? "grid gap-10 md:grid-cols-2 md:gap-16" : "mx-auto max-w-2xl text-center")}>
      {offer && (
      <div>
        <p className="eyebrow">{t("your account")}</p>
        {viewer ? (
          <>
            <h2 className="h-card mt-4 max-w-md text-charcoal">
              {viewer.name ? t("welcome, {name}.", { name: viewer.name }) : t("welcome — you’re in.")}
            </h2>
            {showPrices && (
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-charcoal-soft">
                {t("code {code} takes {pct}% off your bag, and it’s already applied.", { code: discountCode, pct: discountPct })}
              </p>
            )}
            <Button asChild size="lg" className="mt-7">
              <Link href="/account">{t("your account")}</Link>
            </Button>
          </>
        ) : (
          <>
            <h2 className="h-card mt-4 max-w-md text-charcoal">{showPrices ? t("take {pct}% off your first ritual.", { pct: discountPct }) : t("a place of your own.")}</h2>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-charcoal-soft">
              {t(showPrices ? "create an account with your email and a password. your welcome offer is applied when you sign in." : "create an account with your email and a password.")}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button asChild size="lg">
                <Link href="/signup">{t("create an account")}</Link>
              </Button>
              <Link href="/signin" className="link-u py-2 text-[14px] text-burgundy">{t("sign in")}</Link>
            </div>
          </>
        )}
      </div>
      )}
      {listed && (
        <div className={offer ? "border-t border-line pt-10 md:border-l md:border-t-0 md:pl-16 md:pt-0" : undefined}>
          <p className="eyebrow">{t("the ritual edit")}</p>
          <h2 className="h-card mt-4 text-charcoal">{t("something lovely is coming.")}</h2>
          <p className="mb-7 mt-4 text-[15px] leading-relaxed text-charcoal-soft">
            {t("a note from evéa when The Night Ritual is ready to discover, with occasional updates from our world.")}
          </p>
          <div className="text-left">
            <NewsletterForm />
          </div>
        </div>
      )}
    </div>
  );
}

export default function SiteFooter() {
  const { siteName, showPrices } = useCatalog();
  const t = useT();
  const locale = useLocale();
  const viewer = useViewer();
  const itemClass = "link-u w-fit py-1.5 text-left text-[14px] leading-snug text-charcoal transition-colors hover:text-burgundy";

  return (
    <footer className="relative z-10 overflow-hidden pt-10">
      <div className="page">
        <Join />

        <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line pt-12 md:grid-cols-4">
          {FOOTER_COLUMNS.map((col) => (
            <nav key={col.title} aria-label={t(col.title)} className="flex flex-col">
              <p className="eyebrow mb-4">{t(col.title)}</p>
              {col.links.map((l) => (
                <Link key={l.href} href={l.href === "/signin" && viewer ? "/account" : l.href} className={itemClass}>
                  {t(l.href === "/signin" && viewer ? "your account" : l.label)}
                </Link>
              ))}
            </nav>
          ))}
        </div>

        {/* the name, set into the background */}
        <div aria-hidden="true" className="pointer-events-none mt-12 flex select-none justify-center opacity-30">
          <Wordmark name={siteName} className="w-full max-w-4xl text-center text-[clamp(6rem,24vw,18rem)] leading-none text-burgundy" />
        </div>

        <div className="relative border-t border-line py-6 text-xs text-charcoal-soft">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <nav aria-label={t("legal")} className="flex flex-wrap justify-center gap-x-5 gap-y-1 md:justify-start">
              <button type="button" onClick={openCookiePreferences} className="link-u py-1.5 text-burgundy">
                {t("cookie preferences")}
              </button>
            </nav>
            <LanguageMenu locale={locale} label={t("language")} />
          </div>
          <div className="mt-4 flex flex-col items-center justify-between gap-2 text-center md:flex-row md:text-left">
            <p>© {new Date().getFullYear()} {siteName}. {t("all rights reserved.")}</p>
            <div className="flex flex-wrap items-center justify-center gap-x-5">
              <p>{t(showPrices ? "prices are samples, and products are design concepts, while the brand takes shape." : "products are design concepts while the brand takes shape.")}</p>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("open-control-panel"))}
                className="link-u px-1 py-1.5 text-burgundy sm:hidden"
              >
                {t("customize")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
