"use client";

import Link from "next/link";
import { FadeIn, Reveal } from "@/components/reveal";
import { ProductCard } from "@/components/product-card";
import ProductPhoto from "@/components/product-photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChapterScroll, type Chapter } from "@/components/scroll-story";
import { FEATURED, money } from "@/lib/data";
import { useCatalog } from "@/lib/settings";

const MARQUEE = [
  "the art of taking care.",
  "quiet radiance",
  "고요하게 빛나다",
  "high maintenance, but make it intentional.",
];

const PROMISES = [
  {
    title: "evidence, first",
    body: "every claim earns its place. if it isn't supported, it isn't said.",
    icon: <path d="M5 12.5 10 17.5 19 7" />,
  },
  {
    title: "no insecurity, sold",
    body: "nothing here is built on fear of aging or manufactured flaws.",
    icon: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  },
  {
    title: "trust retains",
    body: "trends attract customers. trust retains them. we plan for the second one.",
    icon: <path d="M12 3 4 7v5c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V7l-8-4Z" />,
  },
];

export default function Home() {
  const { products, byId, nightEdit, nightEditSavings, headlineTop, headlineAccent, heroSub } = useCatalog();
  const hero = products[0];
  const [lip, cream, mask] = products;

  const chapters: Chapter[] = [
    {
      kicker: "chapter one — cleanse",
      title: (
        <>
          wash the
          <br />
          day off.
        </>
      ),
      body: "warm water, a gentle cleanse, nothing stripping. the day ends here — on purpose, not by accident.",
      photo: cream.photo!,
      footnote: `${cream.no} · ${cream.name} · ${money(cream.price)}`,
    },
    {
      kicker: "chapter two — treat",
      title: (
        <>
          treat,
          <br />
          then seal.
        </>
      ),
      body: `${lip.no} on the lips, ${cream.no} over the face. two minutes, no scrolling, no second screen.`,
      photo: lip.photo!,
      footnote: `${lip.no} · ${lip.name} · ${money(lip.price)}`,
    },
    {
      kicker: "chapter three — darken",
      title: (
        <>
          make it
          <br />
          dark.
        </>
      ),
      body: "the silk mask goes on last. darkness is the ritual's final ingredient — and the cheapest luxury there is.",
      photo: mask.photo!,
      footnote: `${mask.no} · ${mask.name} · ${money(mask.price)}`,
    },
  ];

  return (
    <div>
      {/* ---------- hero ---------- */}
      <section className="relative mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-16">
        <p
          aria-hidden="true"
          className="vertical-label absolute -left-16 top-28 hidden text-[11px] tracking-[0.3em] uppercase text-rose-deep/80 2xl:block"
        >
          quiet radiance · 고요하게 빛나다 · est. in the quiet hours
        </p>

        <div className="relative grid items-center gap-14 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="stagger">
            <div style={{ "--i": 0 } as React.CSSProperties}>
              <Badge variant="glass" className="gap-2 !rounded-2xl !py-2 leading-snug">
                <span className="size-1.5 rounded-full bg-raspberry" aria-hidden="true" />
                the night ritual · four pieces, one evening
              </Badge>
            </div>
            <h1 className="display-giant mt-7 text-charcoal lowercase" style={{ "--i": 1 } as React.CSSProperties}>
              {headlineTop}
              <br />
              <em className="font-medium italic text-burgundy">{headlineAccent}</em>
            </h1>
            <p className="lead mt-8 max-w-md" style={{ "--i": 2 } as React.CSSProperties}>
              {heroSub}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4" style={{ "--i": 3 } as React.CSSProperties}>
              <Button asChild size="lg" className="max-sm:w-full">
                <Link href="/shop">shop the ritual</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="max-sm:w-full">
                <Link href="/quiz">what&rsquo;s best for me</Link>
              </Button>
            </div>
          </div>

          <FadeIn className="relative">
            <div className="anim-float-soft relative mx-auto w-full max-w-[360px]">
              <div
                aria-hidden="true"
                className="absolute -inset-6 -z-10 rounded-[999px] bg-[radial-gradient(closest-side,rgba(213,154,174,0.45),transparent)] blur-2xl"
              />
              <div className="zoom-frame overflow-hidden rounded-t-[999px] rounded-b-[32px] shadow-[0_60px_100px_-50px_rgba(123,30,58,0.65)] ring-1 ring-black/[0.04]">
                <ProductPhoto product={hero} eager className="aspect-[3/4] w-full" />
              </div>
              <img
                src="/vanity/sleep-mask.png"
                alt=""
                className="anim-float-soft absolute -left-8 top-[16%] w-[42%] -rotate-12 drop-shadow-[0_18px_14px_rgba(48,20,28,0.3)] sm:-left-20"
                style={{ animationDelay: "-2.5s" }}
              />
              <img
                src="/vanity/moisturizer.png"
                alt=""
                className="anim-float-soft absolute -right-4 top-[54%] w-[34%] drop-shadow-[0_18px_14px_rgba(48,20,28,0.3)] sm:-right-14"
                style={{ animationDelay: "-4.5s" }}
              />
              <div className="glass absolute -bottom-6 left-1/2 w-[90%] -translate-x-1/2 rounded-3xl px-5 py-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-subhead text-[22px] leading-tight text-charcoal lowercase">{hero.name}</p>
                  <p className="text-[15px] font-medium tabular-nums text-burgundy">{money(hero.price)}</p>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-charcoal-soft">
                  {hero.blurb} the hero of the night ritual.
                </p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ---------- marquee ---------- */}
      <div
        className="overflow-hidden border-y border-line/70 bg-white/30 py-5 backdrop-blur-sm [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
        aria-hidden="true"
      >
        <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap">
          {[0, 1].map((copy) => (
            <span key={copy} className="flex items-center gap-10">
              {MARQUEE.map((phrase) => (
                <span
                  key={`${copy}-${phrase}`}
                  className="font-subhead text-[28px] italic leading-none text-burgundy/85 lowercase"
                >
                  {phrase}
                  <span className="ml-10 text-[14px] not-italic text-rose-deep">✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ---------- cinematic chapters ---------- */}
      <ChapterScroll chapters={chapters} />

      {/* ---------- the pieces ---------- */}
      <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8" aria-label="the pieces">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">the pieces</p>
            <h2 className="h-section mt-4">
              five, <em className="font-medium italic text-burgundy">on purpose.</em>
            </h2>
          </div>
          <Link href="/shop" className="link-u py-2 text-[15px] text-burgundy">
            see the shop →
          </Link>
        </Reveal>
        <div className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURED.map((id) => byId(id)!).map((p, i) => (
            <Reveal key={p.id} delay={i * 0.07}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- quiet line ---------- */}
      <section className="relative border-y border-line/70 bg-blush/40">
        <Reveal className="mx-auto max-w-4xl px-5 py-24 text-center sm:px-8">
          <p className="font-subhead text-[clamp(2rem,1.2rem+3vw,3.75rem)] italic leading-[1.1] text-burgundy text-balance">
            &ldquo;pretty packaging is not peer-reviewed evidence.&rdquo;
          </p>
          <p className="eyebrow mt-8 !text-charcoal-soft">high maintenance, but make it intentional.</p>
        </Reveal>
      </section>

      {/* ---------- the night edit ---------- */}
      <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <Reveal>
          <div className="grain relative grid items-center gap-10 overflow-hidden rounded-[36px] bg-[radial-gradient(120%_100%_at_0%_0%,#8e2646_0%,#7b1e3a_42%,#5c1229_100%)] p-8 shadow-[0_60px_100px_-50px_rgba(123,30,58,0.8)] sm:p-14 lg:grid-cols-2">
            <div
              aria-hidden="true"
              className="absolute -right-24 -top-24 size-80 rounded-full bg-rose/25 blur-3xl"
            />
            <div className="relative">
              <p className="eyebrow !text-rose">the whole ritual</p>
              <h2 className="h-section mt-4 !text-ivory">the night edit</h2>
              <p className="mt-5 max-w-md text-[16px] leading-relaxed text-ivory/85">
                all four pieces, one box, and the printed guide. the complete evening — save{" "}
                {money(nightEditSavings)} against buying each piece alone.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-5">
                <Button asChild size="lg" variant="light">
                  <Link href="/collections">see collections</Link>
                </Button>
                <p className="text-[18px] font-medium tabular-nums text-ivory">
                  {money(nightEdit.price)}{" "}
                  <span className="ml-1 text-sm font-normal text-ivory/70 line-through">
                    {money(nightEdit.compareAt ?? 0)}
                  </span>
                </p>
              </div>
            </div>
            <div className="zoom-frame relative overflow-hidden rounded-[24px] ring-1 ring-white/15">
              <ProductPhoto product={nightEdit} className="aspect-[4/3] w-full" />
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- the vanity ---------- */}
      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <Reveal>
          <Link
            href="/cart"
            className="zoom-frame group relative block overflow-hidden rounded-[36px] shadow-[0_60px_100px_-50px_rgba(123,30,58,0.6)]"
          >
            <img
              src="/vanity/scene-vanity.jpg"
              alt="an ivory vanity with a gold trifold mirror in evening light"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover sm:aspect-[16/9]"
            />
            <span className="glass absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-4 rounded-[28px] !bg-ivory/85 p-5 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:max-w-sm sm:p-7">
              <span className="block">
                <span className="h-card block text-charcoal">your vanity.</span>
                <span className="mt-2 block font-subhead text-[19px] leading-snug text-charcoal-soft">
                  open the drawers, the cabinet, the little box. what you choose lights up.
                </span>
              </span>
              <span className="inline-flex h-11 items-center gap-2 rounded-full bg-burgundy px-5 text-[13px] font-medium text-ivory">
                open your vanity <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">→</span>
              </span>
            </span>
          </Link>
        </Reveal>
      </section>

      {/* ---------- promises ---------- */}
      <section className="mx-auto max-w-6xl px-5 pb-32 sm:px-8" aria-label="promises">
        <div className="grid gap-5 sm:grid-cols-3">
          {PROMISES.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08}>
              <Card className="h-full p-8 transition-all duration-700 ease-[var(--ease-out)] hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
                <span className="flex size-11 items-center justify-center rounded-full bg-blush text-burgundy">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {item.icon}
                  </svg>
                </span>
                <h3 className="mt-6 font-subhead text-[26px] leading-tight text-charcoal lowercase">{item.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-charcoal-soft">{item.body}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
