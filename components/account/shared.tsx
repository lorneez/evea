"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { useT } from "@/components/i18n";
import { Input } from "@/components/ui/input";

/** The centred glass panel every account page sits in. */
export function AuthShell({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-lg px-5 pb-24 pt-12 sm:pt-16">
      <p className="eyebrow text-center">{eyebrow}</p>
      <h1 className="mt-4 text-center font-display text-[clamp(34px,6vw,48px)] leading-[1.05] text-charcoal">{title}</h1>
      {lead && <p className="lead mt-4 text-center">{lead}</p>}
      <div className="glass mt-9 rounded-[32px] p-7 sm:p-10">{children}</div>
    </div>
  );
}

export function Field({ label, hint, ...props }: ComponentProps<typeof Input> & { label: string; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[13px] text-charcoal">{label}</span>
      <Input {...props} />
      {hint && <span className="mt-1.5 block text-xs text-charcoal-soft">{hint}</span>}
    </label>
  );
}

export function PasswordField({ label, hint, ...props }: ComponentProps<typeof Input> & { label: string; hint?: string }) {
  const t = useT();
  const [shown, setShown] = useState(false);
  return (
    <div>
      <div className="relative">
        <Field {...props} label={label} type={shown ? "text" : "password"} className="pr-20" />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-pressed={shown}
          className="absolute bottom-0 right-1 h-12 px-3 text-[13px] text-burgundy"
        >
          {shown ? t("hide") : t("show")}
        </button>
      </div>
      {hint && <p className="mt-1.5 text-xs text-charcoal-soft">{hint}</p>}
    </div>
  );
}

export function Problem({ children }: { children: ReactNode }) {
  return children ? <p role="alert" className="text-sm leading-relaxed text-raspberry">{children}</p> : null;
}

type AuthError = { error: string; retryAfterMs?: number; minimumLength?: number; maximumLength?: number };

/** The server's error codes, in our own words. */
export function useAuthError() {
  const t = useT();
  return (e: AuthError): string => {
    switch (e.error) {
      case "INVALID_EMAIL":
        return t("that email doesn’t look quite right — try again");
      case "EMAIL_TAKEN":
        return t("there’s already an account with that email. sign in, or reset your password.");
      case "RATE_LIMITED":
        return t("too many tries. wait {n} seconds and try again.", { n: Math.ceil((e.retryAfterMs ?? 60_000) / 1000) });
      case "PASSWORD_TOO_SHORT":
        return t("use at least {n} characters.", { n: e.minimumLength ?? 10 });
      case "PASSWORD_TOO_LONG":
        return t("use no more than {n} characters.", { n: e.maximumLength ?? 128 });
      case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
        return t("remove the space at the start or end of your password.");
      case "PASSWORD_TOO_COMMON":
        return t("that password is too common. try something only you would think of.");
      case "USER_NOT_FOUND":
      case "INVALID_CREDENTIALS":
        return t("that email and password don’t match.");
      case "EMAIL_NOT_FOUND":
        return t("we couldn’t find an account with that email.");
      case "MISSING_SECRET":
        return t("open the link in the same browser you started in, or request a new one.");
      case "INVALID_CHALLENGE":
      case "INCORRECT_CODE":
        return t("that link has expired or was already used. request a new one.");
      default:
        return t("something went wrong. please try again.");
    }
  };
}
