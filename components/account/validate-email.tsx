"use client";

import { useCompleteSignUpWithEmailPassword } from "@convex-dev/auth/methods/email-password/react";
import { AuthShell, Problem, useAuthError } from "@/components/account/shared";
import { useT } from "@/components/i18n";
import Link from "@/components/link";
import { Button } from "@/components/ui/button";
import { useViewer } from "@/components/viewer";
import { api } from "@/convex/_generated/api";

export default function ValidateEmail({ code }: { code: string }) {
  const t = useT();
  const viewer = useViewer();
  const explain = useAuthError();
  const state = useCompleteSignUpWithEmailPassword(api.auth, { emailCode: code });
  const title =
    state.status === "complete"
      ? viewer?.name ? t("welcome, {name}.", { name: viewer.name }) : t("welcome — you’re in.")
      : t("confirming your email.");

  return (
    <AuthShell eyebrow={t("your account")} title={title}>
      {state.status === "loading" && <p role="status" className="text-center">{t("checking your link…")}</p>}
      {state.status === "error" && (
        <>
          <Problem>{explain(state.userError)}</Problem>
          <Button asChild size="lg" className="mt-6 w-full"><Link href="/signin">{t("sign in")}</Link></Button>
        </>
      )}
      {state.status === "complete" && (
        <>
          <p role="status" className="text-center text-[15px]">{t("your account is ready and your welcome offer is applied.")}</p>
          <Button asChild size="lg" className="mt-6 w-full"><Link href="/shop">{t("shop the ritual")}</Link></Button>
          <Link href="/account" className="link-u mx-auto mt-4 block w-fit py-2 text-[14px] text-burgundy">{t("your account")}</Link>
        </>
      )}
    </AuthShell>
  );
}
