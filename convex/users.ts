import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { components, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { internalMutation, mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";

export const createUser = internalMutation({
  args: { method: v.object({ name: v.literal("emailPassword"), profile: v.object({}) }) },
  returns: v.id("users"),
  handler: async (ctx) => await ctx.db.insert("users", {}),
});

export const onSignIn = internalMutation({
  args: {
    userId: v.id("users"),
    method: v.object({ name: v.literal("emailPassword"), profile: v.object({}) }),
  },
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    await ctx.db.patch(userId, { lastSignInAt: Date.now() });
    return null;
  },
});

/** The signed-in user's row. The id always comes from the session, never from
 *  an argument, so nobody can read or change another account. */
export async function currentUser(ctx: QueryCtx) {
  const userId = (await getAuthUserId(ctx)) as Id<"users"> | null;
  return userId ? await ctx.db.get(userId) : null;
}

const emailOf = (ctx: QueryCtx, userId: Id<"users">) =>
  ctx.runQuery(components.authEmail.verifiedEmails.getPrimaryEmail, { userId });

export const viewer = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      email: v.union(v.string(), v.null()),
      name: v.union(v.string(), v.null()),
      emailRituals: v.boolean(),
      emailLaunches: v.boolean(),
      isEditor: v.boolean(),
    }),
  ),
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (!user) return null;
    return {
      email: await emailOf(ctx, user._id),
      name: user.name ?? null,
      emailRituals: user.emailRituals ?? false,
      emailLaunches: user.emailLaunches ?? false,
      isEditor: user.role === "editor",
    };
  },
});

export const updateProfile = mutation({
  args: {
    name: v.optional(v.string()),
    locale: v.optional(v.string()),
    emailRituals: v.optional(v.boolean()),
    emailLaunches: v.optional(v.boolean()),
    consentText: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await currentUser(ctx);
    if (!user) throw new Error("not signed in");
    const patch: Partial<typeof user> = {};
    // an empty name clears it
    if (args.name !== undefined) patch.name = args.name.replace(/\s+/g, " ").trim().slice(0, 40) || undefined;
    if (args.locale !== undefined) patch.locale = args.locale.slice(0, 8);
    if (args.emailRituals !== undefined) patch.emailRituals = args.emailRituals;
    if (args.emailLaunches !== undefined) patch.emailLaunches = args.emailLaunches;
    if (args.emailRituals !== undefined || args.emailLaunches !== undefined) {
      patch.consentAt = Date.now();
      patch.consentText = args.consentText?.slice(0, 500);
    }
    await ctx.db.patch(user._id, patch);
    return null;
  },
});

/** "Download my data". Capped: a very long history is available on request. */
export const exportMine = query({
  args: {},
  returns: v.any(),
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (!user) return null;
    const email = await emailOf(ctx, user._id);
    const visitors = await ctx.db.query("visitors").withIndex("by_userId", (q) => q.eq("userId", user._id)).take(50);
    const events = await ctx.db.query("events").withIndex("by_userId", (q) => q.eq("userId", user._id)).order("desc").take(1000);
    const signup = email ? await ctx.db.query("signups").withIndex("by_email", (q) => q.eq("email", email.toLowerCase())).unique() : null;
    return { account: { ...user, email }, newsletter: signup, devices: visitors, recentActivity: events };
  },
});

const BATCH = 200;

/** Deletes analytics tied to a removed account, a batch at a time. */
export const purge = internalMutation({
  args: { userId: v.id("users") },
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    const events = await ctx.db.query("events").withIndex("by_userId", (q) => q.eq("userId", userId)).take(BATCH);
    const visitors = await ctx.db.query("visitors").withIndex("by_userId", (q) => q.eq("userId", userId)).take(BATCH);
    for (const row of [...events, ...visitors]) await ctx.db.delete(row._id);
    if (events.length === BATCH || visitors.length === BATCH) await ctx.scheduler.runAfter(0, internal.users.purge, { userId });
    return null;
  },
});

async function removeNewsletter(ctx: MutationCtx, email: string) {
  const row = await ctx.db.query("signups").withIndex("by_email", (q) => q.eq("email", email.toLowerCase())).unique();
  if (row) await ctx.db.delete(row._id);
}

export const deleteAccount = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (!user) throw new Error("not signed in");
    const email = await emailOf(ctx, user._id);
    if (email) await removeNewsletter(ctx, email);
    const sessions = await ctx.runQuery(components.auth.public.listSessions, { userId: user._id });
    await ctx.runMutation(components.auth.public.revokeSessions, { sessionIds: sessions.map((s) => s.sessionId) });
    // the address can be used for a new account afterwards
    await ctx.runMutation(components.authEmail.verifiedEmails.deleteUser, { userId: user._id });
    await ctx.db.delete(user._id);
    await ctx.scheduler.runAfter(0, internal.users.purge, { userId: user._id });
    return null;
  },
});

/** Run from the CLI: `npx convex run users:makeEditor '{"userId":"..."}'`. */
export const makeEditor = internalMutation({
  args: { userId: v.id("users") },
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    await ctx.db.patch(userId, { role: "editor" });
    return null;
  },
});
