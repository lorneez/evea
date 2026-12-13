/** What a bag is made of, and how it is kept: in this browser (localStorage)
 *  and in share links. Only product id, color and quantity are ever stored;
 *  names and prices are resolved from the live catalog. */
import { COLORS, type ColorId } from "@/lib/data";

export type SavedLine = { id: string; color?: ColorId; qty: number };
export type SavedBag = { lines: SavedLine[]; picked: Record<string, ColorId> };

export const MAX_QTY = 99;
const MAX_LINES = 60;
const STORAGE_KEY = "evea:bag:v1";
export const SHARE_PARAM = "v";

export const lineKey = (id: string, color?: ColorId) => (color ? `${id}:${color}` : id);

const isColor = (c: unknown): c is ColorId => typeof c === "string" && Object.hasOwn(COLORS, c);

/** Anything read from storage or a link is untrusted: keep only well-formed lines. */
function clean(lines: unknown): SavedLine[] {
  if (!Array.isArray(lines)) return [];
  const out = new Map<string, SavedLine>();
  for (const l of lines.slice(0, MAX_LINES)) {
    const { id, color, qty } = (l ?? {}) as Record<string, unknown>;
    if (typeof id !== "string" || !/^[a-z0-9-]{1,48}$/.test(id)) continue;
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1) continue;
    const c = isColor(color) ? color : undefined;
    out.set(lineKey(id, c), { id, color: c, qty: Math.min(qty, MAX_QTY) });
  }
  return [...out.values()];
}

export function parseBag(raw: string | null): SavedBag {
  try {
    const data = JSON.parse(raw ?? "") as { lines?: unknown; picked?: unknown };
    const picked = Object.entries((data.picked ?? {}) as Record<string, unknown>);
    return {
      lines: clean(data.lines),
      picked: Object.fromEntries(picked.filter((e): e is [string, ColorId] => isColor(e[1]))),
    };
  } catch {
    return { lines: [], picked: {} };
  }
}

// ---- storage, as an external store (useSyncExternalStore) ----

/** set only when the browser refuses storage: the bag then lasts until reload */
let memory: string | null = null;
const listeners = new Set<() => void>();

export function readBag(): string | null {
  if (memory !== null) return memory;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function updateBag(change: (bag: SavedBag) => SavedBag) {
  const raw = JSON.stringify(change(parseBag(readBag())));
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
    memory = null;
  } catch {
    memory = raw;
  }
  listeners.forEach((l) => l());
}

export function subscribeBag(listener: () => void) {
  listeners.add(listener);
  // another tab changed the bag
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// ---- share links: ?v=no-001.sleep-mask~rose.serum~2 ----

export function encodeShare(lines: SavedLine[]): string {
  return lines
    .map((l) => [l.id, l.color, l.qty > 1 ? l.qty : undefined].filter(Boolean).join("~"))
    .join(".");
}

export function decodeShare(value: string): SavedLine[] {
  return clean(
    value.split(".").map((part) => {
      const [id, ...rest] = part.split("~");
      const qty = rest.find((r) => /^\d+$/.test(r));
      return { id, color: rest.find(isColor), qty: qty ? Number(qty) : 1 };
    })
  );
}
