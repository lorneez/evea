"use client";

import { useT } from "@/components/i18n";
import ProductDetail from "@/components/product-detail";
import { money, type Product } from "@/lib/data";

/** A piece shown in its styled scene, whole (the photograph is 3:2). Opens the closer look. */
export default function SceneCard({ product }: { product: Product }) {
  const t = useT();
  return (
    <ProductDetail
      product={product}
      trigger={
        <button type="button" className="group glass lift flex h-full w-full flex-col rounded-[26px] p-2.5 text-left">
          <span className="zoom-frame block overflow-hidden rounded-[18px]">
            {/* eslint-disable-next-line @next/next/no-img-element -- served from public/ */}
            <img src={`/products/${product.id}/scene.jpg`} alt={t(product.name)} loading="lazy" className="aspect-[3/2] w-full object-cover" />
          </span>
          <span className="flex items-baseline justify-between gap-3 px-2 pb-1 pt-4">
            <span className="font-subhead text-title leading-tight text-charcoal lowercase">{t(product.name)}</span>
            <span className="text-[14px] tabular-nums text-charcoal">{t(money(product.price))}</span>
          </span>
        </button>
      }
    />
  );
}
