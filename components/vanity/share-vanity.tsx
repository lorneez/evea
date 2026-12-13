"use client";

import { useLocale, useT } from "@/components/i18n";
import { track } from "@/lib/analytics";
import { localePath } from "@/lib/i18n";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { encodeShare, SHARE_PARAM } from "@/lib/bag";
import type { BagLine } from "@/lib/store";

/** A link holding only product ids, colors and quantities. */
export default function ShareVanity({ lines }: { lines: BagLine[] }) {
  const t = useT();
  const locale = useLocale();
  const [sent, setSent] = useState<{ url: string; copied: boolean } | null>(null);
  const query = encodeShare(lines.map((l) => ({ id: l.product.id, color: l.color, qty: l.qty })));

  async function share() {
    track("share_vanity");
    const url = `${window.location.origin}${localePath(locale, "/cart")}?${SHARE_PARAM}=${query}`;
    // the share sheet on touch devices; a copied link everywhere else
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setSent({ url, copied: true });
    } catch {
      setSent({ url, copied: false });
    }
  }

  // a note about an older version of the vanity would be misleading
  const current = sent?.url.endsWith(`=${query}`) ? sent : null;

  return (
    <div className="mt-5 flex flex-col items-center gap-2 px-5 text-center">
      <Button variant="outline" onClick={share}>
        {t("share your vanity")}
      </Button>
      <p role="status" className="text-[13px] text-charcoal-soft">
        {current && (current.copied ? t("link copied.") : t("copy this link:"))}
      </p>
      {current && !current.copied && (
        <input
          readOnly
          aria-label={t("link to your vanity")}
          value={current.url}
          onFocus={(e) => e.currentTarget.select()}
          className="h-11 w-full max-w-md rounded-sm border border-line bg-paper px-4 text-[13px] text-charcoal"
        />
      )}
    </div>
  );
}
