"use client";

import { useEffect, useMemo, useState } from "react";
import ProductPhoto from "@/components/product-photo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { money } from "@/lib/data";
import { useCatalog } from "@/lib/settings";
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
  const { products, nightEdit, nightEditSavings } = useCatalog();
  const [selected, setSelected] = useState<string[]>(["no-001", "moisturizer"]);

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
    <section aria-label="build your ritual" className="mx-auto max-w-6xl px-5 sm:px-8">
      <p className="eyebrow">build your ritual</p>
      <h2 className="h-section mt-4">
        tap the steps
        <br />
        <em className="font-medium italic text-burgundy">you keep.</em>
      </h2>
      <p className="lead mt-5 max-w-md">the evening assembles itself. the room shifts with it.</p>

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
                "group relative overflow-hidden rounded-[26px] p-3 text-left ring-1 transition-all duration-500 ease-[var(--ease-out)] active:scale-[0.98]",
                on
                  ? "bg-white/90 shadow-[var(--shadow-lift)] ring-burgundy/50"
                  : "bg-white/45 ring-line/70 hover:-translate-y-0.5 hover:bg-white/70 hover:ring-rose-deep/40"
              )}
            >
              <span className="zoom-frame block rounded-[18px]">
                <ProductPhoto product={p} className="aspect-[4/3] w-full" />
              </span>
              <span className="mt-4 flex items-baseline justify-between gap-2 px-2">
                <span className="font-subhead text-[24px] leading-tight text-charcoal lowercase">
                  {STEP_NAMES[p.id]}
                </span>
                <span className="text-[14px] font-medium tabular-nums text-burgundy">{money(p.price)}</span>
              </span>
              <span className="mt-1 block px-2 pb-2 text-[13px] leading-relaxed text-charcoal-soft">
                {p.no} · {p.name} · {MINUTES[p.id]} min
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute right-6 top-6 flex size-7 items-center justify-center rounded-full text-[13px] font-semibold shadow-sm transition-all duration-500 ease-[var(--ease-spring)]",
                  on ? "scale-100 bg-burgundy text-ivory" : "scale-90 bg-white/90 text-charcoal-soft"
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
        style={{ background: `linear-gradient(115deg, rgba(255,253,251,0.9) 30%, ${accent}2e 100%)` }}
      >
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">your evening</p>
            <p className="mt-3 font-display text-[34px] leading-tight text-charcoal lowercase sm:text-[42px]">
              {selected.length === 0
                ? "nothing picked yet."
                : `${selected.length} step${selected.length > 1 ? "s" : ""}, ${minutes} minutes, yours.`}
            </p>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-charcoal-soft">
              {allFour
                ? `the whole ritual — one box, the printed guide, and ${money(nightEditSavings)} kept.`
                : selected.length === 0
                  ? "choose a step above and watch the evening — and the room — take shape."
                  : selected.map((id) => products.find((p) => p.id === id)?.name).join(" · ")}
            </p>
          </div>
          <div className="shrink-0 md:text-right">
            <p className="font-display text-[44px] leading-none tabular-nums text-charcoal">
              {money(total)}
              {saved > 0 && (
                <span className="ml-3 font-sans text-[16px] font-normal text-charcoal-soft line-through">
                  {money(compareAt)}
                </span>
              )}
            </p>
            <p className="mt-2 text-[13px] text-burgundy">
              {saved > 0
                ? `save ${money(saved)} · ${Math.round((saved / compareAt) * 100)}% — the night edit`
                : selected.length > 0
                  ? "pieces at their own prices"
                  : "the ritual, at your scale"}
            </p>
            <Button size="lg" onClick={addRitual} disabled={selected.length === 0} className="mt-5 w-full md:w-auto">
              {added
                ? "added to your bag ✓"
                : allFour
                  ? `add the night edit — ${money(nightEdit.price)}`
                  : `add your ritual — ${money(total)}`}
            </Button>
          </div>
        </div>
      </Card>
    </section>
  );
}
