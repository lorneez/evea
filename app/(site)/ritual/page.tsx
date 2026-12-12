"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import ProductPhoto from "@/components/product-photo";
import RitualBuilder from "@/components/ritual-builder";
import { Parallax } from "@/components/scroll-story";
import { Button } from "@/components/ui/button";
import { useCatalog } from "@/lib/settings";
import { cn } from "@/lib/utils";

export default function RitualPage() {
  const { products } = useCatalog();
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
      product: products[1],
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
      <PageHero eyebrow="the ritual" title="slow down." accent="on purpose.">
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
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 left-0 z-0 select-none font-display text-[130px] leading-none text-blush sm:text-[170px]"
              >
                {step.numeral}
              </span>
              <div className={cn("relative z-10", i % 2 === 1 && "lg:order-2")}>
                <Parallax speed={0.05}>
                  <div className="zoom-frame overflow-hidden rounded-[32px] shadow-[0_40px_80px_-44px_rgba(123,30,58,0.5)] ring-1 ring-black/[0.04]">
                    <ProductPhoto product={step.product} className="aspect-[4/3] w-full" />
                  </div>
                </Parallax>
              </div>
              <div className={cn("relative z-10", i % 2 === 1 && "lg:order-1")}>
                <p className="font-subhead text-[18px] italic text-rose-deep">step {step.n}</p>
                <h2 className="h-card mt-2 text-charcoal">{step.title}</h2>
                <p className="mt-4 max-w-md text-[16px] leading-relaxed text-charcoal-soft">{step.body}</p>
                <p className="mt-6 text-[14px] text-charcoal-soft">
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

      <div className="mt-28 border-t border-line/80 pt-24">
        <RitualBuilder />
      </div>

      <Reveal className="px-5 pb-28 pt-28 text-center">
        <p className="font-subhead text-[30px] italic leading-snug text-burgundy">&ldquo;a ritual worth keeping.&rdquo;</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button asChild size="lg">
            <Link href="/shop">shop the ritual</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/quiz">what&rsquo;s best for me</Link>
          </Button>
        </div>
      </Reveal>
    </>
  );
}
