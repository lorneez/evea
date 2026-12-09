import type { Product } from "@/lib/data";

/**
 * Realistic product photography. Single products show their studio photo;
 * bundles (the night edit) show a 2×2 flat-lay grid of the member photos.
 * No illustration, no abstract shapes — the products look like products.
 */
export default function ProductPhoto({
  product,
  className = "",
  eager = false,
}: {
  product: Product;
  className?: string;
  eager?: boolean;
}) {
  if (product.photos && product.photos.length > 0) {
    return (
      <div
        className={`grid grid-cols-2 overflow-hidden bg-ivory-deep ${className}`}
        role="img"
        aria-label={`${product.name} — the four night ritual pieces`}
      >
        {product.photos.map((src) => (
          <img
            key={src}
            src={src}
            alt=""
            loading={eager ? "eager" : "lazy"}
            className="h-full w-full object-cover"
          />
        ))}
      </div>
    );
  }
  return (
    <div className={`overflow-hidden bg-ivory-deep ${className}`}>
      <img
        src={product.photo}
        alt={product.name}
        loading={eager ? "eager" : "lazy"}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
