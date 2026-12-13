"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LOCALE_COOKIE, LOCALES, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** A native select behind a small pill: keyboard and phone pickers come free. */
export default function LanguageMenu({ locale, label, className }: { locale: Locale; label: string; className?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  function choose(next: string) {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    // re-renders in the new language; the page's state is kept
    start(() => router.refresh());
  }

  return (
    <span
      className={cn(
        "relative flex h-10 shrink-0 items-center gap-1 rounded-full px-3 text-[12px] font-medium uppercase text-burgundy focus-within:border-burgundy",
        pending && "opacity-60",
        className
      )}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18Z" />
      </svg>
      <span aria-hidden="true">{locale}</span>
      <select
        aria-label={label}
        value={locale}
        onChange={(e) => choose(e.target.value)}
        className="absolute inset-0 w-full cursor-pointer appearance-none opacity-0"
      >
        {LOCALES.map((l) => (
          <option key={l.id} value={l.id} lang={l.tag}>
            {l.name}
          </option>
        ))}
      </select>
    </span>
  );
}
