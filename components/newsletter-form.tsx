"use client";

import { useMutation } from "convex/react";
import { useState, type FormEvent } from "react";
import { rich, useLocale, useT } from "@/components/i18n";
import Link from "@/components/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import { track } from "@/lib/analytics";

const CONSENT = "By selecting Join the list, you ask to receive marketing emails from evéa, including news of The Night Ritual. Unsubscribe at any time.";

/** Email-only newsletter signup, stored in Convex with the wording agreed to. */
export default function NewsletterForm({ source = "footer", idSuffix = source }: { source?: string; idSuffix?: string }) {
  const t = useT();
  const locale = useLocale();
  const join = useMutation(api.signups.join);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const id = `news-email-${idSuffix}`;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const res = await join({ email: value, source, locale, consentText: t(CONSENT) });
      if (!res.ok) return setError(res.error);
      setError(null);
      setDone(true);
      track("newsletter_join", source);
    } catch {
      setError("couldn't reach the server — try again in a moment");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <p role="status" className="anim-fade-up font-subhead text-[22px] text-burgundy">
        {t("you’re on the list. thank you for being here.")}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor={id} className="sr-only">{t("email address")}</label>
        <Input
          id={id}
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder={t("your email")}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="sm:flex-1"
        />
        <Button type="submit" size="lg" variant="secondary" disabled={busy} className="shrink-0">
          {busy ? t("joining…") : t("join the list")}
        </Button>
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-3 text-sm text-raspberry">{t(error)}</p>}
      <p className="mt-3 text-xs leading-relaxed text-charcoal-soft">
        {t(CONSENT)}{" "}
        {rich(t("see our {policy}."), { policy: <Link href="/privacy" className="link-u text-burgundy">{t("privacy policy")}</Link> })}
      </p>
    </form>
  );
}
