"use client";

import Link from "next/link";
import { ColorSwatches } from "@/components/color-swatches";
import ProductPhoto from "@/components/product-photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { money, type Product } from "@/lib/data";
import { useShop } from "@/lib/store";

function useAdd(product: Product) {
  const { addToBag, setBagOpen, justAdded } = useShop();
  return {
    added: justAdded === product.id,
    add: () => {
      addToBag(product);
      window.setTimeout(() => setBagOpen(true), 350);
    },
  };
}

export function ProductCard({ product }: { product: Product }) {
  const { added, add } = useAdd(product);

  return (
    <article className="group flex flex-col">
      <div className="relative">
        <div className="zoom-frame relative overflow-hidden rounded-[28px] bg-ivory-deep shadow-[0_30px_60px_-38px_rgba(48,43,44,0.55)] ring-1 ring-black/[0.04] transition-all duration-700 ease-[var(--ease-out)] group-hover:-translate-y-1 group-hover:shadow-[0_44px_70px_-36px_rgba(123,30,58,0.5)]">
          <ProductPhoto product={product} className="aspect-[4/5] w-full" />
          {product.tag && (
            <Badge variant="glass" className="absolute left-4 top-4">
              {product.tag}
            </Badge>
          )}
          {/* quick add: slides up on hover (desktop), always reachable on touch */}
          <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 transition-all duration-500 ease-[var(--ease-out)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 max-md:translate-y-0 max-md:opacity-100">
            <Button
              variant={added ? "dark" : "light"}
              size="sm"
              className="w-full"
              onClick={add}
              aria-label={`add ${product.name} to bag`}
            >
              {added ? "added ✓" : `add to bag — ${money(product.price)}`}
            </Button>
          </div>
        </div>
      </div>
      <div className="px-1 pt-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="eyebrow !text-[10px]">{product.no}</p>
          <p className="text-[15px] font-medium tabular-nums text-charcoal">
            {money(product.price)}
            {product.compareAt && (
              <span className="ml-2 text-sm font-normal text-charcoal-soft line-through">
                {money(product.compareAt)}
              </span>
            )}
          </p>
        </div>
        <h3 className="mt-1.5 font-subhead text-[26px] leading-tight text-charcoal lowercase">
          {product.name}
        </h3>
        <p className="mt-1 text-[15px] leading-relaxed text-charcoal-soft">{product.blurb}</p>
        <ColorSwatches product={product} className="mt-2 -ml-1.5" />
      </div>
    </article>
  );
}

export function ProductRow({ product }: { product: Product }) {
  const { added, add } = useAdd(product);
  return (
    <article className="glass grid overflow-hidden rounded-[32px] sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="zoom-frame">
        <ProductPhoto product={product} className="aspect-[4/3] w-full sm:aspect-auto sm:h-full sm:min-h-[360px]" />
      </div>
      <div className="flex flex-col justify-center p-7 sm:p-12">
        <p className="eyebrow">{product.no}</p>
        <h3 className="h-card mt-3 text-charcoal">{product.name}</h3>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-charcoal-soft">{product.detail}</p>
        <ColorSwatches product={product} className="mt-4 -ml-1.5" />
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
          <p className="text-[20px] font-medium tabular-nums text-charcoal">
            {money(product.price)}
            {product.compareAt && (
              <span className="ml-2 text-[15px] font-normal text-charcoal-soft line-through">
                {money(product.compareAt)}
              </span>
            )}
          </p>
          <Button size="lg" onClick={add}>
            {added ? "added to your bag ✓" : "add to bag"}
          </Button>
          <Link href="/quiz" className="link-u py-2 text-sm text-burgundy">
            not sure? take the quiz
          </Link>
        </div>
      </div>
    </article>
  );
}
