"use client";

/* eslint-disable @next/next/no-img-element -- prepared, pre-sized cut-outs positioned in scene coordinates */

import { useT } from "@/components/i18n";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ColorSwatches, cutoutSrc } from "@/components/color-swatches";
import { Button } from "@/components/ui/button";
import art from "@/lib/art.json";
import { COLLECTIONS, FEATURED, money, type Product } from "@/lib/data";
import { useCatalog } from "@/lib/settings";
import { lineKey, useShop, type BagLine } from "@/lib/store";
import { cn } from "@/lib/utils";
import { beamAngle, OVERVIEW, SCENE_IDS, SCENES, type Rect, type SceneId, type Slot } from "@/lib/vanity-scenes";

/** desktop stage, matching the vanity photograph */
const STAGE_AR = 1.5;

const ITEMS = art.items as Record<string, { w: number; h: number }>;
const IMAGES = art.scenes as Record<string, { w: number; h: number }>;

const pct = (n: number) => `${+(n * 100).toFixed(3)}%`;

/** Position of a scene image in the stage: contained on desktop, cropped to
 *  its focus area on phones. */
function canvasVars(image: { w: number; h: number }, focus: Rect): CSSProperties {
  const ar = image.w / image.h;
  const w = Math.min(1, ar / STAGE_AR);
  const h = Math.min(1, STAGE_AR / ar);
  return {
    "--l": pct((1 - w) / 2),
    "--t": pct((1 - h) / 2),
    "--w": pct(w),
    "--h": pct(h),
    "--ml": pct(-focus.x / focus.w),
    "--mt": pct(-focus.y / focus.h),
    "--mw": pct(1 / focus.w),
    "--mh": pct(1 / focus.h),
  } as CSSProperties;
}
const focusAspect = (image: { w: number; h: number }, f: Rect) => (f.w * image.w) / (f.h * image.h);

/** fit the cut-out inside its slot; everything in image fractions */
function place(slot: Slot, image: { w: number; h: number }) {
  const item = ITEMS[slot.id];
  const scale = Math.min((slot.w * image.w) / item.w, (slot.h * image.h) / item.h);
  const w = (item.w * scale) / image.w;
  const h = (item.h * scale) / image.h;
  return { left: slot.x - w / 2, top: slot.stand ? slot.y - h : slot.y - h / 2, w, h };
}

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

/** `shared` shows someone else's vanity: it lights their pieces and never
 *  changes the visitor's bag except through "add to bag". */
export default function Vanity({ shared }: { shared?: BagLine[] }) {
  const t = useT();
  const catalog = useCatalog();
  const { lines: bag, addToBag, setQty, removeFromBag, picked } = useShop();
  const lines = shared ?? bag;
  const counts = useCounts(lines);

  const [scene, setScene] = useState<SceneId | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [litId, setLitId] = useState<string | null>(null);
  const zoneBtn = useRef(new Map<SceneId, HTMLButtonElement>());
  const itemBtn = useRef(new Map<string, HTMLButtonElement>());
  const backBtn = useRef<HTMLButtonElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const productOf = useCallback(
    (id: string): Product | undefined => (id === "night-edit" ? catalog.nightEdit : catalog.byId(id)),
    [catalog]
  );

  const open = (id: SceneId) => {
    setSelectedId(null);
    setLitId(null);
    setScene(id);
    rootRef.current?.scrollIntoView({ block: "nearest" });
    window.setTimeout(() => backBtn.current?.focus({ preventScroll: true }), 650);
  };
  const close = useCallback(() => {
    const was = scene;
    setSelectedId(null);
    setLitId(null);
    setScene(null);
    if (was) window.setTimeout(() => zoneBtn.current.get(was)?.focus({ preventScroll: true }), 650);
  }, [scene]);
  const dismiss = useCallback(() => {
    if (selectedId) itemBtn.current.get(selectedId)?.focus({ preventScroll: true });
    setSelectedId(null);
  }, [selectedId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // the bag and control panel are dialogs with their own Escape
      if (e.key !== "Escape" || document.querySelector(".sheet[data-state='open']")) return;
      if (selectedId) dismiss();
      else if (scene) close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [scene, selectedId, close, dismiss]);

  // on phones the card sits under the picture: bring it into view
  useEffect(() => {
    if (selectedId && window.matchMedia("(max-width: 639px)").matches)
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selectedId]);

  const selected = selectedId ? productOf(selectedId) : undefined;
  const theirs = shared?.find((l) => l.product.id === selectedId)?.color;
  const shade = selected?.colors && (picked[selected.id] ?? theirs ?? selected.colors[0]);
  const direct = selected ? bag.find((l) => l.key === lineKey(selected.id, shade)) : undefined;
  const where = (n: number, total: number) =>
    t(shared ? "{n} of {total} on this vanity" : "{n} of {total} in your bag", { n, total });
  const onVanity = selectedId ? counts.get(selectedId) ?? 0 : 0;

  const zone = scene ? SCENES[scene] : null;
  const countIn = (id: SceneId) => SCENES[id].slots.filter((s) => (counts.get(s.id) ?? 0) > 0).length;

  // the card keeps to the side away from the chosen piece
  const selectedSlot = selectedId
    ? (scene ? SCENES[scene].slots : OVERVIEW.slots).find((s) => s.id === selectedId)
    : undefined;
  const cardLeft = (selectedSlot?.x ?? 0) > 0.5;

  const vanityImage = IMAGES.vanity;
  const mobileAspect = zone
    ? focusAspect(IMAGES[zone.image], zone.focus)
    : focusAspect(vanityImage, OVERVIEW.focus);

  const renderItem = (slot: Slot, image: { w: number; h: number }, active: boolean) => {
    const product = productOf(slot.id);
    if (!product || !ITEMS[slot.id]) return null;
    const box = place(slot, image);
    const qty = counts.get(slot.id) ?? 0;
    const have = qty > 0;
    const isSel = selectedId === slot.id;
    const lit = have && (isSel || litId === slot.id);
    // show the chosen color if it is in the bag, else whichever color is
    const mine = lines.filter((l) => l.product.id === slot.id);
    const chosen = picked[slot.id] ?? product.colors?.[0];
    const shown = !mine.length || mine.some((l) => l.color === chosen) ? chosen : mine[0].color;
    const src = cutoutSrc(product, shown);
    const ring = `/vanity/${slot.id}-outline.png`;
    const angle = beamAngle(slot.id);
    // beam and glow are positioned against the canvas, not the (rotated) item
    const footY = box.top + box.h * (slot.stand ? 0.96 : 0.62);

    return (
      <div key={slot.id} className="contents">
        {have && (
          <span aria-hidden="true" className={cn("spot", lit && "spot-on")}>
            <span
              className="spot-beam"
              style={{
                left: pct(slot.x - Math.max(box.w, 0.09) * 1.3),
                width: pct(Math.max(box.w, 0.09) * 2.6),
                top: pct(footY - Math.max(footY + 0.25, 0.6)),
                height: pct(Math.max(footY + 0.25, 0.6)),
                transform: `rotate(${angle}deg)`,
              }}
            />
            <span
              className="spot-pool"
              style={{
                left: pct(slot.x - Math.max(box.w, 0.07)),
                width: pct(Math.max(box.w, 0.07) * 2),
                top: pct(footY - 0.05),
                height: "10%",
              }}
            />
          </span>
        )}
        <button
          ref={(el) => {
            if (el) itemBtn.current.set(slot.id, el);
          }}
          type="button"
          tabIndex={active ? 0 : -1}
          aria-label={`${t(product.name)}, ${t(money(product.price))}, ${
            have
              ? t(shared ? "{n} on this vanity" : "{n} on your vanity", { n: qty })
              : t(shared ? "not on this vanity" : "not on your vanity")
          }`}
          aria-pressed={isSel}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(isSel ? null : slot.id);
          }}
          onPointerEnter={(e) => e.pointerType === "mouse" && setLitId(slot.id)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setLitId(null)}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && setLitId(slot.id)}
          onBlur={() => setLitId(null)}
          className={cn("vanity-item group/item", isSel && "z-30")}
          style={{ left: pct(box.left), top: pct(box.top), width: pct(box.w), height: pct(box.h) }}
        >
          <span
            className="relative block h-full w-full transition-transform duration-500 ease-[var(--ease-out)] group-hover/item:-translate-y-[4%] group-focus-visible/item:-translate-y-[4%]"
            style={{ rotate: `${slot.rot ?? 0}deg` }}
          >
            {have ? (
              <>
                <span aria-hidden="true" className="halo" />
                <img
                  src={src}
                  alt=""
                  draggable={false}
                  className={cn("item-arrive relative h-full w-full", lit && "item-lit")}
                />
                {/* a sheen that passes over the product's own shape, once */}
                <span aria-hidden="true" className="sheen" style={{ maskImage: `url(${src})`, WebkitMaskImage: `url(${src})` }} />
              </>
            ) : (
              <span className={cn("ghost", isSel && "ghost-on")}>
                <span className="ghost-fill" style={{ maskImage: `url(${src})`, WebkitMaskImage: `url(${src})` }} />
                <span className="ghost-line" style={{ maskImage: `url(${ring})`, WebkitMaskImage: `url(${ring})` }} />
              </span>
            )}
          </span>
          {qty > 1 && (
            <span className="pop-in absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full border border-ivory bg-burgundy px-1 text-[11px] font-semibold text-ivory shadow-md">
              ×{qty}
            </span>
          )}
        </button>
      </div>
    );
  };

  return (
    <div ref={rootRef} className="vanity-root relative mx-auto w-full scroll-mt-24">
      {/* close-up heading: above the picture on phones, over it on desktop */}
      {zone && (
        <div className="pointer-events-none flex items-center justify-between gap-3 px-4 pb-3 sm:absolute sm:inset-x-0 sm:top-0 sm:z-40 sm:items-start sm:p-5">
          <button
            ref={backBtn}
            type="button"
            onClick={close}
            className="paper label pointer-events-auto inline-flex h-11 shrink-0 items-center gap-2 rounded-sm px-4 text-burgundy transition-colors duration-300 hover:border-burgundy sm:px-5"
          >
            <span aria-hidden="true">←</span>
            <span>
              {t("back")}<span className="max-sm:hidden"> {t("to the vanity")}</span>
            </span>
          </button>
          <div key={scene} className="paper anim-fade-up rounded-md px-4 py-2.5 text-right sm:max-w-[250px] sm:px-5 sm:py-3">
            <p className="font-display text-[18px] leading-none text-charcoal lowercase sm:text-[23px]">{t(zone.title)}</p>
            <p className="mt-1.5 text-[12px] leading-snug text-charcoal-soft max-sm:hidden">{t(zone.blurb)}</p>
            <p className="mt-1.5 text-[10px] tracking-[0.16em] text-burgundy uppercase sm:text-[11px]">
              {where(countIn(scene!), zone.slots.length)}
            </p>
          </div>
        </div>
      )}

      <div
        className="vanity-stage"
        style={{ "--mar": mobileAspect } as CSSProperties}
        onClick={() => setSelectedId(null)}
      >
        {/* ---------- the vanity ---------- */}
        <div
          className="v-canvas motion-reduce:transition-none"
          aria-hidden={scene ? true : undefined}
          inert={scene ? true : undefined}
          style={{
            ...canvasVars(vanityImage, OVERVIEW.focus),
            transformOrigin: zone
              ? `${pct(zone.zone.x + zone.zone.w / 2)} ${pct(zone.zone.y + zone.zone.h / 2)}`
              : "50% 60%",
            transform: zone ? `scale(${Math.min(4.5, 0.85 / zone.zone.w)})` : "scale(1)",
            opacity: scene ? 0 : 1,
            transition: scene
              ? "transform 900ms cubic-bezier(.5,0,.2,1), opacity 380ms ease 380ms"
              : "transform 800ms cubic-bezier(.22,1,.36,1), opacity 420ms ease 80ms",
          }}
        >
          <img
            src="/vanity/scene-vanity.jpg"
            alt={t("an ivory vanity with a gold trifold mirror, two drawers and a cabinet")}
            draggable={false}
            className="absolute inset-0 h-full w-full"
          />
          <span aria-hidden="true" className="sunbeam" />
          {OVERVIEW.slots.map((s) => renderItem(s, vanityImage, !scene))}

          {SCENE_IDS.map((id) => {
            const s = SCENES[id];
            const done = countIn(id);
            return (
              <button
                key={id}
                ref={(el) => {
                  if (el) zoneBtn.current.set(id, el);
                }}
                type="button"
                aria-label={`${t("open {title}", { title: t(s.title) })}${done ? `, ${where(done, s.slots.length)}` : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  open(id);
                }}
                className="zone group/zone"
                style={{ left: pct(s.zone.x), top: pct(s.zone.y), width: pct(s.zone.w), height: pct(s.zone.h) }}
              >
                <span aria-hidden="true" className="zone-light" />
                <span aria-hidden="true" className="zone-label">
                  {t(s.label)}
                  {done > 0 && <span className="ml-1.5 text-rose-deep">· {done}</span>}
                </span>
              </button>
            );
          })}
        </div>

        {/* ---------- close-ups ---------- */}
        {SCENE_IDS.map((id) => {
          const s = SCENES[id];
          const image = IMAGES[s.image];
          const active = scene === id;
          const src = `/vanity/scene-${s.image}.jpg`;
          return (
            <div
              key={id}
              className="absolute inset-0 overflow-hidden motion-reduce:transition-none"
              aria-hidden={active ? undefined : true}
              inert={active ? undefined : true}
              style={{
                transform: active ? "scale(1)" : "scale(1.08)",
                clipPath: active
                  ? "inset(0% 0% 0% 0% round 0px 0px 0px 0px)"
                  : "inset(34% 36% 14% 36% round 420px 420px 24px 24px)",
                opacity: active ? 1 : 0,
                visibility: active ? "visible" : "hidden",
                transition: active
                  ? "transform 1300ms cubic-bezier(.22,1,.36,1) 260ms, clip-path 1200ms cubic-bezier(.65,0,.25,1) 260ms, opacity 500ms ease 260ms, visibility 0s 260ms"
                  : "transform 500ms ease, clip-path 500ms ease, opacity 350ms ease 100ms, visibility 0s 450ms",
              }}
            >
              {/* fills the sides when the close-up is narrower than the stage */}
              <img src={src} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full scale-125 object-cover opacity-80 blur-2xl" />
              <div className="v-canvas" style={canvasVars(image, s.focus)}>
                <img src={src} alt="" draggable={false} className={cn("scene-shot absolute inset-0 h-full w-full", image.w / image.h < STAGE_AR - 0.1 && "scene-feather")} />
                <span aria-hidden="true" className="sunbeam" />
                {s.slots.map((slot) => renderItem(slot, image, active))}
              </div>
            </div>
          );
        })}
      </div>

      {/* item card: under the picture on phones, over its quiet side on desktop */}
      {selected && (
        <div
          ref={cardRef}
          key={selected.id}
          role="dialog"
          aria-label={t(selected.name)}
          className={cn(
            "paper anim-fade-up mx-3 mt-3 scroll-mb-3 rounded-md p-4 sm:absolute sm:bottom-4 sm:z-50 sm:mx-0 sm:mt-0 sm:w-[300px] sm:p-5",
            cardLeft ? "sm:left-4" : "sm:right-4"
          )}
          style={{ animationDuration: "0.45s" }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="eyebrow">{selected.no}{FEATURED.includes(selected.id) && ` · ${t("one of the five")}`}</p>
              <p className="mt-0.5 font-subhead text-[22px] leading-tight text-charcoal lowercase sm:text-[24px]">{t(selected.name)}</p>
              <p className="mt-0.5 text-[13px] leading-snug text-charcoal-soft">{t(selected.blurb)}</p>
            </div>
            <button
              type="button"
              aria-label={t("close")}
              onClick={dismiss}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-line text-[15px] leading-none text-charcoal-soft transition-colors hover:border-burgundy hover:text-burgundy"
            >
              ×
            </button>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-charcoal-soft max-sm:hidden">{t(selected.detail)}</p>
          <ColorSwatches product={selected} current={shade} className="mt-3 -ml-1.5" />
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="font-display text-[22px] text-burgundy">{t(money(selected.price))}</p>
            {direct && shared ? (
              <p className="text-[13px] text-burgundy" role="status">{t("in your bag ✓")}</p>
            ) : direct ? (
              <div className="flex items-center rounded-sm border border-line">
                <button
                  type="button"
                  aria-label={t("remove one {name}", { name: t(selected.name) })}
                  onClick={() => (direct.qty <= 1 ? removeFromBag(direct.key) : setQty(direct.key, direct.qty - 1))}
                  className="flex h-10 w-10 items-center justify-center text-[17px] text-charcoal transition-colors hover:text-burgundy"
                >
                  −
                </button>
                <span className="w-6 text-center text-sm" aria-live="polite">
                  {direct.qty}
                </span>
                <button
                  type="button"
                  aria-label={t("add one more {name}", { name: t(selected.name) })}
                  onClick={() => setQty(direct.key, direct.qty + 1)}
                  className="flex h-10 w-10 items-center justify-center text-[17px] text-charcoal transition-colors hover:text-burgundy"
                >
                  +
                </button>
              </div>
            ) : (
              <Button size="lg" onClick={() => addToBag(selected, 1, shade)}>
                {onVanity > 0 && !shared ? t("add another") : t("add to bag")}
              </Button>
            )}
          </div>
          {!shared && !direct && onVanity > 0 && (
            <p className="mt-2 text-[12px] text-charcoal-soft">{t("already included in something in your bag.")}</p>
          )}
        </div>
      )}
    </div>
  );
}
