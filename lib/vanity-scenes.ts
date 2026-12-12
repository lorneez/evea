/** Where everything sits on the vanity photographs. All numbers are fractions
 *  of the image, so a sharper image with the same composition needs no change;
 *  a new composition needs its slots re-placed here.
 *  Image sizes come from lib/art.json (written by scripts/prepare-art.swift). */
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

export const OVERVIEW: { focus: Rect; slots: Slot[] } = {
  focus: { x: 0.15, y: 0, w: 0.7, h: 0.96 },
  slots: [
    { id: "beauty-box", x: 0.25, y: 0.514, w: 0.09, h: 0.09, stand: true },
    // the five
    { id: "no-001", x: 0.375, y: 0.516, w: 0.04, h: 0.15, stand: true },
    { id: "sleep-mask", x: 0.455, y: 0.522, w: 0.095, h: 0.09, stand: true },
    { id: "serum", x: 0.54, y: 0.516, w: 0.05, h: 0.18, stand: true },
    { id: "face-mist", x: 0.615, y: 0.516, w: 0.045, h: 0.17, stand: true },
    { id: "eye-patches", x: 0.715, y: 0.52, w: 0.09, h: 0.09, stand: true },
  ],
};

export const SCENES: Record<SceneId, Scene> = {
  top: {
    image: "little-drawer",
    label: "little drawer",
    title: "the little drawer",
    blurb: "the small things you reach for every night.",
    zone: { x: 0.194, y: 0.537, w: 0.185, h: 0.087 },
    focus: { x: 0.04, y: 0.2, w: 0.92, h: 0.6 },
    slots: [
      { id: "lip-liner", x: 0.22, y: 0.37, w: 0.2, h: 0.18, rot: 14 },
      { id: "cuticle-oil", x: 0.51, y: 0.37, w: 0.2, h: 0.17, rot: -8 },
      { id: "eye-cream", x: 0.8, y: 0.37, w: 0.2, h: 0.15 },
      { id: "scrunchies", x: 0.295, y: 0.645, w: 0.33, h: 0.18 },
      { id: "cheek-balm", x: 0.74, y: 0.645, w: 0.3, h: 0.18, rot: -4 },
    ],
  },
  deep: {
    image: "deep-drawer",
    label: "deep drawer",
    title: "the deep drawer",
    blurb: "everything that goes with you, and everything that keeps you warm.",
    zone: { x: 0.194, y: 0.649, w: 0.185, h: 0.105 },
    focus: { x: 0.04, y: 0.22, w: 0.92, h: 0.57 },
    slots: [
      { id: "travel-case", x: 0.2, y: 0.515, w: 0.26, h: 0.4 },
      { id: "night-edit", x: 0.5, y: 0.515, w: 0.27, h: 0.4 },
      { id: "drawer-organizer", x: 0.795, y: 0.36, w: 0.25, h: 0.15 },
      { id: "sheet-masks", x: 0.795, y: 0.63, w: 0.25, h: 0.2 },
    ],
  },
  shelf: {
    image: "cabinet",
    label: "cabinet",
    title: "the cabinet",
    blurb: "linens, and the pieces the ritual is built on.",
    zone: { x: 0.607, y: 0.538, w: 0.188, h: 0.227 },
    focus: { x: 0.04, y: 0.02, w: 0.92, h: 0.72 },
    slots: [
      { id: "hand-mirror", x: 0.45, y: 0.155, w: 0.3, h: 0.14, rot: 90 },
      { id: "moisturizer", x: 0.28, y: 0.432, w: 0.24, h: 0.17, stand: true },
      { id: "cotton-towel", x: 0.57, y: 0.432, w: 0.29, h: 0.14, stand: true },
      { id: "cleanser", x: 0.3, y: 0.7, w: 0.17, h: 0.23, stand: true },
      { id: "hand-cream", x: 0.57, y: 0.7, w: 0.17, h: 0.21, stand: true },
    ],
  },
  box: {
    image: "beauty-box",
    label: "look inside",
    title: "the beauty box",
    blurb: "the little tools for the last two minutes.",
    zone: { x: 0.21, y: 0.513, w: 0.08, h: 0.022 },
    focus: { x: 0.02, y: 0.06, w: 0.96, h: 0.74 },
    slots: [
      { id: "face-roller", x: 0.3, y: 0.6, w: 0.32, h: 0.21, rot: 55 },
      { id: "gua-sha", x: 0.69, y: 0.575, w: 0.27, h: 0.17, rot: -8 },
    ],
  },
};

/** the glass on the vanity photograph, where the light sweeps across.
 *  Update together with a new scene-vanity image. */
export const MIRROR: Rect = { x: 0.412, y: 0.06, w: 0.176, h: 0.404 };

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
