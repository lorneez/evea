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

export type Collection = {
  id: string;
  name: string;
  price: number;
  compareAt: number;
  perPiece: string;
  blurb: string;
  includes: { qty: number; label: string }[];
  note: string;
};

export const COLLECTIONS: Collection[] = [
  {
    id: "discovery",
    name: "discovery",
    price: 24,
    compareAt: 28,
    perPiece: "$24 for one piece",
    blurb: "start with the hero.",
    includes: [{ qty: 1, label: "no. 001 overnight lip treatment" }],
    note: "the smallest way in. try the ritual for a week.",
  },
  {
    id: "signature",
    name: "signature",
    price: 54,
    compareAt: 66,
    perPiece: "$27.00 per piece",
    blurb: "lips + barrier.",
    includes: [
      { qty: 1, label: "no. 001 overnight lip treatment" },
      { qty: 1, label: "no. 002 overnight moisturizer" },
    ],
    note: "the two pieces that do the nightly work.",
  },
  {
    id: "elevated",
    name: "elevated",
    price: 92,
    compareAt: 114,
    perPiece: "$30.67 per piece",
    blurb: "add the dark.",
    includes: [
      { qty: 1, label: "no. 001 overnight lip treatment" },
      { qty: 1, label: "no. 002 overnight moisturizer" },
      { qty: 1, label: "no. 003 signature silk sleep mask" },
    ],
    note: "treatment, barrier, and the sleep itself.",
  },
  {
    id: "night-edit-collection",
    name: "the night edit",
    price: 128,
    compareAt: 146,
    perPiece: "$32.00 per piece",
    blurb: "the whole ritual.",
    includes: [
      { qty: 1, label: "no. 001 overnight lip treatment" },
      { qty: 1, label: "no. 002 overnight moisturizer" },
      { qty: 1, label: "no. 003 signature silk sleep mask" },
      { qty: 1, label: "no. 004 night ritual travel case" },
      { qty: 1, label: "printed ritual guide (included free)" },
    ],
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

export function money(n: number): string {
  return `$${n % 1 === 0 ? n : n.toFixed(2)}`;
}

export function savings(c: Collection): { dollars: number; pct: number } {
  const dollars = c.compareAt - c.price;
  return { dollars, pct: Math.round((dollars / c.compareAt) * 100) };
}
