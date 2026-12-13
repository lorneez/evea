"use client";

import { useQuery } from "convex/react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useT } from "@/components/i18n";
import { api } from "@/convex/_generated/api";
import {
  COLLECTIONS,
  DEFAULT_SITE,
  EXTRAS,
  type ExtraProduct,
  NIGHT_EDIT,
  money,
  NIGHTSTAND,
  PRODUCTS,
  statusLabel,
  WELCOME_CODE,
  WELCOME_DISCOUNT,
  type Collection,
  type Product,
} from "@/lib/data";

/** What Evelina can change (all optional: unset = the defaults in lib/data.ts). */
export type SiteOverrides = {
  siteName?: string;
  headlineTop?: string;
  headlineAccent?: string;
  heroSub?: string;
  discountPct?: number;
  discountCode?: string;
  showPrices?: boolean;
  products?: { id: string; name: string; price: number; blurb: string }[];
  collections?: { id: string; price: number }[];
};

export type Catalog = {
  siteName: string;
  headlineTop: string;
  headlineAccent: string;
  heroSub: string;
  discountPct: number;
  discountCode: string;
  /** sample prices are on */
  showPrices: boolean;
  products: Product[];
  /** the vanity's extra pieces */
  extras: ExtraProduct[];
  nightEdit: Product;
  collections: Collection[];
  /** Savings of the full night edit vs buying the four pieces separately. */
  nightEditSavings: number;
  /** product by id, including the night edit and the collections */
  byId: (id: string) => Product | undefined;
};

export function resolve(raw: SiteOverrides | null | undefined): Catalog {
  const o = raw ?? {};
  const products = PRODUCTS.map((p) => {
    const ov = o.products?.find((x) => x.id === p.id);
    return ov ? { ...p, name: ov.name, price: ov.price || p.price, blurb: ov.blurb } : p;
  });
  const extras = EXTRAS.map((p) => {
    const ov = o.products?.find((x) => x.id === p.id);
    return ov ? { ...p, name: ov.name, price: ov.price || p.price, blurb: ov.blurb } : p;
  });
  const priceOf = (id: string) => products.find((p) => p.id === id)?.price ?? 0;

  const collections: Collection[] = COLLECTIONS.map((c) => {
    const price = o.collections?.find((x) => x.id === c.id)?.price ?? c.price;
    const compareAt = c.pieces.reduce((s, id) => s + priceOf(id), 0);
    const n = c.pieces.length;
    return {
      ...c,
      price,
      compareAt,
      perPiece: money2(price / n),
      includes: [
        ...c.pieces.map((id) => {
          const p = products.find((x) => x.id === id)!;
          return { qty: 1, no: p.no, label: p.name };
        }),
        ...(c.extras ?? []).map((label) => ({ qty: 1, label })),
      ],
    };
  });

  const edit = collections.find((c) => c.id === "night-edit-collection")!;
  const nightEdit: Product = {
    ...NIGHT_EDIT,
    price: edit.price,
    compareAt: edit.compareAt,
    detail: `${products.map((p) => p.no).join(", ")} — the whole evening, in one box, with a printed ritual guide.`,
  };

  // collections as bag items (the night edit is its own product above)
  const bundles: Product[] = collections
    .filter((c) => c.id !== edit.id)
    .map((c) => ({
      id: `collection-${c.id}`,
      availability: "concept",
      no: c.name,
      name: `${c.name} collection`,
      price: c.price,
      compareAt: c.compareAt,
      blurb: c.blurb,
      detail: c.note,
      photos: products.filter((p) => c.pieces.includes(p.id)).map((p) => p.photo as string),
    }));

  const all: Product[] = [...products, ...extras, ...NIGHTSTAND, nightEdit, ...bundles];
  return {
    siteName: o.siteName ?? DEFAULT_SITE.siteName,
    headlineTop: o.headlineTop ?? DEFAULT_SITE.headlineTop,
    headlineAccent: o.headlineAccent ?? DEFAULT_SITE.headlineAccent,
    heroSub: o.heroSub ?? DEFAULT_SITE.heroSub,
    discountPct: o.discountPct ?? WELCOME_DISCOUNT * 100,
    discountCode: o.discountCode ?? WELCOME_CODE,
    showPrices: o.showPrices ?? DEFAULT_SITE.showPrices,
    products,
    extras,
    nightEdit,
    collections,
    nightEditSavings: Math.max(0, edit.compareAt - edit.price),
    byId: (id) => all.find((p) => p.id === id),
  };
}

function money2(n: number): string {
  return `$${n.toFixed(2)}`;
}

type Ctx = {
  catalog: Catalog;
  saved: SiteOverrides | null;
  /** Unsaved edits from the control panel, shown live. */
  preview: SiteOverrides | null;
  setPreview: (p: SiteOverrides | null) => void;
};

const SettingsContext = createContext<Ctx | null>(null);

function Provider({ saved, children }: { saved: SiteOverrides | null; children: ReactNode }) {
  const [preview, setPreviewState] = useState<SiteOverrides | null>(null);
  const setPreview = useCallback((p: SiteOverrides | null) => setPreviewState(p), []);
  const catalog = useMemo(() => resolve(preview ?? saved), [preview, saved]);
  const value = useMemo(
    () => ({ catalog, saved, preview, setPreview }),
    [catalog, saved, preview, setPreview]
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

/** Server-rendered with `initial`, then kept live by Convex. */
function Live({ initial, children }: { initial: SiteOverrides | null; children: ReactNode }) {
  const live = useQuery(api.settings.get);
  return <Provider saved={live === undefined ? initial : live}>{children}</Provider>;
}

export function SettingsProvider({
  initial,
  hasBackend,
  children,
}: {
  initial: SiteOverrides | null;
  hasBackend: boolean;
  children: ReactNode;
}) {
  return hasBackend ? (
    <Live initial={initial}>{children}</Live>
  ) : (
    <Provider saved={initial}>{children}</Provider>
  );
}

function useCtx(): Ctx {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useCatalog must be used within SettingsProvider");
  return ctx;
}

export const useCatalog = (): Catalog => useCtx().catalog;
/** What a piece shows where its price goes: the sample price with where the
 *  piece stands, or only the latter. Already translated. */
export function usePrice() {
  const { showPrices } = useCatalog();
  const t = useT();
  return (p: Product) => (showPrices && p.price ? `${t(money(p.price))} · ${t(statusLabel(p))}` : t(statusLabel(p)));
}

export const useSettingsState = () => {
  const { saved, preview, setPreview } = useCtx();
  return { saved, preview, setPreview };
};
