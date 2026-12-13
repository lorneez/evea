"use client";

import type { ReactNode } from "react";
import { LOCALE_COOKIE } from "@/lib/i18n";

/** Switches to English, like the language menu, so the choice sticks. */
export default function EnglishLink({ path, children }: { path: string; children: ReactNode }) {
  return (
    <a
      href={path}
      className="link-u text-burgundy"
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE}=en; path=/; max-age=31536000; samesite=lax`;
      }}
    >
      {children}
    </a>
  );
}
