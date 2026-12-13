"use client";

import { useT } from "@/components/i18n";
import Link from "next/link";
import { FadeIn, Reveal } from "@/components/reveal";
import { ProductCard } from "@/components/product-card";
import ProductPhoto from "@/components/product-photo";
import { Button } from "@/components/ui/button";
import { Chapters, type Chapter } from "@/components/chapters";
import { FEATURED, money } from "@/lib/data";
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
  const { products, byId, nightEdit, nightEditSavings, headlineTop, headlineAccent, heroSub } = useCatalog();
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
    <div>
      {/* ---------- hero: one statement, then the vanity ---------- */}
      <section className="page stagger pb-8 pt-10 text-center sm:pt-[min(5svh,4rem)]">
        <h1 className="home-title text-charcoal lowercase" style={{ "--i": 0 } as React.CSSProperties}>
          {t(headlineTop)} <em className="silk font-medium italic">{t(headlineAccent)}</em>
        </h1>
        <p className="lead mx-auto mt-5 max-w-xl text-balance" style={{ "--i": 1 } as React.CSSProperties}>
          {t(heroSub)}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3" style={{ "--i": 2 } as React.CSSProperties}>
          <Button asChild size="lg">
            <Link href="/shop">{t("shop the ritual")}</Link>
          </Button>
          <Link href="/quiz" className="link-u py-2 text-[14px] text-burgundy">
            {t("what’s best for me")}
          </Link>
        </div>
      </section>

      <section className="page" aria-label={t("your vanity")}>
        <FadeIn>
          <Link href="/cart" className="home-vanity glass lift block rounded-[30px] p-2">
            <span className="sunlit block rounded-[22px]">
            <img
              src="/vanity/scene-vanity.jpg"
              alt={t("an ivory vanity with a gold trifold mirror in evening light")}
              fetchPriority="high"
              className="breathe aspect-[11/10] w-full object-cover sm:aspect-[3/2]"
            />
            </span>
          </Link>
        </FadeIn>
        <Reveal className="pt-10 text-center">
          <h2 className="h-card text-charcoal">{t("your vanity.")}</h2>
          <p className="lead mx-auto mt-3 max-w-md text-balance">
            {t("open the drawers, the cabinet, the little box. what you choose lights up.")}
          </p>
          <Link href="/cart" className="link-u mt-4 inline-block py-2 text-[14px] text-burgundy">
            {t("open your vanity")} →
          </Link>
        </Reveal>
      </section>

      {/* ---------- the pieces ---------- */}
      <section className="page py-band" aria-label={t("the pieces")}>
        <Reveal className="text-center">
          <div>
            <h2 className="h-section">
              {t("five,")} <em className="font-medium italic text-burgundy">{t("on purpose.")}</em>
            </h2>
          </div>
          <Link href="/shop" className="link-u mt-4 inline-block py-2 text-[14px] text-burgundy">
            {t("see the shop →")}
          </Link>
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-5">
          {FEATURED.map((id) => byId(id)!).map((p, i) => (
            <Reveal key={p.id} delay={i * 0.07} className="max-md:last:col-span-2 max-md:last:mx-auto max-md:last:w-1/2">
              <ProductCard product={p} />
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
          <p className="mt-8 text-[14px] text-charcoal-soft">{t("high maintenance, but make it intentional.")}</p>
        </Reveal>
      </section>

      <Chapters chapters={chapters} />

      {/* ---------- the night edit ---------- */}
      <section className="page">
        <Reveal className="lacquer grid items-center gap-12 rounded-[36px] p-8 sm:p-14 lg:grid-cols-2 lg:gap-20">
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
          <div className="sunlit rounded-[22px]"><ProductPhoto product={nightEdit} className="aspect-[4/3] w-full" /></div>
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
