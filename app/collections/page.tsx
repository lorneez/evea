"use client";

import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { CIRCLE, COLLECTIONS, money, PRODUCTS } from "@/lib/data";
import { useShop } from "@/lib/store";
import { NIGHT_EDIT } from "@/lib/data";

function CollectionCard({
  id,
  name,
  price,
  compareAt,
  perPiece,
  blurb,
  includes,
  note,
  featured,
  onAdd,
  added,
}: {
  id: string;
  name: string;
  price: number;
  compareAt: number;
  perPiece: string;
  blurb: string;
  includes: { qty: number; label: string }[];
  note: string;
  featured?: boolean;
  onAdd: () => void;
  added: boolean;
}) {
  const dollars = compareAt - price;
  const pct = Math.round((dollars / compareAt) * 100);
  return (
    <article
      className={`flex flex-col rounded-[24px] border p-7 sm:p-8 ${
        featured
          ? "border-burgundy/50 bg-burgundy text-ivory shadow-[0_30px_60px_-30px_rgba(123,30,58,0.55)]"
          : "border-line/70 bg-[#fffdfb]/70 backdrop-blur-sm"
      }`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className={`font-display text-[30px] leading-none lowercase ${featured ? "text-ivory" : "text-charcoal"}`}>
          {name}
        </h2>
        <p className={`text-[17px] font-medium ${featured ? "text-ivory" : "text-charcoal"}`}>
          {money(price)}
          <span className={`ml-2 text-sm font-normal line-through ${featured ? "text-ivory/75" : "text-charcoal-soft"}`}>
            {money(compareAt)}
          </span>
        </p>
      </div>
      <p className={`mt-2 font-subhead text-[20px] leading-snug ${featured ? "text-ivory/85" : "text-charcoal-soft"}`}>
        {blurb}
      </p>

      <p
        className={`mt-5 inline-flex w-fit rounded-full px-3 py-1 text-[12px] font-medium tracking-wide ${
          featured ? "bg-ivory text-burgundy" : "bg-blush text-burgundy"
        }`}
      >
        save {money(dollars)} · {pct}% off · {perPiece}
      </p>

      <p className={`mt-6 text-[11px] tracking-[0.2em] uppercase ${featured ? "text-ivory/80" : "text-rose-deep"}`}>
        what&rsquo;s inside
      </p>
      <ul className="mt-3 flex flex-col gap-2">
        {includes.map((item) => (
          <li key={item.label} className="flex gap-3 text-[15px] leading-relaxed">
            <span className={featured ? "text-rose" : "text-burgundy"} aria-hidden="true">—</span>
            <span className={featured ? "text-ivory/90" : "text-charcoal"}>
              {item.qty} × {item.label}
            </span>
          </li>
        ))}
      </ul>

      <p className={`mt-5 text-[14px] leading-relaxed ${featured ? "text-ivory/75" : "text-charcoal-soft"}`}>
        {note}
      </p>

      <Button
        onClick={onAdd}
        variant={featured ? "outline" : "primary"}
        className={`mt-7 w-full ${featured ? "border-ivory/60 text-ivory hover:bg-ivory hover:text-burgundy" : ""}`}
      >
        {added ? "added to your bag ✓" : `add ${name} — ${money(price)}`}
      </Button>
      <span className="sr-only">{id}</span>
    </article>
  );
}

export default function CollectionsPage() {
  const { addToBag, setBagOpen, justAdded } = useShop();

  function addCollection(id: string) {
    if (id === "night-edit-collection") {
      addToBag(NIGHT_EDIT);
    } else {
      const c = COLLECTIONS.find((x) => x.id === id)!;
      addToBag({
        id: `collection-${c.id}`,
        no: c.name,
        name: `${c.name} collection`,
        price: c.price,
        compareAt: c.compareAt,
        blurb: c.blurb,
        detail: c.note,
        photos: PRODUCTS.filter((p) =>
          c.includes.some((item) => item.label.includes(p.no))
        ).map((p) => p.photo as string),
      });
    }
    window.setTimeout(() => setBagOpen(true), 350);
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
      <Reveal>
        <p className="text-[11px] tracking-[0.26em] uppercase text-rose-deep">collections</p>
        <h1 className="mt-3 font-display text-[48px] leading-[1.0] text-charcoal lowercase sm:text-[64px]">
          the ritual,
          <br />
          <em className="italic text-burgundy">at every scale.</em>
        </h1>
        <p className="mt-5 max-w-lg font-subhead text-[22px] leading-snug text-charcoal-soft">
          every collection lists exactly what&rsquo;s inside, what it would cost
          separately, and what you save. no bundles hiding filler.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {COLLECTIONS.map((c, i) => (
          <Reveal key={c.id} delay={i * 0.06}>
            <CollectionCard
              {...c}
              featured={c.id === "night-edit-collection"}
              onAdd={() => addCollection(c.id)}
              added={
                justAdded ===
                (c.id === "night-edit-collection" ? NIGHT_EDIT.id : `collection-${c.id}`)
              }
            />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-6">
        <article className="flex flex-col gap-6 rounded-[24px] border border-line/70 bg-blush/40 p-7 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-[30px] leading-none text-charcoal lowercase">
              {CIRCLE.name}
            </h2>
            <p className="mt-2 font-subhead text-[20px] text-charcoal-soft">{CIRCLE.blurb}</p>
            <ul className="mt-4 flex flex-col gap-1.5">
              {CIRCLE.includes.map((item) => (
                <li key={item} className="text-[15px] text-charcoal">
                  <span className="text-burgundy" aria-hidden="true">— </span>
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[14px] text-charcoal-soft">{CIRCLE.note}</p>
          </div>
          <div className="shrink-0 text-left md:text-right">
            <p className="text-[28px] font-medium text-charcoal">
              {money(CIRCLE.price)}
              <span className="text-[15px] font-normal text-charcoal-soft"> / month</span>
            </p>
            <p className="mt-1 text-[13px] text-charcoal-soft">membership — coming with launch</p>
          </div>
        </article>
      </Reveal>
    </div>
  );
}
