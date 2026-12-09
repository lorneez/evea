"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import ProductPhoto from "@/components/product-photo";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { COLLECTIONS, money, NIGHT_EDIT, PRODUCTS, WELCOME_CODE, type Product } from "@/lib/data";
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

type Spot = {
  product: Product;
  place: string;
  frame: string;
  photoClass: string;
};

const SPOTS: Spot[] = [
  {
    product: PRODUCTS[0],
    place: "on the mirror ledge",
    frame: "w-[62px] sm:w-[72px]",
    photoClass: "aspect-[3/4] rounded-t-[999px] rounded-b-[18px]",
  },
  {
    product: PRODUCTS[1],
    place: "front and center",
    frame: "w-[92px] sm:w-[104px]",
    photoClass: "aspect-square rounded-[20px]",
  },
  {
    product: PRODUCTS[2],
    place: "draped on the silk",
    frame: "w-[118px] sm:w-[132px]",
    photoClass: "aspect-[4/3] rounded-[26px]",
  },
  {
    product: PRODUCTS[3],
    place: "standing tall, right",
    frame: "w-[76px] sm:w-[86px]",
    photoClass: "aspect-[3/4] rounded-[18px]",
  },
  {
    product: NIGHT_EDIT,
    place: "the whole box, on its tray",
    frame: "w-[92px] sm:w-[104px]",
    photoClass: "aspect-square rounded-[20px]",
  },
];

function qtyOf(lines: BagLine[], id: string): number {
  return lines
    .filter((l) => l.product.id === id)
    .reduce((sum, l) => sum + l.qty, 0);
}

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

  const filled = useMemo(() => filledIds(lines), [lines]);
  const missing = useMemo(
    () => SPOTS.filter((s) => !filled.has(s.product.id)),
    [filled]
  );

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
      <Reveal>
        <p className="text-[11px] tracking-[0.26em] uppercase text-rose-deep">your bag</p>
        <h1 className="display-huge mt-3 text-charcoal lowercase">
          your <em className="italic text-burgundy">nightstand.</em>
        </h1>
        <p className="mt-4 max-w-lg font-subhead text-[22px] leading-snug text-charcoal-soft">
          the stand fills as you do. every piece has its place — the dotted
          outlines are what&rsquo;s still missing.
        </p>
      </Reveal>

      {/* ---------- the vanity scene ---------- */}
      <Reveal className="mt-12">
        <div className="relative overflow-hidden rounded-[28px] border border-line/70 shadow-[0_40px_80px_-40px_rgba(123,30,58,0.35)]">
          {/* wall + mirror */}
          <div className="relative bg-[linear-gradient(180deg,#fbf6f1_0%,#f4dde4_58%,#ecd9de_100%)] px-4 pb-0 pt-10 sm:px-8 sm:pt-12">
            <div
              aria-hidden="true"
              className="relative mx-auto w-[52%] max-w-[300px] overflow-hidden rounded-t-[999px] border-[3px] border-burgundy/25 bg-[linear-gradient(115deg,#fdf9f5_0%,#f4dde4_45%,#e8c3d0_75%,#f6f1ec_100%)] shadow-[inset_0_0_40px_rgba(255,255,255,0.7)]"
            >
              <div className="aspect-[3/4] w-full" />
              {/* mirror reflection streak */}
              <div className="absolute inset-y-0 left-[18%] w-[14%] rotate-[12deg] bg-white/50 blur-[6px]" />
              <div className="absolute inset-y-0 left-[42%] w-[6%] rotate-[12deg] bg-white/40 blur-[4px]" />
              {/* candle glow */}
              <div className="absolute bottom-3 right-[16%] h-10 w-10 rounded-full bg-[radial-gradient(circle,rgba(255,236,200,0.9)_0%,rgba(255,236,200,0)_70%)]" />
            </div>
            {/* candle on the stand */}
            <div aria-hidden="true" className="absolute bottom-0 right-[8%] hidden flex-col items-center sm:flex">
              <div className="h-3 w-2 rounded-full bg-[#e8a34c] blur-[1px]" />
              <div className="h-8 w-[3px] bg-charcoal/70" />
              <div className="h-10 w-7 rounded-t-sm bg-[#fffdfb] shadow-md" />
            </div>
            <p className="pointer-events-none absolute left-5 top-5 font-display text-[22px] italic leading-none text-burgundy/40 lowercase sm:left-8 sm:top-7 sm:text-[26px]">
              evéa
            </p>
            <p className="pointer-events-none absolute right-5 top-5 hidden text-right text-[11px] leading-relaxed tracking-[0.18em] uppercase text-charcoal-soft/60 sm:right-8 sm:top-7 sm:block">
              good
              <br />
              evening
            </p>
          </div>

          {/* tabletop + spots */}
          <div className="relative border-t-2 border-line bg-[linear-gradient(180deg,#efe6dc_0%,#e7d8cb_100%)] px-4 pb-8 pt-6 sm:px-8">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-6 bg-[linear-gradient(180deg,rgba(255,255,255,0.55),rgba(255,255,255,0))]"
            />
            <div className="relative grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-5 sm:gap-x-4">
              {SPOTS.map((spot) => {
                const isFilled = filled.has(spot.product.id);
                const shown =
                  qtyOf(lines, spot.product.id) +
                  lines
                    .filter((l) => l.product.id.startsWith("collection-"))
                    .reduce((sum, l) => {
                      const c = COLLECTIONS.find(
                        (x) => `collection-${x.id}` === l.product.id
                      );
                      const has = c?.includes.some((item) =>
                        item.label.toLowerCase().includes(spot.product.no)
                      );
                      return sum + (has ? l.qty : 0);
                    }, 0);
                return (
                  <div key={spot.product.id} className="flex flex-col items-center">
                    <div
                      className={cn(
                        "flex h-40 items-end justify-center sm:h-48",
                        spot.frame
                      )}
                    >
                      {isFilled ? (
                        <div className="anim-fade-up relative w-full">
                          <div className="overflow-hidden border border-line/60 shadow-[0_24px_45px_-22px_rgba(48,43,44,0.5)]">
                            <ProductPhoto
                              product={spot.product}
                              className={spot.photoClass}
                            />
                          </div>
                          {shown > 1 && (
                            <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-burgundy px-1 text-[11px] font-semibold text-ivory">
                              ×{shown}
                            </span>
                          )}
                          {/* soft contact shadow */}
                          <div
                            aria-hidden="true"
                            className="mx-auto mt-1 h-2 w-4/5 rounded-full bg-charcoal/20 blur-[5px]"
                          />
                        </div>
                      ) : (
                        <Link
                          href="/shop"
                          aria-label={`${spot.product.name} is missing — shop to add it`}
                          className="group flex w-full flex-col items-center justify-center gap-2 rounded-[18px] border-2 border-dashed border-rose-deep/55 bg-blush/25 px-2 py-6 transition-all duration-300 hover:border-burgundy hover:bg-blush/50"
                        >
                          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-rose-deep/60 text-[18px] leading-none text-burgundy transition-transform duration-300 group-hover:scale-110">
                            +
                          </span>
                          <span className="text-center text-[11px] leading-tight tracking-[0.1em] uppercase text-rose-deep">
                            missing
                          </span>
                        </Link>
                      )}
                    </div>
                    <p className="mt-3 text-center font-subhead text-[19px] leading-tight text-charcoal lowercase">
                      {spot.product.name}
                    </p>
                    <p className="mt-0.5 text-center text-[12px] leading-snug text-charcoal-soft">
                      {spot.place} · {money(spot.product.price)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Reveal>

      {/* ---------- list + totals ---------- */}
      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="font-display text-[30px] leading-none text-charcoal lowercase">
            the list
          </h2>
          {lines.length === 0 ? (
            <div className="mt-6 rounded-[24px] border-2 border-dashed border-line bg-[#fffdfb]/50 p-8 text-center">
              <p className="font-subhead text-[24px] text-charcoal">
                the stand is empty.
              </p>
              <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-charcoal-soft">
                every outline above is a piece waiting for its place. no. 001
                is a good first — the ritual starts with one piece.
              </p>
              <Link href="/shop" className="mt-6 inline-block">
                <Button size="lg">shop the ritual</Button>
              </Link>
            </div>
          ) : (
            <ul className="mt-6 flex flex-col divide-y divide-line/80 border-y border-line/80">
              {lines.map(({ product, qty }) => (
                <li key={product.id} className="flex gap-4 py-5">
                  <ProductPhoto
                    product={product}
                    className="h-[72px] w-[72px] shrink-0 rounded-2xl"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] tracking-[0.18em] uppercase text-rose-deep">
                          {product.no}
                        </p>
                        <p className="truncate font-subhead text-[20px] leading-tight text-charcoal lowercase">
                          {product.name}
                        </p>
                        <p className="mt-0.5 text-[13px] text-charcoal-soft">
                          {money(product.price)} each
                        </p>
                      </div>
                      <p className="shrink-0 text-[15px] font-medium text-charcoal">
                        {money(product.price * qty)}
                      </p>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-full border border-line">
                        <button
                          type="button"
                          aria-label={`decrease quantity of ${product.name}`}
                          onClick={() => setQty(product.id, qty - 1)}
                          className="flex h-8 w-8 items-center justify-center text-[16px] text-charcoal transition-colors hover:text-burgundy"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-sm text-charcoal">{qty}</span>
                        <button
                          type="button"
                          aria-label={`increase quantity of ${product.name}`}
                          onClick={() => setQty(product.id, qty + 1)}
                          className="flex h-8 w-8 items-center justify-center text-[16px] text-charcoal transition-colors hover:text-burgundy"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromBag(product.id)}
                        className="text-[13px] text-charcoal-soft underline decoration-line underline-offset-4 transition-colors hover:text-burgundy"
                      >
                        remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* complete the ritual — quick add for missing singles */}
          {lines.length > 0 && missing.length > 0 && (
            <div className="mt-8">
              <p className="text-[11px] tracking-[0.22em] uppercase text-rose-deep">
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
                      className="rounded-full border border-burgundy/40 bg-[#fffdfb]/70 px-4 py-2 text-[13px] text-burgundy transition-all duration-300 hover:border-burgundy hover:bg-blush/50"
                    >
                      + {s.product.name} — {money(s.product.price)}
                    </button>
                  ))}
                {missing.some((s) => s.product.id === NIGHT_EDIT.id) && (
                  <button
                    type="button"
                    onClick={() => addToBag(NIGHT_EDIT)}
                    className="rounded-full border border-burgundy/40 bg-[#fffdfb]/70 px-4 py-2 text-[13px] text-burgundy transition-all duration-300 hover:border-burgundy hover:bg-blush/50"
                  >
                    + the night edit — $128 · save $18
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* totals */}
        <aside className="h-fit rounded-[24px] border border-line/70 bg-[#fffdfb]/70 p-6 backdrop-blur-sm sm:p-7 lg:sticky lg:top-28">
          <h2 className="font-display text-[26px] leading-none text-charcoal lowercase">
            totals
          </h2>
          <dl className="mt-5 flex flex-col gap-2 text-[15px]">
            <div className="flex justify-between text-charcoal-soft">
              <dt>subtotal</dt>
              <dd className="text-charcoal">{money(subtotal)}</dd>
            </div>
            {signedUp && discount > 0 && (
              <div className="flex justify-between text-burgundy">
                <dt>
                  welcome discount · {WELCOME_CODE}
                  <span className="block text-[12px] text-charcoal-soft">for {email}</span>
                </dt>
                <dd>−{money(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-3 text-[18px] font-medium text-charcoal">
              <dt>total</dt>
              <dd>{money(total)}</dd>
            </div>
          </dl>
          <Button
            className="mt-6 w-full"
            size="lg"
            disabled={lines.length === 0}
            onClick={() => setCheckoutNote(true)}
          >
            checkout
          </Button>
          {checkoutNote && (
            <p role="status" className="mt-3 text-center text-sm leading-relaxed text-charcoal-soft">
              checkout isn&rsquo;t connected yet — this is a design preview, and
              no payment is taken.
            </p>
          )}
          {!signedUp && lines.length > 0 && (
            <p className="mt-3 text-center text-sm leading-relaxed text-charcoal-soft">
              join with your email to take 10% off this order.{" "}
              <Link href="/#join" className="text-burgundy underline decoration-burgundy/40 underline-offset-4">
                claim it
              </Link>
            </p>
          )}
          {lines.length === 0 && (
            <p className="mt-3 text-center text-sm text-charcoal-soft">
              the totals wake up once something is on the stand.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
