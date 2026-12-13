import { v } from "convex/values";
import { internalMutation, mutation, query, type QueryCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { articleFields } from "./schema";
import { SEED_ARTICLES } from "./seedArticles";
import { currentUser } from "./users";

const card = v.object({
  slug: v.string(),
  publishedAt: v.number(),
  updatedAt: v.number(),
  cover: v.string(),
  coverAlt: v.string(),
  productIds: v.array(v.string()),
  title: v.string(),
  excerpt: v.string(),
  minutes: v.number(),
  translated: v.array(v.string()),
});

function summarize(a: Doc<"articles">, locale: string) {
  const text = a.text[locale] ?? a.text.en;
  return {
    slug: a.slug,
    publishedAt: a.publishedAt,
    updatedAt: a.updatedAt,
    cover: a.cover,
    coverAlt: a.coverAlt,
    productIds: a.productIds,
    title: text.title,
    excerpt: text.excerpt,
    minutes: Math.max(1, Math.round(a.text.en.body.split(/\s+/).length / 220)),
    translated: Object.keys(a.text),
  };
}

const published = (ctx: QueryCtx) =>
  ctx.db.query("articles").withIndex("by_status_and_publishedAt", (q) => q.eq("status", "published")).order("desc").take(100);

export const list = query({
  args: { locale: v.string() },
  returns: v.array(card),
  handler: async (ctx, { locale }) => (await published(ctx)).map((a) => summarize(a, locale)),
});

export const bySlug = query({
  args: { slug: v.string(), locale: v.string() },
  returns: v.union(v.null(), card.extend({ body: v.string() })),
  handler: async (ctx, { slug, locale }) => {
    const a = await ctx.db.query("articles").withIndex("by_slug", (q) => q.eq("slug", slug)).unique();
    if (!a || a.status !== "published") return null;
    return { ...summarize(a, locale), body: (a.text[locale] ?? a.text.en).body };
  },
});

// ---- editing: signed-in accounts with the editor role only ----

async function requireEditor(ctx: QueryCtx) {
  const user = await currentUser(ctx);
  if (user?.role !== "editor") throw new Error("not allowed");
}

export const studioList = query({
  args: {},
  returns: v.array(v.object({ _id: v.id("articles"), _creationTime: v.number(), ...articleFields })),
  handler: async (ctx) => {
    await requireEditor(ctx);
    return await ctx.db.query("articles").order("desc").take(100);
  },
});

/** Create or update by slug. English is written here; other languages already
 *  stored are kept only while the English is unchanged, so none go stale. */
export const save = mutation({
  args: {
    id: v.optional(v.id("articles")),
    slug: v.string(),
    status: v.union(v.literal("draft"), v.literal("published")),
    cover: v.string(),
    coverAlt: v.string(),
    productIds: v.array(v.string()),
    title: v.string(),
    excerpt: v.string(),
    body: v.string(),
  },
  returns: v.id("articles"),
  handler: async (ctx, { id, title, excerpt, body, ...rest }) => {
    await requireEditor(ctx);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(rest.slug) || rest.slug.length > 80 || rest.slug === "studio") {
      throw new Error("the address may use lowercase letters, numbers and hyphens");
    }
    if (!rest.cover.startsWith("/") || rest.cover.startsWith("//")) throw new Error("the cover must be a picture on this site");
    const en = { title: title.trim(), excerpt: excerpt.trim(), body: body.trim() };
    if (!en.title || !en.excerpt || !en.body) throw new Error("title, summary and story are all needed");
    if (en.title.length > 120 || en.excerpt.length > 240 || en.body.length > 40_000) throw new Error("too long");

    const clash = await ctx.db.query("articles").withIndex("by_slug", (q) => q.eq("slug", rest.slug)).unique();
    if (clash && clash._id !== id) throw new Error("another story already uses that address");

    const old = id ? await ctx.db.get(id) : null;
    const same = old && old.text.en.title === en.title && old.text.en.excerpt === en.excerpt && old.text.en.body === en.body;
    const next = {
      ...rest,
      productIds: rest.productIds.slice(0, 4),
      updatedAt: Date.now(),
      publishedAt: old?.status === "published" ? old.publishedAt : Date.now(),
      text: same ? old.text : { en },
    };
    if (old) {
      await ctx.db.replace(old._id, next);
      return old._id;
    }
    return await ctx.db.insert("articles", next);
  },
});

/** Adds the starter stories. Leaves any that already exist untouched:
 *  `npx convex run news:seed` */
export const seed = internalMutation({
  args: { overwrite: v.optional(v.boolean()) },
  returns: v.number(),
  handler: async (ctx, { overwrite }) => {
    let written = 0;
    for (const article of SEED_ARTICLES) {
      const old = await ctx.db.query("articles").withIndex("by_slug", (q) => q.eq("slug", article.slug)).unique();
      if (old && !overwrite) continue;
      if (old) await ctx.db.replace(old._id, article);
      else await ctx.db.insert("articles", article);
      written++;
    }
    return written;
  },
});
