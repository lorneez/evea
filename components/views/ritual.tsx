"use client";

import { useT } from "@/components/i18n";
import { priceLabel } from "@/lib/data";
import Link from "@/components/link";
import { useEffect, useRef, useState } from "react";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import ProductPhoto from "@/components/product-photo";
import RitualBuilder from "@/components/ritual-builder";
import { Button } from "@/components/ui/button";
import { useCatalog } from "@/lib/settings";
import { cn } from "@/lib/utils";

export default function RitualPage() {
  const { products, byId } = useCatalog();
  const t = useT();
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = stepRefs.current.indexOf(entry.target as HTMLElement);
            if (idx >= 0) setActive(idx);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    stepRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const STEPS = [
    {
      n: "one",
      numeral: "01",
      title: "wash the day off",
      body: "warm water, a gentle cleanse, nothing stripping. the day ends here — on purpose, not by accident.",
      product: byId("cleanser"), // hidden until it has a photograph
    },
    {
      n: "two",
      numeral: "02",
      title: "treat, then seal",
      body: "no. 001 on the lips, no. 002 over the face. two minutes, no scrolling, no second screen.",
      product: products[0],
    },
    {
      n: "three",
      numeral: "03",
      title: "make it dark",
      body: "the silk mask goes on last. darkness is the ritual's final ingredient — and the cheapest luxury there is.",
      product: products[2],
    },
    {
      n: "four",
      numeral: "04",
      title: "pack it, or don't",
      body: "home or away, the ritual is the same. the case keeps it orderly; the habit keeps it yours.",
      product: products[3],
    },
  ];

  return (
    <>
      <PageHero eyebrow="the ritual" title="slow down." accent="on purpose." image={{ src: "/products/hand-cream/scene.jpg", alt: "overnight hand cream", position: "50% 50%" }}>
        four steps, fifteen minutes, every night. the ritual is the product — the pieces just make it easier to keep.
      </PageHero>

      <div className="mx-auto mt-20 grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[64px_1fr]">
        {/* sticky step rail — desktop */}
        <div className="hidden lg:block">
          <div className="sticky top-36 flex flex-col items-center gap-5">
            <span className="h-16 w-px bg-line" aria-hidden="true" />
            {STEPS.map((step, i) => (
              <span
                key={step.n}
                className={cn(
                  "font-display text-[22px] leading-none transition-all duration-500",
                  i === active ? "scale-125 text-burgundy" : "text-rose-deep/50"
                )}
              >
                {step.numeral}
              </span>
            ))}
            <span className="h-16 w-px bg-line" aria-hidden="true" />
          </div>
        </div>

        <div className="flex flex-col gap-24 sm:gap-32">
          {STEPS.map((step, i) => (
            <article
              key={step.n}
              ref={(el) => {
                stepRefs.current[i] = el;
              }}
              className="relative grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
            >
              <div className={cn("relative z-10", i % 2 === 1 && "lg:order-2")}>
                {step.product && (
                  <div className="glass lift rounded-[28px] p-3">
                    <div className="zoom-frame overflow-hidden rounded-[20px]">
                      <ProductPhoto product={step.product} className="aspect-square w-full" />
                    </div>
                  </div>
                )}
              </div>
              <div className={cn("relative z-10", i % 2 === 1 && "lg:order-1")}>
                <p className="font-subhead text-[18px] italic text-rose-deep">{t("step {n}", { n: t(step.n) })}</p>
                <h2 className="h-card mt-2 text-charcoal">{t(step.title)}</h2>
                <p className="mt-4 max-w-md text-[16px] leading-relaxed text-charcoal-soft">{t(step.body)}</p>
                {step.product && (
                  <p className="mt-6 text-[14px] text-charcoal-soft">
                    {t("with")}{" "}
                    <span className="text-burgundy">
                      {step.product.no} · {t(step.product.name)} · {t(priceLabel(step.product))}
                    </span>
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="mt-28 border-t border-line/80 pt-24">
        <RitualBuilder />
      </div>

      <Reveal className="px-5 pb-28 pt-28 text-center">
        <p className="font-subhead text-[30px] italic leading-snug text-burgundy">&ldquo;{t("a ritual worth keeping.")}&rdquo;</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button asChild size="lg">
            <Link href="/shop">{t("shop the ritual")}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/quiz">{t("what’s best for me")}</Link>
          </Button>
        </div>
      </Reveal>
    </>
  );
}
