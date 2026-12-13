"use client";

import { useT } from "@/components/i18n";
import LanguageMenu from "@/components/language-menu";
import type { Locale } from "@/lib/i18n";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type PointerEvent, type FocusEvent } from "react";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useCatalog } from "@/lib/settings";
import { useShop } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/shop", label: "shop" },
  { href: "/collections", label: "collections" },
  { href: "/ritual", label: "ritual" },
  { href: "/about", label: "about" },
  { href: "/quiz", label: "what’s best for me" },
];

const navLink =
  "relative whitespace-nowrap rounded-full px-4 py-2 text-[13px] text-charcoal-soft transition-colors duration-300 hover:text-burgundy aria-[current=page]:bg-white/70 aria-[current=page]:text-burgundy aria-[current=page]:shadow-[inset_0_1px_0_#fff,0_4px_12px_-6px_rgb(123_30_58/0.35)]";

export default function SiteHeader({ locale }: { locale: Locale }) {
  const t = useT();
  const pathname = usePathname();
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

  // the glass lens under the pointer or keyboard focus
  const [lens, setLens] = useState({ x: 0, w: 0, on: false });
  const aim = (e: PointerEvent<HTMLElement> | FocusEvent<HTMLElement>) =>
    setLens({ x: e.currentTarget.offsetLeft, w: e.currentTarget.offsetWidth, on: true });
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

  return (
    <header className="sticky top-0 z-[var(--z-header)] px-3 pt-3 sm:px-5">
      <div
        className={cn(
          "nav-glass mx-auto grid grid-cols-[1fr_auto] items-center gap-4 rounded-full pl-6 pr-3 transition-[max-width,height] duration-700 ease-[var(--ease-out)] lg:grid-cols-[1fr_auto_1fr]",
          scrolled ? "h-[52px] max-w-4xl xl:max-w-5xl" : "h-[60px] max-w-6xl"
        )}
      >
        <Link
          href="/"
          className="w-fit font-display text-[25px] leading-none text-burgundy lowercase transition-opacity hover:opacity-70"
          aria-label={`${siteName} — ${t("home")}`}
        >
          {siteName}
        </Link>

        <nav className="relative hidden items-center gap-1 lg:flex" aria-label={t("primary")} onPointerLeave={rest} onBlur={rest}>
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 rounded-full bg-burgundy/[0.07] shadow-[inset_0_1px_0_rgb(255_255_255/0.9)] transition-[translate,width,opacity] duration-500 ease-[var(--ease-out)]"
            style={{ width: lens.w, translate: `${lens.x}px 0`, opacity: lens.on ? 1 : 0 }}
          />
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} aria-current={current(item.href)} className={navLink} onPointerEnter={aim} onFocus={aim}>
              {t(item.label)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-1">
          <LanguageMenu locale={locale} label={t("language")} />
          {bag}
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
        </div>
      </div>

      {/* mobile / tablet menu */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="top" className="px-6 pb-10 pt-5">
          <div className="flex items-center justify-between">
            <SheetTitle className="font-display text-[30px] leading-none text-burgundy lowercase">
              {siteName}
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
            {[{ href: "/", label: "home" }, ...NAV, { href: "/cart", label: "your vanity" }, { href: "/#join", label: "join" }].map((item, i) => (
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
  );
}
