import { v } from "convex/values";
import { components } from "./_generated/api";
import { internalMutation } from "./_generated/server";

/**
 * Same shape as the Resend component's `sendEmail`. With RESEND_API_KEY set the
 * message is queued with Resend. Without it, a deployment that has opted in with
 * DEV_EMAIL_LOG=1 prints the message (links included) to its logs, so sign-up
 * and reset can be tried locally. Never set DEV_EMAIL_LOG on production: anyone
 * who can read the logs could use the links.
 */
export const send = internalMutation({
  args: {
    options: v.any(),
    from: v.string(),
    to: v.array(v.string()),
    subject: v.optional(v.string()),
    text: v.optional(v.string()),
    html: v.optional(v.string()),
  },
  returns: v.string(),
  handler: async (ctx, args): Promise<string> => {
    if (process.env.RESEND_API_KEY) {
      return await ctx.runMutation(components.resend.lib.sendEmail, args);
    }
    if (process.env.DEV_EMAIL_LOG === "1") {
      console.log(`[dev email] to ${args.to.join(", ")} — ${args.subject}\n${args.text ?? args.html ?? ""}`);
      return "logged";
    }
    throw new Error("email is not configured: set RESEND_API_KEY and SENDER_EMAIL");
  },
});
