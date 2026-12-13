# Task: save and share the vanity, and make the site production ready

Read `evelina_business_vision.md`, `AGENTS.md` and `README.md` first. Next.js
and Convex differ from your training data. Ask before pushing: a push to `main`
deploys the live site (SST on AWS, Convex production).

## Where things stand (Dec 12, 2026)

Live: https://d2p5578liehjv0.cloudfront.net (password gated). Mobile has been
approved. The vanity is at `/cart`: `components/vanity/vanity.tsx`,
`lib/vanity-scenes.ts`, images built by `swift scripts/prepare-art.swift`.

## 1. Save and share (requested)

- The bag lives only in React state (`lib/store.tsx`) and empties on refresh.
  Saving it comes first. A line is product id + color + quantity; resolve
  names and prices from the live catalog, not from a saved copy.
- Then let someone share their vanity by link, with no personal data in it.
- Open question: the whole site is password gated, so a shared link only opens
  for people with the password. Ask whether that is fine for the preview.

## 2. Production readiness (requested)

Start by auditing, then propose a plan and get it approved before building.

Already known:
- Convex has only email signup and control-panel settings. Signup has no rate
  limit, and no email is ever sent.
- The welcome discount is applied in the browser only.
- Checkout is not connected. There is no auth and no order storage.
- Files in `public/` are served by CloudFront without the password.
- The control-panel passcode is the site password.
- The beauty box, drawer organizer and towel have price 0 ("price to come").
- Vanity images are large PNGs (several hundred KB each, `public/vanity/`).
- "evéa" is a placeholder name and is not cleared. The site is `noindex`.
- `README.md` still says the SST app is not deployed.

Decisions to ask the user for, not to assume:
- Does "prod ready" include taking real payments? Which provider?
- Customer accounts, or email only?
- A real domain, given the name is undecided?
- Should the images go behind the password?

Real selling also needs real products, prices and substantiated claims; say so
if payments come up.

## Preferences learned

- Elegant and feminine; the user called a falling-petal effect childish.
- The five that lead: lip treatment, silk sleep mask, eye patches, night serum,
  rose water mist. Every product stays; keep it cohesive.
- Ivory leads the palette; burgundy is an accent.

## Still waiting on the user

Drawer, deep drawer and cabinet pictures to match the ivory vanity; prices for
the three new pieces; lip shades.
