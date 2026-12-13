"use client";

import { useMutation } from "convex/react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useLocale, useT } from "@/components/i18n";
import Link from "@/components/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { api } from "@/convex/_generated/api";
import {
  CONSENT_VERSION,
  consentKey,
  privacySignal,
  readConsent,
  saveConsent,
  setSender,
  subscribeConsent,
  track,
} from "@/lib/analytics";
import { stripLocale } from "@/lib/i18n";

const OPEN_EVENT = "open-cookie-preferences";
export const openCookiePreferences = () => window.dispatchEvent(new Event(OPEN_EVENT));

/** Where the visitor came from, read once on arrival: host and campaign tags only. */
function arrival() {
  const query = new URLSearchParams(window.location.search);
  let referrerHost: string | undefined;
  try {
    const host = new URL(document.referrer).host;
    if (host !== window.location.host) referrerHost = host;
  } catch {}
  return {
    referrerHost,
    utmSource: query.get("utm_source") ?? undefined,
    utmMedium: query.get("utm_medium") ?? undefined,
    utmCampaign: query.get("utm_campaign") ?? undefined,
  };
}

/** The cookie banner, the preferences panel, and the wiring that sends events. */
export default function Consent() {
  const t = useT();
  const locale = useLocale();
  const pathname = usePathname();
  const record = useMutation(api.analytics.recordConsent);
  const send = useMutation(api.analytics.track);
  const forget = useMutation(api.analytics.forget);
  // unknown on the server, so nothing about consent is rendered there
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => null);
  const [open, setOpen] = useState(false);
  const [wanted, setWanted] = useState(false);
  const [signal, setSignal] = useState(false);
  const [from] = useState(() => (typeof window === "undefined" ? {} : arrival()));

  useEffect(() => {
    setSender((event) => {
      const width = window.innerWidth;
      void send({
        ...event,
        ...from,
        path: stripLocale(window.location.pathname),
        locale,
        device: width < 640 ? "phone" : width < 1024 ? "tablet" : "desktop",
      }).catch(() => {});
    });
    return () => setSender(null);
  }, [send, locale, from]);

  const page = stripLocale(pathname);
  useEffect(() => {
    if (consent === "granted") track("page_view");
  }, [page, consent]);

  useEffect(() => {
    const show = () => {
      setSignal(privacySignal());
      setWanted(readConsent() === "granted");
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  function choose(accept: boolean) {
    const dropped = saveConsent(accept);
    void record({ visitorKey: consentKey(), analytics: accept, version: CONSENT_VERSION, signal: privacySignal() }).catch(() => {});
    if (dropped) void forget({ visitorId: dropped }).catch(() => {});
    setOpen(false);
  }

  return (
    <>
      {consent === "unset" && !open && (
        <section
          aria-label={t("cookies")}
          className="anim-fade-up fixed inset-x-3 bottom-3 z-[45] mx-auto max-w-3xl rounded-[26px] border border-line bg-paper/95 p-5 shadow-lift backdrop-blur-xl sm:p-6"
        >
          <p className="text-[13px] leading-relaxed text-charcoal-soft">
            {t("we use essential technologies to run our site. with your permission, we also use optional analytics to improve your experience.")}{" "}
            <Link href="/privacy" className="link-u text-burgundy">{t("privacy policy")}</Link>
          </p>
          {/* accept and reject are the same size and weight on purpose */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button size="sm" variant="secondary" onClick={() => choose(true)}>{t("accept optional cookies")}</Button>
            <Button size="sm" variant="secondary" onClick={() => choose(false)}>{t("reject optional cookies")}</Button>
            <button type="button" onClick={openCookiePreferences} className="link-u py-2 text-[13px] text-burgundy">
              {t("manage preferences")}
            </button>
          </div>
        </section>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="overflow-y-auto p-6 sm:p-10">
          <SheetTitle className="h-card text-charcoal">{t("cookie preferences")}</SheetTitle>
          <SheetDescription className="mt-3 text-[14px] leading-relaxed text-charcoal-soft">
            {t("choose what this browser stores. you can change this at any time from the foot of any page.")}
          </SheetDescription>
          <div className="mt-6 border-t border-line">
            <div className="flex items-start justify-between gap-6 border-b border-line py-5">
              <div>
                <p className="font-subhead text-[21px] text-charcoal">{t("essential")}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-charcoal-soft">
                  {t("the preview lock, signing in, your language, your bag and this choice. the site needs these.")}
                </p>
              </div>
              <span className="shrink-0 pt-2 text-[12px] uppercase tracking-[0.16em] text-rose-deep">{t("always on")}</span>
            </div>
            <div className="flex items-start justify-between gap-6 border-b border-line py-5">
              <div>
                <label htmlFor="consent-analytics" className="font-subhead text-[21px] text-charcoal">{t("analytics")}</label>
                <p className="mt-1 text-[13px] leading-relaxed text-charcoal-soft">
                  {t("which pages and pieces are looked at, so we can make them better. our own, never sold, no advertising.")}
                </p>
                {signal && (
                  <p className="mt-2 text-[13px] text-burgundy">{t("your browser asks sites not to track you, so this stays off.")}</p>
                )}
              </div>
              <Switch id="consent-analytics" checked={wanted && !signal} disabled={signal} onCheckedChange={setWanted} className="mt-2" />
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button onClick={() => choose(wanted && !signal)}>{t("save preferences")}</Button>
            <SheetClose className="link-u py-2 text-[13px] text-burgundy">{t("close")}</SheetClose>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
