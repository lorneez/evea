/** Where everything sits on the vanity photographs. All numbers are fractions
 *  of the image, so a sharper image with the same composition needs no change;
 *  a new composition needs its slots re-placed here.
 *  Image sizes come from lib/art.json (written by scripts/prepare-art.swift). */
import { EXTRAS, NIGHTSTAND, PRODUCTS } from "@/lib/data";

export type SceneId = "top" | "deep" | "shelf" | "box";

export type Slot = {
  id: string;
  /** centre x; y is the centre, or the bottom edge when `stand` */
  x: number;
  y: number;
  /** the box the product is fitted inside */
  w: number;
  h: number;
  rot?: number;
  /** stands on a surface */
  stand?: boolean;
};

export type Rect = { x: number; y: number; w: number; h: number };

export type Scene = {
  image: "little-drawer" | "deep-drawer" | "cabinet" | "beauty-box";
  label: string;
  title: string;
  blurb: string;
  /** hotspot on the vanity photograph */
  zone: Rect;
  /** part of the close-up shown full-width on phones */
  focus: Rect;
  slots: Slot[];
};

const PLACES: { focus: Rect; slots: Slot[] } = {
  focus: { x: 0.14, y: 0, w: 0.805, h: 0.96 },
  slots: [
    { id: "beauty-box", x: 0.25, y: 0.514, w: 0.09, h: 0.09, stand: true },
    // the five
    { id: "no-001", x: 0.375, y: 0.516, w: 0.04, h: 0.15, stand: true },
    { id: "sleep-mask", x: 0.455, y: 0.522, w: 0.095, h: 0.09, stand: true },
    { id: "serum", x: 0.54, y: 0.516, w: 0.05, h: 0.18, stand: true },
    { id: "face-mist", x: 0.615, y: 0.516, w: 0.045, h: 0.17, stand: true },
    { id: "eye-patches", x: 0.7, y: 0.52, w: 0.085, h: 0.09, stand: true },
    { id: "evening-candle", x: 0.775, y: 0.518, w: 0.055, h: 0.11, stand: true },
    // hung on the wall beside the cabinet
    { id: "robe", x: 0.878, y: 0.42, w: 0.12, h: 0.46 },
  ],
};

const ROOMS: Record<SceneId, Scene> = {
  top: {
    image: "little-drawer",
    label: "little drawer",
    title: "the little drawer",
    blurb: "the small things you reach for every night.",
    zone: { x: 0.194, y: 0.537, w: 0.185, h: 0.087 },
    focus: { x: 0.05, y: 0.08, w: 0.9, h: 0.72 },
    slots: [
      { id: "lip-liner", x: 0.262, y: 0.29, w: 0.19, h: 0.16 },
      { id: "night-journal", x: 0.5, y: 0.29, w: 0.17, h: 0.2 },
      { id: "eye-cream", x: 0.735, y: 0.29, w: 0.17, h: 0.16 },
      { id: "scrunchies", x: 0.305, y: 0.62, w: 0.28, h: 0.26 },
      { id: "cheek-balm", x: 0.695, y: 0.62, w: 0.24, h: 0.26 },
    ],
  },
  deep: {
    image: "deep-drawer",
    label: "deep drawer",
    title: "the deep drawer",
    blurb: "everything that goes with you, and everything that keeps you warm.",
    zone: { x: 0.194, y: 0.649, w: 0.185, h: 0.105 },
    focus: { x: 0.08, y: 0, w: 0.84, h: 1 },
    slots: [
      { id: "travel-case", x: 0.268, y: 0.5, w: 0.16, h: 0.38 },
      { id: "night-edit", x: 0.459, y: 0.5, w: 0.16, h: 0.38 },
      { id: "drawer-organizer", x: 0.648, y: 0.345, w: 0.17, h: 0.18 },
      { id: "sheet-masks", x: 0.68, y: 0.61, w: 0.19, h: 0.21 },
    ],
  },
  shelf: {
    image: "cabinet",
    label: "cabinet",
    title: "the cabinet",
    blurb: "linens, and the pieces the ritual is built on.",
    zone: { x: 0.607, y: 0.538, w: 0.188, h: 0.227 },
    focus: { x: 0.12, y: 0, w: 0.76, h: 0.86 },
    slots: [
      { id: "hand-mirror", x: 0.3, y: 0.188, w: 0.14, h: 0.145, stand: true },
      { id: "moisturizer", x: 0.39, y: 0.452, w: 0.16, h: 0.15, stand: true },
      { id: "night-ritual-set", x: 0.585, y: 0.452, w: 0.19, h: 0.17, stand: true },
      { id: "cleanser", x: 0.39, y: 0.705, w: 0.14, h: 0.21, stand: true },
      { id: "hand-cream", x: 0.575, y: 0.705, w: 0.14, h: 0.21, stand: true },
    ],
  },
  box: {
    image: "beauty-box",
    label: "look inside",
    title: "the beauty box",
    blurb: "the little tools for the last two minutes.",
    zone: { x: 0.224, y: 0.501, w: 0.08, h: 0.022 },
    focus: { x: 0.08, y: 0.05, w: 0.84, h: 0.9 },
    slots: [
      { id: "face-roller", x: 0.388, y: 0.635, w: 0.18, h: 0.17, rot: 40 },
      { id: "gua-sha", x: 0.6, y: 0.675, w: 0.17, h: 0.15, rot: -8 },
    ],
  },
};

// a place is only kept for a piece the site still shows
const shown = new Set([...PRODUCTS, ...EXTRAS, ...NIGHTSTAND].map((p) => p.id).concat("night-edit"));
const stocked = <T extends { slots: Slot[] }>(room: T): T => ({ ...room, slots: room.slots.filter((s) => shown.has(s.id)) });

export const OVERVIEW = stocked(PLACES);
export const SCENES = Object.fromEntries(
  Object.entries(ROOMS).map(([id, room]) => [id, stocked(room)])
) as Record<SceneId, Scene>;
export const SCENE_IDS = Object.keys(SCENES) as SceneId[];

/** A stable direction for each product's beam, in degrees from vertical.
 *  Derived from the id, so server and client always agree. */
export function beamAngle(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  h >>>= 0;
  const magnitude = 9 + ((h >>> 3) % 27);
  return h & 4 ? magnitude : -magnitude;
}
