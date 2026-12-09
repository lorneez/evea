"use client";

import { useEffect, useMemo, useState } from "react";
import ProductPhoto from "@/components/product-photo";
import { Button } from "@/components/ui/button";
import { money, NIGHT_EDIT, PRODUCTS } from "@/lib/data";
import { useShop } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { MeshMood } from "@/lib/store";

const MINUTES: Record<string, number> = {
  "no-001": 2,
  moisturizer: 3,
  "sleep-mask": 1,
  "travel-case": 2,
};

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
  const [selected, setSelected] = useState<string[]>(["no-001", "moisturizer"]);

  const allFour = selected.length === PRODUCTS.length;
  const total = useMemo(
    () =>
      allFour
        ? NIGHT_EDIT.price
        : selected.reduce(
            (sum, id) => sum + (PRODUCTS.find((p) => p.id === id)?.price ?? 0),
            0
          ),
    [selected, allFour]
  );
  const compareAt = useMemo(
    () =>
      selected.reduce(
        (sum, id) => sum + (PRODUCTS.find((p) => p.id === id)?.price ?? 0),
        0
      ),
    [selected]
  );
  const saved = compareAt - total;
  const minutes = selected.reduce((sum, id) => sum + (MINUTES[id] ?? 0), 0);

  // The room responds: the mesh mood follows the ritual being built.
  useEffect(() => {
    let mood: MeshMood = "calm";
    if (allFour) mood = "deep";
    else if (selected.includes("sleep-mask")) mood = "dusk";
    else if (selected.length > 0) mood = "warm";
    setMood(mood);
  }, [selected, allFour, setMood]);

  const accent =
    selected.length > 0 ? ACCENTS[selected[selected.length - 1]] : "#d59aae";

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function addRitual() {
    if (selected.length === 0) return;
    if (allFour) {
      addToBag(NIGHT_EDIT);
    } else {
      selected.forEach((id) => {
        const p = PRODUCTS.find((x) => x.id === id);
        if (p) addToBag(p);
      });
    }
    window.setTimeout(() => setBagOpen(true), 350);
  }

  const added = justAdded !== null && selected.length > 0;

  return (
    <section aria-label="build your ritual" className="mx-auto max-w-6xl px-5 sm:px-8">
      <p className="text-[11px] tracking-[0.26em] uppercase text-rose-deep">
        build your ritual
      </p>
      <h2 className="display-huge mt-3 text-charcoal lowercase">
        tap the steps
        <br />
        <em className="italic text-burgundy">you keep.</em>
      </h2>
      <p className="mt-4 max-w-md font-subhead text-[22px] leading-snug text-charcoal-soft">
        the evening assembles itself. the room shifts with it.
      </p>

      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PRODUCTS.map((p) => {
          const on = selected.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => toggle(p.id)}
              aria-pressed={on}
              className={cn(
                "group relative overflow-hidden rounded-[22px] border p-4 text-left transition-all duration-300",
                on
                  ? "border-burgundy/60 bg-[#fffdfb]/85 shadow-[0_24px_50px_-24px_rgba(123,30,58,0.45)]"
                  : "border-line/70 bg-[#fffdfb]/50 hover:border-rose-deep/50"
              )}
            >
              <span className="block overflow-hidden rounded-[14px]">
                <ProductPhoto product={p} className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.03]" />
              </span>
              <span className="mt-4 flex items-baseline justify-between gap-2">
                <span className="font-subhead text-[21px] leading-tight text-charcoal lowercase">
                  {STEP_NAMES[p.id]}
                </span>
                <span className="text-[14px] font-medium text-burgundy">{money(p.price)}</span>
              </span>
              <span className="mt-1 block text-[13px] leading-relaxed text-charcoal-soft">
                {p.no} · {p.name} · {MINUTES[p.id]} min
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full text-[13px] font-semibold transition-all duration-300",
                  on ? "bg-burgundy text-ivory" : "bg-ivory/90 text-charcoal-soft"
                )}
              >
                {on ? "✓" : "+"}
              </span>
            </button>
          );
        })}
      </div>

      {/* composed evening — accent follows the last step picked */}
      <div
        className="mt-6 rounded-[24px] border border-line/70 p-6 transition-all duration-700 sm:p-8"
        style={{
          background: `linear-gradient(115deg, #fffdfb 30%, ${accent}26 100%)`,
        }}
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] tracking-[0.22em] uppercase text-rose-deep">
              your evening
            </p>
            <p className="mt-2 font-display text-[30px] leading-tight text-charcoal lowercase sm:text-[36px]">
              {selected.length === 0
                ? "nothing picked yet."
                : `${selected.length} step${selected.length > 1 ? "s" : ""}, ${minutes} minutes, yours.`}
            </p>
            <p className="mt-2 max-w-md text-[15px] leading-relaxed text-charcoal-soft">
              {allFour
                ? "the whole ritual — one box, the printed guide, and $18 kept."
                : selected.length === 0
                  ? "choose a step above and watch the evening — and the room — take shape."
                  : selected.map((id) => PRODUCTS.find((p) => p.id === id)?.name).join(" · ")}
            </p>
          </div>
          <div className="shrink-0 text-left md:text-right">
            <p className="text-[26px] font-medium text-charcoal">
              {money(total)}
              {saved > 0 && (
                <span className="ml-2 text-[15px] font-normal text-charcoal-soft line-through">
                  {money(compareAt)}
                </span>
              )}
            </p>
            <p className="mt-1 text-[13px] text-burgundy">
              {saved > 0
                ? `save ${money(saved)} · ${Math.round((saved / compareAt) * 100)}% — the night edit`
                : selected.length > 0
                  ? "pieces at their own prices"
                  : "the ritual, at your scale"}
            </p>
            <Button
              size="lg"
              onClick={addRitual}
              disabled={selected.length === 0}
              className="mt-4"
            >
              {added
                ? "added to your bag ✓"
                : allFour
                  ? "add the night edit — $128"
                  : `add your ritual — ${money(total)}`}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
