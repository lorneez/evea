"use client";

import { useStartPasswordRecovery } from "@convex-dev/auth/methods/email-password/react";
import { useState, type FormEvent } from "react";
import { AuthShell, Field, Problem, useAuthError } from "@/components/account/shared";
import { useT } from "@/components/i18n";
import Link from "@/components/link";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";

export default function ForgotPassword() {
  const t = useT();
  const explain = useAuthError();
  const { startPasswordRecovery, pending } = useStartPasswordRecovery(api.auth);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const result = await startPasswordRecovery({ email });
    // an unknown address gets the same answer as a known one
    if (!result.success && result.userError.error !== "EMAIL_NOT_FOUND") return setError(explain(result.userError));
    setSent(true);
  }

  return (
    <AuthShell eyebrow={t("your account")} title={t("reset your password.")}>
      {sent ? (
        <p role="status" className="text-center text-[15px] leading-relaxed text-charcoal">
          {t("if there’s an account for {email}, a reset link is on its way. open it in this browser.", { email })}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <Field label={t("email address")} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Problem>{error}</Problem>
          <Button type="submit" size="lg" disabled={pending}>{pending ? t("one moment…") : t("email me a link")}</Button>
        </form>
      )}
      <p className="mt-6 text-center text-[14px]">
        <Link href="/signin" className="link-u text-burgundy">{t("back to sign in")}</Link>
      </p>
    </AuthShell>
  );
}
