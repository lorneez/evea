"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useConvex, useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Field, PasswordField, Problem, useAuthError } from "@/components/account/shared";
import { useLocale, useT } from "@/components/i18n";
import Link from "@/components/link";
import { Button } from "@/components/ui/button";
import { useViewer, type Viewer } from "@/components/viewer";
import { api } from "@/convex/_generated/api";
import { localePath } from "@/lib/i18n";
import { SHOW_PRICES } from "@/lib/data";
import { useCatalog } from "@/lib/settings";

const RITUALS = "Email me rituals and stories from evéa.";
const LAUNCHES = "Email me about launches, availability and offers.";

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="glass rounded-[30px] p-7 sm:p-9">
      <h2 className="mb-5 font-subhead text-[25px] text-charcoal">{title}</h2>
      {children}
    </section>
  );
}

function Profile({ viewer }: { viewer: NonNullable<Viewer> }) {
  const t = useT();
  const save = useMutation(api.users.updateProfile);
  const [name, setName] = useState(viewer.name ?? "");
  const [note, setNote] = useState("");

  return (
    <Panel title={t("your name")}>
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          await save({ name });
          setNote(t("saved."));
        }}
      >
        <Field label={t("name (optional)")} autoComplete="given-name" maxLength={40} value={name} onChange={(e) => { setName(e.target.value); setNote(""); }} />
        <p className="text-[13px] text-charcoal-soft">{t("signed in as {email}", { email: viewer.email ?? "" })}</p>
        <div className="flex items-center gap-4">
          <Button type="submit" variant="secondary">{t("save")}</Button>
          <p role="status" className="text-[13px] text-burgundy">{note}</p>
        </div>
      </form>
    </Panel>
  );
}

function Emails({ viewer }: { viewer: NonNullable<Viewer> }) {
  const t = useT();
  const locale = useLocale();
  const save = useMutation(api.users.updateProfile);
  const rows = [
    { key: "emailRituals" as const, label: RITUALS },
    { key: "emailLaunches" as const, label: LAUNCHES },
  ];

  return (
    <Panel title={t("notifications and email")}>
      <div className="flex flex-col gap-4">
        {rows.map((row) => (
          <label key={row.key} className="flex gap-3 text-[14px] leading-relaxed">
            <input
              type="checkbox"
              className="mt-1 size-4 shrink-0 accent-burgundy"
              checked={viewer[row.key]}
              onChange={(e) => {
                const next = { emailRituals: viewer.emailRituals, emailLaunches: viewer.emailLaunches, [row.key]: e.target.checked };
                void save({ ...next, locale, consentText: rows.filter((r) => next[r.key]).map((r) => t(r.label)).join(" ") });
              }}
            />
            {t(row.label)}
          </label>
        ))}
        <p className="text-xs text-charcoal-soft">{t("unsubscribe anytime. messages about your account are always sent.")}</p>
      </div>
    </Panel>
  );
}

function Password() {
  const t = useT();
  const explain = useAuthError();
  const change = useMutation(api.auth.changePassword);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNote("");
    const result = await change({ currentPassword: current, newPassword: next });
    if ("userError" in result) return setError(explain(result.userError));
    setCurrent("");
    setNext("");
    setNote(t("password changed."));
  }

  return (
    <Panel title={t("password")}>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <PasswordField label={t("current password")} autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
        <PasswordField label={t("new password")} hint={t("10 characters or more.")} autoComplete="new-password" required value={next} onChange={(e) => setNext(e.target.value)} />
        <Problem>{error}</Problem>
        <div className="flex items-center gap-4">
          <Button type="submit" variant="secondary">{t("change password")}</Button>
          <p role="status" className="text-[13px] text-burgundy">{note}</p>
        </div>
      </form>
    </Panel>
  );
}

function Data() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const convex = useConvex();
  const remove = useMutation(api.users.deleteAccount);
  const { signOut } = useAuthActions();
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState("");
  const word = t("delete");

  async function download() {
    const data = await convex.query(api.users.exportMine, {});
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "evea-account-data.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function leave() {
    await signOut().catch(() => {});
    router.push(localePath(locale, "/"));
    router.refresh();
  }

  return (
    <Panel title={t("your data")}>
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={download}>{t("download my data")}</Button>
        <Button variant="outline" onClick={leave}>{t("sign out")}</Button>
      </div>
      {confirming ? (
        <form
          className="mt-6 flex flex-col gap-4 border-t border-line pt-6"
          onSubmit={async (e) => {
            e.preventDefault();
            if (typed.trim().toLowerCase() !== word.toLowerCase()) return;
            await remove({});
            await leave();
          }}
        >
          <Field label={t("this can’t be undone. type “{word}” to confirm.", { word })} autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
          <div className="flex gap-3">
            <Button type="submit" variant="dark" disabled={typed.trim().toLowerCase() !== word.toLowerCase()}>{t("delete my account")}</Button>
            <Button type="button" variant="ghost" onClick={() => setConfirming(false)}>{t("cancel")}</Button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className="link-u mt-5 py-2 text-[13px] text-raspberry">
          {t("delete my account")}
        </button>
      )}
    </Panel>
  );
}

export default function Account() {
  const t = useT();
  const viewer = useViewer();
  const { discountPct, discountCode } = useCatalog();

  if (!viewer) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <p className="lead">{t("sign in to see your account.")}</p>
        <Button asChild size="lg" className="mt-7"><Link href="/signin">{t("sign in")}</Link></Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 pb-24 pt-14 sm:px-8">
      <p className="eyebrow">{t("your account")}</p>
      <h1 className="h-section mt-4">{viewer.name ? t("hello, {name}.", { name: viewer.name }) : t("hello.")}</h1>
      {SHOW_PRICES && <p className="lead mt-4">{t("code {code} takes {pct}% off your bag, and it’s already applied.", { code: discountCode, pct: discountPct })}</p>}
      <div className="mt-10 grid items-start gap-6 md:grid-cols-2">
        <Profile viewer={viewer} />
        <Emails viewer={viewer} />
        <Password />
        <Data />
      </div>
      {viewer.isEditor && (
        <Link href="/news/studio" className="link-u mt-8 inline-block py-2 text-burgundy">newsroom studio →</Link>
      )}
    </div>
  );
}
