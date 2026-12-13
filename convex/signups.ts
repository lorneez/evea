import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { limiter } from "./limits";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_EMAIL_LENGTH = 254;

/**
 * Join the newsletter. Validates on the server and is idempotent: a repeat
 * address returns the same success result, so the response never reveals
 * whether an address was already stored.
 */
export const join = mutation({
  args: { email: v.string(), source: v.optional(v.string()), locale: v.optional(v.string()), consentText: v.optional(v.string()) },
  returns: v.union(
    v.object({ ok: v.literal(true) }),
    v.object({ ok: v.literal(false), error: v.string() }),
  ),
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    if (!email) return { ok: false as const, error: "add your email to join the list" };
    if (email.length > MAX_EMAIL_LENGTH || !EMAIL_RE.test(email)) {
      return { ok: false as const, error: "that email doesn't look quite right — try again" };
    }
    const global = await limiter.limit(ctx, "signupGlobal");
    const own = await limiter.limit(ctx, "signupPerEmail", { key: email });
    if (!global.ok || !own.ok) return { ok: false as const, error: "too many tries — wait a little and try again" };

    const existing = await ctx.db.query("signups").withIndex("by_email", (q) => q.eq("email", email)).unique();
    if (!existing) {
      await ctx.db.insert("signups", {
        email,
        source: args.source?.slice(0, 40),
        locale: args.locale?.slice(0, 8),
        consentText: args.consentText?.slice(0, 500),
      });
    }
    return { ok: true as const };
  },
});
