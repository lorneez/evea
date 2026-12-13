"use client";

import { useT } from "@/components/i18n";
import LanguageMenu from "@/components/language-menu";
import Wordmark from "@/components/wordmark";
import type { Locale } from "@/lib/i18n";
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type PointerEvent, type FocusEvent } from "react";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { FREE_SHIPPING_OVER } from "@/lib/data";
import { useViewer } from "@/components/viewer";
import { stripLocale } from "@/lib/i18n";
import { useCatalog } from "@/lib/settings";
import { useShop } from "@/lib/store";
import { cn } from "@/lib/utils";

/** the desktop bar splits around the centred name */
const SIDES = [
  [
    { href: "/shop", label: "shop" },
    { href: "/nightstand", label: "the nightstand" },
    { href: "/cart", label: "the vanity" },
  ],
  [
    { href: "/about", label: "about" },
    { href: "/quiz", label: "what’s best for me" },
  ],
];
/** the phone menu also lists the pages the bar leaves to the footer */
const MENU = [...SIDES.flat(), { href: "/collections", label: "collections" }, { href: "/ritual", label: "ritual" }, { href: "/news", label: "newsroom" }];

const navLink =
  "relative whitespace-nowrap rounded-full px-4 py-2 text-[13px] text-charcoal-soft transition-colors duration-300 hover:text-burgundy aria-[current=page]:bg-white/70 aria-[current=page]:text-burgundy aria-[current=page]:shadow-[inset_0_1px_0_#fff,0_4px_12px_-6px_rgb(123_30_58/0.35)]";

export default function SiteHeader({ locale }: { locale: Locale }) {
  const t = useT();
  const pathname = stripLocale(usePathname());
  const viewer = useViewer();
  const { bagCount, setBagOpen } = useShop();
  const { siteName } = useCatalog();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // the glass lens under the pointer or keyboard focus, one per side
  const [lens, setLens] = useState({ side: 0, x: 0, w: 0, on: false });
  const aim = (side: number, e: PointerEvent<HTMLElement> | FocusEvent<HTMLElement>) =>
    setLens({ side, x: e.currentTarget.offsetLeft, w: e.currentTarget.offsetWidth, on: true });
  const rest = () => setLens((l) => ({ ...l, on: false }));

  const current = (href: string) => (pathname === href ? "page" : undefined);

  const bag = (
    <button
      type="button"
      onClick={() => setBagOpen(true)}
      className="relative flex size-11 items-center justify-center rounded-full text-charcoal transition-colors hover:text-burgundy"
      aria-label={t("open bag, {n} items", { n: bagCount })}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 8h12l-1 12H7L6 8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      {bagCount > 0 && (
        <span
          key={bagCount}
          aria-hidden="true"
          className="pop-in absolute right-1 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-burgundy px-1 text-[10px] font-semibold text-ivory"
        >
          {bagCount}
        </span>
      )}
    </button>
  );

  // the home page opens with the name set large, so the bar holds it back until then
  const nameHidden = pathname === "/" && !scrolled;

  const side = (i: number) => (
    <nav className="relative hidden items-center gap-1 lg:flex" aria-label={t("primary")} onPointerLeave={rest} onBlur={rest}>
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 rounded-full bg-burgundy/[0.07] shadow-[inset_0_1px_0_rgb(255_255_255/0.9)] transition-[translate,width,opacity] duration-500 ease-[var(--ease-out)]"
        style={{ width: lens.w, translate: `${lens.x}px 0`, opacity: lens.on && lens.side === i ? 1 : 0 }}
      />
      {SIDES[i].map((item) => (
        <Link key={item.href} href={item.href} aria-current={current(item.href)} className={navLink} onPointerEnter={(e) => aim(i, e)} onFocus={(e) => aim(i, e)}>
          {t(item.label)}
        </Link>
      ))}
    </nav>
  );

  return (
    <>
    <p className="leather-strip relative z-10 px-4 py-2 text-center text-[11px] tracking-[0.16em] text-ivory uppercase">
      {t("free U.S. shipping on orders over ${n}", { n: FREE_SHIPPING_OVER })}
    </p>
    <header className="sticky top-0 z-[var(--z-header)] px-3 pt-3 sm:px-5">
      <div
        className={cn(
          "nav-glass mx-auto grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-full px-3 transition-[max-width,height] duration-700 ease-[var(--ease-out)]",
          scrolled ? "h-[56px] max-w-5xl" : "h-[64px] max-w-6xl"
        )}
      >
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="flex size-11 items-center justify-center rounded-full lg:hidden"
            aria-label={t("open menu")}
          >
            <span className="relative block h-2.5 w-[18px]" aria-hidden="true">
              <span className="absolute left-0 top-0 h-px w-full bg-charcoal" />
              <span className="absolute bottom-0 left-0 h-px w-full bg-charcoal" />
            </span>
          </button>
          {side(0)}
        </div>

        <Link
          href="/"
          className={cn(
            "px-2 leading-none text-burgundy transition-opacity duration-500 hover:opacity-70",
            nameHidden && "pointer-events-none opacity-0"
          )}
          tabIndex={nameHidden ? -1 : undefined}
          aria-label={`${siteName} — ${t("home")}`}
        >
          <Wordmark name={siteName} className="w-[124px] text-[32px] sm:w-[156px]" />
        </Link>

        <div className="flex items-center justify-end gap-1">
          {side(1)}
          <LanguageMenu locale={locale} label={t("language")} />
          <Link
            href={viewer ? "/account" : "/signin"}
            className="hidden size-11 items-center justify-center rounded-full transition-colors hover:text-burgundy sm:flex"
            aria-label={viewer ? (viewer.name ? t("your account, {name}", { name: viewer.name }) : t("your account")) : t("sign in")}
            title={viewer?.name ? t("hello, {name}.", { name: viewer.name }) : undefined}
          >
            {viewer?.name ? (
              <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-full bg-burgundy font-display text-[13px] uppercase text-ivory">
                {[...viewer.name][0]}
              </span>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="8" r="3.6" />
                <path d="M5 20c.8-3.8 3.6-5.6 7-5.6s6.2 1.8 7 5.6" />
              </svg>
            )}
          </Link>
          {bag}
        </div>
      </div>

      {/* mobile / tablet menu */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="top" className="px-6 pb-10 pt-5">
          <div className="flex items-center justify-between">
            <SheetTitle className="leading-none text-burgundy">
              <Wordmark name={siteName} className="w-[150px] text-[30px]" />
            </SheetTitle>
            <SheetClose
              aria-label={t("close menu")}
              className="flex size-11 items-center justify-center rounded-sm transition-colors hover:bg-burgundy/[0.06]"
            >
              <span className="relative block size-[18px]" aria-hidden="true">
                <span className="absolute left-0 top-1/2 h-px w-full rotate-45 bg-charcoal" />
                <span className="absolute left-0 top-1/2 h-px w-full -rotate-45 bg-charcoal" />
              </span>
            </SheetClose>
          </div>
          <SheetDescription className="sr-only">{t("site navigation")}</SheetDescription>
          <nav className="stagger mt-8 flex flex-col" aria-label={t("menu")}>
            {[{ href: "/", label: "home" }, ...MENU, { href: viewer ? "/account" : "/signin", label: viewer ? "your account" : "sign in" }].map((item, i) => (
              <SheetClose asChild key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current(item.href)}
                  style={{ "--i": i } as React.CSSProperties}
                  className="flex items-baseline justify-between border-b border-line/70 py-4 font-display text-[34px] leading-none text-charcoal lowercase transition-colors hover:text-burgundy aria-[current=page]:text-burgundy"
                >
                  {t(item.label)}
                  <span aria-hidden="true" className="text-[18px] text-rose-deep">
                    →
                  </span>
                </Link>
              </SheetClose>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
    </>
  );
}
