"use client";

import { useT } from "@/components/i18n";
import { useEffect, useMemo, useState } from "react";
import ProductPhoto from "@/components/product-photo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { money } from "@/lib/data";
import { useCatalog, usePrice } from "@/lib/settings";
import { useShop, type MeshMood } from "@/lib/store";
import { cn } from "@/lib/utils";

const MINUTES: Record<string, number> = { "no-001": 2, moisturizer: 3, "sleep-mask": 1, "travel-case": 2 };
const ACCENTS: Record<string, string> = {
  "no-001": "#a83258",
  moisturizer: "#d59aae",
  "sleep-mask": "#7b1e3a",
  "travel-case": "#5c1229",
};
const STEP_NAMES: Record<string, string> = {
  "no-001": "treat",
  moisturizer: "seal",
  "sleep-mask": "darken",
  "travel-case": "pack",
};

/**
 * Build-your-ritual: picking steps reshapes the panel's accent, shifts the
 * room's mood, and composes a bundle with its savings. Front-end only.
 */
export default function RitualBuilder() {
  const { addToBag, setBagOpen, setMood, justAdded } = useShop();
  const { products, nightEdit, nightEditSavings, showPrices } = useCatalog();
  const [selected, setSelected] = useState<string[]>(["no-001", "moisturizer"]);

  const t = useT();
  const price = usePrice();
  const allFour = selected.length === products.length;
  const compareAt = useMemo(
    () => selected.reduce((sum, id) => sum + (products.find((p) => p.id === id)?.price ?? 0), 0),
    [selected, products]
  );
  const total = allFour ? nightEdit.price : compareAt;
  const saved = compareAt - total;
  const minutes = selected.reduce((sum, id) => sum + (MINUTES[id] ?? 0), 0);

  // The room responds: the mesh mood follows the ritual being built.
  useEffect(() => {
    let mood: MeshMood = "calm";
    if (allFour) mood = "deep";
    else if (selected.includes("sleep-mask")) mood = "dusk";
    else if (selected.length > 0) mood = "warm";
    setMood(mood);
    return () => setMood("calm");
  }, [selected, allFour, setMood]);

  const accent = selected.length > 0 ? ACCENTS[selected[selected.length - 1]] : "#d59aae";

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  function addRitual() {
    if (selected.length === 0) return;
    if (allFour) addToBag(nightEdit);
    else selected.forEach((id) => {
      const p = products.find((x) => x.id === id);
      if (p) addToBag(p);
    });
    window.setTimeout(() => setBagOpen(true), 350);
  }

  const added = justAdded !== null && selected.length > 0;

  return (
    <section aria-label={t("build your ritual")} className="mx-auto max-w-6xl px-5 sm:px-8">
      <p className="eyebrow">{t("build your ritual")}</p>
      <h2 className="h-section mt-4">
        {t("tap the steps")}
        <br />
        <em className="font-medium italic text-burgundy">{t("you keep.")}</em>
      </h2>
      <p className="lead mt-5 max-w-md">{t("the evening assembles itself. the room shifts with it.")}</p>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => {
          const on = selected.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => toggle(p.id)}
              aria-pressed={on}
              className={cn(
                "glass lift group relative overflow-hidden rounded-lg p-3 text-left",
                on && "ring-2 ring-burgundy"
              )}
            >
              <span className="zoom-frame block overflow-hidden rounded-[12px]">
                <ProductPhoto product={p} className="aspect-square w-full" />
              </span>
              <span className="mt-4 flex items-baseline justify-between gap-2 px-2">
                <span className="font-subhead text-[24px] leading-tight text-charcoal lowercase">
                  {t(STEP_NAMES[p.id])}
                </span>
                <span className="text-[12px] tabular-nums text-burgundy">{price(p)}</span>
              </span>
              <span className="mt-1 block px-2 pb-2 text-[13px] leading-relaxed text-charcoal-soft">
                {p.no} · {t(p.name)} · {t("{n} min", { n: MINUTES[p.id] })}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute right-6 top-6 flex size-7 items-center justify-center rounded-full text-[13px] font-semibold shadow-sm transition-all duration-500 ease-[var(--ease-spring)]",
                  on ? "scale-100 bg-burgundy text-ivory" : "scale-90 bg-paper text-charcoal-soft"
                )}
              >
                {on ? "✓" : "+"}
              </span>
            </button>
          );
        })}
      </div>

      {/* composed evening — accent follows the last step picked */}
      <Card
        className="mt-6 p-7 transition-[background] duration-700 sm:p-10"
        style={{ background: `linear-gradient(115deg, var(--color-paper) 30%, ${accent}2e 100%)` }}
      >
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">{t("your evening")}</p>
            <p className="mt-3 font-display text-[34px] leading-tight text-charcoal lowercase sm:text-[42px]">
              {selected.length === 0
                ? t("nothing picked yet.")
                : t(selected.length > 1 ? "{n} steps, {m} minutes, yours." : "{n} step, {m} minutes, yours.", { n: selected.length, m: minutes })}
            </p>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-charcoal-soft">
              {allFour && showPrices
                ? t("the whole ritual — one box, the printed guide, and {amount} kept.", { amount: t(money(nightEditSavings)) })
                : selected.length === 0
                  ? t("choose a step above and watch the evening — and the room — take shape.")
                  : selected.map((id) => t(products.find((p) => p.id === id)?.name ?? "")).join(" · ")}
            </p>
          </div>
          <div className="shrink-0 md:text-right">
            {showPrices && (
            <>
            <p className="font-display text-[44px] leading-none tabular-nums text-charcoal">
              {t(money(total))}
              {saved > 0 && (
                <span className="ml-3 font-sans text-[16px] font-normal text-charcoal-soft line-through">
                  {t(money(compareAt))}
                </span>
              )}
            </p>
            <p className="mt-2 text-[13px] text-burgundy">
              {saved > 0
                ? t("save {amount} · {pct}% — the night edit", { amount: t(money(saved)), pct: Math.round((saved / compareAt) * 100) })
                : selected.length > 0
                  ? t("pieces at their own prices")
                  : t("the ritual, at your scale")}
            </p>
            </>
            )}
            <Button size="lg" onClick={addRitual} disabled={selected.length === 0} className="mt-5 w-full md:w-auto">
              {added
                ? t("added to your vanity ✓")
                : !showPrices
                  ? t("add to your vanity")
                  : allFour
                  ? t("add the night edit — {price}", { price: t(money(nightEdit.price)) })
                  : t("add your ritual — {price}", { price: t(money(total)) })}
            </Button>
          </div>
        </div>
      </Card>
    </section>
  );
}
