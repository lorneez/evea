"use client";

import { useT } from "@/components/i18n";
import Link from "@/components/link";
import ProductPhoto from "@/components/product-photo";
import { useCatalog } from "@/lib/settings";
import { priceLabel } from "@/lib/data";

/** Small links from a story to the pieces it mentions. */
export default function ProductRow({ ids }: { ids: string[] }) {
  const t = useT();
  const { byId } = useCatalog();
  const products = ids.map(byId).filter((p) => p !== undefined);
  if (!products.length) return null;

  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {products.map((p) => (
        <li key={p.id} className="glass lift relative overflow-hidden rounded-[26px]">
          <ProductPhoto product={p} className="aspect-square w-full" />
          <div className="p-5">
            <h3 className="font-subhead text-[21px] leading-tight text-charcoal">
              <Link href={`/shop/${p.id}`} className="after:absolute after:inset-0 hover:text-burgundy">{t(p.name)}</Link>
            </h3>
            <p className="mt-1 text-[13px] text-charcoal-soft tabular-nums">{t(priceLabel(p))}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
