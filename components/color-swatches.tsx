"use client";

import { useT } from "@/components/i18n";
import { COLORS, type ColorId, type Product } from "@/lib/data";
import { useShop } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ColorSwatches({ product, className, current: shown }: { product: Product; className?: string; current?: ColorId }) {
  const { picked, pick } = useShop();
  const t = useT();
  if (!product.colors) return null;
  const current = shown ?? picked[product.id] ?? product.colors[0];
  return (
    <div className={cn("flex flex-wrap items-center gap-x-1", className)} role="group" aria-label={t("{name} color", { name: t(product.name) })}>
      {product.colors.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={t(COLORS[c].name)}
          aria-pressed={c === current}
          onClick={() => pick(product.id, c)}
          className={cn(
            "flex size-8 items-center justify-center rounded-full border transition-all duration-300 hover:scale-110",
            c === current ? "border-burgundy" : "border-transparent"
          )}
        >
          <span className="size-5 rounded-full ring-1 ring-charcoal/20" style={{ background: COLORS[c].hex }} />
        </button>
      ))}
      <span className="ml-1.5 text-[12px] text-charcoal-soft" aria-live="polite">
        {t(COLORS[current].name)}
      </span>
    </div>
  );
}

/** cut-out for a product in a color; the plain file is the burgundy one */
export function cutoutSrc(product: Product, color = product.colors?.[0]) {
  return product.cutouts !== false && color && color !== "burgundy" ? `/vanity/${product.id}--${color}.png` : `/vanity/${product.id}.png`;
}
