"use client";

import Link from "next/link";
import ProductPhoto from "@/components/product-photo";
import { Button } from "@/components/ui/button";
import { money, type Product } from "@/lib/data";
import { useShop } from "@/lib/store";

export function ProductCard({ product }: { product: Product }) {
  const { addToBag, setBagOpen, justAdded } = useShop();
  const added = justAdded === product.id;

  return (
    <article className="group flex flex-col">
      <div className="relative overflow-hidden rounded-[22px] border border-line/60">
        <ProductPhoto product={product} className="aspect-[4/5] w-full" />
        {product.tag && (
          <span className="absolute left-4 top-4 rounded-full bg-ivory/90 px-3 py-1 text-[11px] tracking-[0.16em] uppercase text-burgundy backdrop-blur-sm">
            {product.tag}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-1 pt-5">
        <p className="text-[11px] tracking-[0.2em] uppercase text-rose-deep">{product.no}</p>
        <h3 className="mt-1 min-h-[3.6rem] font-subhead text-[26px] leading-tight text-charcoal lowercase">
          {product.name}
        </h3>
        <p className="mt-1 min-h-[2.9rem] text-[15px] leading-relaxed text-charcoal-soft">{product.blurb}</p>
        <div className="mt-4 flex items-center justify-between">
          <p className="text-[16px] font-medium text-charcoal">
            {money(product.price)}
            {product.compareAt && (
              <span className="ml-2 text-sm font-normal text-charcoal-soft line-through">
                {money(product.compareAt)}
              </span>
            )}
          </p>
          <Button
            variant={added ? "dark" : "primary"}
            size="sm"
            onClick={() => {
              addToBag(product);
              window.setTimeout(() => setBagOpen(true), 350);
            }}
          >
            {added ? "added ✓" : "add to bag"}
          </Button>
        </div>
      </div>
    </article>
  );
}

export function ProductRow({ product }: { product: Product }) {
  const { addToBag, setBagOpen, justAdded } = useShop();
  const added = justAdded === product.id;
  return (
    <article className="grid gap-6 rounded-[26px] border border-line/60 bg-[#fffdfb]/70 p-5 backdrop-blur-sm sm:grid-cols-[240px_1fr] sm:gap-10 sm:p-8">
      <ProductPhoto product={product} className="aspect-[4/5] w-full rounded-[18px] sm:aspect-auto sm:h-full sm:min-h-[300px]" />
      <div className="flex flex-col justify-center">
        <p className="text-[11px] tracking-[0.2em] uppercase text-rose-deep">{product.no}</p>
        <h3 className="mt-1 font-display text-[32px] leading-[1.05] text-charcoal lowercase sm:text-[40px]">
          {product.name}
        </h3>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-charcoal-soft">
          {product.detail}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <p className="text-[18px] font-medium text-charcoal">
            {money(product.price)}
            {product.compareAt && (
              <span className="ml-2 text-[15px] font-normal text-charcoal-soft line-through">
                {money(product.compareAt)}
              </span>
            )}
          </p>
          <Button
            onClick={() => {
              addToBag(product);
              window.setTimeout(() => setBagOpen(true), 350);
            }}
          >
            {added ? "added to your bag ✓" : "add to bag"}
          </Button>
          <Link
            href="/quiz"
            className="py-2 text-sm text-burgundy underline decoration-burgundy/40 underline-offset-4 transition-colors hover:text-burgundy-deep"
          >
            not sure? take the quiz
          </Link>
        </div>
      </div>
    </article>
  );
}
