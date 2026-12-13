"use client";

/* eslint-disable @next/next/no-img-element -- prepared, pre-sized pictures from public/ */

import { useT } from "@/components/i18n";
import Link from "@/components/link";
import { FadeIn, Reveal } from "@/components/reveal";
import { useViewer } from "@/components/viewer";
import Wordmark from "@/components/wordmark";
import Keepsake from "@/components/keepsake";
import ConceptNote from "@/components/concept-note";
import ProductAction from "@/components/product-action";
import { ProductCard } from "@/components/product-card";
import ProductDetail from "@/components/product-detail";
import ProductPhoto from "@/components/product-photo";
import SceneCard from "@/components/scene-card";
import { Button } from "@/components/ui/button";
import { HOME_IN_DEVELOPMENT, RITUAL_PIECES, RITUAL_SET_ID, SCENES } from "@/lib/data";
import { useCatalog, usePrice } from "@/lib/settings";

/** the two places the evening happens */
const ROOMS = [
  {
    href: "/nightstand",
    title: "the nightstand",
    line: "the last little things you reach for at night. make them lovely.",
    cta: "explore the nightstand",
    image: "/products/nightstand.jpg",
    alt: "a candle, a journal and a sleep mask laid out beside a burgundy gift box",
  },
  {
    href: "/cart",
    title: "the vanity",
    line: "the quiet pleasure of getting ready, or taking it all off.",
    cta: "explore the vanity",
    image: "/products/drawer-organizer/scene.jpg",
    alt: "an ivory drawer of little compartments on a marble vanity",
  },
];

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
  const { siteName, byId, headlineTop, headlineAccent, heroSub } = useCatalog();
  const price = usePrice();
  const t = useT();
  const viewer = useViewer();
  const set = byId(RITUAL_SET_ID)!;

  return (
    // the glow round the vanity is wider than the page: clip it, or the page scrolls sideways
    <div className="overflow-x-clip">
      {/* ---------- hero: the name, then the vanity ---------- */}
      <section className="page stagger relative z-10 pt-2 text-center sm:pt-[min(2svh,1.25rem)]">
        {viewer?.name && (
          <p className="eyebrow mb-2">{t("welcome back, {name}.", { name: viewer.name })}</p>
        )}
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
          <p className="eyebrow">{t("the night ritual")}</p>
          <h2 className="h-section mx-auto mt-4 max-w-3xl">{t("the loveliest part of the day is yours.")}</h2>
          <p className="lead mx-auto mt-5 max-w-xl text-balance">{t(heroSub)}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            <Button asChild size="lg">
              <a href="#night-ritual">{t("discover the night ritual")}</a>
            </Button>
            <Link href="/nightstand" className="link-u py-2 text-[14px] text-burgundy">
              {t("explore the nightstand")}
            </Link>
          </div>
          <p className="mt-3 text-[13px] text-charcoal-soft">{t("the night ritual is coming soon. nothing is for sale yet.")}</p>
        </Reveal>
      </section>

      {/* ---------- the two rooms ---------- */}
      <section className="page pt-band" aria-labelledby="rooms-heading">
        <Reveal className="text-center">
          <h2 id="rooms-heading" className="h-section">{t("what does your evening look like?")}</h2>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {ROOMS.map((room, i) => (
            <Reveal key={room.href} delay={i * 0.08} className="h-full">
              <Link href={room.href} className="group glass lift flex h-full flex-col rounded-[30px] p-2.5">
                <span className="zoom-frame block rounded-[22px]">
                  <img src={room.image} alt={t(room.alt)} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                </span>
                <span className="block px-4 pb-4 pt-6 text-center">
                  <span className="h-card block text-charcoal">{t(room.title)}</span>
                  <span className="mx-auto mt-3 block max-w-sm text-[15px] leading-relaxed text-charcoal-soft">{t(room.line)}</span>
                  <span className="mt-4 block text-[14px] text-burgundy">{t(room.cta)} →</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- the first collection, laid out on leather ---------- */}
      <section id="night-ritual" className="page scroll-mt-24 py-band" aria-labelledby="collection-heading">
        <div className="leather rounded-[36px] px-4 py-14 sm:px-8 sm:py-20">
          <Reveal className="text-center">
            <p className="eyebrow !text-rose">{t("the night ritual")}</p>
            <h2 id="collection-heading" className="h-section mx-auto mt-4 max-w-3xl !text-ivory">{t("the pieces you’ll reach for again and again.")}</h2>
          </Reveal>
          {/* a swipeable row on phones, a loose spread above */}
          <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-8 pb-10 pt-8 sm:mx-0 sm:mt-12 sm:flex-wrap sm:justify-center sm:gap-x-9 sm:gap-y-16 sm:overflow-visible sm:p-0">
            {RITUAL_PIECES.map((id, i) => (
              <Reveal key={id} delay={i * 0.07} className="w-[80vw] max-w-[350px] shrink-0 snap-center sm:w-[334px]">
                <Keepsake index={i}>
                  <ProductCard product={byId(id)!} bare />
                </Keepsake>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-12 grid items-center bg-paper shadow-lift gap-8 rounded-[26px] p-4 sm:mt-20 sm:p-8 md:grid-cols-2 md:gap-12">
            <ProductDetail
              product={set}
              trigger={
                <button type="button" className="zoom-frame block w-full rounded-[18px]" aria-label={`${t("discover the details")}: ${t(set.name)}`}>
                  <ProductPhoto product={set} className="aspect-square w-full" />
                </button>
              }
            />
            <div className="pb-4 text-center md:pb-0 md:text-left">
              <p className="eyebrow">{t("your evening, brought together")}</p>
              <h3 className="h-card mt-3 text-charcoal">{t(set.name)}</h3>
              <p className="mt-4 text-[15px] leading-relaxed text-charcoal-soft">{t(set.detail)}</p>
              <p className="mt-3 text-[13px] text-charcoal-soft">{price(set)}</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 md:justify-start">
                <ProductAction product={set} />
                <Link href="/nightstand#my-ritual" className="link-u py-2 text-[14px] text-burgundy">
                  {t("curate my night ritual")}
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
        <ConceptNote className="mx-auto mt-6 max-w-xl text-center" />
      </section>

      {/* ---------- why ---------- */}
      <section className="page">
        <Reveal className="glass rounded-[36px] px-6 py-16 text-center sm:py-20">
          <p className="mx-auto max-w-3xl font-subhead text-[clamp(1.5rem,1.1rem+1.4vw,2.25rem)] leading-snug text-charcoal text-balance">
            {t("care is not another thing to get done. it is a little time that belongs to you. we make thoughtful objects for those moments, because the everyday deserves just as much consideration as the extraordinary.")}
          </p>
          <p className="mx-auto mt-10 max-w-2xl font-subhead text-[clamp(1.5rem,1.1rem+1.4vw,2.25rem)] italic leading-tight text-burgundy text-balance">
            &ldquo;{t("pretty packaging is not peer-reviewed evidence.")}&rdquo;
          </p>
          <p className="mt-4 font-subhead text-[clamp(1.2rem,1rem+0.6vw,1.6rem)] text-charcoal text-balance">{t("high maintenance, but make it intentional.")}</p>
        </Reveal>
      </section>

      {/* ---------- still to come ---------- */}
      <section className="page pt-band" aria-labelledby="later-heading">
        <Reveal className="text-center">
          <p className="eyebrow">{t("in development")}</p>
          <h2 id="later-heading" className="h-card mt-3 text-charcoal">{t("still to come.")}</h2>
        </Reveal>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {HOME_IN_DEVELOPMENT.map((id, i) => (
            <Reveal key={id} delay={i * 0.05}>
              <ProductCard product={byId(id)!} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- her styled photographs ---------- */}
      <section className="page pt-band" aria-label={t("branching out")}>
        <Reveal className="text-center">
          <p className="eyebrow">{t("branching out")}</p>
        </Reveal>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SCENES.map((id) => byId(id)!).map((p, i) => (
            <Reveal key={p.id} delay={i * 0.07}>
              <SceneCard product={p} />
            </Reveal>
          ))}
        </div>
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
