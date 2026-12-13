"use client";

import { usePrice } from "@/lib/settings";
import { useState, type ReactNode } from "react";
import { ColorSwatches } from "@/components/color-swatches";
import ConceptNote from "@/components/concept-note";
import Link from "@/components/link";
import { useT } from "@/components/i18n";
import ProductAction from "@/components/product-action";
import ProductPhoto from "@/components/product-photo";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { track } from "@/lib/analytics";
import { type Product } from "@/lib/data";
import { useShop } from "@/lib/store";

/**
 * A closer look at one piece, without leaving the page. `trigger` must be a
 * single element that can take a ref and click handler; Radix returns focus to
 * it on close.
 */
export default function ProductDetail({ product, trigger }: { product: Product; trigger: ReactNode }) {
  const t = useT();
  const price = usePrice();
  const { setBagOpen, picked } = useShop();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(0);
  const shade = picked[product.id] ?? product.colors?.[0];
  const shots = shade ? product.shots?.[shade] : product.gallery;

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (next) track("product_view", product.id);
        setOpen(next);
      }}
    >
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent side="detail">
        <SheetClose
          aria-label={t("close")}
          className="paper absolute right-4 top-4 z-10 flex size-11 items-center justify-center rounded-sm text-[18px] text-charcoal transition-colors hover:text-burgundy"
        >
          ×
        </SheetClose>
        {shots ? (
          <div className="relative shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element -- served from public/ */}
            <img
              src={shots[view] ?? shots[0]}
              alt={t(product.name)}
              // a styled scene is wide, so it is shown whole rather than cropped to the frame
              className={`aspect-[4/3] w-full sm:aspect-square ${/[/-]scene\.jpg$/.test(shots[view] ?? "") ? "bg-[#e6d6c8] object-contain" : "object-cover"}`}
            />
            <div className={`absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2 ${shots.length < 2 ? "hidden" : ""}`}>
              {shots.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`${t(product.name)} ${i + 1}/${shots.length}`}
                  aria-pressed={i === view}
                  onClick={() => setView(i)}
                  className="size-14 overflow-hidden rounded-md border-2 border-white/80 shadow-md aria-pressed:border-burgundy"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ProductPhoto product={product} eager className="aspect-[4/3] w-full shrink-0 sm:aspect-square" />
        )}
        <div className="flex flex-col p-6 sm:p-10">
          <p className="eyebrow">{t(product.no)}</p>
          <SheetTitle className="h-card mt-3 text-charcoal">{t(product.name)}</SheetTitle>
          <p className="lead mt-2">{t(product.blurb)}</p>
          <SheetDescription className="mt-5 border-t border-line pt-5 text-[15px] leading-relaxed text-charcoal-soft">
            {t(product.detail)}
          </SheetDescription>
          <ColorSwatches product={product} className="mt-5 -ml-1.5" />
          {product.note && <p className="mt-4 text-[13px] leading-relaxed text-charcoal-soft">{t(product.note)}</p>}
          <ConceptNote className="mt-4" />
          {!product.id.includes("collection") && product.id !== "night-edit" && (
            <Link href={`/shop/${product.id}`} className="link-u mt-3 w-fit py-1 text-[13px] text-burgundy">
              {t("see the full page")} →
            </Link>
          )}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
            <p className="text-[14px] text-charcoal tabular-nums">{price(product)}</p>
            <ProductAction
              product={product}
              onDone={() => {
                setOpen(false);
                // after the panel has left, so focus returns to the card first
                window.setTimeout(() => setBagOpen(true), 400);
              }}
            />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
