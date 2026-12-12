"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ItemArt from "@/components/vanity/item-art";
import {
  BoxBackdrop,
  DeepDrawerBackdrop,
  ShelfBackdrop,
  TopDrawerBackdrop,
  VanityBackdrop,
  VB_H,
  VB_W,
} from "@/components/vanity/backdrops";
import { Button } from "@/components/ui/button";
import { COLLECTIONS, money, type Product } from "@/lib/data";
import { useCatalog } from "@/lib/settings";
import { useShop, type BagLine } from "@/lib/store";
import { cn } from "@/lib/utils";

type SceneId = "top" | "deep" | "shelf" | "box";

type Slot = {
  id: string;
  /** centre x/y in the 1000×860 box (y = bottom edge when `bottom`) */
  x: number;
  y: number;
  w: number;
  /** width / height of the item's box (photos); art is square */
  ar?: number;
  rot?: number;
  bottom?: boolean;
};

const OVERVIEW: Slot[] = [
  { id: "hand-mirror", x: 352, y: 406, w: 86, rot: 0 },
  { id: "face-mist", x: 640, y: 418, w: 58 },
  { id: "hand-cream", x: 702, y: 419, w: 54 },
  { id: "eye-cream", x: 776, y: 414, w: 66 },
];

const SLOTS: Record<SceneId, Slot[]> = {
  top: [
    { id: "no-001", x: 218, y: 336, w: 150, ar: 0.8, rot: -4 },
    { id: "cuticle-oil", x: 218, y: 580, w: 110, rot: 6 },
    { id: "scrunchies", x: 495, y: 322, w: 180 },
    { id: "cheek-balm", x: 495, y: 562, w: 210, rot: -3 },
    { id: "lip-liner", x: 775, y: 336, w: 170, rot: 4 },
  ],
  deep: [
    { id: "travel-case", x: 256, y: 450, w: 215, ar: 0.75, rot: -2 },
    { id: "night-edit", x: 540, y: 452, w: 200, ar: 1, rot: 2 },
    { id: "sheet-masks", x: 786, y: 330, w: 170, rot: -3 },
    { id: "eye-patches", x: 786, y: 578, w: 170, rot: 3 },
  ],
  shelf: [
    { id: "moisturizer", x: 230, y: 330, w: 150, ar: 1, bottom: true },
    { id: "sleep-mask", x: 560, y: 330, w: 220, ar: 4 / 3, bottom: true },
    { id: "cleanser", x: 300, y: 560, w: 190, bottom: true },
    { id: "serum", x: 600, y: 560, w: 180, bottom: true },
  ],
  box: [
    { id: "face-roller", x: 346, y: 592, w: 230, rot: 8 },
    { id: "gua-sha", x: 658, y: 592, w: 230, rot: -4 },
  ],
};

const ZONES: {
  id: SceneId;
  label: string;
  hint: string;
  rect: { x: number; y: number; w: number; h: number };
  title: string;
  blurb: string;
}[] = [
  { id: "top", label: "little drawer", hint: "hair + small things", rect: { x: 118, y: 492, w: 274, h: 100 }, title: "the little drawer", blurb: "the small things you reach for every night." },
  { id: "deep", label: "deep drawer", hint: "sleep + travel", rect: { x: 118, y: 606, w: 274, h: 132 }, title: "the deep drawer", blurb: "everything that goes with you, and everything that keeps you warm." },
  { id: "shelf", label: "cabinet", hint: "the ritual itself", rect: { x: 606, y: 492, w: 288, h: 246 }, title: "the cabinet", blurb: "linens, and the pieces the ritual is built on." },
  { id: "box", label: "beauty box", hint: "tools", rect: { x: 150, y: 352, w: 140, h: 88 }, title: "the beauty box", blurb: "the little tools for the last two minutes." },
];

const pctX = (x: number) => `${(x / VB_W) * 100}%`;
const pctY = (y: number) => `${(y / VB_H) * 100}%`;

/** How many of each product are "on the vanity": direct adds, plus pieces that
 *  come inside a collection or the night edit. */
function useCounts(lines: BagLine[]) {
  return useMemo(() => {
    const n = new Map<string, number>();
    const bump = (id: string, q: number) => n.set(id, (n.get(id) ?? 0) + q);
    const edit = COLLECTIONS.find((c) => c.id === "night-edit-collection");
    for (const { product, qty } of lines) {
      bump(product.id, qty);
      const col = COLLECTIONS.find((x) => `collection-${x.id}` === product.id);
      col?.pieces.forEach((id) => bump(id, qty));
      if (product.id === "night-edit") edit?.pieces.forEach((id) => bump(id, qty));
    }
    return n;
  }, [lines]);
}

export default function Vanity() {
  const catalog = useCatalog();
  const { lines, addToBag, setQty, removeFromBag } = useShop();
  const counts = useCounts(lines);

  const [scene, setScene] = useState<SceneId | null>(null);
  const [hoverZone, setHoverZone] = useState<SceneId | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const zoneBtn = useRef(new Map<SceneId, HTMLButtonElement>());
  const backBtn = useRef<HTMLButtonElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const productOf = useCallback(
    (id: string): Product | undefined => (id === "night-edit" ? catalog.nightEdit : catalog.byId(id)),
    [catalog]
  );

  const open = (id: SceneId) => {
    setSelectedId(null);
    setScene(id);
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => backBtn.current?.focus({ preventScroll: true }), 650);
  };
  const close = useCallback(() => {
    const was = scene;
    setSelectedId(null);
    setScene(null);
    if (was) window.setTimeout(() => zoneBtn.current.get(was)?.focus({ preventScroll: true }), 650);
  }, [scene]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (selectedId) setSelectedId(null);
      else if (scene) close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [scene, selectedId, close]);

  const selected = selectedId ? productOf(selectedId) : undefined;
  const direct = selectedId ? lines.find((l) => l.product.id === selectedId) : undefined;
  const onVanity = selectedId ? counts.get(selectedId) ?? 0 : 0;

  const zone = scene ? ZONES.find((z) => z.id === scene)! : null;
  const origin = (z: (typeof ZONES)[number]) =>
    `${((z.rect.x + z.rect.w / 2) / VB_W) * 100}% ${((z.rect.y + z.rect.h / 2) / VB_H) * 100}%`;
  const zoomOf = (z: (typeof ZONES)[number]) => Math.min(5, 880 / z.rect.w);

  const countIn = (id: SceneId) => SLOTS[id].filter((s) => (counts.get(s.id) ?? 0) > 0).length;

  const renderItem = (slot: Slot, active: boolean) => {
    const product = productOf(slot.id);
    if (!product) return null;
    const ar = slot.ar ?? 1;
    const h = slot.w / ar;
    const top = slot.bottom ? slot.y - h : slot.y - h / 2;
    const left = slot.x - slot.w / 2;
    const qty = counts.get(slot.id) ?? 0;
    const lit = qty > 0;
    const isSel = selectedId === slot.id;
    const photoTile = !!(product.photo || product.photos);
    return (
      <button
        key={slot.id}
        type="button"
        tabIndex={active ? 0 : -1}
        aria-label={`${product.name}, ${money(product.price)}${lit ? `, ${qty} on your vanity` : ""}`}
        aria-pressed={isSel}
        onClick={(e) => {
          e.stopPropagation();
          setSelectedId(isSel ? null : slot.id);
        }}
        className={cn(
          "group absolute outline-none transition-[transform,filter,opacity] duration-500 ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy",
          isSel ? "z-20" : "z-10",
          !lit && !isSel && "opacity-[0.9] saturate-[0.8] hover:opacity-100 hover:saturate-100"
        )}
        style={{
          left: pctX(left),
          top: pctY(top),
          width: pctX(slot.w),
          height: pctY(h),
          transform: `rotate(${slot.rot ?? 0}deg) scale(${isSel ? 1.12 : 1})`,
        }}
      >
        <span className="block h-full w-full transition-transform duration-500 ease-[var(--ease-out)] group-hover:-translate-y-[3%] group-hover:scale-[1.05]">
          {photoTile ? (
            <span
              className={cn(
                "block h-full w-full overflow-hidden rounded-[10%] bg-ivory-deep ring-2 ring-white/80 shadow-[0_18px_28px_-12px_rgba(48,43,44,0.6)]",
                lit && "ring-burgundy/60"
              )}
            >
              {product.photos ? (
                <span className="grid h-full w-full grid-cols-2">
                  {product.photos.map((src) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={src} src={src} alt="" draggable={false} className="h-full w-full object-cover" />
                  ))}
                </span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.photo} alt="" draggable={false} className="h-full w-full object-cover" />
              )}
            </span>
          ) : (
            <ItemArt name={product.art ?? slot.id} className="h-full w-full drop-shadow-[0_14px_14px_rgba(48,43,44,0.28)]" />
          )}
        </span>
        {lit && (
          <span className="pop-in absolute -right-[6%] -top-[6%] flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-ivory bg-burgundy px-1 text-[11px] font-semibold text-ivory shadow-md sm:h-7 sm:min-w-7 sm:text-[12px]">
            {qty > 1 ? `×${qty}` : "✓"}
          </span>
        )}
        {(isSel || lit) && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[10%] -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(255,236,190,0.75),rgba(255,236,190,0))]"
          />
        )}
      </button>
    );
  };

  return (
    <div className="relative mx-auto w-full" style={{ maxWidth: "min(1040px, calc((100svh - 12.5rem) * 1.163))" }}>
      <div
        ref={stageRef}
        className="relative isolate w-full overflow-hidden bg-blush sm:rounded-[36px] sm:shadow-[0_60px_100px_-50px_rgba(123,30,58,0.55)] sm:ring-1 sm:ring-black/[0.05]"
        style={{ aspectRatio: `${VB_W} / ${VB_H}` }}
        onClick={() => setSelectedId(null)}
      >
        {/* ---------- the vanity ---------- */}
        <div
          className="absolute inset-0 motion-reduce:transition-none"
          aria-hidden={scene ? true : undefined}
          inert={scene ? true : undefined}
          style={{
            transformOrigin: zone ? origin(zone) : "50% 60%",
            transform: zone ? `scale(${zoomOf(zone)})` : "scale(1)",
            opacity: scene ? 0 : 1,
            transition: scene
              ? "transform 900ms cubic-bezier(.5,0,.2,1), opacity 380ms ease 380ms"
              : "transform 800ms cubic-bezier(.22,1,.36,1), opacity 420ms ease 80ms",
          }}
        >
          <VanityBackdrop hover={hoverZone} />

          {OVERVIEW.map((s) => renderItem(s, !scene))}

          {ZONES.map((z) => {
            const left = pctX(z.rect.x);
            const top = pctY(z.rect.y);
            const done = countIn(z.id);
            return (
              <button
                key={z.id}
                ref={(el) => {
                  if (el) zoneBtn.current.set(z.id, el);
                }}
                type="button"
                aria-label={`open ${z.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  open(z.id);
                }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHoverZone(z.id)}
                onPointerLeave={() => setHoverZone(null)}
                onFocus={() => setHoverZone(z.id)}
                onBlur={() => setHoverZone(null)}
                className="group absolute z-10 cursor-pointer rounded-[1.2%] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy"
                style={{ left, top, width: pctX(z.rect.w), height: pctY(z.rect.h) }}
              >
                <span aria-hidden="true" className="hotspot-ring pointer-events-none absolute -inset-[3%] rounded-[8%] border-2 border-ivory/90 shadow-[0_0_24px_rgba(255,244,214,0.9)]" />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-white/70 bg-ivory/90 px-2.5 py-1 text-[9px] font-medium tracking-[0.14em] text-burgundy uppercase shadow-lg backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:bg-white sm:px-3.5 sm:py-1.5 sm:text-[11px]"
                >
                  {z.label}
                  {done > 0 && <span className="ml-1.5 text-rose-deep">· {done}</span>}
                </span>
              </button>
            );
          })}
        </div>

        {/* ---------- close-ups ---------- */}
        {ZONES.map((z) => {
          const active = scene === z.id;
          const Back =
            z.id === "top" ? TopDrawerBackdrop : z.id === "deep" ? DeepDrawerBackdrop : z.id === "shelf" ? ShelfBackdrop : BoxBackdrop;
          return (
            <div
              key={z.id}
              className="absolute inset-0 motion-reduce:transition-none"
              aria-hidden={active ? undefined : true}
              inert={active ? undefined : true}
              style={{
                transformOrigin: origin(z),
                transform: active ? "scale(1)" : "scale(0.28)",
                opacity: active ? 1 : 0,
                pointerEvents: active ? "auto" : "none",
                transition: active
                  ? "transform 820ms cubic-bezier(.22,1,.36,1) 260ms, opacity 420ms ease 300ms"
                  : "transform 600ms cubic-bezier(.5,0,.2,1), opacity 260ms ease",
              }}
            >
              <Back />
              {SLOTS[z.id].map((s) => renderItem(s, active))}
            </div>
          );
        })}

        {/* scene chrome */}
        {zone && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-3 p-3 sm:p-6">
            <button
              ref={backBtn}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                close();
              }}
              className="pointer-events-auto glass inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13px] text-burgundy outline-none transition-transform duration-300 hover:-translate-x-0.5 focus-visible:outline-2 focus-visible:outline-burgundy sm:h-11 sm:px-5 sm:text-[14px]"
              style={{ animation: "scene-in 600ms var(--ease-out) 500ms both" }}
            >
              <span aria-hidden="true">←</span> back to the vanity
            </button>
            <div
              className="glass rounded-3xl px-4 py-2.5 text-right sm:px-5 sm:py-3"
              style={{ animation: "scene-in 600ms var(--ease-out) 560ms both", transformOrigin: "100% 0" }}
            >
              <p className="font-display text-[18px] leading-none text-charcoal lowercase sm:text-[24px]">{zone.title}</p>
              <p className="mt-1 hidden max-w-[240px] text-[12px] leading-snug text-charcoal-soft sm:block">{zone.blurb}</p>
              <p className="mt-1 text-[10px] tracking-[0.16em] text-burgundy uppercase sm:text-[11px]">
                {countIn(zone.id)} of {SLOTS[zone.id].length} in your bag
              </p>
            </div>
          </div>
        )}

        {/* item card */}
        {selected && (
          <div
            role="dialog"
            aria-label={selected.name}
            onClick={(e) => e.stopPropagation()}
            className="glass absolute bottom-3 left-1/2 z-40 w-[min(92%,400px)] rounded-[26px] p-4 sm:bottom-6 sm:p-5"
            style={{ animation: "card-up 420ms var(--ease-out) both" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="eyebrow">{selected.no}</p>
                <p className="mt-0.5 font-subhead text-[22px] leading-tight text-charcoal lowercase sm:text-[24px]">{selected.name}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-charcoal-soft">{selected.blurb}</p>
              </div>
              <button
                type="button"
                aria-label="close"
                onClick={() => setSelectedId(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-[15px] leading-none text-charcoal-soft transition-colors hover:border-burgundy hover:text-burgundy"
              >
                ×
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="font-display text-[22px] text-burgundy">{money(selected.price)}</p>
              {direct ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center rounded-full border border-line bg-white/60">
                    <button
                      type="button"
                      aria-label={`remove one ${selected.name}`}
                      onClick={() => (direct.qty <= 1 ? removeFromBag(selected.id) : setQty(selected.id, direct.qty - 1))}
                      className="flex h-9 w-9 items-center justify-center text-[17px] text-charcoal transition-colors hover:text-burgundy"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm" aria-live="polite">
                      {direct.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`add one more ${selected.name}`}
                      onClick={() => setQty(selected.id, direct.qty + 1)}
                      className="flex h-9 w-9 items-center justify-center text-[17px] text-charcoal transition-colors hover:text-burgundy"
                    >
                      +
                    </button>
                  </div>
                </div>
              ) : (
                <Button size="lg" onClick={() => addToBag(selected)}>
                  {onVanity > 0 ? "add another" : "add to bag"}
                </Button>
              )}
            </div>
            {!direct && onVanity > 0 && (
              <p className="mt-2 text-[12px] text-charcoal-soft">already included in something in your bag.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
