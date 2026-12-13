export const COLORS = {
  burgundy: { name: "burgundy", hex: "#7B1E3A" },
  ivory: { name: "warm ivory", hex: "#F6F1EC" },
  blush: { name: "muted blush", hex: "#F4DDE4" },
  rose: { name: "dusty rose", hex: "#D59AAE" },
  charcoal: { name: "soft charcoal", hex: "#302B2C" },
} as const;
export type ColorId = keyof typeof COLORS;

/** The colors Evelina's mockups show. */
const PHOTOGRAPHED: ColorId[] = ["burgundy", "ivory", "rose"];

/** The sleep mask has also been photographed in charcoal. */
const MASK_COLORS: ColorId[] = [...PHOTOGRAPHED, "charcoal"];

/** The views of a product in each color; the first is the card picture. */
const shots = (id: string, views = ["", "-angle", "-detail", "-plain"], colors = PHOTOGRAPHED) =>
  Object.fromEntries(colors.map((color) => [color, views.map((view) => `/products/${id}/${color}${view}.jpg`)]));

/** The five that lead; everything else branches out from them. */
export const FEATURED = ["no-001", "sleep-mask", "moisturizer", "serum", "travel-case"];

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
  /** Cut-out key in public/vanity (vanity extras have no studio photograph). */
  art?: string;
  /** Color choices; the first is the one photographed. */
  colors?: ColorId[];
  /** photographs of each color; the first is the card picture */
  shots?: Partial<Record<ColorId, string[]>>;
  /** Panel views of a product with no color choice; the first is the card. */
  gallery?: string[];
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
    colors: PHOTOGRAPHED,
    shots: shots("lip-treatment"),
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
    colors: PHOTOGRAPHED,
    shots: shots("moisturizer"),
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
    // only the colors that have been photographed
    colors: MASK_COLORS,
    shots: shots("sleep-mask", ["", "-scene", "-plain"], MASK_COLORS),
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
    colors: PHOTOGRAPHED,
    shots: shots("travel-case", ["", "-scene", "-plain"]),
  },
];


/** The vanity's extra pieces: draft names, prices and lines (placeholders for
 *  Evelina to confirm). Every field is editable from the control panel. */
export type ExtraProduct = Product & { art: string; place: "top" | "deep" | "shelf" | "box" | "table" };


/** Views in the product panel for pieces with full photographs: on marble, the
 *  styled scene where there is one, then on a plain backdrop. */
const PHOTOGRAPHS = ["serum", "eye-cream", "hand-cream", "hand-mirror", "face-roller", "lip-liner", "scrunchies", "sheet-masks", "cheek-balm", "cleanser", "eye-patches", "gua-sha", "face-mist", "beauty-box", "drawer-organizer"];
export const SCENES = ["cleanser", "sheet-masks", "eye-patches", "cheek-balm", "hand-cream", "face-roller", "scrunchies", "hand-mirror", "lip-liner"];
const gallery = (id: string) =>
  PHOTOGRAPHS.includes(id)
    ? [`/products/${id}.jpg`, ...(SCENES.includes(id) ? [`/products/${id}/scene.jpg`] : []), `/products/${id}/plain.jpg`]
    : undefined;

const x = (
  n: number,
  id: string,
  name: string,
  price: number,
  blurb: string,
  detail: string,
  place: ExtraProduct["place"]
): ExtraProduct => ({
  id,
  no: `no. ${String(n).padStart(3, "0")}`,
  name,
  price,
  blurb,
  detail,
  gallery: gallery(id),
  art: id,
  place,
  photo: `/products/${id}.jpg`,
});

const ALL_EXTRAS: ExtraProduct[] = [
  x(5, "cuticle-oil", "cuticle oil", 18, "small, quiet, nightly.", "a small bottle for the last step. one drop per nail, pressed in with a thumb.", "top"),
  x(6, "lip-liner", "soft lip liner", 20, "a quiet edge.", "a creamy pencil in a rosy neutral. defines softly and wears like a balm.", "top"),
  x(7, "cheek-balm", "cream cheek balm", 26, "a little color, blended in.", "a sheer cream for cheeks and lips, pressed on with a fingertip. looks like you, only rested.", "top"),
  x(8, "scrunchies", "silk scrunchie set", 18, "three, in the evening colors.", "mulberry silk scrunchies that hold a loose knot without a crease. for the ritual and for sleep.", "top"),
  x(9, "eye-patches", "cooling eye patches", 26, "ten minutes, lying down.", "cooling patches for tired eyes. a reason to lie still for ten minutes.", "deep"),
  x(10, "sheet-masks", "hydrating sheet masks", 28, "six, for sunday nights.", "six single-use masks, soaked in a light hydrating essence. unscented. twenty minutes, then pat in what's left.", "deep"),
  x(11, "cleanser", "gentle cleanser", 24, "the first step.", "a soft, low-foam cleanser that rinses clean without tightness. unscented.", "shelf"),
  x(12, "serum", "night serum", 44, "very rich. one pump.", "a very rich hydrating serum for under the moisturizer. fragrance-free.", "shelf"),
  x(13, "face-roller", "rose quartz roller", 32, "cool, slow, an easy minute.", "a smooth stone roller. kept cool, rolled up and out while the serum settles.", "box"),
  x(14, "gua-sha", "gua sha stone", 28, "for the last two minutes.", "a smooth, palm-sized stone for a gentle evening massage. includes a short how-to card.", "box"),
  x(15, "face-mist", "rose water mist", 22, "a cool veil, before bed.", "a light mist for the end of the day. one pass, eyes closed.", "table"),
  x(16, "hand-cream", "overnight hand cream", 24, "soft hands by morning.", "a rich, unscented cream for hands and cuticles, worked in as the lights go down.", "table"),
  x(17, "eye-cream", "overnight eye cream", 36, "a little, patted in.", "a cushiony eye cream, patted in with a ring finger. the last thing before the mask.", "table"),
  x(18, "hand-mirror", "hand mirror", 36, "for the back of your head.", "a small, weighty mirror with a cream handle.", "table"),
  // price 0 = not priced yet (shown as "price to come")
  x(19, "beauty-box", "beauty box", 0, "where the little tools live.", "a lidded box for the tools of the last two minutes.", "table"),
  x(20, "drawer-organizer", "drawer organizer", 0, "a place for everything.", "a lined tray with compartments, sized for the vanity drawer.", "deep"),
  x(21, "cotton-towel", "turkish cotton towel", 0, "soft, for the end of the day.", "a soft turkish cotton towel, folded by the cabinet.", "shelf"),
];

/** Only pieces with Evelina's own photographs are on the site. The others keep
 *  their details above; add an id to PHOTOGRAPHS once its pictures arrive. */
export const EXTRAS: ExtraProduct[] = ALL_EXTRAS.filter((p) => PHOTOGRAPHS.includes(p.id));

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
  includes: { qty: number; no?: string; label: string }[];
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

/** Free U.S. shipping applies to orders over this many dollars. */
export const FREE_SHIPPING_OVER = 50;

/** Orders of this many dollars or more come with a complimentary mini compact. */
export const GIFT_OVER = 55;

export const DEFAULT_SITE = {
  siteName: "evéa",
  headlineTop: "the art of",
  headlineAccent: "taking care.",
  heroSub:
    "nighttime beauty maintenance, considered. nothing you don\u2019t need — everything the evening asks for.",
};

export function money(n: number): string {
  if (n === 0) return "price to come";
  return `$${n % 1 === 0 ? n : n.toFixed(2)}`;
}

// Shop tabs. Every product sits in exactly one; "the vanity" is only the objects that hold or reflect.
const SHOP_TABS = [
  { id: "skin", label: "skin", ids: ["cleanser", "serum", "moisturizer", "eye-cream", "eye-patches", "sheet-masks", "face-mist", "face-roller", "gua-sha"] },
  { id: "color", label: "lips + cheeks", ids: ["no-001", "lip-liner", "cheek-balm"] },
  { id: "hands", label: "hands", ids: ["hand-cream", "cuticle-oil"] },
  { id: "sleep", label: "sleep + linens", ids: ["sleep-mask", "scrunchies", "cotton-towel"] },
  { id: "vanity", label: "the vanity", ids: ["beauty-box", "drawer-organizer", "hand-mirror", "travel-case"] },
];
export const CATEGORIES = SHOP_TABS.map((tab) => ({
  ...tab,
  ids: tab.ids.filter((id) => [...PRODUCTS, ...EXTRAS].some((p) => p.id === id)),
}));
