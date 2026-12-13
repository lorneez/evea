"use client";

import { useT } from "@/components/i18n";
import { useCatalog } from "@/lib/settings";
import { GIFT_OVER } from "@/lib/data";
import { cn } from "@/lib/utils";

/** The complimentary compact that comes with a larger order, and how far off it is. */
export default function GiftNote({ total, className }: { total: number; className?: string }) {
  const t = useT();
  const { showPrices } = useCatalog();
  const earned = total >= GIFT_OVER;
  // it depends on an order total, so it waits for approved prices
  if (!showPrices) return null;
  return (
    <div className={cn("flex items-center gap-4 rounded-2xl border border-burgundy/25 bg-paper px-4 py-3", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- served from public/ */}
      <img src="/products/mini-compact.jpg" alt="" aria-hidden="true" className="h-14 w-14 shrink-0 rounded-full object-cover" />
      <div className="min-w-0 flex-1">
        <p className="text-[14px] leading-snug text-burgundy">
          {earned
            ? t("your complimentary mini compact is included.")
            : total > 0
              ? t("add ${n} more for a complimentary mini compact.", { n: Math.ceil(GIFT_OVER - total) })
              : t("orders of ${n} or more come with a complimentary mini compact.", { n: GIFT_OVER })}
        </p>
        <span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-burgundy/15">
          <span
            className="block h-full rounded-full bg-burgundy transition-[width] duration-700"
            style={{ width: `${Math.min(100, (total / GIFT_OVER) * 100)}%` }}
          />
        </span>
      </div>
    </div>
  );
}
