/** Where a piece stands. Nothing is "available" until it is verified, in stock
 *  and connected to a real checkout and fulfillment. */
export type Availability = "concept" | "coming-soon" | "available" | "sold-out";

/** No payment or fulfillment is connected yet. */
export const CHECKOUT_CONNECTED = false;
/** No price is approved yet, so none is shown. The numbers below stay as
 *  placeholders (the control panel still edits them); see lib/draft-prices.ts. */
export const SHOW_PRICES: boolean = false;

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

/** Some pieces have also been photographed in charcoal. */
const FOUR_COLORS: ColorId[] = [...PHOTOGRAPHED, "charcoal"];

/** The views of a product in each color: on her marble (the card), styled, plain. */
const shots = (id: string, colors: ColorId[] = PHOTOGRAPHED) =>
  Object.fromEntries(colors.map((color) => [color, ["", "-scene", "-plain"].map((view) => `/products/${id}/${color}${view}.jpg`)]));
const files = (id: string, ...names: string[]) => names.map((name) => `/products/${id}/${name}.jpg`);

/** The night cream and lip serum lead with her newest, ivory pictures. */
const IVORY_FIRST: ColorId[] = ["ivory", "burgundy", "rose", "charcoal"];
const SET_COLORS: ColorId[] = ["ivory", "burgundy", "blush", "rose", "charcoal"];
const BOX_COLORS: ColorId[] = ["burgundy", "ivory", "blush", "rose", "charcoal"];

/** The first collection: three pieces, and the box that holds them. */
export const RITUAL_PIECES = ["sleep-mask", "evening-candle", "night-journal"];
export const RITUAL_SET_ID = "night-ritual-set";
export const inNightRitual = (id: string) => id === RITUAL_SET_ID || RITUAL_PIECES.includes(id);

export type Product = {
  id: string;
  no: string;
  name: string;
  price: number;
  availability: Availability;
  compareAt?: number;
  blurb: string;
  detail: string;
  /** what still has to be confirmed about this piece */
  note?: string;
  /** false: the colors have pictures only, no cut-outs for the vanity */
  cutouts?: false;
  /** its picture would lose the edges in a wide frame: show it square */
  square?: true;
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
    availability: "concept",
    no: "no. 001",
    name: "overnight lip serum",
    price: 28,
    blurb: "a little finishing touch, for the moments in between.",
    detail: "a small, lovely last step for the evening.",
    note: "formula, ingredients and size are not decided.",
    photo: "/products/lip-treatment/ivory-night.jpg",
    colors: IVORY_FIRST,
    shots: {
      ...shots("lip-treatment", IVORY_FIRST),
      ivory: files("lip-treatment", "ivory-night", "ivory", "ivory-night-scene"),
      burgundy: files("lip-treatment", "burgundy", "burgundy-night-scene", "burgundy-plain"),
    },
  },
  {
    id: "moisturizer",
    availability: "concept",
    no: "no. 002",
    name: "night cream",
    price: 38,
    blurb: "the final gesture of your evening beauty ritual.",
    detail: "a little jar for the end of the day.",
    note: "formula, ingredients and size are not decided.",
    photo: "/products/moisturizer/ivory-night.jpg",
    colors: IVORY_FIRST,
    shots: {
      ...shots("moisturizer", IVORY_FIRST),
      ivory: files("moisturizer", "ivory-night", "ivory", "ivory-open-scene", "ivory-rose-scene"),
    },
  },
  {
    id: "sleep-mask",
    availability: "coming-soon",
    no: "no. 003",
    name: "silk sleep mask",
    price: 48,
    blurb: "the last thing you reach for before the lights go out.",
    detail: "an intimate little luxury for the quietest part of your day. the signature evéa detail is shown as a design preview.",
    note: "fiber, fit and final details are still being confirmed.",
    photo: "/products/sleep-mask.jpg",
    // only the colors that have been photographed
    colors: FOUR_COLORS,
    shots: {
      ...shots("sleep-mask", FOUR_COLORS),
      burgundy: files("sleep-mask", "burgundy", "burgundy-night-scene", "burgundy-plain"),
      ivory: files("sleep-mask", "ivory", "ivory-night-scene", "ivory-plain"),
    },
  },
  {
    id: "travel-case",
    availability: "concept",
    no: "no. 004",
    name: "night ritual travel case",
    price: 32,
    blurb: "the ritual, packed.",
    detail:
      "a structured case that holds the whole ritual and keeps it orderly in a suitcase. the routine travels; the standards travel with it.",
    photo: "/products/travel-case.jpg",
    colors: PHOTOGRAPHED,
    shots: shots("travel-case"),
  },
];


/** The vanity's extra pieces: draft names, prices and lines (placeholders for
 *  Evelina to confirm). Every field is editable from the control panel. */
export type ExtraProduct = Product & { art: string; place: "top" | "deep" | "shelf" | "box" | "table" };


/** Views in the product panel for pieces with full photographs: on marble, the
 *  styled scene where there is one, then on a plain backdrop. */
const PHOTOGRAPHS = ["robe", "serum", "eye-cream", "hand-cream", "hand-mirror", "face-roller", "lip-liner", "scrunchies", "sheet-masks", "cheek-balm", "cleanser", "eye-patches", "gua-sha", "face-mist", "beauty-box", "drawer-organizer"];
export const SCENES = ["cleanser", "sheet-masks", "eye-patches", "cheek-balm", "hand-cream", "face-roller", "scrunchies", "hand-mirror", "lip-liner"];
/** pieces whose further views are not the usual scene and plain pair */
const GALLERIES: Record<string, string[]> = {
  "face-mist": ["/products/face-mist/night.jpg", "/products/face-mist/marble.jpg", "/products/face-mist/scene.jpg"],
  robe: ["/products/robe.jpg", "/products/robe/scene.jpg"],
};
const gallery = (id: string) =>
  GALLERIES[id] ??
  (PHOTOGRAPHS.includes(id)
    ? [`/products/${id}.jpg`, ...(SCENES.includes(id) ? [`/products/${id}/scene.jpg`] : []), `/products/${id}/plain.jpg`]
    : undefined);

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
  availability: "concept",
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
  x(8, "scrunchies", "scrunchie set", 18, "three, in the evening colors.", "soft scrunchies that hold a loose knot without a crease. for the ritual and for sleep.", "top"),
  x(9, "eye-patches", "cooling eye patches", 26, "ten minutes, lying down.", "cooling patches for tired eyes. a reason to lie still for ten minutes.", "deep"),
  x(10, "sheet-masks", "hydrating sheet masks", 28, "six, for sunday nights.", "six single-use masks, soaked in a light hydrating essence. unscented. twenty minutes, then pat in what's left.", "deep"),
  x(11, "cleanser", "gentle cleanser", 24, "the first step.", "a soft, low-foam cleanser that rinses clean without tightness. unscented.", "shelf"),
  x(12, "serum", "night serum", 44, "very rich. one pump.", "a very rich hydrating serum for under the moisturizer. fragrance-free.", "shelf"),
  x(13, "face-roller", "rose quartz roller", 32, "cool, slow, an easy minute.", "a smooth stone roller. kept cool, rolled up and out while the serum settles.", "box"),
  x(14, "gua-sha", "gua sha stone", 28, "for the last two minutes.", "a smooth, palm-sized stone for a gentle evening massage. includes a short how-to card.", "box"),
  x(15, "face-mist", "rose water mist", 22, "a moment of freshness, whenever the day calls for it.", "a cool veil for the end of the day. one pass, eyes closed.", "table"),
  x(16, "hand-cream", "overnight hand cream", 24, "soft hands by morning.", "a rich, unscented cream for hands and cuticles, worked in as the lights go down.", "table"),
  x(17, "eye-cream", "overnight eye cream", 36, "a little, patted in.", "a cushiony eye cream, patted in with a ring finger. the last thing before the mask.", "table"),
  x(18, "hand-mirror", "hand mirror", 36, "for the back of your head.", "a small, weighty mirror with a cream handle.", "table"),
  // price 0 = not priced yet (shown as "price to come")
  x(19, "beauty-box", "beauty box", 0, "where the little things live.", "a lidded, lined box of small compartments for the pieces you love to reach for.", "table"),
  x(20, "drawer-organizer", "drawer organizer", 0, "a place for the things you love to reach for.", "a lined drawer with compartments, for the top of the vanity or inside it.", "deep"),
  x(22, "robe", "evéa robe", 0, "for the lovely hours spent entirely at home.", "a deep burgundy robe with ivory piping, as pictured. fabric and sizing are not decided.", "table"),
  x(21, "cotton-towel", "turkish cotton towel", 0, "soft, for the end of the day.", "a soft turkish cotton towel, folded by the cabinet.", "shelf"),
];

/** Only pieces with Evelina's own photographs are on the site. The others keep
 *  their details above; add an id to PHOTOGRAPHS once its pictures arrive. */
const BY_COLOR: Record<string, Partial<ExtraProduct>> = {
  "face-mist": { photo: "/products/face-mist/night.jpg" },
  "beauty-box": {
    colors: BOX_COLORS,
    shots: {
      ...Object.fromEntries(BOX_COLORS.map((color) => [color, files("beauty-box", color)])),
      burgundy: files("beauty-box", "burgundy", "gift-scene"),
    },
    photo: "/products/beauty-box/burgundy.jpg",
    gallery: undefined,
    cutouts: false,
  },
  "drawer-organizer": {
    // the other three colors have only a small strip picture: see colors-scene
    colors: ["ivory", "burgundy"],
    shots: {
      ivory: files("drawer-organizer", "ivory", "colors-scene"),
      burgundy: files("drawer-organizer", "burgundy", "colors-scene"),
    },
    photo: "/products/drawer-organizer/ivory.jpg",
    gallery: undefined,
    cutouts: false,
  },
};

export const EXTRAS: ExtraProduct[] = ALL_EXTRAS.filter((p) => PHOTOGRAPHS.includes(p.id)).map((p) => ({ ...p, ...BY_COLOR[p.id] }));

/** The new pieces of the first collection (the sleep mask is in PRODUCTS).
 *  Price 0: the proposed targets are drafts, in lib/draft-prices.ts. */
export const NIGHTSTAND: Product[] = [
  {
    id: "evening-candle",
    availability: "coming-soon",
    no: "the night ritual",
    name: "evening candle",
    price: 0,
    blurb: "a little warmth for the hours that are yours.",
    detail: "the small ceremony of lighting a candle and letting the day come to a close.",
    note: "scent, wax, size and safety testing are not decided.",
    photo: "/products/evening-candle.jpg",
  },
  {
    id: "night-journal",
    availability: "coming-soon",
    no: "the night ritual",
    name: "night journal",
    price: 0,
    blurb: "a page just for you.",
    detail: "for the thoughts you want to keep, and the ones you are ready to leave behind. a few pages, a little quiet, a moment to yourself.",
    note: "a crocodile-pattern embossed cover is the design intention (not exotic leather). material, paper and size are not confirmed.",
    photo: "/products/night-journal.jpg",
  },
  {
    id: RITUAL_SET_ID,
    availability: "coming-soon",
    no: "the night ritual",
    name: "the complete night ritual",
    price: 0,
    blurb: "everything for a more considered evening.",
    detail:
      "the silk sleep mask, the evening candle and the night journal, brought together in one signature evéa box. a thoughtful gift for someone you love, including yourself.",
    note: "a packaging design. the box holds the three pieces and nothing else.",
    photo: `/products/${RITUAL_SET_ID}/ivory.jpg`,
    art: RITUAL_SET_ID,
    cutouts: false,
    colors: SET_COLORS,
    shots: {
      ...Object.fromEntries(SET_COLORS.map((color) => [color, files(RITUAL_SET_ID, color)])),
      ivory: files(RITUAL_SET_ID, "ivory", "ivory-closed-scene"),
      burgundy: files(RITUAL_SET_ID, "burgundy", "burgundy-open-scene"),
    },
    square: true,
  },
];

export const NIGHT_EDIT: Product = {
  id: "night-edit",
  availability: "concept",
  no: "the night edit",
  name: "the night edit",
  price: 128,
  compareAt: 146,
  blurb: "all four pieces, one box.",
  detail:
    "no. 001, no. 002, no. 003 and no. 004 — the whole evening, in one box, with a printed ritual guide.",
  photos: [
    "/products/lip-treatment/ivory-night.jpg",
    "/products/moisturizer/ivory-night.jpg",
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
  heroSub: "when the day belongs to everyone else, let the evening belong to you. thoughtfully chosen pieces for the moments just before sleep.",
};

const STATUS: Record<Availability, string> = {
  concept: "in development",
  "coming-soon": "coming soon",
  available: "available",
  "sold-out": "sold out",
};

export const isPurchasable = (p: Product) => CHECKOUT_CONNECTED && p.availability === "available";

/** What stands where a price would: the price once approved, else the status. */
export const priceLabel = (p: Product) => (SHOW_PRICES ? money(p.price) : STATUS[p.availability]);
export const statusLabel = (p: Product) => STATUS[p.availability];

export function money(n: number): string {
  if (n === 0) return "price to come";
  return `$${n % 1 === 0 ? n : n.toFixed(2)}`;
}

// Shop tabs. Every product sits in exactly one; "the vanity" is only the objects that hold or reflect.
const SHOP_TABS = [
  { id: "skin", label: "skin", ids: ["cleanser", "serum", "moisturizer", "eye-cream", "eye-patches", "sheet-masks", "face-mist", "face-roller", "gua-sha"] },
  { id: "color", label: "lips + cheeks", ids: ["no-001", "lip-liner", "cheek-balm"] },
  { id: "hands", label: "hands", ids: ["hand-cream", "cuticle-oil"] },
  { id: "sleep", label: "sleep + linens", ids: ["sleep-mask", "robe", "scrunchies", "cotton-towel"] },
  { id: "vanity", label: "the vanity", ids: ["beauty-box", "drawer-organizer", "hand-mirror", "travel-case"] },
];
export const CATEGORIES = SHOP_TABS.map((tab) => ({
  ...tab,
  // the first collection has its own place above the tabs
  ids: tab.ids.filter((id) => !RITUAL_PIECES.includes(id) && [...PRODUCTS, ...EXTRAS].some((p) => p.id === id)),
}));

/** Styled pictures of pieces still to come, shown on the home page. */
export const HOME_IN_DEVELOPMENT = ["no-001", "moisturizer", "face-mist", "drawer-organizer", "robe", "beauty-box"];
