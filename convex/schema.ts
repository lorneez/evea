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
  /** sample prices, discounts and totals on or off */
  showPrices: v.optional(v.boolean()),
  products: v.optional(v.array(productOverride)),
  collections: v.optional(v.array(collectionOverride)),
};

export const articleText = v.object({
  title: v.string(),
  excerpt: v.string(),
  body: v.string(),
});

export const articleFields = {
  slug: v.string(),
  status: v.union(v.literal("draft"), v.literal("published")),
  publishedAt: v.number(),
  updatedAt: v.number(),
  cover: v.string(),
  coverAlt: v.string(),
  productIds: v.array(v.string()),
  /** keyed by locale id; "en" is required and is the fallback */
  text: v.record(v.string(), articleText),
};

export const EVENT_NAMES = v.union(
  v.literal("page_view"),
  v.literal("product_view"),
  v.literal("add_to_bag"),
  v.literal("remove_from_bag"),
  v.literal("checkout_click"),
  v.literal("quiz_complete"),
  v.literal("share_vanity"),
  v.literal("article_view"),
  v.literal("signup_started"),
  v.literal("signin"),
  v.literal("newsletter_join"),
  v.literal("language_change"),
);

export default defineSchema({
  // Accounts. Email and password hash live inside the auth components, which
  // only the auth functions can reach.
  users: defineTable({
    name: v.optional(v.string()),
    locale: v.optional(v.string()),
    role: v.optional(v.literal("editor")),
    /** marketing consent: absent or false means none */
    emailRituals: v.optional(v.boolean()),
    emailLaunches: v.optional(v.boolean()),
    /** when and on what wording consent was last given or withdrawn */
    consentAt: v.optional(v.number()),
    consentText: v.optional(v.string()),
    lastSignInAt: v.optional(v.number()),
  }),

  // Email-only newsletter signups. One row per normalized address.
  signups: defineTable({
    email: v.string(),
    source: v.optional(v.string()),
    locale: v.optional(v.string()),
    consentText: v.optional(v.string()),
  }).index("by_email", ["email"]),

  // Append-only record of each cookie choice (proof of consent).
  consents: defineTable({
    visitorKey: v.string(),
    analytics: v.boolean(),
    version: v.number(),
    signal: v.boolean(),
  }).index("by_visitorKey", ["visitorKey"]),

  // Analytics, written only after the visitor accepts. No IP, no user agent,
  // no query strings.
  visitors: defineTable({
    visitorId: v.string(),
    lastSeenAt: v.number(),
    landingPath: v.string(),
    referrerHost: v.optional(v.string()),
    utmSource: v.optional(v.string()),
    utmMedium: v.optional(v.string()),
    utmCampaign: v.optional(v.string()),
    locale: v.string(),
    device: v.union(v.literal("phone"), v.literal("tablet"), v.literal("desktop")),
    userId: v.optional(v.id("users")),
  })
    .index("by_visitorId", ["visitorId"])
    .index("by_lastSeenAt", ["lastSeenAt"])
    .index("by_userId", ["userId"]),

  events: defineTable({
    visitorId: v.string(),
    sessionId: v.string(),
    name: EVENT_NAMES,
    path: v.string(),
    ref: v.optional(v.string()),
    userId: v.optional(v.id("users")),
  })
    .index("by_name", ["name"])
    .index("by_visitorId", ["visitorId"])
    .index("by_userId", ["userId"]),

  articles: defineTable(articleFields)
    .index("by_slug", ["slug"])
    .index("by_status_and_publishedAt", ["status", "publishedAt"]),

  // Singleton row edited from the site's control panel.
  siteSettings: defineTable({
    key: v.literal("site"),
    ...siteSettingsFields,
  }).index("by_key", ["key"]),
});
