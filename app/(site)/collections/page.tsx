"use client";

import { useT } from "@/components/i18n";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CIRCLE, money, PRODUCTS, type Collection } from "@/lib/data";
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
  const dollars = c.compareAt - c.price;
  const pct = Math.round((dollars / c.compareAt) * 100);
  return (
    <article
      className={cn(
        "relative flex h-full flex-col overflow-hidden rounded-md p-7 sm:p-9",
        featured
          ? "bg-burgundy text-ivory shadow-lift"
          : "paper"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className={cn("font-display text-[34px] leading-none lowercase", featured ? "text-ivory" : "text-charcoal")}>
          {t(c.name)}
        </h2>
        <p className="text-right">
          <span className="block text-[22px] font-medium tabular-nums">{t(money(c.price))}</span>
          <span className={cn("block text-sm tabular-nums line-through", featured ? "text-ivory/75" : "text-charcoal-soft")}>
            {t(money(c.compareAt))}
          </span>
        </p>
      </div>
      <div className={cn("mt-6 flex h-32 items-end justify-center gap-3 rounded-sm px-4 pb-4 pt-3", featured ? "bg-ivory" : "bg-ivory-deep/70")}>
        {PRODUCTS.filter((piece) => c.pieces.includes(piece.id)).map((piece) => (
          <img
            key={piece.id}
            src={`/vanity/${piece.id}.png`}
            alt={t(piece.name)}
            className={cn(
              "min-w-0 object-contain drop-shadow-[0_10px_8px_rgba(48,43,44,0.25)]",
              piece.id === "no-001" ? "h-8 w-24 -rotate-45 self-center" : "h-full max-w-[24%]"
            )}
          />
        ))}
      </div>
      <p className={cn("mt-5 font-subhead text-[21px] leading-snug", featured ? "text-ivory/85" : "text-charcoal-soft")}>
        {t(c.blurb)}
      </p>

      <Badge variant={featured ? "light" : "soft"} className="mt-5 w-fit normal-case tracking-[0.04em]">
        {t("save {amount} · {pct}% off", { amount: t(money(dollars)), pct })} ·{" "}
        {t(c.pieces.length === 1 ? "{price} for one piece" : "{price} per piece", { price: c.perPiece })}
      </Badge>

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
        {added ? t("added to your bag ✓") : t("add {name} — {price}", { name: t(c.name), price: t(money(c.price)) })}
      </Button>
    </article>
  );
}

export default function CollectionsPage() {
  const { addToBag, setBagOpen, justAdded } = useShop();
  const { collections, nightEdit, byId } = useCatalog();
  const t = useT();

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
      <PageHero eyebrow="collections" title="the ritual," accent="at every scale.">
        {t("every collection lists exactly what’s inside, what it would cost separately, and what you save. no bundles hiding filler.")}
      </PageHero>

      <div className="mx-auto max-w-6xl px-5 pb-6 pt-12 sm:px-8">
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
                {CIRCLE.includes.map((item) => (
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
              <p className="font-display text-[48px] leading-none text-charcoal">
                {t(money(CIRCLE.price))}
                <span className="font-sans text-[15px] font-normal text-charcoal-soft"> / {t("month")}</span>
              </p>
              <p className="mt-2 text-[13px] text-charcoal-soft">{t("membership — coming with launch")}</p>
            </div>
          </Card>
        </Reveal>
      </div>
      <div className="pb-24" />
    </>
  );
}
