export type Product = {
  id: string;
  no: string;
  name: string;
  price: number;
  compareAt?: number;
  blurb: string;
  detail: string;
  /** Realistic product photograph (local file). Bundles use `photos` instead. */
  photo?: string;
  /** Bundle flat-lay: rendered as a grid of the member photos. */
  photos?: string[];
  tag?: string;
};

export const PRODUCTS: Product[] = [
  {
    id: "no-001",
    no: "no. 001",
    name: "overnight lip treatment",
    price: 28,
    blurb: "wake to softer lips.",
    detail:
      "a rich overnight treatment that cushions lips while you sleep. unscented, considered, and made to be the first step you never skip.",
    photo: "/products/lip-treatment.jpg",
    tag: "the hero",
  },
  {
    id: "moisturizer",
    no: "no. 002",
    name: "overnight moisturizer",
    price: 38,
    blurb: "barrier care, overnight.",
    detail:
      "a cushiony night cream that supports the skin barrier while you rest. no fragrance, no noise — just the work done quietly.",
    photo: "/products/moisturizer.jpg",
  },
  {
    id: "sleep-mask",
    no: "no. 003",
    name: "signature silk sleep mask",
    price: 48,
    blurb: "total dark, softly.",
    detail:
      "mulberry silk, cut wide, with a strap that stays put. darkness is the cheapest luxury there is — this is the good version of it.",
    photo: "/products/sleep-mask.jpg",
  },
  {
    id: "travel-case",
    no: "no. 004",
    name: "night ritual travel case",
    price: 32,
    blurb: "the ritual, packed.",
    detail:
      "a structured case that holds the whole ritual and keeps it orderly in a suitcase. the routine travels; the standards travel with it.",
    photo: "/products/travel-case.jpg",
  },
];

export const NIGHT_EDIT: Product = {
  id: "night-edit",
  no: "the night edit",
  name: "the night edit",
  price: 128,
  compareAt: 146,
  blurb: "all four pieces, one box.",
  detail:
    "no. 001, no. 002, no. 003 and no. 004 — the whole evening, in one box, with a printed ritual guide.",
  photos: [
    "/products/lip-treatment.jpg",
    "/products/moisturizer.jpg",
    "/products/sleep-mask.jpg",
    "/products/travel-case.jpg",
  ],
  tag: "the collection",
};

/** Static definition. Prices of pieces and the derived numbers (compare-at,
 *  savings, per-piece) are resolved at runtime from the live settings. */
export type CollectionDef = {
  id: string;
  name: string;
  price: number;
  blurb: string;
  /** Product ids included, one of each. */
  pieces: string[];
  /** Free extras, listed after the pieces. */
  extras?: string[];
  note: string;
};

export type Collection = CollectionDef & {
  compareAt: number;
  perPiece: string;
  includes: { qty: number; label: string }[];
};

export const COLLECTIONS: CollectionDef[] = [
  {
    id: "discovery",
    name: "discovery",
    price: 24,
    blurb: "start with the hero.",
    pieces: ["no-001"],
    note: "the smallest way in. try the ritual for a week.",
  },
  {
    id: "signature",
    name: "signature",
    price: 54,
    blurb: "lips + barrier.",
    pieces: ["no-001", "moisturizer"],
    note: "the two pieces that do the nightly work.",
  },
  {
    id: "elevated",
    name: "elevated",
    price: 92,
    blurb: "add the dark.",
    pieces: ["no-001", "moisturizer", "sleep-mask"],
    note: "treatment, barrier, and the sleep itself.",
  },
  {
    id: "night-edit-collection",
    name: "the night edit",
    price: 128,
    blurb: "the whole ritual.",
    pieces: ["no-001", "moisturizer", "sleep-mask", "travel-case"],
    extras: ["printed ritual guide (included free)"],
    note: "everything, in one box. the complete evening.",
  },
];

export const CIRCLE = {
  name: "the circle",
  price: 18,
  blurb: "membership, monthly.",
  includes: [
    "10% off every order",
    "early access to new pieces",
    "the ritual edit, first",
    "$76 in member gifts across the year",
  ],
  note: "cancel anytime. no lock-in, no fine print worth hiding.",
};

export const WELCOME_DISCOUNT = 0.1;
export const WELCOME_CODE = "EVEA10";

export const DEFAULT_SITE = {
  siteName: "evéa",
  headlineTop: "the art of",
  headlineAccent: "taking care.",
  heroSub:
    "nighttime beauty maintenance, considered. nothing you don\u2019t need — everything the evening asks for.",
};

export function money(n: number): string {
  return `$${n % 1 === 0 ? n : n.toFixed(2)}`;
}
