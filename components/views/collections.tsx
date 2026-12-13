"use client";

import { useT } from "@/components/i18n";
import ConceptNote from "@/components/concept-note";
import Link from "@/components/link";
import ProductAction from "@/components/product-action";
import ProductPhoto from "@/components/product-photo";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CIRCLE, money, RITUAL_PIECES, RITUAL_SET_ID, type Collection } from "@/lib/data";
import { useCatalog } from "@/lib/settings";
import { useShop } from "@/lib/store";
import { cn } from "@/lib/utils";

function CollectionCard({
  c,
  featured,
  onAdd,
  added,
}: {
  c: Collection;
  featured?: boolean;
  onAdd: () => void;
  added: boolean;
}) {
  const t = useT();
  const { byId, showPrices } = useCatalog();
  const dollars = c.compareAt - c.price;
  const pct = Math.round((dollars / c.compareAt) * 100);
  return (
    <article
      className={cn(
        "lift relative flex h-full flex-col overflow-hidden rounded-lg p-6 sm:p-9",
        featured
          ? "leather text-ivory"
          : "paper"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className={cn("font-display text-[34px] leading-none lowercase", featured ? "text-ivory" : "text-charcoal")}>
          {t(c.name)}
        </h2>
        {showPrices ? (
        <p className="text-right">
          <span className="block text-[22px] font-medium tabular-nums">{t(money(c.price))}</span>
          <span className={cn("block text-sm tabular-nums line-through", featured ? "text-ivory/75" : "text-charcoal-soft")}>
            {t(money(c.compareAt))}
          </span>
        </p>
        ) : (
          <p className={cn("shrink-0 text-[12px]", featured ? "text-ivory/80" : "text-charcoal-soft")}>{t("in development")}</p>
        )}
      </div>
      {/* every piece the same size; shorter sets sit centred */}
      <ul className="mt-6 flex justify-center gap-3">
        {c.pieces.map((id) => {
          const piece = byId(id);
          return piece?.photo ? (
            <li key={id} className="w-[calc(25%-9px)]">
              <img src={piece.photo} alt={t(piece.name)} className="aspect-square w-full rounded-lg object-cover" />
            </li>
          ) : null;
        })}
      </ul>
      <p className={cn("mt-5 font-subhead text-[21px] leading-snug", featured ? "text-ivory/85" : "text-charcoal-soft")}>
        {t(c.blurb)}
      </p>

      {showPrices && (
        <Badge variant={featured ? "light" : "soft"} className="mt-5 w-fit normal-case tracking-[0.04em]">
          {t("save {amount} · {pct}% off", { amount: t(money(dollars)), pct })} ·{" "}
          {t(c.pieces.length === 1 ? "{price} for one piece" : "{price} per piece", { price: c.perPiece })}
        </Badge>
      )}

      <Accordion type="single" collapsible defaultValue={featured ? "inside" : undefined} className="mt-6">
        <AccordionItem value="inside" className={featured ? "border-ivory/25" : undefined}>
          <AccordionTrigger
            className={cn("py-4 text-[18px]", featured && "text-ivory hover:text-blush [&>span]:border-ivory/40 [&_span>span]:bg-ivory")}
          >
            {t("what’s inside")}
          </AccordionTrigger>
          <AccordionContent className={featured ? "text-ivory/90" : undefined}>
            <ul className="flex flex-col gap-2.5">
              {c.includes.map((item) => (
                <li key={item.label} className="flex gap-3 text-[15px] leading-relaxed">
                  <span className={featured ? "text-rose" : "text-burgundy"} aria-hidden="true">
                    —
                  </span>
                  <span>
                    {item.qty} × {item.no} {t(item.label)}
                  </span>
                </li>
              ))}
            </ul>
            <p className={cn("mt-4 text-[14px]", featured ? "text-ivory/75" : "text-charcoal-soft")}>{t(c.note)}</p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <Button
        onClick={onAdd}
        variant={featured ? "light" : "primary"}
        size="lg"
        className="mt-auto w-full"
      >
        {added ? t("added to your vanity ✓") : showPrices ? t("add {name} — {price}", { name: t(c.name), price: t(money(c.price)) }) : t("add to your vanity")}
      </Button>
    </article>
  );
}

export default function CollectionsPage() {
  const { addToBag, setBagOpen, justAdded } = useShop();
  const { collections, nightEdit, byId, showPrices } = useCatalog();
  const t = useT();
  const ritualSet = byId(RITUAL_SET_ID)!;

  function addCollection(c: Collection) {
    if (c.id === "night-edit-collection") {
      addToBag(nightEdit);
    } else {
      const bundle = byId(`collection-${c.id}`);
      if (bundle) addToBag(bundle);
    }
    window.setTimeout(() => setBagOpen(true), 350);
  }

  return (
    <>
      <PageHero eyebrow="collections" title="the ritual," accent="at every scale." image={{ src: "/products/hand-mirror/scene.jpg", alt: "hand mirror", position: "44% 50%" }}>
        {t(showPrices ? "every collection lists exactly what’s inside, what it would cost separately, and what you save. no bundles hiding filler." : "every collection lists exactly what’s inside. no bundles hiding filler.")}
      </PageHero>

      <div className="mx-auto max-w-6xl px-5 pb-6 pt-12 sm:px-8">
        {/* the first collection, ahead of the rest */}
        <Reveal className="paper mb-6 grid items-center gap-8 rounded-lg p-6 sm:p-9 md:grid-cols-2">
          <ProductPhoto product={ritualSet} className="aspect-square w-full rounded-[18px]" />
          <div>
            <p className="eyebrow">{t("the night ritual")}</p>
            <h2 className="h-card mt-3 text-charcoal">{t(ritualSet.name)}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-charcoal-soft">{t(ritualSet.detail)}</p>
            <ul className="mt-5 flex flex-col gap-2 text-[15px] text-charcoal">
              {RITUAL_PIECES.map((id) => (
                <li key={id} className="flex gap-3">
                  <span aria-hidden="true" className="text-burgundy">—</span>
                  {t(byId(id)!.name)}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[13px] text-charcoal-soft">{t("coming soon")}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <ProductAction product={ritualSet} />
              <Link href="/nightstand" className="link-u py-2 text-[14px] text-burgundy">{t("explore the nightstand")}</Link>
            </div>
          </div>
        </Reveal>

        <div className="grid gap-6 md:grid-cols-2">
          {collections.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.06}>
              <CollectionCard
                c={c}
                featured={c.id === "night-edit-collection"}
                onAdd={() => addCollection(c)}
                added={justAdded === (c.id === "night-edit-collection" ? nightEdit.id : `collection-${c.id}`)}
              />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-6">
          <Card className="flex flex-col gap-8 bg-blush/50 p-7 sm:p-10 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="eyebrow">{t("membership")}</p>
              <h2 className="h-card mt-3 text-charcoal">{t(CIRCLE.name)}</h2>
              <p className="mt-2 font-subhead text-[21px] text-charcoal-soft">{t(CIRCLE.blurb)}</p>
              <ul className="mt-5 flex flex-col gap-2">
                {CIRCLE.includes.filter((item) => showPrices || !/[%$]/.test(item)).map((item) => (
                  <li key={item} className="text-[15px] text-charcoal">
                    <span className="text-burgundy" aria-hidden="true">
                      —{" "}
                    </span>
                    {t(item)}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[14px] text-charcoal-soft">{t(CIRCLE.note)}</p>
            </div>
            <div className="shrink-0 md:text-right">
              {showPrices && (
                <p className="font-display text-[48px] leading-none text-charcoal">
                  {t(money(CIRCLE.price))}
                  <span className="font-sans text-[15px] font-normal text-charcoal-soft"> / {t("month")}</span>
                </p>
              )}
              <p className="mt-2 text-[13px] text-charcoal-soft">{t("membership — coming with launch")}</p>
            </div>
          </Card>
        </Reveal>
      </div>
      <ConceptNote className="mx-auto mt-8 max-w-6xl px-5 text-center sm:px-8" />
      <div className="pb-24" />
    </>
  );
}
