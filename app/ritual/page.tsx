import Link from "next/link";
import { Reveal } from "@/components/reveal";
import ProductArt from "@/components/product-art";
import { Button } from "@/components/ui/button";
import { PRODUCTS } from "@/lib/data";

export const metadata = { title: "the ritual — evéa" };

const STEPS = [
  {
    n: "one",
    title: "wash the day off",
    body: "warm water, a gentle cleanse, nothing stripping. the day ends here — on purpose, not by accident.",
    art: "cream" as const,
    product: PRODUCTS[1],
  },
  {
    n: "two",
    title: "treat, then seal",
    body: "no. 001 on the lips, no. 002 over the face. two minutes, no scrolling, no second screen.",
    art: "lip" as const,
    product: PRODUCTS[0],
  },
  {
    n: "three",
    title: "make it dark",
    body: "the silk mask goes on last. darkness is the ritual's final ingredient — and the cheapest luxury there is.",
    art: "mask" as const,
    product: PRODUCTS[2],
  },
  {
    n: "four",
    title: "pack it, or don't",
    body: "home or away, the ritual is the same. the case keeps it orderly; the habit keeps it yours.",
    art: "case" as const,
    product: PRODUCTS[3],
  },
];

export default function RitualPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
      <Reveal>
        <p className="text-[11px] tracking-[0.26em] uppercase text-rose-deep">the ritual</p>
        <h1 className="mt-3 font-display text-[48px] leading-[1.0] text-charcoal lowercase sm:text-[64px]">
          slow down.
          <br />
          <em className="italic text-burgundy">on purpose.</em>
        </h1>
        <p className="mt-5 max-w-lg font-subhead text-[22px] leading-snug text-charcoal-soft">
          four steps, fifteen minutes, every night. the ritual is the product —
          the pieces just make it easier to keep.
        </p>
      </Reveal>

      <div className="mt-16 flex flex-col gap-16 sm:gap-20">
        {STEPS.map((step, i) => (
          <Reveal key={step.n} delay={0.05}>
            <article
              className={`grid items-center gap-8 lg:grid-cols-2 ${
                i % 2 === 1 ? "" : ""
              }`}
            >
              <div className={i % 2 === 1 ? "lg:order-2" : ""}>
                <div className="overflow-hidden rounded-[24px] border border-line/60">
                  <ProductArt art={step.art} className="aspect-[4/3] w-full" />
                </div>
              </div>
              <div className={i % 2 === 1 ? "lg:order-1" : ""}>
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
          </Reveal>
        ))}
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
