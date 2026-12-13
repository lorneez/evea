"use client";

import { useSignInWithEmailPassword } from "@convex-dev/auth/methods/email-password/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthShell, Field, PasswordField, Problem, useAuthError } from "@/components/account/shared";
import { useLocale, useT } from "@/components/i18n";
import Link from "@/components/link";
import { Button } from "@/components/ui/button";
import { useViewer } from "@/components/viewer";
import { api } from "@/convex/_generated/api";
import { track } from "@/lib/analytics";
import { localePath } from "@/lib/i18n";

export default function SignIn() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const viewer = useViewer();
  const explain = useAuthError();
  const { signIn, pending } = useSignInWithEmailPassword(api.auth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const result = await signIn({ email, password });
    if (result.status !== "complete") return setError(explain(result.userError));
    track("signin");
    router.push(localePath(locale, "/account"));
    router.refresh();
  }

  if (viewer) {
    return (
      <AuthShell eyebrow={t("your account")} title={t("you’re signed in.")}>
        <Button asChild size="lg" className="w-full"><Link href="/account">{t("your account")}</Link></Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell eyebrow={t("your account")} title={t("welcome back.")}>
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <Field label={t("email address")} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordField label={t("password")} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <Link href="/forgot-password" className="link-u -mt-2 w-fit self-end py-1 text-[13px] text-burgundy">{t("forgot your password?")}</Link>
        <Problem>{error}</Problem>
        <Button type="submit" size="lg" disabled={pending}>{pending ? t("one moment…") : t("sign in")}</Button>
      </form>
      <p className="mt-6 border-t border-line pt-5 text-center text-[14px] text-charcoal">
        {t("new here?")}{" "}
        <Link href="/signup" className="link-u text-burgundy">{t("create an account")}</Link>
      </p>
    </AuthShell>
  );
}
