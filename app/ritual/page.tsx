"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/reveal";
import ProductPhoto from "@/components/product-photo";
import RitualBuilder from "@/components/ritual-builder";
import { Parallax } from "@/components/scroll-story";
import { Button } from "@/components/ui/button";
import { PRODUCTS } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function RitualPage() {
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
      product: PRODUCTS[1],
    },
    {
      n: "two",
      numeral: "02",
      title: "treat, then seal",
      body: "no. 001 on the lips, no. 002 over the face. two minutes, no scrolling, no second screen.",
      product: PRODUCTS[0],
    },
    {
      n: "three",
      numeral: "03",
      title: "make it dark",
      body: "the silk mask goes on last. darkness is the ritual's final ingredient — and the cheapest luxury there is.",
      product: PRODUCTS[2],
    },
    {
      n: "four",
      numeral: "04",
      title: "pack it, or don't",
      body: "home or away, the ritual is the same. the case keeps it orderly; the habit keeps it yours.",
      product: PRODUCTS[3],
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
      <Reveal>
        <p className="text-[11px] tracking-[0.26em] uppercase text-rose-deep">the ritual</p>
        <h1 className="display-huge mt-3 text-charcoal lowercase">
          slow down.
          <br />
          <em className="italic text-burgundy">on purpose.</em>
        </h1>
        <p className="mt-5 max-w-lg font-subhead text-[22px] leading-snug text-charcoal-soft">
          four steps, fifteen minutes, every night. the ritual is the product —
          the pieces just make it easier to keep.
        </p>
      </Reveal>

      <div className="mt-16 grid gap-10 lg:grid-cols-[64px_1fr]">
        {/* sticky step rail — desktop */}
        <div className="hidden lg:block">
          <div className="sticky top-32 flex flex-col items-center gap-5">
            <span className="h-16 w-px bg-line" aria-hidden="true" />
            {STEPS.map((step, i) => (
              <span
                key={step.n}
                className={cn(
                  "font-display text-[22px] leading-none transition-all duration-500",
                  i === active ? "scale-110 text-burgundy" : "text-rose-deep/50"
                )}
              >
                {step.numeral}
              </span>
            ))}
            <span className="h-16 w-px bg-line" aria-hidden="true" />
          </div>
        </div>

        <div className="flex flex-col gap-20 sm:gap-24">
          {STEPS.map((step, i) => (
            <article
              key={step.n}
              ref={(el) => {
                stepRefs.current[i] = el;
              }}
              className="relative grid items-center gap-8 lg:grid-cols-2"
            >
              {/* ghost numeral */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 left-0 z-0 select-none font-display text-[120px] leading-none text-blush sm:text-[150px]"
              >
                {step.numeral}
              </span>
              <div className={cn("relative z-10", i % 2 === 1 && "lg:order-2")}>
                <Parallax speed={0.05}>
                  <div className="overflow-hidden rounded-[24px] border border-line/60 shadow-[0_30px_60px_-30px_rgba(123,30,58,0.35)]">
                    <ProductPhoto product={step.product} className="aspect-[4/3] w-full" />
                  </div>
                </Parallax>
              </div>
              <div className={cn("relative z-10", i % 2 === 1 && "lg:order-1")}>
                <p className="font-subhead text-[16px] italic text-rose-deep">
                  step {step.n}
                </p>
                <h2 className="mt-2 font-display text-[36px] leading-[1.05] text-charcoal lowercase sm:text-[44px]">
                  {step.title}
                </h2>
                <p className="mt-4 max-w-md text-[16px] leading-relaxed text-charcoal-soft">
                  {step.body}
                </p>
                <p className="mt-5 text-[14px] text-charcoal-soft">
                  with{" "}
                  <span className="text-burgundy">
                    {step.product.no} · {step.product.name} · ${step.product.price}
                  </span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* build your ritual */}
      <div className="mt-24 border-t border-line/80 pt-20 sm:mt-28">
        <RitualBuilder />
      </div>

      <Reveal className="mt-24 text-center">
        <p className="font-subhead text-[26px] italic leading-snug text-burgundy">
          &ldquo;a ritual worth keeping.&rdquo;
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-4">
          <Link href="/shop">
            <Button size="lg">shop the ritual</Button>
          </Link>
          <Link href="/quiz">
            <Button size="lg" variant="outline">
              what&rsquo;s best for me
            </Button>
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
