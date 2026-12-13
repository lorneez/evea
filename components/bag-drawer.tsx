"use client";

import { useT } from "@/components/i18n";
import { track } from "@/lib/analytics";
import Link from "@/components/link";
import { useRef, useState } from "react";
import ProductPhoto from "@/components/product-photo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import GiftNote from "@/components/gift-note";
import { COLORS, FREE_SHIPPING_OVER, money } from "@/lib/data";
import { useCatalog, usePrice } from "@/lib/settings";
import { useShop } from "@/lib/store";

export default function BagDrawer() {
  const { lines, bagOpen, setBagOpen, setQty, removeFromBag, subtotal, discount, total, signedUp, email, bagCount } =
    useShop();
  const { discountCode, discountPct, showPrices } = useCatalog();
  const [checkoutNote, setCheckoutNote] = useState(false);
  const t = useT();
  const price = usePrice();
  // The drawer is opened programmatically (no Trigger), so Radix has nowhere to
  // return focus on close: remember the opener ourselves.
  const opener = useRef<HTMLElement | null>(null);

  return (
    <Sheet open={bagOpen} onOpenChange={setBagOpen}>
      <SheetContent
        side="right"
        className="[@media(max-height:760px)]:overflow-y-auto"
        aria-describedby={undefined}
        onOpenAutoFocus={() => {
          opener.current = document.activeElement as HTMLElement | null;
        }}
        onCloseAutoFocus={(e) => {
          const el = opener.current;
          if (el && el.isConnected && el !== document.body) {
            e.preventDefault();
            el.focus();
          }
          opener.current = null;
        }}
      >
        <div className="flex items-center justify-between px-6 pb-4 pt-6">
          <div>
            <SheetTitle className="font-display text-[30px] leading-none text-charcoal lowercase">
              {t("your selection")}
            </SheetTitle>
            <SheetDescription className="mt-1.5 text-[13px] text-charcoal-soft">
              {bagCount === 0 ? t("nothing yet") : t(bagCount === 1 ? "{n} piece" : "{n} pieces", { n: bagCount })}
            </SheetDescription>
          </div>
          <SheetClose
            aria-label={t("close bag")}
            className="flex size-11 items-center justify-center rounded-sm transition-colors hover:bg-burgundy/[0.06]"
          >
            <span className="relative block size-[18px]" aria-hidden="true">
              <span className="absolute left-0 top-1/2 h-px w-full rotate-45 bg-charcoal" />
              <span className="absolute left-0 top-1/2 h-px w-full -rotate-45 bg-charcoal" />
            </span>
          </SheetClose>
        </div>
        <Separator />

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-blush text-burgundy" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 8h12l-1 12H7L6 8Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
            </div>
            <p className="font-subhead text-[28px] leading-tight text-charcoal">{t("nothing in your bag yet.")}</p>
            <p className="max-w-[260px] text-sm leading-relaxed text-charcoal-soft">
              {t("every ritual begins somewhere. choose a piece that feels like you.")}
            </p>
            <SheetClose asChild>
              <Link href="/nightstand" className={buttonVariants({ variant: "outline" })}>
                {t("explore the night ritual")}
              </Link>
            </SheetClose>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-6 [@media(max-height:760px)]:flex-none [@media(max-height:760px)]:overflow-visible">
              <ul className="flex flex-col gap-6">
                {lines.map(({ key, product, color, qty }) => (
                  <li key={key} className="stagger flex gap-4">
                    <ProductPhoto product={product} color={color} className="h-28 w-24 shrink-0 rounded-sm" />
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="eyebrow !text-[10px]">{t(product.no)}</p>
                          <p className="mt-1 font-subhead text-[21px] leading-tight text-charcoal lowercase">
                            {t(product.name)}
                          </p>
                          {color && <p className="text-[12px] text-charcoal-soft">{t(COLORS[color].name)}</p>}
                        </div>
                        <p className={showPrices ? "text-[15px] font-medium text-charcoal tabular-nums" : "shrink-0 text-[12px] text-charcoal-soft"}>
                          {showPrices ? t(money(product.price * qty)) : price(product)}
                        </p>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center rounded-sm border border-line bg-paper">
                          <button
                            type="button"
                            aria-label={t("decrease quantity of {name}", { name: t(product.name) })}
                            onClick={() => setQty(key, qty - 1)}
                            className="flex size-9 items-center justify-center rounded-sm text-[16px] text-charcoal transition-colors hover:bg-burgundy/[0.06] hover:text-burgundy"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-sm tabular-nums text-charcoal">{qty}</span>
                          <button
                            type="button"
                            aria-label={t("increase quantity of {name}", { name: t(product.name) })}
                            onClick={() => setQty(key, qty + 1)}
                            className="flex size-9 items-center justify-center rounded-sm text-[16px] text-charcoal transition-colors hover:bg-burgundy/[0.06] hover:text-burgundy"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromBag(key)}
                          className="link-u py-2 text-[13px] text-charcoal-soft transition-colors hover:text-burgundy"
                        >
                          {t("remove")}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="shrink-0 border-t border-line bg-paper px-6 pb-6 pt-5">
              {!showPrices ? (
                <>
                  <p className="text-center text-[13px] leading-relaxed text-charcoal-soft">
                    {t("a saved selection, not an order. nothing is for sale yet.")}
                  </p>
                  <SheetClose asChild>
                    <Link href="/nightstand#ritual-list" className={buttonVariants({ size: "lg" }) + " mt-4 w-full"}>
                      {t("notify me when available")}
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link href="/cart" className="link-u mt-3 block py-2 text-center text-sm text-burgundy">
                      {t("see your vanity →")}
                    </Link>
                  </SheetClose>
                </>
              ) : (
              <>
              <dl className="flex flex-col gap-2 text-[15px]">
                <div className="flex justify-between text-charcoal-soft">
                  <dt>{t("subtotal")}{lines.some((l) => !l.product.price) && ` (${t("priced pieces")})`}</dt>
                  <dd className="tabular-nums text-charcoal">{subtotal ? money(subtotal) : "$0"}</dd>
                </div>
                {signedUp && discount > 0 && (
                  <div className="flex justify-between gap-4 text-burgundy">
                    <dt>
                      {t("welcome")} · {discountCode} ({discountPct}%)
                      <span className="block text-[12px] text-charcoal-soft">{email}</span>
                    </dt>
                    <dd className="tabular-nums">−{money(discount)}</dd>
                  </div>
                )}
                <div className="mt-1 flex items-baseline justify-between border-t border-line pt-3 text-charcoal">
                  <dt className="text-[15px]">{t("total")}</dt>
                  <dd className="font-display text-[28px] leading-none tabular-nums">{total ? money(total) : "$0"}</dd>
                </div>
              </dl>
              {total > FREE_SHIPPING_OVER && (
                <p className="mt-2 text-[13px] text-burgundy">{t("your order ships free within the U.S.")}</p>
              )}
              <GiftNote total={total} className="mt-3" />
              <Button className="mt-5 w-full" size="lg" onClick={() => {
                track("checkout_click");
                setCheckoutNote(true);
              }}>
                {t("checkout")}
              </Button>
              <SheetClose asChild>
                <Link
                  href="/cart"
                  className="link-u mt-3 block py-2 text-center text-sm text-burgundy"
                >
                  {t("see your vanity →")}
                </Link>
              </SheetClose>
              {checkoutNote && (
                <p role="status" className="mt-2 text-center text-sm leading-relaxed text-charcoal-soft">
                  {t("checkout isn’t connected yet — this is a design preview, and no payment is taken.")}
                </p>
              )}
              {!signedUp && (
                <p className="mt-2 text-center text-sm text-charcoal-soft">
                  {t("create an account to take {pct}% off this order.", { pct: discountPct })}{" "}
                  <SheetClose asChild>
                    <Link href="/signup" className="link-u whitespace-nowrap text-burgundy">
                      {t("claim it")}
                    </Link>
                  </SheetClose>
                </p>
              )}
              </>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
