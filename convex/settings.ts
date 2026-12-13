import { ConvexError, v } from "convex/values";
import { mutation, query, type MutationCtx } from "./_generated/server";
import { siteSettingsFields } from "./schema";

const PRODUCT_IDS = ["no-001", "moisturizer", "sleep-mask", "travel-case",
  "cuticle-oil", "lip-liner", "cheek-balm", "scrunchies", "eye-patches", "sheet-masks", "cleanser", "serum",
  "face-roller", "gua-sha", "face-mist", "hand-cream", "eye-cream", "hand-mirror",
  "beauty-box", "drawer-organizer", "cotton-towel", "robe",
];
/** not priced yet: 0 is accepted and shown as "price to come" */
const UNPRICED_IDS = ["beauty-box", "drawer-organizer", "cotton-towel", "robe"];
const COLLECTION_IDS = ["discovery", "signature", "elevated", "night-edit-collection"];

const settingsReturn = v.union(v.null(), v.object(siteSettingsFields));

function passcodeOk(given: string): boolean {
  const expected = process.env.PANEL_PASSCODE;
  if (!expected || given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < given.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

function text(label: string, value: string | undefined, max: number): string | undefined {
  if (value === undefined) return undefined;
  const t = value.trim();
  if (!t) throw new ConvexError(`${label} can't be empty`);
  if (t.length > max) throw new ConvexError(`${label} is too long (max ${max})`);
  return t;
}

function money(label: string, n: number): number {
  if (!Number.isFinite(n) || n < 1 || n > 9999) {
    throw new ConvexError(`${label} must be between $1 and $9999`);
  }
  return Math.round(n * 100) / 100;
}

async function current(ctx: Pick<MutationCtx, "db">) {
  return ctx.db
    .query("siteSettings")
    .withIndex("by_key", (q) => q.eq("key", "site"))
    .unique();
}

/** What the site renders from. Nothing secret lives here. */
export const get = query({
  args: {},
  returns: settingsReturn,
  handler: async (ctx) => {
    const row = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "site"))
      .unique();
    if (!row) return null;
    const { _id, _creationTime, key, ...fields } = row;
    void _id; void _creationTime; void key;
    return fields;
  },
});

/** Lets the panel check the passcode before showing its editor. */
export const checkPasscode = query({
  args: { passcode: v.string() },
  returns: v.boolean(),
  handler: async (_ctx, { passcode }) => passcodeOk(passcode),
});

export const save = mutation({
  args: { passcode: v.string(), settings: v.object(siteSettingsFields) },
  returns: v.null(),
  handler: async (ctx, { passcode, settings }) => {
    if (!passcodeOk(passcode)) throw new ConvexError("wrong passcode");

    const next = {
      siteName: text("site name", settings.siteName, 24),
      headlineTop: text("headline", settings.headlineTop, 40),
      headlineAccent: text("headline accent", settings.headlineAccent, 40),
      heroSub: text("intro line", settings.heroSub, 200),
      discountCode: text("discount code", settings.discountCode, 20)?.toUpperCase(),
      discountPct:
        settings.discountPct === undefined
          ? undefined
          : Math.min(90, Math.max(0, Math.round(settings.discountPct))),
      showPrices: settings.showPrices,
      products: settings.products?.map((p) => {
        if (!PRODUCT_IDS.includes(p.id)) throw new ConvexError("unknown product");
        return {
          id: p.id,
          name: text("product name", p.name, 60)!,
          blurb: text("product blurb", p.blurb, 120)!,
          price: p.price === 0 && UNPRICED_IDS.includes(p.id) ? 0 : money("price", p.price),
        };
      }),
      collections: settings.collections?.map((c) => {
        if (!COLLECTION_IDS.includes(c.id)) throw new ConvexError("unknown collection");
        return { id: c.id, price: money("price", c.price) };
      }),
    };

    const row = await current(ctx);
    if (row) await ctx.db.replace(row._id, { key: "site", ...next });
    else await ctx.db.insert("siteSettings", { key: "site", ...next });
    return null;
  },
});

export const reset = mutation({
  args: { passcode: v.string() },
  returns: v.null(),
  handler: async (ctx, { passcode }) => {
    if (!passcodeOk(passcode)) throw new ConvexError("wrong passcode");
    const row = await current(ctx);
    if (row) await ctx.db.delete(row._id);
    return null;
  },
});
