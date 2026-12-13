"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useViewer } from "@/components/viewer";
import { track } from "@/lib/analytics";
import { lineKey, MAX_QTY, parseBag, readBag, subscribeBag, updateBag, type SavedLine } from "@/lib/bag";
import type { ColorId, Product } from "@/lib/data";
import { useCatalog } from "@/lib/settings";

export type BagLine = { key: string; product: Product; color?: ColorId; qty: number };

export { lineKey };

export type MeshMood = "calm" | "warm" | "dusk" | "deep";

type ShopState = {
  lines: BagLine[];
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  addToBag: (product: Product, qty?: number, color?: ColorId) => void;
  removeFromBag: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  /** color chosen per product id (unset = the photographed one) */
  picked: Record<string, ColorId>;
  pick: (id: string, color: ColorId) => void;
  bagCount: number;
  subtotal: number;
  discount: number;
  total: number;
  email: string | null;
  signedUp: boolean;
  justAdded: string | null;
  /** Ambient mood the mesh background + interactive moments respond to. Front-end only. */
  mood: MeshMood;
  setMood: (mood: MeshMood) => void;
};

/** Saved lines with their current product; ids no longer in the catalog are left out. */
export function resolveLines(saved: SavedLine[], byId: (id: string) => Product | undefined): BagLine[] {
  return saved.flatMap(({ id, color, qty }) => {
    const product = byId(id);
    if (!product) return [];
    const shade = product.colors && (color && product.colors.includes(color) ? color : product.colors[0]);
    return [{ key: lineKey(id, color), product, color: shade, qty }];
  });
}

const ShopContext = createContext<ShopState | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const { discountPct, byId } = useCatalog();
  // saved in this browser; empty on the server and during hydration
  const raw = useSyncExternalStore(subscribeBag, readBag, () => null);
  const { lines: saved, picked } = useMemo(() => parseBag(raw), [raw]);
  const lines = useMemo(() => resolveLines(saved, byId), [saved, byId]);
  const [bagOpen, setBagOpen] = useState(false);
  const viewer = useViewer();
  const email = viewer?.email ?? null;
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const [mood, setMood] = useState<MeshMood>("calm");
  const pick = useCallback(
    (id: string, color: ColorId) => updateBag((bag) => ({ ...bag, picked: { ...bag.picked, [id]: color } })),
    []
  );

  const addToBag = useCallback((product: Product, qty = 1, shade?: ColorId) => {
    const color = product.colors && (shade ?? picked[product.id] ?? product.colors[0]);
    const key = lineKey(product.id, color);
    updateBag((bag) => ({
      ...bag,
      lines: bag.lines.some((l) => lineKey(l.id, l.color) === key)
        ? bag.lines.map((l) => (lineKey(l.id, l.color) === key ? { ...l, qty: Math.min(l.qty + qty, MAX_QTY) } : l))
        : [...bag.lines, { id: product.id, color, qty }],
    }));
    track("add_to_bag", product.id);
    setJustAdded(product.id);
    window.setTimeout(() => setJustAdded((cur) => (cur === product.id ? null : cur)), 1600);
  }, [picked]);

  const setQty = useCallback((key: string, qty: number) => {
    updateBag((bag) => ({
      ...bag,
      lines:
        qty <= 0
          ? bag.lines.filter((l) => lineKey(l.id, l.color) !== key)
          : bag.lines.map((l) => (lineKey(l.id, l.color) === key ? { ...l, qty: Math.min(qty, MAX_QTY) } : l)),
    }));
  }, []);

  const removeFromBag = useCallback((key: string) => {
    track("remove_from_bag", key.split(":")[0]);
    setQty(key, 0);
  }, [setQty]);

  const bagCount = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines]);
  const subtotal = useMemo(
    () => lines.reduce((s, l) => s + l.qty * l.product.price, 0),
    [lines]
  );
  const discount = useMemo(
    () => (viewer ? Math.round(subtotal * discountPct) / 100 : 0),
    [viewer, subtotal, discountPct]
  );
  const total = subtotal - discount;

  const value: ShopState = {
    lines,
    bagOpen,
    setBagOpen,
    addToBag,
    removeFromBag,
    setQty,
    picked,
    pick,
    bagCount,
    subtotal,
    discount,
    total,
    email,
    signedUp: viewer !== null,
    justAdded,
    mood,
    setMood,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopState {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used within ShopProvider");
  return ctx;
}
