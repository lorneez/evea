"use client";

import { useT } from "@/components/i18n";
import { cutoutSrc } from "@/components/color-swatches";
import { COLORS, type ColorId, type Product } from "@/lib/data";
import { useShop } from "@/lib/store";

/**
 * Realistic product photography. Single products show their studio photo;
 * bundles (the night edit) show a 2×2 flat-lay grid of the member photos.
 * No illustration, no abstract shapes — the products look like products.
 */
export default function ProductPhoto({
  product,
  className = "",
  eager = false,
  color,
}: {
  product: Product;
  className?: string;
  eager?: boolean;
  /** a bag line's color; otherwise the one currently picked */
  color?: ColorId;
}) {
  const { picked } = useShop();
  const t = useT();
  const shade = color ?? picked[product.id] ?? product.colors?.[0];
  const recolored = shade && shade !== product.colors?.[0];
  const shot = shade && product.shots?.[shade]?.[0];
  if (product.photos && product.photos.length > 0) {
    return (
      <div
        className={`grid ${product.photos.length === 1 ? "grid-cols-1" : "grid-cols-2"} overflow-hidden bg-ivory-deep ${className}`}
        role="img"
        // equal rows: otherwise tall pictures stretch them past the frame and get cut off
        style={{ gridTemplateRows: `repeat(${Math.ceil(product.photos.length / (product.photos.length === 1 ? 1 : 2))}, minmax(0, 1fr))` }}
        aria-label={
          product.photos.length === 4
            ? `${t(product.name)} — ${t("the four night ritual pieces")}`
            : t(product.name)
        }
      >
        {product.photos.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            loading={eager ? "eager" : "lazy"}
            className={`h-full min-h-0 w-full object-cover ${
              product.photos!.length === 3 && i === 2 ? "col-span-2" : ""
            }`}
          />
        ))}
      </div>
    );
  }
  if (shot) {
    return (
      <div className={`overflow-hidden bg-ivory-deep ${className}`}>
        <img src={shot} alt={`${t(product.name)}, ${t(COLORS[shade].name)}`} loading={eager ? "eager" : "lazy"} className="h-full w-full object-cover" />
      </div>
    );
  }
  if (recolored || (!product.photo && product.art)) {
    return (
      <div
        className={`flex items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#f1e9e0_0%,#eadfd2_68%,#f1e8de_69%,#ece2d6_100%)] ${className}`}
      >
        <img
          src={cutoutSrc(product, shade)}
          alt={t(product.name)}
          loading={eager ? "eager" : "lazy"}
          className="h-[78%] w-[78%] object-contain drop-shadow-[0_10px_14px_rgba(48,43,44,0.22)]"
        />
      </div>
    );
  }
  return (
    <div className={`overflow-hidden bg-ivory-deep ${className}`}>
      <img
        src={product.photo}
        alt={t(product.name)}
        loading={eager ? "eager" : "lazy"}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
