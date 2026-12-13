"use client";

import { rich, useT } from "@/components/i18n";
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
  const t = useT();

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
      <div className="anim-fade-up paper rounded-md p-6 text-charcoal" role="status">
        <p className="font-subhead text-[26px] leading-snug">{t("welcome — you’re in.")}</p>
        <p className="mt-2 text-sm leading-relaxed text-charcoal-soft">
          {rich(t("your account is {email}. code {code} takes {pct}% off your bag, and it’s already applied at checkout."), {
            email: <span className="text-charcoal">{email}</span>,
            code: <span className="font-semibold tracking-[0.12em] text-burgundy">{discountCode}</span>,
            pct: discountPct,
          })}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="join-email" className="sr-only">
          {t("email address")}
        </label>
        <Input
          id="join-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder={t("your email")}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "join-error" : undefined}
          className="sm:flex-1"
        />
        <Button type="submit" size="lg" disabled={busy} className="shrink-0">
          {busy ? t("joining…") : t("claim {pct}% off", { pct: discountPct })}
        </Button>
      </div>
      {error && (
        <p id="join-error" role="alert" className="mt-3 text-sm text-raspberry">
          {t(error)}
        </p>
      )}
      <p className="mt-3 text-xs leading-relaxed text-charcoal-soft">
        {t("email only. no password, no spam — just the discount and the occasional note worth opening.")}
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
  const t = useT();
  return (
    <footer className="relative z-10 overflow-hidden pt-10">
      <div className="page">
        <div id="join" className="glass grid scroll-mt-24 gap-12 rounded-[36px] p-8 sm:p-14 md:grid-cols-[1.15fr_1fr] md:gap-16">
          <div>
            <p className="eyebrow !text-rose-deep">{t("the ritual edit")}</p>
            <h2 className="h-card mt-4 max-w-md text-charcoal">
              {t("take {pct}% off your first ritual.", { pct: discountPct })}
            </h2>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-charcoal-soft">
              {t("join with your email. your account is your email — more detail only when you check out.")}
            </p>
            <div className="mt-7 max-w-md">
              <SignupForm />
            </div>
          </div>
          <nav className="grid content-start grid-cols-2 gap-x-6 gap-y-1 md:pl-12" aria-label={t("footer")}>
            <p className="eyebrow col-span-2 mb-3 !text-rose-deep">{t("explore")}</p>
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="link-u w-fit py-1.5 font-subhead text-[22px] leading-tight text-charcoal transition-colors hover:text-burgundy"
              >
                {t(l.label)}
              </Link>
            ))}
          </nav>
        </div>

        {/* the name, set into the background */}
        <p
          aria-hidden="true"
          className="mt-10 select-none bg-[linear-gradient(180deg,rgb(123_30_58/0.5),rgb(213_154_174/0.1))] bg-clip-text pt-[0.12em] text-center font-display text-[clamp(6rem,27vw,22rem)] lowercase leading-[0.8] tracking-[-0.03em] text-transparent"
        >
          {siteName}
        </p>

        <div className="relative flex flex-col items-center justify-between gap-3 py-6 text-center text-xs text-charcoal-soft sm:flex-row sm:text-left">
          <p>{t("the art of taking care.")}</p>
          <div className="flex items-center gap-5">
            <p>{t("prices and products are placeholders while the brand takes shape.")}</p>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("open-control-panel"))}
              className="link-u px-1 py-1.5 text-[12px] text-burgundy transition-colors hover:border-burgundy/50"
            >
              customize
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
