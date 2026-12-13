"use client";

import { useT } from "@/components/i18n";
import { GIFT_OVER } from "@/lib/data";

/** The complimentary compact that comes with a larger order. */
export default function GiftNote({ total }: { total: number }) {
  const t = useT();
  return (
    <p className="mt-3 flex items-center gap-3 text-[13px] text-burgundy">
      {/* eslint-disable-next-line @next/next/no-img-element -- served from public/ */}
      <img src="/products/mini-compact.jpg" alt="" aria-hidden="true" className="h-12 w-12 shrink-0 rounded-full object-cover" />
      {total >= GIFT_OVER
        ? t("your complimentary mini compact is included.")
        : t("orders of ${n} or more come with a complimentary mini compact.", { n: GIFT_OVER })}
    </p>
  );
}
