"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { useRef, useState } from "react";
import ProductPhoto from "@/components/product-photo";
import { Button, buttonVariants } from "@/components/ui/button";
import { money, WELCOME_CODE } from "@/lib/data";
import { useShop } from "@/lib/store";

export default function BagDrawer() {
  const { lines, bagOpen, setBagOpen, setQty, removeFromBag, subtotal, discount, total, signedUp, email } =
    useShop();
  const [checkoutNote, setCheckoutNote] = useState(false);
  // The drawer is opened programmatically (no Dialog.Trigger), so Radix has
  // nowhere to return focus on close: remember the opener ourselves.
  const opener = useRef<HTMLElement | null>(null);

  return (
    <Dialog.Root open={bagOpen} onOpenChange={setBagOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="bag-overlay fixed inset-0 z-50 bg-charcoal/35 backdrop-blur-[2px]" />
        <Dialog.Content
          asChild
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
          <aside
            className="bag-panel fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-ivory shadow-2xl"
            aria-label="your bag"
          >
                <div className="flex items-center justify-between border-b border-line px-6 py-5">
                  <Dialog.Title className="font-display text-[26px] text-charcoal lowercase">
                    your bag
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="text-sm tracking-[0.14em] uppercase text-charcoal-soft transition-colors hover:text-burgundy"
                    >
                      close
                    </button>
                  </Dialog.Close>
                </div>

                {lines.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                    <p className="font-subhead text-[26px] text-charcoal">
                      nothing here yet.
                    </p>
                    <p className="text-sm leading-relaxed text-charcoal-soft">
                      the ritual starts with one piece. no. 001 is a good first.
                    </p>
                    <Dialog.Close asChild>
                      <Link href="/shop" className={buttonVariants({ variant: "outline" })}>
                        browse the shop
                      </Link>
                    </Dialog.Close>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 overflow-y-auto px-6 py-5">
                      <ul className="flex flex-col gap-6">
                        {lines.map(({ product, qty }) => (
                          <li key={product.id} className="flex gap-4">
                            <ProductPhoto product={product} className="h-24 w-20 shrink-0 rounded-xl" />
                            <div className="flex flex-1 flex-col">
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p className="text-[11px] tracking-[0.18em] uppercase text-rose-deep">
                                    {product.no}
                                  </p>
                                  <p className="font-subhead text-[19px] leading-tight text-charcoal lowercase">
                                    {product.name}
                                  </p>
                                </div>
                                <p className="text-[15px] font-medium text-charcoal">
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
                    </div>

                    <div className="border-t border-line px-6 py-5">
                      <dl className="flex flex-col gap-2 text-[15px]">
                        <div className="flex justify-between text-charcoal-soft">
                          <dt>subtotal</dt>
                          <dd className="text-charcoal">{money(subtotal)}</dd>
                        </div>
                        {signedUp && discount > 0 && (
                          <div className="flex justify-between text-burgundy">
                            <dt>
                              welcome discount · {WELCOME_CODE} ({email})
                            </dt>
                            <dd>−{money(discount)}</dd>
                          </div>
                        )}
                        <div className="flex justify-between border-t border-line pt-3 text-[17px] font-medium text-charcoal">
                          <dt>total</dt>
                          <dd>{money(total)}</dd>
                        </div>
                      </dl>
                      <Button
                        className="mt-5 w-full"
                        size="lg"
                        onClick={() => setCheckoutNote(true)}
                      >
                        checkout
                      </Button>
                      <Dialog.Close asChild>
                        <Link
                          href="/cart"
                          className="mt-3 block text-center text-sm text-burgundy underline decoration-burgundy/40 underline-offset-4 transition-colors hover:text-burgundy-deep"
                        >
                          see your nightstand →
                        </Link>
                      </Dialog.Close>
                      {checkoutNote && (
                        <p role="status" className="mt-3 text-center text-sm leading-relaxed text-charcoal-soft">
                          checkout isn&rsquo;t connected yet — this is a design preview,
                          and no payment is taken.
                        </p>
                      )}
                      {!signedUp && (
                        <p className="mt-3 text-center text-sm text-charcoal-soft">
                          join with your email to take 10% off this order.{" "}
                          <Dialog.Close asChild>
                            <Link href="/#join" className="whitespace-nowrap text-burgundy underline decoration-burgundy/40 underline-offset-4">
                              claim it
                            </Link>
                          </Dialog.Close>
                        </p>
                      )}
                    </div>
                  </>
                )}
              </aside>
            </Dialog.Content>
          </Dialog.Portal>
    </Dialog.Root>
  );
}
