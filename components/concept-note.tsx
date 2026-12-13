"use client";

import { useT } from "@/components/i18n";
import { cn } from "@/lib/utils";

/** Shown beside product pictures while nothing is manufactured or for sale. */
export default function ConceptNote({ className }: { className?: string }) {
  const t = useT();
  return (
    <p className={cn("text-[12px] leading-relaxed text-charcoal-soft", className)}>
      {t("design concept, not a photograph of a finished product. packaging, color, materials and availability are subject to change. not available for purchase during the preview.")}
    </p>
  );
}
