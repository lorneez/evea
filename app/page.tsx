import Link from "next/link";
import { FadeIn, Reveal } from "@/components/reveal";
import ProductArt from "@/components/product-art";
import { ProductRow } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { PRODUCTS } from "@/lib/data";

const INDEX = [
  { n: "01", href: "/shop", title: "shop", note: "four pieces. one evening." },
  { n: "02", href: "/collections", title: "collections", note: "the ritual, at every scale." },
  { n: "03", href: "/ritual", title: "the ritual", note: "slow down. on purpose." },
  { n: "04", href: "/quiz", title: "what's best for me", note: "four questions. one answer." },
];

export default function Home() {
  const hero = PRODUCTS[0];

  return (
    <div>
      {/* ---------- hero ---------- */}
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-8 sm:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <FadeIn>
            <p className="text-[11px] tracking-[0.26em] uppercase text-rose-deep">
              the night ritual · est. in the quiet hours
            </p>
            <h1 className="mt-5 font-display text-[56px] leading-[0.98] text-charcoal lowercase sm:text-[76px] lg:text-[84px]">
              the art of
              <br />
              <em className="font-medium italic text-burgundy">taking care.</em>
            </h1>
            <p className="mt-6 max-w-md font-subhead text-[24px] leading-snug text-charcoal-soft">
              nighttime beauty maintenance, considered. four pieces, one
              evening, nothing you don&rsquo;t need.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/shop">
                <Button size="lg">shop the ritual</Button>
              </Link>
              <Link href="/quiz">
                <Button size="lg" variant="outline">
                  what&rsquo;s best for me
                </Button>
              </Link>
            </div>
            <p className="mt-6 text-[13px] tracking-[0.14em] uppercase text-charcoal-soft/80">
              quiet radiance · 고요하게 빛나다
            </p>
          </FadeIn>

          <FadeIn className="relative">
            <div className="relative mx-auto max-w-[420px]">
              <div className="overflow-hidden rounded-t-[999px] rounded-b-[28px] border border-line/60 shadow-[0_40px_80px_-40px_rgba(123,30,58,0.4)]">
                <ProductArt art="lip" className="aspect-[3/4] w-full" />
              </div>
              <div className="absolute -bottom-5 left-1/2 w-[86%] -translate-x-1/2 rounded-2xl border border-line/70 bg-[#fffdfb]/90 px-5 py-4 shadow-[0_20px_50px_-24px_rgba(48,43,44,0.45)] backdrop-blur-md">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-subhead text-[21px] leading-tight text-charcoal lowercase">
                    {hero.name}
                  </p>
                  <p className="text-[15px] font-medium text-burgundy">$28</p>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-charcoal-soft">
                  {hero.blurb} the hero of the night ritual.
                </p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ---------- index ---------- */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8" aria-label="browse">
        <Reveal>
          <ul className="border-t border-line/80">
            {INDEX.map((row) => (
              <li key={row.n} className="border-b border-line/80">
                <Link
                  href={row.href}
                  className="group flex items-baseline gap-5 py-6 transition-all duration-300 sm:gap-8 sm:py-7"
                >
                  <span className="font-subhead text-[15px] text-rose-deep">{row.n}</span>
                  <span className="font-display text-[30px] leading-none text-charcoal lowercase transition-all duration-300 group-hover:translate-x-1 group-hover:text-burgundy sm:text-[38px]">
                    {row.title}
                  </span>
                  <span className="ml-auto hidden text-right text-[14px] text-charcoal-soft sm:block">
                    {row.note}
                  </span>
                  <span
                    aria-hidden="true"
                    className="ml-auto text-[18px] text-burgundy transition-transform duration-300 group-hover:translate-x-1 sm:ml-0"
                  >
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* ---------- featured piece ---------- */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <Reveal>
          <p className="mb-8 text-[11px] tracking-[0.26em] uppercase text-rose-deep">
            start here
          </p>
          <ProductRow product={hero} />
        </Reveal>
      </section>

      {/* ---------- quiet line ---------- */}
      <section className="border-y border-line/70 bg-blush/40">
        <Reveal className="mx-auto max-w-3xl px-5 py-16 text-center sm:px-8">
          <p className="font-subhead text-[30px] italic leading-snug text-burgundy sm:text-[36px]">
            &ldquo;pretty packaging is not peer-reviewed evidence.&rdquo;
          </p>
          <p className="mt-4 text-[13px] tracking-[0.18em] uppercase text-charcoal-soft">
            high maintenance, but make it intentional.
          </p>
        </Reveal>
      </section>

      {/* ---------- the night edit teaser ---------- */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <Reveal>
          <div className="grid items-center gap-10 overflow-hidden rounded-[28px] bg-burgundy p-8 sm:p-12 lg:grid-cols-2">
            <div>
              <p className="text-[11px] tracking-[0.26em] uppercase text-rose">
                the whole ritual
              </p>
              <h2 className="mt-3 font-display text-[40px] leading-[1.02] text-ivory lowercase sm:text-[52px]">
                the night edit
              </h2>
              <p className="mt-4 max-w-md text-[16px] leading-relaxed text-ivory/80">
                all four pieces, one box, and the printed guide. the complete
                evening — save $18 against buying each piece alone.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/collections">
                  <Button
                    size="lg"
                    className="bg-ivory text-burgundy hover:bg-blush"
                  >
                    see collections
                  </Button>
                </Link>
                <p className="self-center text-[16px] font-medium text-ivory">
                  $128 <span className="ml-1 text-sm font-normal text-ivory/60 line-through">$146</span>
                </p>
              </div>
            </div>
            <div className="overflow-hidden rounded-[20px]">
              <ProductArt art="edit" className="aspect-[4/3] w-full" />
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- three quiet promises ---------- */}
      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <div className="grid gap-8 border-t border-line/80 pt-10 sm:grid-cols-3">
          {[
            {
              title: "evidence, first",
              body: "every claim earns its place. if it isn't supported, it isn't said.",
            },
            {
              title: "no insecurity, sold",
              body: "nothing here is built on fear of aging or manufactured flaws.",
            },
            {
              title: "trust retains",
              body: "trends attract customers. trust retains them. we plan for the second one.",
            },
          ].map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08}>
              <h3 className="font-subhead text-[24px] text-charcoal lowercase">{item.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-charcoal-soft">{item.body}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
