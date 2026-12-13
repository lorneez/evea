"use client";

import { useSignUpWithEmailPassword } from "@convex-dev/auth/methods/email-password/react";
import { useState, type FormEvent } from "react";
import { AuthShell, Field, PasswordField, Problem, useAuthError } from "@/components/account/shared";
import { rich, useLocale, useT } from "@/components/i18n";
import Link from "@/components/link";
import { Button } from "@/components/ui/button";
import { holdProfile, useViewer } from "@/components/viewer";
import { api } from "@/convex/_generated/api";
import { track } from "@/lib/analytics";
import { SHOW_PRICES } from "@/lib/data";
import { useCatalog } from "@/lib/settings";

const MARKETING = "I’d like to receive news, rituals and offers from evéa by email. I can unsubscribe at any time.";

export default function SignUp() {
  const t = useT();
  const locale = useLocale();
  const viewer = useViewer();
  const explain = useAuthError();
  const { discountPct } = useCatalog();
  const { signUp, pending } = useSignUpWithEmailPassword(api.auth);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const result = await signUp({ email, password });
    if (!result.success) return setError(explain(result.userError));
    // held until the emailed link signs this browser in
    holdProfile({
      name: name.trim() || undefined,
      locale,
      ...(marketing ? { emailRituals: true, emailLaunches: true, consentText: t(MARKETING) } : {}),
    });
    track("signup_started");
    setSent(true);
  }

  if (viewer) {
    return (
      <AuthShell eyebrow={t("your account")} title={t("you’re signed in.")}>
        <Button asChild size="lg" className="w-full"><Link href="/account">{t("your account")}</Link></Button>
      </AuthShell>
    );
  }

  if (sent) {
    return (
      <AuthShell eyebrow={t("one more step")} title={t("check your email.")}>
        <p role="status" className="text-center text-[15px] leading-relaxed text-charcoal">
          {t("we sent a link to {email}. open it in this browser to finish creating your account.", { email })}
        </p>
        <button type="button" onClick={() => setSent(false)} className="link-u mx-auto mt-6 block py-2 text-[13px] text-burgundy">
          {t("use a different email")}
        </button>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow={t("create an account")}
      title={SHOW_PRICES ? t("take {pct}% off your first ritual.", { pct: discountPct }) : t("a place of your own.")}
      lead={t(SHOW_PRICES ? "an email and a password. your welcome offer is applied when you sign in." : "an email and a password.")}
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <Field label={t("name (optional)")} autoComplete="given-name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
        <Field label={t("email address")} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordField label={t("password")} hint={t("10 characters or more.")} autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <label className="flex gap-3 text-[13px] leading-relaxed text-charcoal">
          <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="mt-1 size-4 shrink-0 accent-burgundy" />
          {t(MARKETING)}
        </label>
        <Problem>{error}</Problem>
        <Button type="submit" size="lg" disabled={pending}>{pending ? t("one moment…") : t("create account")}</Button>
      </form>
      <p className="mt-5 text-center text-xs leading-relaxed text-charcoal-soft">
        {rich(t("by creating an account you agree to the {terms} and {privacy}."), {
          terms: <Link href="/terms" className="link-u text-burgundy">{t("preview terms")}</Link>,
          privacy: <Link href="/privacy" className="link-u text-burgundy">{t("privacy policy")}</Link>,
        })}
      </p>
      <p className="mt-5 border-t border-line pt-5 text-center text-[14px] text-charcoal">
        {t("already have an account?")}{" "}
        <Link href="/signin" className="link-u text-burgundy">{t("sign in")}</Link>
      </p>
    </AuthShell>
  );
}
