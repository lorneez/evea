"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useShop } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/shop", label: "shop" },
  { href: "/collections", label: "collections" },
  { href: "/ritual", label: "ritual" },
  { href: "/about", label: "about" },
  { href: "/quiz", label: "what's best for me" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const { bagCount, setBagOpen, email, signedUp } = useShop();

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ivory/80 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex items-center justify-between gap-4 py-4">
          {/* left nav — desktop */}
          <nav className="hidden flex-1 items-center gap-6 md:flex" aria-label="primary">
            {NAV.slice(0, 3).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-[13px] tracking-[0.14em] uppercase text-charcoal-soft transition-colors duration-300 hover:text-burgundy",
                  pathname === item.href && "text-burgundy"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* wordmark */}
          <div className="flex-1 md:flex-none md:text-center">
            <Link
              href="/"
              className="font-display text-[34px] leading-none tracking-[0.02em] text-burgundy lowercase"
              aria-label="evéa — home"
            >
              evéa
            </Link>
          </div>

          {/* right actions */}
          <div className="flex flex-1 items-center justify-end gap-4 sm:gap-6">
            <nav className="hidden items-center gap-6 md:flex" aria-label="secondary">
              {NAV.slice(3).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "text-[13px] tracking-[0.14em] uppercase text-charcoal-soft transition-colors duration-300 hover:text-burgundy",
                    pathname === item.href && "text-burgundy"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <Link
              href="/#join"
              className="hidden text-[13px] tracking-[0.14em] uppercase text-charcoal-soft transition-colors duration-300 hover:text-burgundy sm:block"
            >
              {signedUp ? email?.split("@")[0] : "join"}
            </Link>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="relative text-[13px] tracking-[0.14em] uppercase text-burgundy transition-colors duration-300 hover:text-burgundy-deep"
              aria-label={`open bag, ${bagCount} items`}
            >
              bag
              {bagCount > 0 && (
                <span className="absolute -right-4 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-burgundy px-1 text-[10px] font-semibold tracking-normal text-ivory">
                  {bagCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* mobile nav */}
        <nav
          className="flex gap-5 overflow-x-auto pb-3 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
          aria-label="primary mobile"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "whitespace-nowrap text-[12px] tracking-[0.14em] uppercase text-charcoal-soft transition-colors duration-300 hover:text-burgundy",
                pathname === item.href && "text-burgundy"
              )}
            >
              {item.label}
            </Link>
          ))}
          <span className="w-2 shrink-0" aria-hidden="true" />
        </nav>
      </div>
    </header>
  );
}
