"use client";

import { useT } from "@/components/i18n";
import Link from "@/components/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import ProductPhoto from "@/components/product-photo";
import ShareVanity from "@/components/vanity/share-vanity";
import SharedVanity from "@/components/vanity/shared-vanity";
import Vanity from "@/components/vanity/vanity";
import { Button } from "@/components/ui/button";
import { decodeShare, SHARE_PARAM } from "@/lib/bag";
import ConceptNote from "@/components/concept-note";
import GiftNote from "@/components/gift-note";
import { useViewer } from "@/components/viewer";
import { COLORS, FREE_SHIPPING_OVER, money } from "@/lib/data";
import { useCatalog, usePrice } from "@/lib/settings";
import { useShop } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function CartPage() {
  return (
    <Suspense>
      <Cart />
    </Suspense>
  );
}

function Cart() {
  const link = useSearchParams().get(SHARE_PARAM);
  const theirs = useMemo(() => (link ? decodeShare(link) : []), [link]);
  return theirs.length ? <SharedVanity saved={theirs} /> : <OwnVanity />;
}

function OwnVanity() {
  const viewer = useViewer();
  const catalog = useCatalog();
  const { showPrices } = catalog;
  const { lines, setQty, removeFromBag, addToBag, subtotal, discount, total, signedUp, email } = useShop();
  const [checkoutNote, setCheckoutNote] = useState(false);
  const [totalsOpen, setTotalsOpen] = useState(false);
  const t = useT();
  const price = usePrice();
  const bagCount = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines]);
  const missing = useMemo(() => {
    const have = new Set(lines.map((l) => l.product.id));
    return [...catalog.products, ...catalog.extras].filter((p) => !have.has(p.id));
  }, [lines, catalog]);

  return (
    <div>
      <section aria-label={t("your vanity")} className="relative overflow-hidden pb-6 pt-2 sm:pb-10 sm:pt-4">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:px-8">
          <div>
            <p className="eyebrow">{viewer?.name ? t("{name}’s vanity", { name: viewer.name }) : t("your vanity")}</p>
            <h1 className="mt-1 max-w-2xl font-display text-[30px] leading-[1.05] text-balance text-charcoal lowercase sm:text-[42px]">
              {t("a little more intention")} <em className="italic text-burgundy">{t("in the everyday.")}</em>
            </h1>
          </div>
          <p className="max-w-xs font-subhead text-[18px] leading-snug text-charcoal-soft sm:text-right sm:text-[20px]">
            {t("the things you reach for most often deserve a place of their own.")}
          </p>
        </div>
        <div className="mt-4 sm:mt-6 sm:px-8">
          <Vanity />
        </div>
        <ConceptNote className="mx-auto mt-4 max-w-xl px-5 text-center" />
        {lines.length > 0 && <ShareVanity lines={lines} />}
        {lines.length === 0 && (
          <p className="mx-auto mt-6 max-w-md px-5 text-center text-[14px] leading-relaxed text-charcoal-soft">
            {t("everything here is waiting for you. tap anything to look closer.")}{" "}
            <Link href="/nightstand" className="link-u text-burgundy">{t("explore the night ritual")}</Link>
          </p>
        )}
      </section>

      {/* ---------- vanity total: tap to expand the full breakdown ---------- */}
      <section
        aria-label={t(showPrices ? "vanity total" : "your selection")}
        className="relative z-20 border-y border-rose/50 bg-blush text-charcoal"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <button
            type="button"
            aria-expanded={totalsOpen}
            onClick={() => setTotalsOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-4 py-5 text-left text-charcoal transition-colors duration-300 hover:text-burgundy sm:py-6"
          >
            <span className="flex min-w-0 items-baseline gap-3">
              <span className="whitespace-nowrap font-display text-[26px] leading-none lowercase sm:text-[30px]">
                {t(showPrices ? "vanity total" : "your selection")}
              </span>
              <span className="hidden text-[13px] tracking-[0.14em] uppercase text-rose-deep sm:inline">
                {bagCount === 0
                  ? t("nothing on the vanity yet")
                  : `${t(bagCount === 1 ? "{n} piece" : "{n} pieces", { n: bagCount })} · ${t("tap for the breakdown")}`}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-3">
              <span className="font-display text-[26px] leading-none sm:text-[30px]">
                {showPrices ? (total ? t(money(total)) : "$0") : bagCount}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-sm border border-burgundy/35 text-[16px] transition-transform duration-500",
                  totalsOpen && "rotate-180"
                )}
              >
                ↓
              </span>
            </span>
          </button>

          <GiftNote total={total} className="mb-5" />

          <div
            inert={!totalsOpen}
            className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ gridTemplateRows: totalsOpen ? "1fr" : "0fr" }}
          >
            <div className="overflow-hidden">
              <div className="border-t border-burgundy/20 pb-7 pt-6">
                {lines.length === 0 ? (
                  <p className="max-w-md text-[15px] leading-relaxed text-charcoal-soft">
                    {t("nothing on the vanity yet — the breakdown appears here once a piece has its place.")}{" "}
                    <Link
                      href="/shop"
                      className="font-medium text-charcoal underline decoration-burgundy/40 underline-offset-4 hover:text-burgundy"
                    >
                      {t("shop the ritual")}
                    </Link>
                  </p>
                ) : (
                  <>
                    <ul className="flex flex-col divide-y divide-burgundy/15">
                      {lines.map(({ key, product, color, qty }) => (
                        <li key={key} className="flex gap-4 py-4">
                          <ProductPhoto
                            product={product}
                            color={color}
                            className="h-[64px] w-[64px] shrink-0 rounded-sm"
                          />
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-[11px] tracking-[0.18em] uppercase text-rose-deep">
                                  {t(product.no)}
                                </p>
                                <p className="truncate font-subhead text-[20px] leading-tight lowercase">
                                  {t(product.name)}
                                </p>
                                <p className="mt-0.5 text-[13px] text-charcoal-soft">
                                  {showPrices ? t("{price} each · qty {qty}", { price: t(money(product.price)), qty }) : price(product)}{color ? ` · ${t(COLORS[color].name)}` : ""}
                                </p>
                              </div>
                              {showPrices && (
                                <p className="shrink-0 text-[15px] font-medium">{t(money(product.price * qty))}</p>
                              )}
                            </div>
                            <div className="mt-auto flex items-center justify-between pt-3">
                              <div className="flex items-center rounded-sm border border-burgundy/30">
                                <button
                                  type="button"
                                  aria-label={t("decrease quantity of {name}", { name: t(product.name) })}
                                  onClick={() => setQty(key, qty - 1)}
                                  className="flex h-8 w-8 items-center justify-center text-[16px] text-charcoal transition-colors hover:text-burgundy"
                                >
                                  −
                                </button>
                                <span className="w-6 text-center text-sm">{qty}</span>
                                <button
                                  type="button"
                                  aria-label={t("increase quantity of {name}", { name: t(product.name) })}
                                  onClick={() => setQty(key, qty + 1)}
                                  className="flex h-8 w-8 items-center justify-center text-[16px] text-charcoal transition-colors hover:text-burgundy"
                                >
                                  +
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFromBag(key)}
                                className="text-[13px] text-charcoal-soft underline decoration-burgundy/40 underline-offset-4 transition-colors hover:text-charcoal"
                              >
                                {t("remove")}
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>

                    {!showPrices ? (
                      <div className="mt-6 flex flex-col items-center gap-3 text-center">
                        <p className="max-w-md text-sm leading-relaxed text-charcoal-soft">
                          {t("a saved selection, not an order. nothing is for sale yet.")}
                        </p>
                        <Button asChild size="lg">
                          <Link href="/nightstand#ritual-list">{t("notify me when available")}</Link>
                        </Button>
                      </div>
                    ) : (
                    <>
                    <dl className="mt-5 flex flex-col gap-2 text-[15px]">
                      <div className="flex justify-between text-charcoal-soft">
                        <dt>{t("subtotal")}{lines.some((l) => !l.product.price) && ` (${t("priced pieces")})`}</dt>
                        <dd className="text-charcoal">{subtotal ? t(money(subtotal)) : "$0"}</dd>
                      </div>
                      {signedUp && discount > 0 && (
                        <div className="flex justify-between text-charcoal">
                          <dt>
                            {t("welcome discount")} · {catalog.discountCode}
                            <span className="block text-[12px] text-charcoal-soft">
                              {t("for {email}", { email: email ?? "" })}
                            </span>
                          </dt>
                          <dd>−{money(discount)}</dd>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-burgundy/20 pt-3 text-[18px] font-medium">
                        <dt>{t("grand total")}</dt>
                        <dd>{total ? t(money(total)) : "$0"}</dd>
                      </div>
                    </dl>
                    {total > FREE_SHIPPING_OVER && (
                      <p className="mt-2 text-[13px] text-burgundy">{t("your order ships free within the U.S.")}</p>
                    )}

                    <Button
                      className="mt-6 w-full"
                      size="lg"
                      onClick={() => setCheckoutNote(true)}
                    >
                      {t("checkout")}
                    </Button>
                    {checkoutNote && (
                      <p
                        role="status"
                        className="mt-3 text-center text-sm leading-relaxed text-charcoal-soft"
                      >
                        {t("checkout isn’t connected yet — this is a design preview, and no payment is taken.")}
                      </p>
                    )}
                    {!signedUp && (
                      <p className="mt-3 text-center text-sm leading-relaxed text-charcoal-soft">
                        {t("create an account to take {pct}% off this order.", { pct: catalog.discountPct })}{" "}
                        <Link
                          href="/signup"
                          className="text-charcoal underline decoration-burgundy/40 underline-offset-4 hover:text-burgundy"
                        >
                          {t("claim it")}
                        </Link>
                      </p>
                    )}

                    </>
                    )}

                    {missing.length > 0 && (
                      <div className="mt-7">
                        <p className="text-[11px] tracking-[0.22em] uppercase text-rose-deep">
                          {t("you might also like")}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {missing.slice(0, 6).map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => addToBag(p)}
                              className="rounded-sm border border-burgundy/35 bg-paper px-4 py-2 text-[13px] text-charcoal transition-colors duration-300 hover:border-burgundy"
                            >
                              + {t(p.name)}{showPrices ? ` — ${t(money(p.price))}` : ""}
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
