import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation, mutation } from "./_generated/server";
import { limiter } from "./limits";
import { EVENT_NAMES } from "./schema";
import { currentUser } from "./users";

const ID = /^[a-zA-Z0-9-]{8,64}$/;
/** 13 months: a year of comparison plus the month in progress */
const KEEP_MS = 396 * 24 * 60 * 60 * 1000;

/** Store a cookie choice. Kept whatever the choice, as proof of it. */
export const recordConsent = mutation({
  args: { visitorKey: v.string(), analytics: v.boolean(), version: v.number(), signal: v.boolean() },
  returns: v.null(),
  handler: async (ctx, args) => {
    if (!ID.test(args.visitorKey)) return null;
    const limit = await limiter.limit(ctx, "consentPerVisitor", { key: args.visitorKey });
    if (limit.ok) await ctx.db.insert("consents", args);
    return null;
  },
});

/** One event. The browser calls this only after analytics has been accepted. */
export const track = mutation({
  args: {
    visitorId: v.string(),
    sessionId: v.string(),
    name: EVENT_NAMES,
    path: v.string(),
    ref: v.optional(v.string()),
    locale: v.string(),
    device: v.union(v.literal("phone"), v.literal("tablet"), v.literal("desktop")),
    referrerHost: v.optional(v.string()),
    utmSource: v.optional(v.string()),
    utmMedium: v.optional(v.string()),
    utmCampaign: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    if (!ID.test(args.visitorId) || !ID.test(args.sessionId)) return null;
    const global = await limiter.limit(ctx, "eventsGlobal");
    const own = await limiter.limit(ctx, "eventsPerVisitor", { key: args.visitorId });
    if (!global.ok || !own.ok) return null;

    // never keep a query string: share links and email codes live there
    const path = args.path.split(/[?#]/)[0].slice(0, 200);
    const cut = (s?: string) => s?.slice(0, 80);
    // the account comes from the session, never from the browser's say-so
    const userId = (await currentUser(ctx))?._id;

    const seen = await ctx.db.query("visitors").withIndex("by_visitorId", (q) => q.eq("visitorId", args.visitorId)).unique();
    if (!seen) {
      await ctx.db.insert("visitors", {
        visitorId: args.visitorId,
        lastSeenAt: Date.now(),
        landingPath: path,
        referrerHost: cut(args.referrerHost),
        utmSource: cut(args.utmSource),
        utmMedium: cut(args.utmMedium),
        utmCampaign: cut(args.utmCampaign),
        locale: args.locale.slice(0, 8),
        device: args.device,
        userId,
      });
    } else if (Date.now() - seen.lastSeenAt > 60_000 || (userId && seen.userId !== userId)) {
      await ctx.db.patch(seen._id, { lastSeenAt: Date.now(), ...(userId ? { userId } : {}) });
    }
    await ctx.db.insert("events", {
      visitorId: args.visitorId,
      sessionId: args.sessionId,
      name: args.name,
      path,
      ref: cut(args.ref),
      userId,
    });
    return null;
  },
});

/** Withdrawing consent removes what that browser's visitor id collected. */
export const forget = mutation({
  args: { visitorId: v.string() },
  returns: v.null(),
  handler: async (ctx, { visitorId }) => {
    if (ID.test(visitorId)) await ctx.scheduler.runAfter(0, internal.analytics.erase, { visitorId });
    return null;
  },
});

export const erase = internalMutation({
  args: { visitorId: v.string() },
  returns: v.null(),
  handler: async (ctx, { visitorId }) => {
    const events = await ctx.db.query("events").withIndex("by_visitorId", (q) => q.eq("visitorId", visitorId)).take(200);
    for (const e of events) await ctx.db.delete(e._id);
    if (events.length === 200) {
      await ctx.scheduler.runAfter(0, internal.analytics.erase, { visitorId });
      return null;
    }
    const row = await ctx.db.query("visitors").withIndex("by_visitorId", (q) => q.eq("visitorId", visitorId)).unique();
    if (row) await ctx.db.delete(row._id);
    return null;
  },
});

/** Daily: drop analytics older than the retention period. */
export const expire = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const before = Date.now() - KEEP_MS;
    const events = await ctx.db.query("events").withIndex("by_creation_time", (q) => q.lt("_creationTime", before)).take(500);
    const visitors = await ctx.db.query("visitors").withIndex("by_lastSeenAt", (q) => q.lt("lastSeenAt", before)).take(500);
    for (const row of [...events, ...visitors]) await ctx.db.delete(row._id);
    if (events.length === 500 || visitors.length === 500) await ctx.scheduler.runAfter(0, internal.analytics.expire, {});
    return null;
  },
});
