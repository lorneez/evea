"use client";

import { PageHero } from "@/components/page-hero";
import { ProductCard, ProductRow } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FEATURED } from "@/lib/data";
import { useCatalog } from "@/lib/settings";

export default function ShopPage() {
  const { products, extras, nightEdit, byId } = useCatalog();
  const five = FEATURED.map((id) => byId(id)!);
  const rest = [...products, ...extras].filter((p) => !FEATURED.includes(p.id));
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
        image={{ src: "/products/sleep-mask.jpg", alt: "the signature silk sleep mask" }}
      >
        nothing extra. each piece earns its place in the evening — and only in the evening.
      </PageHero>

      <div className="mx-auto max-w-6xl px-5 pb-8 pt-12 sm:px-8">
        <Tabs defaultValue="all">
          <TabsList aria-label="filter">
            <TabsTrigger value="all">all</TabsTrigger>
            <TabsTrigger value="care">lips + barrier</TabsTrigger>
            <TabsTrigger value="sleep">sleep + travel</TabsTrigger>
            <TabsTrigger value="vanity">the vanity</TabsTrigger>
          </TabsList>
          <TabsContent value="all" className="mt-10">
            <p className="eyebrow mb-6">the five</p>
            {grid(five)}
            <p className="eyebrow mb-6 mt-20">branching out</p>
            {grid(rest)}
          </TabsContent>
          <TabsContent value="care" className="mt-10">
            {grid(products.slice(0, 2))}
          </TabsContent>
          <TabsContent value="sleep" className="mt-10">
            {grid(products.slice(2))}
          </TabsContent>
          <TabsContent value="vanity" className="mt-10">
            {grid(extras)}
          </TabsContent>
        </Tabs>
      </div>

      <section className="mx-auto max-w-6xl px-5 pb-24 pt-16 sm:px-8">
        <Reveal>
          <p className="eyebrow mb-8">or all of it, at once</p>
          <ProductRow product={nightEdit} />
        </Reveal>
      </section>
    </>
  );
}
