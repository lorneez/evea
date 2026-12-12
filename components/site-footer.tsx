"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useJoin } from "@/components/signup-backend";
import { useShop } from "@/lib/store";
import { WELCOME_CODE } from "@/lib/data";

/** Email-only signup, stored in Convex (see convex/signups.ts). */
export function SignupForm({ compact = false }: { compact?: boolean }) {
  const { signup, email, signedUp } = useShop();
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
      <div
        className="rounded-2xl border border-burgundy/25 bg-blush/50 px-5 py-4 text-left"
        role="status"
      >
        <p className="font-subhead text-[22px] leading-snug text-burgundy">
          welcome — you&rsquo;re in.
        </p>
        <p className="mt-1 text-sm leading-relaxed text-charcoal-soft">
          your account is <span className="text-charcoal">{email}</span>. code{" "}
          <span className="font-semibold tracking-[0.12em] text-burgundy">{WELCOME_CODE}</span>{" "}
          takes 10% off your bag, and it&rsquo;s already applied at checkout.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <div
        className={`flex flex-col gap-3 sm:flex-row ${
          compact ? "" : "mx-auto max-w-md"
        }`}
      >
        <label htmlFor="join-email" className="sr-only">
          email address
        </label>
        <input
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
          className="h-12 w-full min-w-0 rounded-full border border-line bg-[#fffdfb] px-5 text-[15px] text-charcoal sm:flex-1 placeholder:text-charcoal-soft focus:border-burgundy focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy}
          className="h-12 shrink-0 rounded-full bg-burgundy px-6 text-sm font-medium tracking-wide text-ivory transition-colors duration-300 hover:bg-burgundy-deep disabled:opacity-60"
        >
          {busy ? "joining…" : "claim 10% off"}
        </button>
      </div>
      {error && (
        <p id="join-error" role="alert" className="mt-3 text-sm text-raspberry">
          {error}
        </p>
      )}
      <p className="mt-3 text-xs leading-relaxed text-charcoal-soft">
        email only. no password, no spam — just the discount and the occasional note
        worth opening.
      </p>
    </form>
  );
}

export default function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-line/70">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1.2fr_1fr]">
          <div id="join">
            <p className="text-[11px] tracking-[0.22em] uppercase text-rose-deep">
              the ritual edit
            </p>
            <h2 className="mt-3 font-display text-[34px] leading-[1.05] text-charcoal lowercase">
              take 10% off your first ritual.
            </h2>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-charcoal-soft">
              join with your email. your account is your email — more detail only
              when you check out.
            </p>
            <div className="mt-6 max-w-md">
              <SignupForm />
            </div>
          </div>
          <div className="flex flex-col justify-between gap-10 md:items-end md:text-right">
            <Link
              href="/"
              className="font-display text-[30px] leading-none text-burgundy lowercase"
            >
              evéa
            </Link>
            <nav className="flex flex-col gap-2 md:items-end" aria-label="footer">
              <Link href="/shop" className="w-fit py-1.5 text-sm text-charcoal-soft transition-colors hover:text-burgundy">shop</Link>
              <Link href="/collections" className="w-fit py-1.5 text-sm text-charcoal-soft transition-colors hover:text-burgundy">collections</Link>
              <Link href="/ritual" className="w-fit py-1.5 text-sm text-charcoal-soft transition-colors hover:text-burgundy">ritual</Link>
              <Link href="/about" className="w-fit py-1.5 text-sm text-charcoal-soft transition-colors hover:text-burgundy">about</Link>
              <Link href="/quiz" className="w-fit py-1.5 text-sm text-charcoal-soft transition-colors hover:text-burgundy">what&rsquo;s best for me</Link>
              <Link href="/cart" className="w-fit py-1.5 text-sm text-charcoal-soft transition-colors hover:text-burgundy">your nightstand</Link>
            </nav>
            <p className="text-xs leading-relaxed text-charcoal-soft">
              the art of taking care.
              <br />
              prices and products are placeholders while the brand takes shape.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
