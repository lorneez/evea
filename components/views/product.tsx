"use client";

import { useEffect, useState } from "react";
import { ColorSwatches } from "@/components/color-swatches";
import ConceptNote from "@/components/concept-note";
import { useT } from "@/components/i18n";
import Link from "@/components/link";
import ProductPhoto from "@/components/product-photo";
import StoryCard, { type Story } from "@/components/story-card";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { money } from "@/lib/data";
import { useCatalog } from "@/lib/settings";
import { useShop } from "@/lib/store";

export default function ProductView({ id, stories }: { id: string; stories: Story[] }) {
  const t = useT();
  const { byId } = useCatalog();
  const { addToBag, setBagOpen, justAdded, picked } = useShop();
  const [view, setView] = useState(0);
  const product = byId(id)!;
  const shade = picked[product.id] ?? product.colors?.[0];
  const shots = shade ? product.shots?.[shade] : product.gallery;
  const shot = shots?.[view] ?? shots?.[0];

  useEffect(() => {
    track("product_view", id);
  }, [id]);

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-8 sm:px-8">
      <nav aria-label={t("breadcrumb")} className="text-[13px] text-charcoal-soft">
        <Link href="/shop" className="link-u py-2 text-burgundy">{t("shop")}</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{t(product.name)}</span>
      </nav>

      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-14">
        <div>
          <div className="glass overflow-hidden rounded-[34px]">
            {shot ? (
              // eslint-disable-next-line @next/next/no-img-element -- served from public/
              <img
                src={shot}
                alt={t(product.name)}
                className={`aspect-square w-full ${/[/-]scene\.jpg$/.test(shot) ? "bg-[#e6d6c8] object-contain" : "object-cover"}`}
              />
            ) : (
              <ProductPhoto product={product} eager className="aspect-square w-full" />
            )}
          </div>
          {shots && shots.length > 1 && (
            <div className="mt-4 flex justify-center gap-3">
              {shots.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`${t(product.name)} ${i + 1}/${shots.length}`}
                  aria-pressed={src === shot}
                  onClick={() => setView(i)}
                  className="size-16 overflow-hidden rounded-xl border-2 border-white/80 shadow-md aria-pressed:border-burgundy"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center">
          <p className="eyebrow">{t(product.no)}</p>
          <h1 className="h-section mt-3 text-charcoal">{t(product.name)}</h1>
          <p className="lead mt-3">{t(product.blurb)}</p>
          <p className="mt-6 border-t border-line pt-6 text-[15px] leading-relaxed text-charcoal-soft">{t(product.detail)}</p>
          <ColorSwatches product={product} className="-ml-1.5 mt-6" />
          <div className="mt-8 flex items-center justify-between gap-5">
            <p className="font-display text-[32px] leading-none text-charcoal tabular-nums">{t(money(product.price))}</p>
            <Button
              size="lg"
              onClick={() => {
                addToBag(product);
                setBagOpen(true);
              }}
            >
              {justAdded === product.id ? t("added to your bag ✓") : t("add to bag")}
            </Button>
          </div>
          <ConceptNote className="mt-6" />
        </div>
      </div>

      {stories.length > 0 && (
        <section className="mt-20">
          <p className="eyebrow">{t("from the newsroom")}</p>
          <h2 className="h-card mb-7 mt-3 text-charcoal">{t("worth reading.")}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stories.map((s) => (
              <StoryCard key={s.slug} story={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
