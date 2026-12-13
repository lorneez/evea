"use client";

import { useCompletePasswordRecovery } from "@convex-dev/auth/methods/email-password/react";
import { useState, type FormEvent } from "react";
import { AuthShell, PasswordField, Problem, useAuthError } from "@/components/account/shared";
import { useT } from "@/components/i18n";
import Link from "@/components/link";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";

export default function ResetPassword({ code }: { code: string }) {
  const t = useT();
  const explain = useAuthError();
  const state = useCompletePasswordRecovery(api.auth, { emailCode: code });
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (state.status !== "ready") return;
    setError("");
    const result = await state.completePasswordRecovery({ newPassword });
    if (result.status === "error") setError(explain(result.userError));
  }

  return (
    <AuthShell eyebrow={t("your account")} title={t("choose a new password.")}>
      {state.status === "loading" && <p role="status" className="text-center">{t("checking your link…")}</p>}
      {state.status === "error" && (
        <>
          <Problem>{explain(state.userError)}</Problem>
          <Button asChild size="lg" className="mt-6 w-full"><Link href="/forgot-password">{t("request a new link")}</Link></Button>
        </>
      )}
      {state.status === "complete" && (
        <>
          <p role="status" className="text-center">{t("your password is changed and you’re signed in.")}</p>
          <Button asChild size="lg" className="mt-6 w-full"><Link href="/account">{t("your account")}</Link></Button>
        </>
      )}
      {state.status === "ready" && (
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <PasswordField label={t("new password")} hint={t("10 characters or more.")} autoComplete="new-password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          <Problem>{error}</Problem>
          <Button type="submit" size="lg" disabled={state.pending}>{state.pending ? t("one moment…") : t("save new password")}</Button>
        </form>
      )}
    </AuthShell>
  );
}
