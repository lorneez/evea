"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useJoin } from "@/components/signup-backend";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCatalog } from "@/lib/settings";
import { useShop } from "@/lib/store";

/** Email-only signup, stored in Convex (see convex/signups.ts). */
export function SignupForm() {
  const { signup, email, signedUp } = useShop();
  const { discountPct, discountCode } = useCatalog();
  const join = useJoin();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    // Server first (it validates and stores the address); the local state, and
    // with it the bag discount, only updates once the server has said yes.
    join(value)
      .then((res) => {
        const local = res.ok ? signup(value) : res;
        if (!local.ok) {
          setError(local.error ?? "something went wrong — try again");
          return;
        }
        setError(null);
        setDone(true);
      })
      .catch(() => setError("couldn't reach the server — try again in a moment"))
      .finally(() => setBusy(false));
  }

  if (signedUp && (done || email)) {
    return (
      <div className="pop-in rounded-3xl bg-white/70 p-6 text-charcoal ring-1 ring-white" role="status">
        <p className="font-subhead text-[26px] leading-snug">welcome — you&rsquo;re in.</p>
        <p className="mt-2 text-sm leading-relaxed text-charcoal-soft">
          your account is <span className="text-charcoal">{email}</span>. code{" "}
          <span className="font-semibold tracking-[0.12em] text-burgundy">{discountCode}</span> takes{" "}
          {discountPct}% off your bag, and it&rsquo;s already applied at checkout.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="join-email" className="sr-only">
          email address
        </label>
        <Input
          id="join-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="your email"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "join-error" : undefined}
          className="rounded-full px-5 sm:flex-1"
        />
        <Button type="submit" size="lg" disabled={busy} className="shrink-0">
          {busy ? "joining…" : `claim ${discountPct}% off`}
        </Button>
      </div>
      {error && (
        <p id="join-error" role="alert" className="mt-3 text-sm text-raspberry">
          {error}
        </p>
      )}
      <p className="mt-3 text-xs leading-relaxed text-charcoal-soft">
        email only. no password, no spam — just the discount and the occasional note worth opening.
      </p>
    </form>
  );
}

const LINKS = [
  { href: "/shop", label: "shop" },
  { href: "/collections", label: "collections" },
  { href: "/ritual", label: "ritual" },
  { href: "/about", label: "about" },
  { href: "/quiz", label: "what’s best for me" },
  { href: "/cart", label: "your vanity" },
];

export default function SiteFooter() {
  const { siteName, discountPct } = useCatalog();
  return (
    <footer className="relative z-10 overflow-hidden px-3 pb-3 pt-10 sm:px-5">
      <div className="mx-auto max-w-6xl">
        <div id="join" className="grain relative grid gap-10 overflow-hidden rounded-[32px] bg-[radial-gradient(120%_100%_at_0%_0%,#fbf1f3_0%,#f4dde4_55%,#eccbd6_100%)] p-7 text-charcoal shadow-[0_50px_90px_-50px_rgba(123,30,58,0.45)] sm:p-12 md:grid-cols-[1.15fr_1fr] md:gap-16">
          <div>
            <p className="eyebrow !text-rose-deep">the ritual edit</p>
            <h2 className="h-card mt-4 max-w-md text-charcoal">
              take {discountPct}% off your first ritual.
            </h2>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-charcoal-soft">
              join with your email. your account is your email — more detail only when you check out.
            </p>
            <div className="mt-7 max-w-md">
              <SignupForm />
            </div>
          </div>
          <nav className="grid content-start grid-cols-2 gap-x-6 gap-y-1 md:pl-6" aria-label="footer">
            <p className="eyebrow col-span-2 mb-3 !text-rose-deep">explore</p>
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="link-u w-fit py-1.5 font-subhead text-[22px] leading-tight text-charcoal transition-colors hover:text-burgundy"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="relative mt-8 select-none text-center" aria-hidden="true">
          <p className="font-display text-[clamp(5rem,26vw,20rem)] leading-[0.8] tracking-[-0.03em] text-transparent bg-[linear-gradient(180deg,rgba(123,30,58,0.45),rgba(213,154,174,0.08))] bg-clip-text lowercase">
            {siteName}
          </p>
        </div>

        <div className="relative z-10 -mt-2 flex flex-col items-center justify-between gap-3 pb-6 pt-4 text-xs text-charcoal-soft sm:flex-row">
          <p>the art of taking care.</p>
          <div className="flex items-center gap-5">
            <p>prices and products are placeholders while the brand takes shape.</p>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("open-control-panel"))}
              className="link-u rounded-full border border-line px-3 py-1.5 text-[12px] text-burgundy transition-colors hover:border-burgundy/50"
            >
              customize
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
