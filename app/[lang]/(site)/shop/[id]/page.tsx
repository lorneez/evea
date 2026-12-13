import type { Metadata } from "next";
import { fetchQuery } from "convex/nextjs";
import { notFound } from "next/navigation";
import JsonLd from "@/components/json-ld";
import ProductView from "@/components/views/product";
import { api } from "@/convex/_generated/api";
import { EXTRAS, NIGHTSTAND, PRODUCTS } from "@/lib/data";
import { localePath, translate } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import { localizedMeta } from "@/lib/seo";
import { absolute } from "@/lib/site";

const find = (id: string) => [...PRODUCTS, ...EXTRAS, ...NIGHTSTAND].find((p) => p.id === id);

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const product = find((await params).id);
  if (!product) return {};
  return localizedMeta(`/shop/${product.id}`, product.name, product.blurb, {
    image: product.photo ?? product.gallery?.[0],
  });
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const product = find((await params).id);
  if (!product) notFound();
  const { locale, dict } = await getI18n();
  const stories = await fetchQuery(api.news.list, { locale }, { url: process.env.NEXT_PUBLIC_CONVEX_URL! }).catch(() => []);
  const crumbs = [
    { name: translate(dict, "shop"), path: "/shop" },
    { name: translate(dict, product.name), path: `/shop/${product.id}` },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: crumbs.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.name,
            item: absolute(localePath(locale, c.path)),
          })),
        }}
      />
      {/* no Product offer data: nothing can be bought yet and prices are placeholders */}
      <ProductView id={product.id} stories={stories.filter((s) => s.productIds.includes(product.id)).slice(0, 3)} />
    </>
  );
}
