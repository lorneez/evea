import { v } from "convex/values";
import { mutation } from "./_generated/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_EMAIL_LENGTH = 254;

/**
 * Join the list. Validates on the server (the client check is only for speed)
 * and is idempotent: a repeat address returns the same success result, so the
 * response never reveals whether an address was already stored.
 */
export const join = mutation({
  args: { email: v.string() },
  returns: v.union(
    v.object({ ok: v.literal(true) }),
    v.object({ ok: v.literal(false), error: v.string() })
  ),
  handler: async (ctx, { email }) => {
    const value = email.trim().toLowerCase();
    if (!value) {
      return { ok: false as const, error: "add your email to claim 10% off" };
    }
    if (value.length > MAX_EMAIL_LENGTH || !EMAIL_RE.test(value)) {
      return {
        ok: false as const,
        error: "that email doesn't look quite right — try again",
      };
    }
    const existing = await ctx.db
      .query("signups")
      .withIndex("by_email", (q) => q.eq("email", value))
      .unique();
    if (!existing) {
      await ctx.db.insert("signups", { email: value });
    }
    return { ok: true as const };
  },
});
