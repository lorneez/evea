"use client";

/* eslint-disable @next/next/no-img-element -- prepared, pre-sized pictures from public/ */

import { useState, type FormEvent } from "react";
import ConceptNote from "@/components/concept-note";
import { useT } from "@/components/i18n";
import Link from "@/components/link";
import NewsletterForm from "@/components/newsletter-form";
import ProductAction from "@/components/product-action";
import { ProductCard } from "@/components/product-card";
import ProductDetail from "@/components/product-detail";
import ProductPhoto from "@/components/product-photo";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HOME_IN_DEVELOPMENT, RITUAL_SET_ID } from "@/lib/data";
import { RITUAL_NAME_MAX, useRitual } from "@/lib/nightstand";
import { useCatalog, usePrice } from "@/lib/settings";

/** where each object sits on the still life, in % of the picture */
const SPOTS = [
  { id: "evening-candle", label: "candle", box: { left: "22%", top: "34%", width: "21%", height: "27%" } },
  { id: "night-journal", label: "journal", box: { left: "3.5%", top: "60%", width: "42%", height: "35%" } },
  { id: "sleep-mask", label: "sleep mask", box: { left: "46%", top: "59%", width: "52%", height: "20%" } },
];

/** the evening, in order */
const STEPS = [
  { id: "evening-candle", n: "01", title: "set the atmosphere.", line: "a quiet moment to leave the day behind." },
  { id: "night-journal", n: "02", title: "put the day into words.", line: "a page just for you." },
  { id: "sleep-mask", n: "03", title: "rest in softness.", line: "a small gesture of care before sleep." },
];

/** short marks, so a signup can say which pieces were chosen (40 characters at most) */
const MARKS: Record<string, string> = { "sleep-mask": "mask", "evening-candle": "candle", "night-journal": "journal", [RITUAL_SET_ID]: "set" };

export default function Nightstand() {
  const t = useT();
  const { byId } = useCatalog();
  const price = usePrice();
  const ritual = useRitual();
  const set = byId(RITUAL_SET_ID)!;
  const chosen = ritual.ids.map((id) => byId(id)!);
  const others = ritual.has(RITUAL_SET_ID) ? [] : STEPS.filter((s) => !ritual.has(s.id));
  const source = ritual.ids.length ? `ns:${ritual.ids.map((id) => MARKS[id]).join(",")}`.slice(0, 40) : "nightstand";
  const [draft, setDraft] = useState<string | null>(null);
  const name = draft ?? ritual.name;

  function save(e: FormEvent) {
    e.preventDefault();
    ritual.rename(name.trim());
    ritual.save();
    setDraft(null);
  }

  return (
    <div className="overflow-x-clip">
      {/* ---------- the room ---------- */}
      <section className="page grid items-center gap-10 pt-10 sm:pt-14 lg:grid-cols-[5fr_7fr] lg:gap-14">
        <div className="stagger text-center lg:text-left">
          <p className="eyebrow">{t("the nightstand")}</p>
          <h1 className="h-section mt-4" style={{ "--i": 1 } as React.CSSProperties}>
            {t("imagine the last ten minutes of your day.")}
          </h1>
          <p className="lead mx-auto mt-6 max-w-md lg:mx-0" style={{ "--i": 2 } as React.CSSProperties}>
            {t("a softer light. a few thoughts on paper. the touch of silk. create an evening that feels entirely your own.")}
          </p>
          <div className="mt-8" style={{ "--i": 3 } as React.CSSProperties}>
            <Button asChild size="lg">
              <a href="#my-ritual">{t("curate my night ritual")}</a>
            </Button>
            <p className="mt-3 text-[13px] text-charcoal-soft">{t("the night ritual is coming soon. nothing is for sale yet.")}</p>
          </div>
        </div>

        <figure className="mx-auto w-full max-w-[min(100%,calc((100svh-9rem)*1.02))] max-lg:max-w-[40rem]">
          <div className="nightstand glass">
            <img src="/products/nightstand.jpg" alt={t("a candle, a journal and a sleep mask laid out beside a burgundy gift box")} fetchPriority="high" />
            {SPOTS.map((spot) => (
              <ProductDetail
                key={spot.id}
                product={byId(spot.id)!}
                trigger={
                  <button
                    type="button"
                    className="nightstand-spot"
                    style={spot.box}
                    aria-label={`${t("look closer")}: ${t(byId(spot.id)!.name)}${ritual.has(spot.id) ? `, ${t("in my night ritual ✓")}` : ""}`}
                  >
                    <span className="paper rounded-sm px-2.5 py-1 text-[11px] tracking-[0.14em] text-burgundy uppercase sm:px-3 sm:py-1.5">
                      {t(spot.label)} <span aria-hidden="true">{ritual.has(spot.id) ? "✓" : "+"}</span>
                    </span>
                  </button>
                }
              />
            ))}
          </div>
          <figcaption className="mt-5 text-center text-[13px] leading-relaxed text-charcoal-soft">
            {t("tap an object to look closer. the other pieces in the picture are still in development.")}
          </figcaption>
        </figure>
      </section>

      {/* ---------- the three pieces, in the order of the evening ---------- */}
      <section id="my-ritual" className="page scroll-mt-24 pt-band" aria-labelledby="ritual-heading">
        <Reveal className="text-center">
          <p className="eyebrow">{t("the night ritual")}</p>
          <h2 id="ritual-heading" className="h-section mt-4">{t("every ritual begins somewhere.")}</h2>
          <p className="lead mx-auto mt-4 max-w-md">{t("choose a piece that feels like you.")}</p>
        </Reveal>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => {
            const p = byId(step.id)!;
            return (
              <li key={step.id}>
                <Reveal delay={i * 0.07} className="h-full">
                  <article className="glass flex h-full flex-col rounded-[26px] p-2.5">
                    <ProductPhoto product={p} className="aspect-[4/5] w-full rounded-[18px]" />
                    <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
                      <p className="font-subhead text-[18px] italic text-rose-deep">{step.n} · {t(step.title)}</p>
                      <h3 className="mt-2 font-subhead text-title leading-tight text-charcoal lowercase">{t(p.name)}</h3>
                      <p className="mt-2 text-[14px] leading-relaxed text-charcoal-soft">{t(step.line)}</p>
                      <p className="mt-3 text-[12px] text-charcoal-soft">{price(p)}</p>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                        <ProductAction product={p} />
                        <ProductDetail product={p} trigger={<button type="button" className="link-u py-2 text-[13px] text-burgundy">{t("discover the details")}</button>} />
                      </div>
                    </div>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </section>

      {/* ---------- my night ritual ---------- */}
      <section className="page pt-8" aria-labelledby="selection-heading">
        <div className="glass grid gap-10 rounded-[36px] p-7 sm:p-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow">{t("your selection")}</p>
            <h2 id="selection-heading" className="h-card mt-3 break-words text-charcoal">{ritual.name || t("my night ritual")}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-charcoal-soft" role="status">
              {t(
                chosen.length === 0
                  ? "every ritual begins somewhere. choose a piece that feels like you."
                  : chosen.length === 1
                    ? "a lovely beginning. explore what might sit beside it."
                    : "your evening is taking shape."
              )}
            </p>
            {chosen.length > 0 && (
              <>
                <ul className="mt-6 flex flex-col divide-y divide-line">
                  {chosen.map((p) => (
                    <li key={p.id} className="flex items-center gap-4 py-3">
                      <ProductPhoto product={p} className="size-16 shrink-0 rounded-md" />
                      <p className="min-w-0 flex-1 font-subhead text-[20px] leading-tight text-charcoal lowercase">{t(p.name)}</p>
                      <button type="button" onClick={() => ritual.toggle(p.id)} aria-label={`${t("remove")}: ${t(p.name)}`} className="link-u py-2 text-[13px] text-charcoal-soft">
                        {t("remove")}
                      </button>
                    </li>
                  ))}
                </ul>
                <form onSubmit={save} className="mt-6">
                  <label htmlFor="ritual-name" className="text-[13px] text-charcoal">{t("name your ritual (optional)")}</label>
                  <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                    <Input id="ritual-name" value={name} maxLength={RITUAL_NAME_MAX} autoComplete="off" onChange={(e) => setDraft(e.target.value)} className="sm:flex-1" />
                    <Button type="submit" size="lg" className="shrink-0">{t("save my ritual")}</Button>
                  </div>
                </form>
                <p className="mt-3 text-[13px] leading-relaxed text-burgundy" role="status">
                  {ritual.saved ? t("your ritual is saved. this is not an order.") : ""}
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-charcoal-soft">
                  {t("kept in this browser only. it is not an order or a reservation.")}
                </p>
              </>
            )}
          </div>

          <div className="border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0">
            {chosen.length > 0 && others.length > 0 && (
              <div className="mb-10">
                <p className="eyebrow">{t("lovely together")}</p>
                <p className="mt-2 text-[14px] text-charcoal-soft">{t("see what sits beautifully beside it.")}</p>
                <ul className="mt-4 flex flex-col gap-4">
                  {others.map((step) => {
                    const p = byId(step.id)!;
                    return (
                      <li key={p.id} className="flex items-center gap-4">
                        <ProductPhoto product={p} className="size-16 shrink-0 rounded-md" />
                        <div className="min-w-0 flex-1">
                          <p className="font-subhead text-[20px] leading-tight text-charcoal lowercase">{t(p.name)}</p>
                          <p className="text-[13px] leading-snug text-charcoal-soft">{t(step.line)}</p>
                        </div>
                        <button type="button" onClick={() => ritual.toggle(p.id)} aria-label={`${t("add to my night ritual")}: ${t(p.name)}`} className="link-u shrink-0 py-2 text-[13px] text-burgundy">
                          {t("add")}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            <p className="eyebrow">{t("your evening, brought together")}</p>
            <ProductDetail
              product={set}
              trigger={
                <button type="button" className="zoom-frame mt-4 block w-full rounded-[18px]" aria-label={`${t("discover the details")}: ${t(set.name)}`}>
                  <ProductPhoto product={set} className="aspect-square w-full" />
                </button>
              }
            />
            <h3 className="mt-4 font-subhead text-title leading-tight text-charcoal lowercase">{t(set.name)}</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-charcoal-soft">{t(set.detail)}</p>
            <p className="mt-2 text-[12px] text-charcoal-soft">{price(set)}</p>
            <div className="mt-4">
              <ProductAction product={set} />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- the list ---------- */}
      <section id="ritual-list" className="page scroll-mt-24 pt-band" aria-labelledby="list-heading">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="list-heading" className="h-section">{t("something lovely is coming.")}</h2>
          <p className="lead mt-5">{t("a note from evéa when The Night Ritual is ready to discover, with occasional updates from our world. Unsubscribe at any time.")}</p>
          <p className="mb-6 mt-4 text-[13px] leading-relaxed text-charcoal-soft">
            {chosen.length > 0
              ? t("joining saves your email, and notes which pieces you had chosen: {pieces}. it is not an order.", { pieces: chosen.map((p) => t(p.name)).join(", ") })
              : t("joining saves your email. it is not an order.")}
          </p>
          <div className="text-left">
            <NewsletterForm source={source} idSuffix="nightstand" />
          </div>
        </div>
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
        <ConceptNote className="mx-auto mt-8 max-w-xl text-center" />
      </section>

      {/* ---------- the other room ---------- */}
      <section className="page py-band">
        <Reveal className="leather grid items-center gap-8 rounded-[36px] p-8 sm:p-12 md:grid-cols-2">
          <div>
            <h2 className="h-card !text-ivory">{t("the vanity")}</h2>
            <p className="mt-3 max-w-md text-[16px] leading-relaxed text-ivory/85">{t("the quiet pleasure of getting ready, or taking it all off.")}</p>
            <Button asChild size="lg" variant="light" className="mt-6">
              <Link href="/cart">{t("visit the vanity")}</Link>
            </Button>
          </div>
          <div className="overflow-hidden rounded-[22px]">
            <img src="/vanity/scene-vanity.jpg" alt={t("an ivory vanity with a gold trifold mirror in evening light")} loading="lazy" className="aspect-[3/2] w-full object-cover" />
          </div>
        </Reveal>
      </section>
    </div>
  );
}
