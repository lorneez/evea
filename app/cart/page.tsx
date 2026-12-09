"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import ProductPhoto from "@/components/product-photo";
import { Button } from "@/components/ui/button";
import {
  COLLECTIONS,
  money,
  NIGHT_EDIT,
  PRODUCTS,
  WELCOME_CODE,
  type Product,
} from "@/lib/data";
import { useShop, type BagLine } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Which stand spots are filled, from the shared bag state. Collections
 *  light up the pieces they contain; the night edit lights its own spot. */
function filledIds(lines: BagLine[]): Set<string> {
  const filled = new Set<string>();
  for (const { product } of lines) {
    if (product.id === NIGHT_EDIT.id) {
      filled.add(NIGHT_EDIT.id);
      continue;
    }
    if (PRODUCTS.some((p) => p.id === product.id)) {
      filled.add(product.id);
      continue;
    }
    if (product.id.startsWith("collection-")) {
      const c = COLLECTIONS.find((x) => `collection-${x.id}` === product.id);
      c?.includes.forEach((item) => {
        const p = PRODUCTS.find((pp) => item.label.toLowerCase().includes(pp.no));
        if (p) filled.add(p.id);
      });
    }
  }
  return filled;
}

/** How many of a spot's product are on the stand, counting singles,
 *  collections that include it, and the night edit box itself. */
function shownCount(lines: BagLine[], spot: SpotDef): number {
  let n = lines
    .filter((l) => l.product.id === spot.product.id)
    .reduce((sum, l) => sum + l.qty, 0);
  if (spot.product.id === NIGHT_EDIT.id) return n;
  for (const l of lines) {
    if (!l.product.id.startsWith("collection-")) continue;
    const c = COLLECTIONS.find((x) => `collection-${x.id}` === l.product.id);
    const has = c?.includes.some((item) =>
      item.label.toLowerCase().includes(spot.product.no)
    );
    if (has) n += l.qty;
  }
  return n;
}

type SpotDef = {
  product: Product;
  place: string;
  /** Desktop geometry: % of the scene container. */
  cls: string;
  /** Mobile geometry: % of the scene container. */
  mCls: string;
  photoClass: string;
  /** Hovercard side on desktop: which side the card leans toward. */
  cardSide: "left" | "right";
};

/* Each product has ONE fixed place on the stand — messy, rotated,
 * overlapping the clutter like real objects left around. Spots are
 * tuned to the hand-drawn scene: tabletop band, books left, candle
 * and brush right. Mobile coordinates differ because the scene
 * crops to its center slice on narrow screens. */
const SPOTS: SpotDef[] = [
  {
    product: PRODUCTS[0],
    place: "leaning on the books",
    cls: "sm:left-[30%] sm:top-[46%] sm:w-[8%] sm:rotate-[-5deg]",
    mCls: "left-[2%] top-[49%] w-[20%] rotate-[-5deg]",
    photoClass: "aspect-[3/4] rounded-t-[999px] rounded-b-[18px]",
    cardSide: "right",
  },
  {
    product: PRODUCTS[1],
    place: "front and center",
    cls: "sm:left-[40%] sm:top-[50%] sm:w-[9.5%] sm:rotate-[2deg]",
    mCls: "left-[21%] top-[54%] w-[22%] rotate-[2deg]",
    photoClass: "aspect-square rounded-[20px]",
    cardSide: "right",
  },
  {
    product: PRODUCTS[2],
    place: "draped over the silk",
    cls: "sm:left-[50.5%] sm:top-[55%] sm:w-[12.5%] sm:rotate-[-4deg]",
    mCls: "left-[38%] top-[58%] w-[27%] rotate-[-4deg]",
    photoClass: "aspect-[4/3] rounded-[26px]",
    cardSide: "left",
  },
  {
    product: PRODUCTS[3],
    place: "standing tall, by the brush",
    cls: "sm:left-[64%] sm:top-[45%] sm:w-[8%] sm:rotate-[4deg]",
    mCls: "left-[59%] top-[48%] w-[20%] rotate-[4deg]",
    photoClass: "aspect-[3/4] rounded-[18px]",
    cardSide: "left",
  },
  {
    product: NIGHT_EDIT,
    place: "the whole box, on its tray",
    cls: "sm:left-[73%] sm:top-[52%] sm:w-[9%] sm:rotate-[-2deg]",
    mCls: "left-[76%] top-[55%] w-[19%] rotate-[-2deg]",
    photoClass: "aspect-square rounded-[20px]",
    cardSide: "left",
  },
];

type Geom = {
  cxPct: number;
  topPct: number;
  bottomPct: number;
  widthPct: number;
  cardLeft: number;
  cardTop: number;
};

export default function CartPage() {
  const {
    lines,
    setQty,
    removeFromBag,
    addToBag,
    subtotal,
    discount,
    total,
    signedUp,
    email,
  } = useShop();
  const [checkoutNote, setCheckoutNote] = useState(false);
  const [totalsOpen, setTotalsOpen] = useState(false);
  // Spotlight state, split in two: hovered (mouse pointer / keyboard
  // focus) and pinned (click / tap). A tap fires focus just before
  // click, so a single toggle state would open on focus and close on
  // the same tap's click. Pinned wins; tapping the scene background or
  // the card's × clears both.
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const activeId = pinnedId ?? hoverId;
  const clearActive = useCallback(() => {
    setHoverId(null);
    setPinnedId(null);
  }, []);
  // Spotlight hover only for a real mouse pointer: on touch, the tap's
  // pointerenter would fight the tap-to-pin. Taps use onClick only.
  // Pointer-type gating (not matchMedia) keeps this verifiable in
  // headless browsers, which report no hover capability.
  const hoverOn = (e: React.PointerEvent, id: string) => {
    if (e.pointerType === "mouse") setHoverId(id);
  };
  const hoverOff = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") setHoverId(null);
  };

  const filled = useMemo(() => filledIds(lines), [lines]);
  const missing = useMemo(
    () => SPOTS.filter((s) => !filled.has(s.product.id)),
    [filled]
  );
  const bagCount = useMemo(
    () => lines.reduce((s, l) => s + l.qty, 0),
    [lines]
  );

  const sceneRef = useRef<HTMLDivElement | null>(null);
  const spotRefs = useRef(new Map<string, HTMLDivElement>());
  const [geom, setGeom] = useState<Geom | null>(null);

  const measure = useCallback((id: string | null) => {
    if (!id) {
      setGeom(null);
      return;
    }
    const scene = sceneRef.current;
    const el = spotRefs.current.get(id);
    if (!scene || !el) {
      setGeom(null);
      return;
    }
    const s = scene.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (s.width === 0 || r.width === 0) {
      setGeom(null);
      return;
    }
    const cxPct = ((r.left + r.width / 2 - s.left) / s.width) * 100;
    const topPct = ((r.top - s.top) / s.height) * 100;
    const bottomPct = ((r.bottom - s.top) / s.height) * 100;
    const widthPct = (r.width / s.width) * 100;
    // Hovercard: 232px wide, ~172px tall. Float above the item when
    // there is room, otherwise below it; clamp inside the scene.
    const cardW = 232;
    const cardH = 178;
    const cxPx = r.left + r.width / 2 - s.left;
    const cardLeft = Math.min(
      Math.max(cxPx - cardW / 2, 12),
      Math.max(s.width - cardW - 12, 12)
    );
    const above = r.top - s.top > cardH + 24;
    const cardTop = above
      ? r.top - s.top - cardH - 14
      : r.bottom - s.top + 14;
    setGeom({ cxPct, topPct, bottomPct, widthPct, cardLeft, cardTop });
  }, []);

  useEffect(() => {
    measure(activeId);
  }, [activeId, lines, measure]);

  useEffect(() => {
    const onResize = () => measure(activeId);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeId, measure]);

  const activeSpot = activeId
    ? SPOTS.find((s) => s.product.id === activeId) ?? null
    : null;
  const activeLine =
    activeSpot?.product.id === NIGHT_EDIT.id
      ? lines.find((l) => l.product.id === NIGHT_EDIT.id) ?? null
      : null;
  const activeQty = activeSpot ? shownCount(lines, activeSpot) : 0;
  const activeTotal = activeSpot
    ? activeSpot.product.id === NIGHT_EDIT.id
      ? (activeLine?.qty ?? 0) * NIGHT_EDIT.price
      : activeQty * activeSpot.product.price
    : 0;

  return (
    <div>
      {/* ---------- the nightstand scene: full-bleed, no whitespace ---------- */}
      <section
        ref={sceneRef}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest("[data-spot]")) clearActive();
        }}
        className="relative min-h-[calc(100svh-7.25rem)] overflow-hidden bg-blush sm:min-h-[calc(100svh-4.25rem)]"
        aria-label="your nightstand"
      >
        {/* hand-drawn scene */}
        <img
          src="/nightstand-scene.jpg"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-cover object-[50%_58%]"
        />

        {/* heading, overlaid on the wall — soft ivory wash keeps it
            readable where the scene crowds in behind it (esp. mobile) */}
        <div className="pointer-events-none absolute left-0 right-0 top-0 z-20 bg-[linear-gradient(180deg,rgba(246,241,236,0.88)_0%,rgba(246,241,236,0.5)_55%,rgba(246,241,236,0)_100%)] px-5 pb-16 pt-6 sm:px-10 sm:pt-10">
          <p className="text-[11px] tracking-[0.26em] uppercase text-rose-deep">
            your bag
          </p>
          <h1 className="display-huge mt-2 max-w-[520px] text-charcoal lowercase">
            your <em className="italic text-burgundy">nightstand.</em>
          </h1>
          <p className="mt-3 max-w-[300px] font-subhead text-[20px] leading-snug text-charcoal-soft sm:max-w-sm sm:text-[22px]">
            the stand fills as you do. every piece has its place — the dotted
            outlines are what&rsquo;s still missing.
          </p>
        </div>

        {/* spotlight: a cone of light from the top of the site down onto
            the hovered/tapped item, with a pool of glow where it lands */}
        {activeSpot && geom && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
            <div
              className="anim-beam absolute top-0"
              style={{
                left: `${geom.cxPct - Math.max(10, geom.widthPct * 1.15)}%`,
                width: `${Math.max(20, geom.widthPct * 2.3)}%`,
                height: `${geom.bottomPct}%`,
                clipPath: "polygon(46% 0, 54% 0, 100% 100%, 0% 100%)",
                background:
                  "linear-gradient(180deg, rgba(255,246,214,0.15) 0%, rgba(255,240,196,0.5) 55%, rgba(255,233,176,0.72) 100%)",
              }}
            />
            <div
              className="anim-beam absolute top-0"
              style={{
                left: `${geom.cxPct - Math.max(4, geom.widthPct * 0.45)}%`,
                width: `${Math.max(8, geom.widthPct * 0.9)}%`,
                height: `${geom.bottomPct}%`,
                clipPath: "polygon(48% 0, 52% 0, 82% 100%, 18% 100%)",
                background:
                  "linear-gradient(180deg, rgba(255,250,228,0.55) 0%, rgba(255,244,205,0.75) 60%, rgba(255,238,190,0.9) 100%)",
              }}
            />
            <div
              className="anim-glow-pool absolute rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,240,196,0.85),rgba(255,240,196,0)_72%)] blur-[6px]"
              style={{
                left: `${geom.cxPct}%`,
                top: `${geom.bottomPct - 4}%`,
                width: `${Math.max(16, geom.widthPct * 2.1)}%`,
                aspectRatio: "2.6 / 1",
              }}
            />
          </div>
        )}

        {/* spots, nestled in the clutter */}
        {SPOTS.map((spot) => {
          const isFilled = filled.has(spot.product.id);
          const shown = shownCount(lines, spot);
          const isActive = activeId === spot.product.id;
          return (
            <div
              key={spot.product.id}
              data-spot={spot.product.id}
              ref={(el) => {
                if (el) spotRefs.current.set(spot.product.id, el);
                else spotRefs.current.delete(spot.product.id);
              }}
              className={cn("absolute z-20", spot.mCls, spot.cls)}
            >
              {isFilled ? (
                <button
                  type="button"
                  aria-label={`${spot.product.name}, ${money(spot.product.price)} each, ${shown} on the stand — details`}
                  aria-pressed={isActive}
                  onPointerEnter={(e) => hoverOn(e, spot.product.id)}
                  onPointerLeave={hoverOff}
                  onFocus={() => setHoverId(spot.product.id)}
                  onBlur={() => setHoverId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPinnedId(pinnedId === spot.product.id ? null : spot.product.id);
                  }}
                  className={cn(
                    "group relative block w-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-burgundy",
                    isActive && "z-30 scale-[1.06]"
                  )}
                >
                  <div
                    className={cn(
                      "overflow-hidden border shadow-[0_24px_45px_-18px_rgba(48,43,44,0.55)] transition-shadow duration-300",
                      isActive
                        ? "border-burgundy/60 shadow-[0_0_0_3px_rgba(255,240,196,0.9),0_28px_55px_-18px_rgba(48,43,44,0.6)]"
                        : "border-line/60"
                    )}
                  >
                    <ProductPhoto
                      product={spot.product}
                      eager
                      className={spot.photoClass}
                    />
                  </div>
                  {shown > 1 && (
                    <span className="absolute -bottom-2 -right-2 z-10 flex h-7 min-w-7 items-center justify-center rounded-full border-2 border-ivory bg-burgundy px-1.5 text-[12px] font-semibold text-ivory shadow-md">
                      ×{shown}
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className="mx-auto mt-1 block h-2 w-4/5 rounded-full bg-charcoal/25 blur-[5px]"
                  />
                </button>
              ) : (
                <Link
                  href="/shop"
                  aria-label={`${spot.product.name} is missing — shop to add it`}
                  className="group flex w-full flex-col items-center justify-center gap-1 rounded-[18px] border-2 border-dashed border-burgundy/60 bg-blush/35 px-2 py-5 text-burgundy backdrop-blur-[1px] transition-all duration-300 hover:border-burgundy hover:bg-blush/60 sm:py-7"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-burgundy/60 text-[18px] leading-none transition-transform duration-300 group-hover:scale-110">
                    +
                  </span>
                  <span className="text-[11px] leading-tight tracking-[0.1em] uppercase">
                    missing
                  </span>
                </Link>
              )}
              <p className="pointer-events-none mt-2 hidden text-center sm:block">
                <span className="rounded-full bg-ivory/85 px-2.5 py-0.5 font-subhead text-[16px] leading-tight text-charcoal lowercase shadow-sm sm:text-[18px]">
                  {spot.product.name}
                </span>
              </p>
            </div>
          );
        })}

        {/* hovercard — desktop: floats by the item. mobile: bottom card. */}
        {activeSpot && isFilledActive(activeSpot, filled) && geom && (
          <div
            role="status"
            className="absolute z-30 hidden w-[232px] rounded-[20px] border border-line/80 bg-[#fffdfb]/95 p-4 text-charcoal shadow-[0_30px_60px_-25px_rgba(48,43,44,0.55)] backdrop-blur-sm sm:block"
            style={{ left: geom.cardLeft, top: geom.cardTop }}
          >
            <HovercardBody
              spot={activeSpot}
              qty={activeQty}
              lineTotal={activeTotal}
              onClose={clearActive}
            />
          </div>
        )}
        {activeSpot && isFilledActive(activeSpot, filled) && (
          <div
            role="status"
            className="absolute inset-x-4 bottom-4 z-30 rounded-[20px] border border-line/80 bg-[#fffdfb]/95 p-4 text-charcoal shadow-[0_30px_60px_-25px_rgba(48,43,44,0.55)] backdrop-blur-sm sm:hidden"
          >
            <HovercardBody
              spot={activeSpot}
              qty={activeQty}
              lineTotal={activeTotal}
              onClose={clearActive}
            />
          </div>
        )}

        {/* empty-state nudge, in-scene */}
        {lines.length === 0 && (
          <div className="absolute bottom-4 left-4 z-20 max-w-[300px] rounded-[20px] border border-line/70 bg-ivory/90 p-5 shadow-[0_24px_50px_-25px_rgba(48,43,44,0.5)] backdrop-blur-sm sm:bottom-6 sm:left-10">
            <p className="font-subhead text-[24px] leading-tight text-charcoal">
              the stand is empty.
            </p>
            <p className="mt-1 text-[14px] leading-relaxed text-charcoal-soft">
              every outline is a piece waiting for its place. no. 001 is a
              good first — the ritual starts with one piece.
            </p>
            <Link href="/shop" className="mt-4 inline-block">
              <Button size="lg">shop the ritual</Button>
            </Link>
          </div>
        )}
      </section>

      {/* ---------- nightstand total: tap to expand the full breakdown ---------- */}
      <section
        aria-label="nightstand total"
        className="relative z-20 border-t-2 border-burgundy-deep/30 bg-burgundy-deep text-ivory"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <button
            type="button"
            aria-expanded={totalsOpen}
            onClick={() => setTotalsOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-4 py-5 text-left text-ivory transition-colors duration-300 hover:text-blush sm:py-6"
          >
            <span className="flex min-w-0 items-baseline gap-3">
              <span className="whitespace-nowrap font-display text-[26px] leading-none lowercase sm:text-[30px]">
                nightstand total
              </span>
              <span className="hidden text-[13px] tracking-[0.14em] uppercase text-blush/80 sm:inline">
                {bagCount === 0
                  ? "nothing on the stand yet"
                  : `${bagCount} piece${bagCount === 1 ? "" : "s"} · tap for the breakdown`}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-3">
              <span className="font-display text-[26px] leading-none sm:text-[30px]">
                {money(total)}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border border-ivory/50 text-[16px] transition-transform duration-500",
                  totalsOpen && "rotate-180"
                )}
              >
                ↓
              </span>
            </span>
          </button>

          <div
            className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ gridTemplateRows: totalsOpen ? "1fr" : "0fr" }}
          >
            <div className="overflow-hidden">
              <div className="border-t border-ivory/25 pb-7 pt-6">
                {lines.length === 0 ? (
                  <p className="max-w-md text-[15px] leading-relaxed text-blush/90">
                    nothing on the stand yet — the breakdown appears here once
                    a piece has its place.{" "}
                    <Link
                      href="/shop"
                      className="font-medium text-ivory underline decoration-ivory/50 underline-offset-4 hover:text-blush"
                    >
                      shop the ritual
                    </Link>
                  </p>
                ) : (
                  <>
                    <ul className="flex flex-col divide-y divide-ivory/20">
                      {lines.map(({ product, qty }) => (
                        <li key={product.id} className="flex gap-4 py-4">
                          <ProductPhoto
                            product={product}
                            className="h-[64px] w-[64px] shrink-0 rounded-2xl"
                          />
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-[11px] tracking-[0.18em] uppercase text-blush/80">
                                  {product.no}
                                </p>
                                <p className="truncate font-subhead text-[20px] leading-tight lowercase">
                                  {product.name}
                                </p>
                                <p className="mt-0.5 text-[13px] text-blush/85">
                                  {money(product.price)} each · qty {qty}
                                </p>
                              </div>
                              <p className="shrink-0 text-[15px] font-medium">
                                {money(product.price * qty)}
                              </p>
                            </div>
                            <div className="mt-auto flex items-center justify-between pt-3">
                              <div className="flex items-center rounded-full border border-ivory/40">
                                <button
                                  type="button"
                                  aria-label={`decrease quantity of ${product.name}`}
                                  onClick={() => setQty(product.id, qty - 1)}
                                  className="flex h-8 w-8 items-center justify-center text-[16px] text-ivory transition-colors hover:text-blush"
                                >
                                  −
                                </button>
                                <span className="w-6 text-center text-sm">{qty}</span>
                                <button
                                  type="button"
                                  aria-label={`increase quantity of ${product.name}`}
                                  onClick={() => setQty(product.id, qty + 1)}
                                  className="flex h-8 w-8 items-center justify-center text-[16px] text-ivory transition-colors hover:text-blush"
                                >
                                  +
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFromBag(product.id)}
                                className="text-[13px] text-blush/90 underline decoration-ivory/40 underline-offset-4 transition-colors hover:text-ivory"
                              >
                                remove
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>

                    <dl className="mt-5 flex flex-col gap-2 text-[15px]">
                      <div className="flex justify-between text-blush/90">
                        <dt>subtotal</dt>
                        <dd className="text-ivory">{money(subtotal)}</dd>
                      </div>
                      {signedUp && discount > 0 && (
                        <div className="flex justify-between text-ivory">
                          <dt>
                            welcome discount · {WELCOME_CODE}
                            <span className="block text-[12px] text-blush/85">
                              for {email}
                            </span>
                          </dt>
                          <dd>−{money(discount)}</dd>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-ivory/25 pt-3 text-[18px] font-medium">
                        <dt>grand total</dt>
                        <dd>{money(total)}</dd>
                      </div>
                    </dl>

                    <Button
                      className="mt-6 w-full"
                      size="lg"
                      onClick={() => setCheckoutNote(true)}
                    >
                      checkout
                    </Button>
                    {checkoutNote && (
                      <p
                        role="status"
                        className="mt-3 text-center text-sm leading-relaxed text-blush/90"
                      >
                        checkout isn&rsquo;t connected yet — this is a design
                        preview, and no payment is taken.
                      </p>
                    )}
                    {!signedUp && (
                      <p className="mt-3 text-center text-sm leading-relaxed text-blush/90">
                        join with your email to take 10% off this order.{" "}
                        <Link
                          href="/#join"
                          className="text-ivory underline decoration-ivory/50 underline-offset-4 hover:text-blush"
                        >
                          claim it
                        </Link>
                      </p>
                    )}

                    {missing.length > 0 && (
                      <div className="mt-7">
                        <p className="text-[11px] tracking-[0.22em] uppercase text-blush/80">
                          still missing from the stand
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {missing
                            .filter((s) => s.product.id !== NIGHT_EDIT.id)
                            .map((s) => (
                              <button
                                key={s.product.id}
                                type="button"
                                onClick={() => addToBag(s.product)}
                                className="rounded-full border border-ivory/50 bg-ivory/10 px-4 py-2 text-[13px] text-ivory transition-all duration-300 hover:border-ivory hover:bg-ivory/20"
                              >
                                + {s.product.name} — {money(s.product.price)}
                              </button>
                            ))}
                          {missing.some((s) => s.product.id === NIGHT_EDIT.id) && (
                            <button
                              type="button"
                              onClick={() => addToBag(NIGHT_EDIT)}
                              className="rounded-full border border-ivory/50 bg-ivory/10 px-4 py-2 text-[13px] text-ivory transition-all duration-300 hover:border-ivory hover:bg-ivory/20"
                            >
                              + the night edit — $128 · save $18
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function isFilledActive(spot: SpotDef, filled: Set<string>): boolean {
  return filled.has(spot.product.id);
}

function HovercardBody({
  spot,
  qty,
  lineTotal,
  onClose,
}: {
  spot: SpotDef;
  qty: number;
  lineTotal: number;
  onClose: () => void;
}) {
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] tracking-[0.18em] uppercase text-rose-deep">
            {spot.product.no} · {spot.place}
          </p>
          <p className="mt-0.5 font-subhead text-[21px] leading-tight text-charcoal lowercase">
            {spot.product.name}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="close details"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-[14px] leading-none text-charcoal-soft transition-colors hover:border-burgundy hover:text-burgundy"
        >
          ×
        </button>
      </div>
      <dl className="mt-3 flex flex-col gap-1 text-[14px]">
        <div className="flex justify-between">
          <dt className="text-charcoal-soft">price each</dt>
          <dd className="text-charcoal">{money(spot.product.price)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-charcoal-soft">on the stand</dt>
          <dd className="text-charcoal">×{qty}</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-2 text-[15px] font-medium">
          <dt>this piece, total</dt>
          <dd className="text-burgundy">{money(lineTotal)}</dd>
        </div>
      </dl>
    </div>
  );
}
