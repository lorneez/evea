"use client";

import { useMutation, useQuery } from "convex/react";
import { useState, type FormEvent } from "react";
import Link from "@/components/link";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { useViewer } from "@/components/viewer";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { EXTRAS, PRODUCTS } from "@/lib/data";

// Editors' tool, English only. The server checks the role on every call.

const COVERS = [
  ...["lip-treatment", "moisturizer", "sleep-mask", "travel-case"].map((id) => `/products/${id}/rose-scene.jpg`),
  ...["cleanser", "sheet-masks", "eye-patches", "cheek-balm", "hand-cream", "face-roller", "scrunchies", "hand-mirror", "lip-liner"].map((id) => `/products/${id}/scene.jpg`),
];

const BLANK = { slug: "", status: "draft" as "draft" | "published", cover: COVERS[0], coverAlt: "", productIds: [] as string[], title: "", excerpt: "", body: "" };

function Editor() {
  const stories = useQuery(api.news.studioList);
  const save = useMutation(api.news.save);
  const [id, setId] = useState<Doc<"articles">["_id"] | undefined>();
  const [form, setForm] = useState(BLANK);
  const [note, setNote] = useState("");
  const set = (patch: Partial<typeof BLANK>) => {
    setForm((f) => ({ ...f, ...patch }));
    setNote("");
  };

  function open(a: NonNullable<typeof stories>[number]) {
    setId(a._id);
    setNote("");
    setForm({ slug: a.slug, status: a.status, cover: a.cover, coverAlt: a.coverAlt, productIds: a.productIds, ...a.text.en });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      setId(await save({ id, ...form }));
      setNote(form.status === "published" ? "published." : "saved as a draft.");
    } catch (err) {
      // Convex wraps thrown errors; keep the sentence the server wrote
      setNote(String(err).match(/Error: ([^\n]+?)(?: at |$)/m)?.[1] ?? "that didn’t save — check the fields and try again.");
    }
  }

  const label = "eyebrow mb-2 block";

  return (
    <div className="grid gap-8 md:grid-cols-[260px_1fr]">
      <aside className="flex flex-col gap-2">
        <Button variant="secondary" onClick={() => { setId(undefined); setForm(BLANK); setNote(""); }}>new story</Button>
        {stories?.map((a) => (
          <button key={a._id} type="button" onClick={() => open(a)} aria-current={a._id === id} className="paper rounded-xl p-4 text-left text-[14px] aria-[current=true]:border-burgundy">
            {a.text.en.title}
            <span className="mt-1 block text-[12px] text-charcoal-soft">{a.status}</span>
          </button>
        ))}
      </aside>
      <form onSubmit={onSubmit} className="glass flex flex-col gap-5 rounded-[30px] p-6 sm:p-10">
        <label><span className={label}>title</span><Input required maxLength={120} value={form.title} onChange={(e) => set({ title: e.target.value })} /></label>
        <label><span className={label}>address (letters, numbers, hyphens)</span><Input required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} value={form.slug} onChange={(e) => set({ slug: e.target.value })} /></label>
        <label><span className={label}>summary (search result text)</span><Textarea required maxLength={240} value={form.excerpt} onChange={(e) => set({ excerpt: e.target.value })} /></label>
        <label><span className={label}>story (## headings, - lists, [links](/shop/serum))</span><Textarea required rows={18} className="resize-y" value={form.body} onChange={(e) => set({ body: e.target.value })} /></label>
        <fieldset>
          <legend className={label}>cover</legend>
          <div className="flex flex-wrap gap-2">
            {[...new Set([form.cover, ...COVERS])].map((src) => (
              <button key={src} type="button" aria-label={src} aria-pressed={form.cover === src} onClick={() => set({ cover: src })} className="size-16 overflow-hidden rounded-xl border-2 border-transparent aria-pressed:border-burgundy">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </fieldset>
        <label><span className={label}>describe the cover</span><Input required value={form.coverAlt} onChange={(e) => set({ coverAlt: e.target.value })} /></label>
        <fieldset>
          <legend className={label}>pieces mentioned (up to four)</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {[...PRODUCTS, ...EXTRAS].map((p) => (
              <label key={p.id} className="flex min-h-8 items-center gap-2 text-[14px]">
                <input
                  type="checkbox"
                  className="accent-burgundy"
                  checked={form.productIds.includes(p.id)}
                  disabled={!form.productIds.includes(p.id) && form.productIds.length >= 4}
                  onChange={(e) => set({ productIds: e.target.checked ? [...form.productIds, p.id] : form.productIds.filter((x) => x !== p.id) })}
                />
                {p.name}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-center gap-3 text-[14px]">
          <input type="checkbox" className="accent-burgundy" checked={form.status === "published"} onChange={(e) => set({ status: e.target.checked ? "published" : "draft" })} />
          published
        </label>
        <p className="text-[13px] text-charcoal-soft">changing the English removes that story’s translations until they are redone, so no language goes out of date.</p>
        <div className="flex items-center gap-5">
          <Button type="submit" size="lg">save</Button>
          {form.status === "published" && form.slug && id && <Link href={`/news/${form.slug}`} className="link-u text-[14px] text-burgundy">view</Link>}
          <p role="status" className="text-[14px] text-burgundy">{note}</p>
        </div>
      </form>
    </div>
  );
}

export default function Studio() {
  const viewer = useViewer();
  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-12 sm:px-8">
      <p className="eyebrow">newsroom</p>
      <h1 className="h-section mb-10 mt-4">studio.</h1>
      {viewer?.isEditor ? (
        <Editor />
      ) : (
        <p className="lead">
          this page is for editors. <Link href="/signin" className="link-u text-burgundy">sign in</Link>
        </p>
      )}
    </div>
  );
}
