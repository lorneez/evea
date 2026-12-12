"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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
  "link-u whitespace-nowrap py-2 text-[14px] tracking-[0.01em] text-charcoal-soft transition-colors duration-300 hover:text-burgundy aria-[current=page]:text-burgundy";

export default function SiteHeader() {
  const pathname = usePathname();
  const { bagCount, setBagOpen, email, signedUp } = useShop();
  const { siteName } = useCatalog();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const current = (href: string) => (pathname === href ? "page" : undefined);

  const bag = (
    <button
      type="button"
      onClick={() => setBagOpen(true)}
      className="group/bag relative flex h-10 items-center gap-2 rounded-full bg-burgundy px-4 text-[13px] font-medium text-ivory shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset,0_8px_20px_-10px_rgba(123,30,58,0.7)] transition-all duration-300 hover:-translate-y-px hover:bg-burgundy-deep active:scale-95"
      aria-label={`open bag, ${bagCount} items`}
    >
      bag
      <span
        key={bagCount}
        className={cn(
          "flex h-5 min-w-5 items-center justify-center rounded-full bg-ivory px-1 text-[11px] font-semibold text-burgundy",
          bagCount > 0 ? "pop-in" : "opacity-60"
        )}
      >
        {bagCount}
      </span>
    </button>
  );

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div
        className={cn(
          "mx-auto flex h-[60px] max-w-6xl items-center justify-between gap-4 rounded-full border px-4 transition-all duration-500 ease-[var(--ease-out)] sm:px-6",
          scrolled
            ? "border-white/80 bg-white/70 shadow-[0_18px_40px_-22px_rgba(48,43,44,0.35)] backdrop-blur-2xl backdrop-saturate-150"
            : "border-transparent bg-white/30 backdrop-blur-md"
        )}
      >
        {/* left nav — desktop */}
        <nav className="hidden flex-1 items-center gap-7 lg:flex" aria-label="primary">
          {NAV.slice(0, 3).map((item) => (
            <Link key={item.href} href={item.href} aria-current={current(item.href)} className={navLink}>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* wordmark */}
        <Link
          href="/"
          className="font-display text-[30px] leading-none tracking-[0.015em] text-burgundy lowercase transition-opacity hover:opacity-80"
          aria-label={`${siteName} — home`}
        >
          {siteName}
        </Link>

        {/* right */}
        <div className="flex flex-1 items-center justify-end gap-6">
          <nav className="hidden items-center gap-7 lg:flex" aria-label="secondary">
            {NAV.slice(3).map((item) => (
              <Link key={item.href} href={item.href} aria-current={current(item.href)} className={navLink}>
                {item.label}
              </Link>
            ))}
            <Link href="/#join" className={navLink}>
              {signedUp ? email?.split("@")[0] : "join"}
            </Link>
          </nav>
          {bag}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="-mr-1 flex size-10 items-center justify-center rounded-full transition-colors hover:bg-burgundy/[0.06] lg:hidden"
            aria-label="open menu"
          >
            <span className="relative block h-3 w-[18px]" aria-hidden="true">
              <span className="absolute left-0 top-0 h-px w-full bg-charcoal" />
              <span className="absolute bottom-0 left-0 h-px w-2/3 bg-charcoal" />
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
              aria-label="close menu"
              className="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-burgundy/[0.06]"
            >
              <span className="relative block size-[18px]" aria-hidden="true">
                <span className="absolute left-0 top-1/2 h-px w-full rotate-45 bg-charcoal" />
                <span className="absolute left-0 top-1/2 h-px w-full -rotate-45 bg-charcoal" />
              </span>
            </SheetClose>
          </div>
          <SheetDescription className="sr-only">site navigation</SheetDescription>
          <nav className="stagger mt-8 flex flex-col" aria-label="menu">
            {[{ href: "/", label: "home" }, ...NAV, { href: "/cart", label: "your nightstand" }].map((item, i) => (
              <SheetClose asChild key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current(item.href)}
                  style={{ "--i": i } as React.CSSProperties}
                  className="flex items-baseline justify-between border-b border-line/70 py-4 font-display text-[34px] leading-none text-charcoal lowercase transition-colors hover:text-burgundy aria-[current=page]:text-burgundy"
                >
                  {item.label}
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
