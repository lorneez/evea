"use client";

import { useT } from "@/components/i18n";
import Link from "@/components/link";
import { ColorSwatches } from "@/components/color-swatches";
import ProductDetail from "@/components/product-detail";
import ProductPhoto from "@/components/product-photo";
import { Button } from "@/components/ui/button";
import { money, type Product } from "@/lib/data";
import { cn } from "@/lib/utils";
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

/** `bare` drops the glass pane, for a card that sits on its own paper. */
export function ProductCard({ product, bare = false }: { product: Product; bare?: boolean }) {
  const { added, add } = useAdd(product);
  const t = useT();

  return (
    <article className={cn("group flex h-full flex-col", !bare && "glass lift rounded-[26px] p-2.5")}>
      <div className="relative">
        {/* the picture opens the closer look; the name below does the same for keyboards */}
        <ProductDetail
          product={product}
          trigger={
            <button type="button" tabIndex={-1} aria-hidden="true" className={cn("zoom-frame block w-full", bare ? "rounded-[3px]" : "rounded-[18px]")}>
              <ProductPhoto product={product} className="aspect-[4/5] w-full" />
            </button>
          }
        />
      </div>
      <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
        <h3 className="font-subhead text-title leading-tight text-charcoal lowercase">
          <ProductDetail
            product={product}
            trigger={
              <button type="button" className="text-left lowercase transition-colors hover:text-burgundy">
                {t(product.name)}
              </button>
            }
          />
        </h3>
        <p className="mt-1 text-[14px] leading-relaxed text-charcoal-soft">{t(product.blurb)}</p>
        <ColorSwatches product={product} className="mt-2 -ml-1.5" />
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 pt-3">
          <p className="text-[14px] tabular-nums text-charcoal">{t(money(product.price))}</p>
          <button
            type="button"
            onClick={add}
            aria-label={t("add {name} to bag", { name: t(product.name) })}
            className="link-u py-2 text-[13px] text-burgundy"
          >
            {added ? t("added ✓") : t("add to bag")}
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductRow({ product }: { product: Product }) {
  const { added, add } = useAdd(product);
  const t = useT();
  return (
    <article className="glass grid overflow-hidden rounded-[32px] sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="zoom-frame">
        <ProductPhoto product={product} className="aspect-[4/3] w-full sm:aspect-auto sm:h-full sm:min-h-[360px]" />
      </div>
      <div className="flex flex-col justify-center p-7 sm:p-12">
        <p className="eyebrow">{t(product.no)}</p>
        <h3 className="h-card mt-3 text-charcoal">{t(product.name)}</h3>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-charcoal-soft">{t(product.detail)}</p>
        <ColorSwatches product={product} className="mt-4 -ml-1.5" />
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
          <p className="text-[20px] font-medium tabular-nums text-charcoal">
            {t(money(product.price))}
            {product.compareAt && (
              <span className="ml-2 text-[15px] font-normal text-charcoal-soft line-through">
                {money(product.compareAt)}
              </span>
            )}
          </p>
          <Button size="lg" onClick={add}>
            {added ? t("added to your bag ✓") : t("add to bag")}
          </Button>
          <Link href="/quiz" className="link-u py-2 text-sm text-burgundy">
            {t("not sure? take the quiz")}
          </Link>
        </div>
      </div>
    </article>
  );
}
