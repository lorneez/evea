"use client";

import { useT } from "@/components/i18n";
import Link from "next/link";
import { FadeIn, Reveal } from "@/components/reveal";
import Wordmark from "@/components/wordmark";
import Keepsake from "@/components/keepsake";
import { ProductCard } from "@/components/product-card";
import ProductPhoto from "@/components/product-photo";
import SceneCard from "@/components/scene-card";
import { Button } from "@/components/ui/button";
import { Chapters, type Chapter } from "@/components/chapters";
import { FEATURED, money, SCENES, TALL_SCENES } from "@/lib/data";
import { useCatalog } from "@/lib/settings";

const PROMISES = [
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
];

export default function Home() {
  const { siteName, products, byId, nightEdit, nightEditSavings, headlineTop, headlineAccent, heroSub } = useCatalog();
  const t = useT();
  const [lip, cream, mask] = products;

  const chapters: Chapter[] = [
    {
      kicker: t("chapter one — cleanse"),
      title: (
        <>
          {t("wash the")}
          <br />
          {t("day off.")}
        </>
      ),
      body: t("warm water, a gentle cleanse, nothing stripping. the day ends here — on purpose, not by accident."),
      photo: cream.photo!,
      footnote: `${cream.no} · ${t(cream.name)} · ${t(money(cream.price))}`,
    },
    {
      kicker: t("chapter two — treat"),
      title: (
        <>
          {t("treat,")}
          <br />
          {t("then seal.")}
        </>
      ),
      body: t("no. 001 on the lips, no. 002 over the face. two minutes, no scrolling, no second screen."),
      photo: lip.photo!,
      footnote: `${lip.no} · ${t(lip.name)} · ${t(money(lip.price))}`,
    },
    {
      kicker: t("chapter three — darken"),
      title: (
        <>
          {t("make it")}
          <br />
          {t("dark.")}
        </>
      ),
      body: t("the silk mask goes on last. darkness is the ritual's final ingredient — and the cheapest luxury there is."),
      photo: mask.photo!,
      footnote: `${mask.no} · ${t(mask.name)} · ${t(money(mask.price))}`,
    },
  ];

  return (
    // the glow round the vanity is wider than the page: clip it, or the page scrolls sideways
    <div className="overflow-x-clip">
      {/* ---------- hero: the name, then the vanity ---------- */}
      <section className="page stagger relative z-10 pt-2 text-center sm:pt-[min(2svh,1.25rem)]">
        <h1 className="lowercase" style={{ "--i": 0 } as React.CSSProperties}>
          <Wordmark name={siteName} shine className="home-name" />
          <span className="mt-1 block normal-case font-subhead text-[clamp(1.5rem,1.1rem+1.4vw,2.25rem)] leading-tight text-charcoal">
            {t(headlineTop)} <em className="text-burgundy">{t(headlineAccent)}</em>
          </span>
        </h1>
      </section>

      <section className="page" aria-label={t("your vanity")}>
        <FadeIn>
          <Link href="/cart" className="home-vanity relative block">
            <span className="vanity-blend">
              <img
                src="/vanity/scene-vanity.jpg"
                alt={t("an ivory vanity with a gold trifold mirror in evening light")}
                fetchPriority="high"
              />
            </span>
          </Link>
        </FadeIn>
        <Reveal className="pt-2 text-center">
          <p className="mx-auto mb-6 max-w-xl text-balance text-[15px] text-charcoal-soft">{t(heroSub)}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            <Button asChild size="lg">
              <Link href="/shop">{t("shop the ritual")}</Link>
            </Button>
            <Link href="/quiz" className="link-u py-2 text-[14px] text-burgundy">
              {t("what’s best for me")}
            </Link>
          </div>
          <h2 className="h-card mt-14 text-charcoal">{t("your vanity.")}</h2>
          <p className="lead mx-auto mt-3 max-w-md text-balance">
            {t("open the drawers, the cabinet, the little box. what you choose lights up.")}
          </p>
          <Link href="/cart" className="link-u mt-4 inline-block py-2 text-[14px] text-burgundy">
            {t("open your vanity")} →
          </Link>
        </Reveal>
      </section>

      {/* ---------- the pieces, laid out on leather ---------- */}
      <section className="page py-band" aria-label={t("the pieces")}>
        <div className="leather rounded-[36px] py-14 sm:px-8 sm:py-20">
          <Reveal className="px-5 text-center">
            <h2 className="h-section !text-ivory">
              {t("five,")} <em className="font-medium italic text-blush">{t("on purpose.")}</em>
            </h2>
            <Link href="/shop" className="link-u mt-4 inline-block py-2 text-[14px] text-blush">
              {t("see the shop →")}
            </Link>
          </Reveal>
          {/* a swipeable row on phones, a loose two-row spread above */}
          <div className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-8 pb-10 pt-8 sm:mt-12 sm:flex-wrap sm:justify-center sm:gap-x-9 sm:gap-y-16 sm:overflow-visible sm:p-0">
            {FEATURED.map((id) => byId(id)!).map((p, i) => (
              <Reveal key={p.id} delay={i * 0.07} className="w-[80vw] max-w-[350px] shrink-0 snap-center sm:w-[334px]">
                <Keepsake index={i}>
                  <ProductCard product={p} bare />
                </Keepsake>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- her styled photographs ---------- */}
      <section className="page pb-band" aria-label={t("branching out")}>
        <Reveal className="text-center">
          <p className="eyebrow">{t("branching out")}</p>
        </Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {SCENES.map((id) => byId(id)!).map((p, i) => (
            <Reveal key={p.id} delay={i * 0.07}>
              <SceneCard product={p} />
            </Reveal>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {TALL_SCENES.map((id) => byId(id)!).map((p, i) => (
            <Reveal key={p.id} delay={i * 0.07}>
              <SceneCard product={p} tall />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- quiet line ---------- */}
      <section className="page">
        <Reveal className="glass my-6 rounded-[36px] px-6 py-20 text-center">
          <p className="mx-auto max-w-3xl font-subhead text-[clamp(2rem,1.2rem+3vw,3.75rem)] italic leading-[1.1] text-burgundy text-balance">
            &ldquo;{t("pretty packaging is not peer-reviewed evidence.")}&rdquo;
          </p>
          <p className="mt-8 font-subhead text-[clamp(1.4rem,1.1rem+1vw,2rem)] text-charcoal text-balance">{t("high maintenance, but make it intentional.")}</p>
        </Reveal>
      </section>

      <Chapters chapters={chapters} />

      {/* ---------- the night edit ---------- */}
      <section className="page">
        <Reveal className="leather grid items-center gap-12 rounded-[36px] p-8 sm:p-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="eyebrow !text-rose">{t("the whole ritual")}</p>
            <h2 className="h-section mt-4 !text-ivory">{t("the night edit")}</h2>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed text-ivory/85">
              {t("all four pieces, one box, and the printed guide. the complete evening — save {amount} against buying each piece alone.", { amount: t(money(nightEditSavings)) })}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Button asChild size="lg" variant="light">
                <Link href="/collections">{t("see collections")}</Link>
              </Button>
              <p className="text-[18px] tabular-nums text-ivory">
                {t(money(nightEdit.price))}{" "}
                <span className="ml-1 text-sm text-ivory/70 line-through">{t(money(nightEdit.compareAt ?? 0))}</span>
              </p>
            </div>
          </div>
          <div className="overflow-hidden rounded-[22px]"><ProductPhoto product={nightEdit} className="aspect-[4/3] w-full" /></div>
        </Reveal>
      </section>

      {/* ---------- promises ---------- */}
      <section className="page py-band grid gap-10 sm:grid-cols-3" aria-label={t("promises")}>
        {PROMISES.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.08}>
            <div className="glass lift h-full rounded-[26px] p-8 text-center">
              <h3 className="font-subhead text-title leading-tight text-charcoal lowercase">{t(item.title)}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-charcoal-soft">{t(item.body)}</p>
            </div>
          </Reveal>
        ))}
      </section>

    </div>
  );
}
