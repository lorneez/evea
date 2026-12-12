"use client";

import { COLORS, type Product } from "@/lib/data";
import { useShop } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ColorSwatches({ product, className }: { product: Product; className?: string }) {
  const { picked, pick } = useShop();
  if (!product.colors) return null;
  const current = picked[product.id] ?? product.colors[0];
  return (
    <div className={cn("flex flex-wrap items-center gap-x-1", className)} role="group" aria-label={`${product.name} color`}>
      {product.colors.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={COLORS[c].name}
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
        {COLORS[current].name}
      </span>
    </div>
  );
}

/** cut-out for a product in a color */
export function cutoutSrc(product: Product, color = product.colors?.[0]) {
  return color && color !== product.colors?.[0] ? `/vanity/${product.id}--${color}.png` : `/vanity/${product.id}.png`;
}
