"use client";

import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { useT } from "@/components/i18n";
import Link from "@/components/link";

/** Returns to the page before this one. Someone who arrived from elsewhere
 *  (a new tab, a search result) has nothing to go back to here, so goes home. */
export default function BackLink() {
  const t = useT();
  const router = useRouter();

  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    // leave "open in new tab" and the like to the browser
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    // canGoBack only counts earlier pages of this site
    const nav = (window as Window & { navigation?: { canGoBack: boolean } }).navigation;
    if (!nav?.canGoBack) return;
    e.preventDefault();
    router.back();
  }

  return (
    <Link
      href="/"
      onClick={onClick}
      className="glass lift inline-flex h-11 items-center gap-2 rounded-full px-4 text-[14px] text-burgundy"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5M11 6l-6 6 6 6" />
      </svg>
      {t("back")}
    </Link>
  );
}
