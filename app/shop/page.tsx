import { Reveal } from "@/components/reveal";
import { ProductCard, ProductRow } from "@/components/product-card";
import { NIGHT_EDIT, PRODUCTS } from "@/lib/data";

export const metadata = { title: "shop — evéa" };

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
      <Reveal>
        <p className="text-[11px] tracking-[0.26em] uppercase text-rose-deep">shop</p>
        <h1 className="mt-3 font-display text-[48px] leading-[1.0] text-charcoal lowercase sm:text-[64px]">
          the night ritual,
          <br />
          <em className="italic text-burgundy">four pieces.</em>
        </h1>
        <p className="mt-5 max-w-lg font-subhead text-[22px] leading-snug text-charcoal-soft">
          nothing extra. each piece earns its place in the evening — and only
          in the evening.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
        {PRODUCTS.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.07}>
            <ProductCard product={p} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-20">
        <p className="mb-8 text-[11px] tracking-[0.26em] uppercase text-rose-deep">
          or all of it, at once
        </p>
        <ProductRow product={NIGHT_EDIT} />
      </Reveal>
    </div>
  );
}
