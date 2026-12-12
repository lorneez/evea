"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import ProductPhoto from "@/components/product-photo";
import Vanity from "@/components/vanity/vanity";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/data";
import { useCatalog } from "@/lib/settings";
import { useShop } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function CartPage() {
  const catalog = useCatalog();
  const { lines, setQty, removeFromBag, addToBag, subtotal, discount, total, signedUp, email } = useShop();
  const [checkoutNote, setCheckoutNote] = useState(false);
  const [totalsOpen, setTotalsOpen] = useState(false);
  const bagCount = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines]);
  const missing = useMemo(() => {
    const have = new Set(lines.map((l) => l.product.id));
    return [...catalog.products, ...catalog.extras].filter((p) => !have.has(p.id));
  }, [lines, catalog]);

  return (
    <div>
      <section aria-label="your vanity" className="relative overflow-hidden pb-6 pt-2 sm:pb-10 sm:pt-4">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:px-8">
          <div>
            <p className="eyebrow">your bag</p>
            <h1 className="mt-1 font-display text-[40px] leading-none text-charcoal lowercase sm:text-[56px]">
              your <em className="italic text-burgundy">vanity.</em>
            </h1>
          </div>
          <p className="max-w-xs font-subhead text-[18px] leading-snug text-charcoal-soft sm:text-right sm:text-[20px]">
            open the drawers, the cabinet, the little box. what you choose lights up.
          </p>
        </div>
        <div className="mt-4 sm:mt-6 sm:px-8">
          <Vanity />
        </div>
        {lines.length === 0 && (
          <p className="mx-auto mt-6 max-w-md px-5 text-center text-[14px] leading-relaxed text-charcoal-soft">
            everything here is waiting for you. tap anything to look closer — or{" "}
            <Link href="/shop" className="link-u text-burgundy">shop the ritual</Link>.
          </p>
        )}
      </section>

      {/* ---------- vanity total: tap to expand the full breakdown ---------- */}
      <section
        aria-label="vanity total"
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
                vanity total
              </span>
              <span className="hidden text-[13px] tracking-[0.14em] uppercase text-blush/80 sm:inline">
                {bagCount === 0
                  ? "nothing on the vanity yet"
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
                    nothing on the vanity yet — the breakdown appears here once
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
                            welcome discount · {catalog.discountCode}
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
                        join with your email to take {catalog.discountPct}% off this order.{" "}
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
                          you might also like
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {missing.slice(0, 6).map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => addToBag(p)}
                              className="rounded-full border border-ivory/50 bg-ivory/10 px-4 py-2 text-[13px] text-ivory transition-all duration-300 hover:border-ivory hover:bg-ivory/20"
                            >
                              + {p.name} — {money(p.price)}
                            </button>
                          ))}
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
