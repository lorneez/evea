"use client";

import { useT } from "@/components/i18n";
import Link from "@/components/link";
import { useMemo, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import Vanity from "@/components/vanity/vanity";
import type { SavedLine } from "@/lib/bag";
import { useCatalog } from "@/lib/settings";
import { resolveLines, useShop } from "@/lib/store";

/** A vanity opened from a share link. */
export default function SharedVanity({ saved }: { saved: SavedLine[] }) {
  const t = useT();
  const { byId } = useCatalog();
  const { addToBag, setBagOpen } = useShop();
  const lines = useMemo(() => resolveLines(saved, byId), [saved, byId]);
  const [added, setAdded] = useState(false);

  function addAll() {
    lines.forEach((l) => addToBag(l.product, l.qty, l.color));
    setAdded(true);
    setBagOpen(true);
  }

  return (
    <section aria-label={t("a shared vanity")} className="relative overflow-hidden pb-10 pt-2 sm:pt-4">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:px-8">
        <div>
          <p className="eyebrow">{t("shared with you")}</p>
          <h1 className="mt-1 font-display text-[40px] leading-none text-charcoal lowercase sm:text-[56px]">
            {t("their")} <em className="italic text-burgundy">{t("vanity.")}</em>
          </h1>
        </div>
        <p className="max-w-xs font-subhead text-[18px] leading-snug text-charcoal-soft sm:text-right sm:text-[20px]">
          {t("open the drawers, the cabinet, the little box. their pieces are lit.")}
        </p>
      </div>
      <div className="mt-4 sm:mt-6 sm:px-8">
        <Vanity shared={lines} />
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 px-5">
        {lines.length > 0 && (
          <Button size="lg" onClick={addAll} disabled={added}>
            {added ? t("added to your vanity ✓") : t("add these to your vanity")}
          </Button>
        )}
        <Link href="/cart" className={buttonVariants({ variant: "outline" })}>
          {t("see your own vanity")}
        </Link>
      </div>
    </section>
  );
}
