"use client";

import { useT } from "@/components/i18n";
import { Button } from "@/components/ui/button";
import { inNightRitual, isPurchasable, type Product } from "@/lib/data";
import { useRitual } from "@/lib/nightstand";
import { useShop } from "@/lib/store";

/** The one thing to do with a piece. Nothing can be bought yet, so a piece is
 *  chosen (for the night ritual, or the vanity) or waited for. */
export default function ProductAction({
  product,
  variant = "button",
  onDone,
}: {
  product: Product;
  variant?: "button" | "link";
  /** after adding to the vanity (not for a ritual choice, which stays put) */
  onDone?: () => void;
}) {
  const t = useT();
  const { addToBag, setBagOpen, justAdded } = useShop();
  const ritual = useRitual();
  const linkClass = "link-u py-2 text-[13px] text-burgundy";

  const choosing = inNightRitual(product.id);
  const chosen = choosing && ritual.has(product.id);
  const label = choosing
    ? t(chosen ? "in my night ritual ✓" : "add to my night ritual")
    : isPurchasable(product)
      ? t(justAdded === product.id ? "added to your bag ✓" : "add to bag")
      : t(justAdded === product.id ? "added to your vanity ✓" : "add to your vanity");
  const run = () => {
    if (choosing) return ritual.toggle(product.id);
    addToBag(product);
    if (onDone) onDone();
    else window.setTimeout(() => setBagOpen(true), 350);
  };
  const shared = { type: "button" as const, onClick: run, "aria-pressed": choosing ? chosen : undefined, "aria-label": `${label}: ${t(product.name)}` };

  return variant === "link" ? (
    <button {...shared} className={linkClass}>{label}</button>
  ) : (
    <Button {...shared} size="lg">{label}</Button>
  );
}
