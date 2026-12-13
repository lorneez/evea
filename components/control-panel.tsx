"use client";

import { EXTRAS } from "@/lib/data";
import { ConvexError } from "convex/values";
import { useMutation, useQuery } from "convex/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useT } from "@/components/i18n";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetClose } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { api } from "@/convex/_generated/api";
import { resolve, useCatalog, useSettingsState, type SiteOverrides } from "@/lib/settings";
import { cn } from "@/lib/utils";

const KEY = "nr_panel";

type Form = {
  siteName: string;
  headlineTop: string;
  headlineAccent: string;
  heroSub: string;
  discountPct: string;
  discountCode: string;
  showPrices: boolean;
  products: { id: string; no: string; name: string; price: string; blurb: string }[];
  collections: { id: string; label: string; price: string }[];
};

function toForm(c: ReturnType<typeof useCatalog>): Form {
  return {
    siteName: c.siteName,
    headlineTop: c.headlineTop,
    headlineAccent: c.headlineAccent,
    heroSub: c.heroSub,
    discountPct: String(c.discountPct),
    discountCode: c.discountCode,
    showPrices: c.showPrices,
    products: [...c.products, ...c.extras].map((p) => ({ id: p.id, no: p.no, name: p.name, price: p.price ? String(p.price) : "", blurb: p.blurb })),
    collections: c.collections.map((x) => ({ id: x.id, label: x.name, price: String(x.price) })),
  };
}

const UNPRICED = new Set(EXTRAS.filter((p) => p.price === 0).map((p) => p.id));

const num = (s: string) => {
  const n = Number(s);
  return s.trim() !== "" && Number.isFinite(n) ? n : null;
};

/** Form → overrides. Returns null while any field is empty/invalid (no preview, no save). */
function toOverrides(f: Form): SiteOverrides | null {
  const strings = [f.siteName, f.headlineTop, f.headlineAccent, f.heroSub, f.discountCode];
  if (strings.some((s) => !s.trim())) return null;
  const pct = num(f.discountPct);
  if (pct === null || pct < 0 || pct > 90) return null;
  const products = [];
  for (const p of f.products) {
    const unpriced = p.price.trim() === "" && UNPRICED.has(p.id);
    const price = unpriced ? 0 : num(p.price);
    if (!p.name.trim() || !p.blurb.trim() || price === null || (!unpriced && price < 1)) return null;
    products.push({ id: p.id, name: p.name.trim(), blurb: p.blurb.trim(), price });
  }
  const collections = [];
  for (const c of f.collections) {
    const price = num(c.price);
    if (price === null || price < 1) return null;
    collections.push({ id: c.id, price });
  }
  return {
    siteName: f.siteName.trim(),
    headlineTop: f.headlineTop.trim(),
    headlineAccent: f.headlineAccent.trim(),
    heroSub: f.heroSub.trim(),
    discountPct: pct,
    discountCode: f.discountCode.trim().toUpperCase(),
    showPrices: f.showPrices,
    products,
    collections,
  };
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      {children}
      {hint && <p className="text-xs text-charcoal-soft">{hint}</p>}
    </div>
  );
}

function PencilIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20h4L19 9l-4-4L4 16v4Z" />
      <path d="m13.5 6.5 4 4" />
    </svg>
  );
}

function Inner() {
  const t = useT();
  const catalog = useCatalog();
  const { saved, setPreview } = useSettingsState();
  const save = useMutation(api.settings.save);
  const reset = useMutation(api.settings.reset);

  const [open, setOpen] = useState(false);
  // A remembered passcode (this tab only) is re-verified by the server, never trusted.
  const [candidate, setCandidate] = useState<string | null>(() =>
    typeof window === "undefined" ? null : window.sessionStorage.getItem(KEY)
  );
  const [entry, setEntry] = useState("");
  const [form, setForm] = useState<Form>(() => toForm(catalog));
  const [status, setStatus] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // open from the footer link
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("open-control-panel", onOpen);
    return () => window.removeEventListener("open-control-panel", onOpen);
  }, []);

  const verified = useQuery(api.settings.checkPasscode, candidate ? { passcode: candidate } : "skip");
  const passcode = verified === true ? candidate : null;
  useEffect(() => {
    if (verified === true && candidate) window.sessionStorage.setItem(KEY, candidate);
    else if (verified === false) window.sessionStorage.removeItem(KEY);
  }, [verified, candidate]);
  const wrongPasscode = verified === false && candidate !== null && candidate === entry;

  const overrides = useMemo(() => toOverrides(form), [form]);
  const savedForm = useMemo(() => toOverrides(toForm(resolve(saved))), [saved]);
  const dirty = overrides !== null && JSON.stringify(overrides) !== JSON.stringify(savedForm);

  // live preview while editing
  useEffect(() => {
    if (!passcode) return;
    setPreview(dirty ? overrides : null);
  }, [dirty, overrides, passcode, setPreview]);

  const set = useCallback(<K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setStatus(null);
  }, []);
  const setProduct = (i: number, patch: Partial<Form["products"][number]>) =>
    set("products", form.products.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const setCollection = (i: number, patch: Partial<Form["collections"][number]>) =>
    set("collections", form.collections.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  const message = (e: unknown) =>
    e instanceof ConvexError ? String(e.data) : "couldn't reach the server — try again";

  async function onSave() {
    if (!passcode || !overrides) return;
    setBusy(true);
    try {
      await save({ passcode, settings: overrides });
      setPreview(null);
      setStatus({ kind: "ok", msg: "saved — the site is updated." });
    } catch (e) {
      setStatus({ kind: "err", msg: message(e) });
    } finally {
      setBusy(false);
    }
  }

  function onDiscard() {
    setForm(toForm(resolve(saved)));
    setPreview(null);
    setStatus(null);
  }

  async function onReset() {
    if (!passcode) return;
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setBusy(true);
    try {
      await reset({ passcode });
      setPreview(null);
      setForm(toForm(resolve(null)));
      setStatus({ kind: "ok", msg: "back to the original defaults." });
    } catch (e) {
      setStatus({ kind: "err", msg: message(e) });
    } finally {
      setBusy(false);
      setConfirmReset(false);
    }
  }

  return (
    <>
      <div className={`pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 sm:justify-end sm:px-6 ${dirty ? "" : "max-sm:hidden"}`}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="paper label pointer-events-auto flex h-11 items-center gap-2 rounded-sm px-5 text-burgundy transition-colors duration-300 hover:border-burgundy"
            >
              <PencilIcon />
              {t("customize")}
              {dirty && <span className="pulse-dot size-2 rounded-full bg-raspberry" aria-label="unsaved changes" />}
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">edit the name, copy and prices</TooltipContent>
        </Tooltip>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" aria-describedby={undefined} overlayClassName="bg-charcoal/10">
          <div className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-charcoal/15" aria-hidden="true" />
          <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-5 sm:px-8">
            <div>
              <p className="eyebrow">control panel</p>
              <SheetTitle className="mt-1.5 font-display text-[30px] leading-none text-charcoal lowercase">
                make it yours.
              </SheetTitle>
              <SheetDescription className="mt-2 text-[13px] text-charcoal-soft">
                {passcode ? "changes show live as you type. save to keep them." : "enter the site password to edit."}
              </SheetDescription>
            </div>
            <SheetClose
              aria-label="close control panel"
              className="flex size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-burgundy/[0.06]"
            >
              <span className="relative block size-[18px]" aria-hidden="true">
                <span className="absolute left-0 top-1/2 h-px w-full rotate-45 bg-charcoal" />
                <span className="absolute left-0 top-1/2 h-px w-full -rotate-45 bg-charcoal" />
              </span>
            </SheetClose>
          </div>

          {!passcode ? (
            <form
              className="mx-auto flex w-full max-w-sm flex-col gap-3 px-6 pb-10 pt-4"
              onSubmit={(e) => {
                e.preventDefault();
                setCandidate(entry);
              }}
            >
              <Label htmlFor="panel-pass">password</Label>
              <Input
                id="panel-pass"
                type="password"
                autoComplete="current-password"
                value={entry}
                onChange={(e) => setEntry(e.target.value)}
                aria-invalid={wrongPasscode || undefined}
                className="rounded-full px-5"
              />
              {wrongPasscode && (
                <p role="alert" className="text-sm text-raspberry">
                  that isn&rsquo;t it — try again.
                </p>
              )}
              <Button type="submit" size="lg" disabled={!entry}>
                unlock
              </Button>
            </form>
          ) : (
            <>
              <Tabs defaultValue="brand" className="flex min-h-0 flex-1 flex-col">
                <div className="px-6 sm:px-8">
                  <TabsList>
                    <TabsTrigger value="brand">brand</TabsTrigger>
                    <TabsTrigger value="products">products</TabsTrigger>
                    <TabsTrigger value="offers">offers</TabsTrigger>
                  </TabsList>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-6 sm:px-8">
                  <TabsContent value="brand" className="grid gap-5">
                    <Field label="site name" hint="the wordmark in the header and footer.">
                      <Input value={form.siteName} maxLength={24} onChange={(e) => set("siteName", e.target.value)} />
                    </Field>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="headline — first line">
                        <Input value={form.headlineTop} maxLength={40} onChange={(e) => set("headlineTop", e.target.value)} />
                      </Field>
                      <Field label="headline — italic line">
                        <Input value={form.headlineAccent} maxLength={40} onChange={(e) => set("headlineAccent", e.target.value)} />
                      </Field>
                    </div>
                    <Field label="intro line" hint="the sentence under the headline on the home page.">
                      <Textarea value={form.heroSub} maxLength={200} onChange={(e) => set("heroSub", e.target.value)} />
                    </Field>
                  </TabsContent>

                  <TabsContent value="products" className="grid gap-4 md:grid-cols-2">
                    {form.products.map((p, i) => (
                      <div key={p.id} className="rounded-md border border-line bg-paper p-5">
                        <div className="mb-4 flex items-center justify-between">
                          <Badge variant="soft">{p.no}</Badge>
                        </div>
                        <div className="grid gap-4">
                          <Field label="name">
                            <Input value={p.name} maxLength={60} onChange={(e) => setProduct(i, { name: e.target.value })} />
                          </Field>
                          <div className="grid grid-cols-[110px_1fr] gap-4">
                            <Field label="price ($)">
                              <Input
                                inputMode="decimal"
                                value={p.price}
                                onChange={(e) => setProduct(i, { price: e.target.value })}
                                aria-invalid={(num(p.price) === null && !UNPRICED.has(p.id)) || undefined}
                              />
                            </Field>
                            <Field label="short line">
                              <Input value={p.blurb} maxLength={120} onChange={(e) => setProduct(i, { blurb: e.target.value })} />
                            </Field>
                          </div>
                        </div>
                      </div>
                    ))}
                  </TabsContent>

                  <TabsContent value="offers" className="grid gap-6">
                    <label className="flex gap-3 rounded-md border border-line bg-paper p-5 text-[14px] text-charcoal">
                      <input type="checkbox" checked={form.showPrices} onChange={(e) => set("showPrices", e.target.checked)} className="mt-1 size-4 shrink-0 accent-burgundy" />
                      <span>
                        show sample prices
                        <span className="mt-1 block text-xs text-charcoal-soft">
                          made-up prices, totals, the welcome discount and the free compact. none is approved, and nothing can be bought either way.
                        </span>
                      </span>
                    </label>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="welcome discount (%)" hint="applied in the bag after someone joins.">
                        <Input inputMode="numeric" value={form.discountPct} onChange={(e) => set("discountPct", e.target.value)} />
                      </Field>
                      <Field label="discount code">
                        <Input value={form.discountCode} maxLength={20} onChange={(e) => set("discountCode", e.target.value)} />
                      </Field>
                    </div>
                    <div>
                      <p className="eyebrow mb-3">collection prices</p>
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {form.collections.map((c, i) => (
                          <Field key={c.id} label={c.label}>
                            <Input inputMode="decimal" value={c.price} onChange={(e) => setCollection(i, { price: e.target.value })} aria-invalid={num(c.price) === null || undefined} />
                          </Field>
                        ))}
                      </div>
                      <p className="mt-3 text-xs text-charcoal-soft">
                        &ldquo;compare at&rdquo; prices and savings follow the product prices automatically.
                      </p>
                    </div>
                  </TabsContent>
                </div>
              </Tabs>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-white/60 px-6 py-4 sm:px-8">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={onReset} disabled={busy} className={cn(confirmReset && "text-raspberry")}>
                    {confirmReset ? "tap again to confirm" : "reset to defaults"}
                  </Button>
                  {dirty && (
                    <Button variant="ghost" size="sm" onClick={onDiscard} disabled={busy}>
                      discard
                    </Button>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  {status && (
                    <p role="status" className={cn("text-sm", status.kind === "ok" ? "text-burgundy" : "text-raspberry")}>
                      {status.msg}
                    </p>
                  )}
                  {!status && overrides === null && (
                    <p className="text-sm text-raspberry">a field is empty or invalid.</p>
                  )}
                  <Button onClick={onSave} disabled={!dirty || busy}>
                    {busy ? "saving…" : "save changes"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

export default function ControlPanel({ hasBackend }: { hasBackend: boolean }) {
  return hasBackend ? <Inner /> : null;
}
