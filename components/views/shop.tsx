"use client";

import { useT } from "@/components/i18n";
import ConceptNote from "@/components/concept-note";
import { PageHero } from "@/components/page-hero";
import { ProductCard, ProductRow } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CATEGORIES, inNightRitual, RITUAL_PIECES, RITUAL_SET_ID, SHOW_PRICES } from "@/lib/data";
import { useCatalog } from "@/lib/settings";

export default function ShopPage() {
  const { products, extras, nightEdit, byId } = useCatalog();
  const t = useT();
  const ritual = [...RITUAL_PIECES, RITUAL_SET_ID].map((id) => byId(id)!);
  const rest = [...products, ...extras].filter((p) => !inNightRitual(p.id));
  const grid = (items: typeof products) => (
    <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((p, i) => (
        <Reveal key={p.id} delay={i * 0.07}>
          <ProductCard product={p} />
        </Reveal>
      ))}
    </div>
  );

  return (
    <>
      <PageHero
        eyebrow="shop"
        title="the night ritual,"
        accent="and what goes with it."
        image={{ src: "/products/night-journal.jpg", alt: "night journal" }}
      >
        nothing extra. each piece earns its place in the evening — and only in the evening.
      </PageHero>

      <div className="mx-auto max-w-6xl px-5 pb-8 pt-12 sm:px-8">
        <Tabs defaultValue="all">
          <TabsList aria-label={t("filter")}>
            <TabsTrigger value="all">{t("all")}</TabsTrigger>
            {CATEGORIES.map((c) => (
              <TabsTrigger key={c.id} value={c.id}>
                {t(c.label)}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="all" className="mt-10">
            <p className="eyebrow mb-2">{t("the night ritual")}</p>
            <p className="mb-6 text-[13px] text-charcoal-soft">{t("the night ritual is coming soon. nothing is for sale yet.")}</p>
            {grid(ritual)}
            <p className="eyebrow mb-6 mt-20">{t("in development")}</p>
            {grid(rest)}
          </TabsContent>
          {CATEGORIES.map((c) => (
            <TabsContent key={c.id} value={c.id}>
              {grid(c.ids.map((id) => byId(id)!))}
            </TabsContent>
          ))}
        </Tabs>
      </div>

      <ConceptNote className="mx-auto mt-10 max-w-6xl px-5 sm:px-8" />

      <section className="mx-auto max-w-6xl px-5 pb-24 pt-16 sm:px-8">
        <Reveal>
          <p className="eyebrow mb-8">{t("or all of it, at once")}</p>
          <ProductRow product={nightEdit} />
        </Reveal>
      </section>
    </>
  );
}
