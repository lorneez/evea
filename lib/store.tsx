"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ColorId, Product } from "@/lib/data";
import { useCatalog } from "@/lib/settings";

export type BagLine = { key: string; product: Product; color?: ColorId; qty: number };

export const lineKey = (id: string, color?: ColorId) => (color ? `${id}:${color}` : id);

export type MeshMood = "calm" | "warm" | "dusk" | "deep";

type ShopState = {
  lines: BagLine[];
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  addToBag: (product: Product, qty?: number) => void;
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
  signup: (email: string) => { ok: boolean; error?: string };
  signOut: () => void;
  justAdded: string | null;
  /** Ambient mood the mesh background + interactive moments respond to. Front-end only. */
  mood: MeshMood;
  setMood: (mood: MeshMood) => void;
};

const ShopContext = createContext<ShopState | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const { discountPct } = useCatalog();
  const [lines, setLines] = useState<BagLine[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const [mood, setMood] = useState<MeshMood>("calm");
  const [picked, setPicked] = useState<Record<string, ColorId>>({});
  const pick = useCallback((id: string, color: ColorId) => setPicked((p) => ({ ...p, [id]: color })), []);

  const addToBag = useCallback((product: Product, qty = 1) => {
    const color = product.colors && (picked[product.id] ?? product.colors[0]);
    const key = lineKey(product.id, color);
    setLines((prev) =>
      prev.some((l) => l.key === key)
        ? prev.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l))
        : [...prev, { key, product, color, qty }]
    );
    setJustAdded(product.id);
    window.setTimeout(() => setJustAdded((cur) => (cur === product.id ? null : cur)), 1600);
  }, [picked]);

  const removeFromBag = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, qty } : l))
    );
  }, []);

  const signup = useCallback((raw: string) => {
    const value = raw.trim().toLowerCase();
    if (!value) return { ok: false, error: `add your email to claim ${discountPct}% off` };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      return { ok: false, error: "that email doesn't look quite right — try again" };
    }
    // Simulated only: no backend, no network calls. The account is the email.
    setEmail(value);
    return { ok: true };
  }, [discountPct]);

  const signOut = useCallback(() => setEmail(null), []);

  const bagCount = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines]);
  const subtotal = useMemo(
    () => lines.reduce((s, l) => s + l.qty * l.product.price, 0),
    [lines]
  );
  const discount = useMemo(
    () => (email ? Math.round(subtotal * discountPct) / 100 : 0),
    [email, subtotal, discountPct]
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
    signedUp: email !== null,
    signup,
    signOut,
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
