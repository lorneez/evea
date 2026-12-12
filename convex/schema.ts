import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const productOverride = v.object({
  id: v.string(),
  name: v.string(),
  price: v.number(),
  blurb: v.string(),
});

export const collectionOverride = v.object({
  id: v.string(),
  price: v.number(),
});

/** Every field is optional: anything unset falls back to the defaults in lib/data.ts. */
export const siteSettingsFields = {
  siteName: v.optional(v.string()),
  headlineTop: v.optional(v.string()),
  headlineAccent: v.optional(v.string()),
  heroSub: v.optional(v.string()),
  discountPct: v.optional(v.number()),
  discountCode: v.optional(v.string()),
  products: v.optional(v.array(productOverride)),
  collections: v.optional(v.array(collectionOverride)),
};

export default defineSchema({
  // Email-only signups for the welcome offer. One row per normalized address.
  signups: defineTable({
    email: v.string(),
  }).index("by_email", ["email"]),

  // Singleton row edited from the site's control panel.
  siteSettings: defineTable({
    key: v.literal("site"),
    ...siteSettingsFields,
  }).index("by_key", ["key"]),
});
