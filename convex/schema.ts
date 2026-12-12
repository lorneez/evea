import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Email-only signups for the welcome offer. One row per normalized address.
  signups: defineTable({
    email: v.string(),
  }).index("by_email", ["email"]),
});
