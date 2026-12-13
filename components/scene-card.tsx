"use client";

import { useT } from "@/components/i18n";
import ProductDetail from "@/components/product-detail";
import { money, type Product } from "@/lib/data";

/** A piece shown in its styled scene, whole (wide ones are 3:2, upright ones 3:5). Opens the closer look. */
export default function SceneCard({ product, tall = false }: { product: Product; tall?: boolean }) {
  const t = useT();
  return (
    <ProductDetail
      product={product}
      trigger={
        <button type="button" className="group glass lift flex h-full w-full flex-col rounded-[26px] p-2.5 text-left">
          <span className="zoom-frame block overflow-hidden rounded-[18px]">
            {/* eslint-disable-next-line @next/next/no-img-element -- served from public/ */}
            <img src={`/products/${product.id}/scene.jpg`} alt={t(product.name)} loading="lazy" className={`w-full object-cover ${tall ? "aspect-[3/5]" : "aspect-[3/2]"}`} />
          </span>
          <span className={`flex justify-between gap-x-3 px-2 pb-1 pt-4 ${tall ? "flex-col sm:flex-row sm:items-baseline" : "items-baseline"}`}>
            <span className={`font-subhead leading-tight text-charcoal lowercase ${tall ? "text-[1.25rem]" : "text-title"}`}>{t(product.name)}</span>
            <span className="text-[14px] tabular-nums text-charcoal">{t(money(product.price))}</span>
          </span>
        </button>
      }
    />
  );
}
