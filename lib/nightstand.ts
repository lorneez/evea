"use client";

import { useSyncExternalStore } from "react";
import { NIGHTSTAND, RITUAL_PIECES, RITUAL_SET_ID } from "@/lib/data";

/** "My night ritual": a selection kept in this browser only. It is not an order
 *  or a reservation, and it holds nothing personal beyond the name a visitor
 *  chooses to give it. */
export type Ritual = { ids: string[]; name: string; saved: boolean };

export const RITUAL_NAME_MAX = 40;
const KEY = "evea:nightstand:v1";
const EMPTY: Ritual = { ids: [], name: "", saved: false };
const ALLOWED = new Set([...RITUAL_PIECES, RITUAL_SET_ID, ...NIGHTSTAND.map((p) => p.id)]);

const listeners = new Set<() => void>();
/** kept when the browser refuses to store */
let memory: string | null = null;

function read(): string | null {
  try {
    return window.localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

function parse(raw: string | null): Ritual {
  if (!raw) return EMPTY;
  try {
    const v = JSON.parse(raw) as Partial<Ritual>;
    const ids = Array.isArray(v.ids) ? [...new Set(v.ids.filter((id) => ALLOWED.has(id)))] : [];
    return { ids, name: typeof v.name === "string" ? v.name.slice(0, RITUAL_NAME_MAX) : "", saved: v.saved === true };
  } catch {
    return EMPTY;
  }
}

function write(next: Ritual) {
  memory = JSON.stringify(next);
  try {
    window.localStorage.setItem(KEY, memory);
  } catch {}
  listeners.forEach((f) => f());
}

function subscribe(f: () => void) {
  listeners.add(f);
  window.addEventListener("storage", f);
  return () => {
    listeners.delete(f);
    window.removeEventListener("storage", f);
  };
}

export function useRitual() {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const ritual = parse(raw);
  return {
    ...ritual,
    has: (id: string) => ritual.ids.includes(id),
    toggle(id: string) {
      const now = parse(read());
      write({ ...now, saved: false, ids: now.ids.includes(id) ? now.ids.filter((x) => x !== id) : [...now.ids, id] });
    },
    rename: (name: string) => write({ ...parse(read()), saved: false, name: name.slice(0, RITUAL_NAME_MAX) }),
    save: () => write({ ...parse(read()), saved: true }),
  };
}
