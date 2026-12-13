/** First-party analytics, in the browser. Nothing is stored or sent until the
 *  visitor accepts, and a Global Privacy Control or Do Not Track signal counts
 *  as "no". */

export const CONSENT_VERSION = 1;
const CONSENT_COOKIE = "consent";
const VISITOR_COOKIE = "vid";
const SESSION_KEY = "evea:session";
const YEAR = 60 * 60 * 24 * 365;
const IDLE_MS = 30 * 60 * 1000;

export type Consent = "granted" | "denied" | "unset";

export type EventName =
  | "page_view"
  | "product_view"
  | "add_to_bag"
  | "remove_from_bag"
  | "checkout_click"
  | "quiz_complete"
  | "share_vanity"
  | "article_view"
  | "signup_started"
  | "signin"
  | "newsletter_join"
  | "language_change";

export type Sent = { visitorId: string; sessionId: string; name: EventName; ref?: string };

const readCookie = (name: string) =>
  document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);

function writeCookie(name: string, value: string, maxAge: number) {
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${name}=${value}; path=/; max-age=${maxAge}; samesite=lax${secure}`;
}

export function privacySignal(): boolean {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.globalPrivacyControl === true || nav.doNotTrack === "1";
}

export function readConsent(): Consent {
  if (privacySignal()) return "denied";
  const [version, choice] = (readCookie(CONSENT_COOKIE) ?? "").split(".");
  if (Number(version) !== CONSENT_VERSION) return "unset";
  return choice === "1" ? "granted" : "denied";
}

const listeners = new Set<() => void>();
export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** A random id that only says "same browser as before" (for the consent record too). */
export function consentKey(): string {
  try {
    const key = window.localStorage.getItem("evea:consent-key") ?? crypto.randomUUID();
    window.localStorage.setItem("evea:consent-key", key);
    return key;
  } catch {
    return crypto.randomUUID();
  }
}

export const visitorId = () => readCookie(VISITOR_COOKIE);

/** Saves the choice. Returns the visitor id that was dropped, if consent was withdrawn. */
export function saveConsent(accept: boolean): string | undefined {
  const old = visitorId();
  writeCookie(CONSENT_COOKIE, `${CONSENT_VERSION}.${accept ? 1 : 0}`, YEAR);
  if (!accept) {
    writeCookie(VISITOR_COOKIE, "", 0);
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {}
  }
  listeners.forEach((l) => l());
  return accept ? undefined : old;
}

function session(): string {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(SESSION_KEY) ?? "null") as { id: string; at: number } | null;
    const id = saved && Date.now() - saved.at < IDLE_MS ? saved.id : crypto.randomUUID();
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id, at: Date.now() }));
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

let send: ((event: Sent) => void) | null = null;
let waiting: Sent[] = [];

export function setSender(sender: typeof send) {
  send = sender;
  if (send) waiting.splice(0).forEach(send);
}

let lastView = { key: "", at: 0 };

export function track(name: EventName, ref?: string) {
  if (typeof window === "undefined" || readConsent() !== "granted") return;
  // a view reported twice in a moment (React replaying an effect) is one view
  if (name.endsWith("_view")) {
    const key = `${name}:${ref ?? ""}:${window.location.pathname}`;
    if (key === lastView.key && Date.now() - lastView.at < 1000) return;
    lastView = { key, at: Date.now() };
  }
  const id = visitorId() ?? crypto.randomUUID();
  writeCookie(VISITOR_COOKIE, id, 60 * 60 * 24 * 396);
  const event = { visitorId: id, sessionId: session(), name, ref };
  if (send) send(event);
  else waiting = [...waiting.slice(-20), event];
}
