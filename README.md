# evéa — brand site (design phase)

> **Name placeholder:** "evéa" is a temporary placeholder only. The final
> brand name is undecided and nothing here is legally cleared. Do not
> announce publicly.

Production codebase for Evelina's beauty & wellness brand. The Night
Ritual: considered nighttime beauty maintenance. Tagline: "The art of
taking care."

## Stack (locked decisions, Dec 9 2026)

- Next.js (App Router) + TypeScript + Tailwind CSS v4
- shadcn/ui-style components on Radix primitives
- Motion is CSS keyframes/transitions only (Framer Motion was removed)
- Fonts self-hosted via @fontsource (Bodoni Moda, Cormorant Garamond, Inter)
- Mock catalog and cart (no payments). The bag is saved in the browser
  (product id, color, quantity only) and a vanity can be shared as a
  `/cart?v=…` link
- Convex: accounts (`@convex-dev/auth`, email + password), newsletter list,
  consent-gated analytics, newsroom articles, control-panel settings
- Resend for account email
- SST config for AWS hosting (`sst.config.ts`). A push to `main` deploys
  production (`.github/workflows/deploy.yml`)

Deferred: Stripe payments, S3 media, Route 53 + Cloudflare DNS.

## Languages

English (default, no prefix) plus `/es`, `/ko`, `/zh`, `/ja`, `/fr`, `/de`,
`/pt`, `/vi`. The header menu remembers the choice in a `lang` cookie. English
text in the code is the lookup key for `lib/messages/*.json`, so a changed or
new string shows in English until translated. Policy pages are translated in
`lib/legal/translations/` (one file per language; the English in
`lib/legal/docs.ts` is the version that applies, so change both, and fill each
[BRACKETED] blank in every file). The control panel, newsroom studio and account
emails are English only. Translations have not been reviewed by native speakers
or a lawyer.

## Accounts, data and newsroom

Convex environment variables (`npx convex env set NAME value`, per deployment):

| Name | Purpose |
|---|---|
| `SITE_URL` | origin the emailed links open |
| `RESEND_API_KEY`, `SENDER_EMAIL` | real email; needs a verified domain |
| `DEV_EMAIL_LOG=1` | dev only: print emails to `npx convex logs`. Never on production |
| `PANEL_PASSCODE` | control panel |

- Starter stories: `npx convex run news:seed` (skips ones that exist).
- Editors write at `/news/studio`. Grant the role with
  `npx convex run users:makeEditor '{"userId":"..."}'`.
- Analytics is off until accepted; Global Privacy Control and Do Not Track
  count as "no"; records expire after about 13 months (`convex/crons.ts`).
- Policy text: `docs/legal/` (originals) and `lib/legal/docs.ts` (what the site
  shows). Highlighted `[BRACKETS]` still need filling and legal review.

## Search engines

Off by default. Setting `SITE_PUBLIC=1` removes the password gate and allows
indexing; `NEXT_PUBLIC_SITE_URL` sets canonical and sitemap addresses. **Do not
set it until the name is legally cleared.**

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

## Vanity images

`/cart` is built from photographs in `public/vanity/`, prepared from
`art-source/` by `swift scripts/prepare-art.swift` (macOS 14+). The current
files in `art-source/standins/` are low-resolution stand-ins; see
`docs/shot-list.md` for the replacements. Slot positions on each scene are in
`lib/vanity-scenes.ts`.

## Logos and icons

Originals are in `art-source/brand/`. `node scripts/prepare-brand.mjs` rebuilds
the favicon, app icons, link previews and `public/brand/` (logos and social
sizes).

The four main pieces have their own pictures in `art-source/<product>/`, in three colors.
After changing them run the Swift script (cutouts), then `node scripts/prepare-products.mjs`
(cards and gallery). The lip treatment, moisturizer and travel case are small tiles cut from a
contact sheet; replace them with full-size pictures when there are some. The serum, eye cream,
hand cream, hand mirror and face roller have full-size pictures: `art-source/<id>.webp`, plus
`<id>-scene.webp` for a styled second shot.

## Verify visually

Run `npm run dev` and click through every route in a real browser at ~1440px
and ~390px: `/`, `/shop`, `/collections`, `/ritual`, `/about`, `/quiz`, `/cart`, `/news`,
`/signup`, `/account`, `/privacy`.

`scripts/*.mjs` are the old headless-screenshot drivers. They hardcode a
sandbox Chromium path and will not run as-is on another machine.

## Brand rules (from the brief)

- Palette: Warm Ivory `#F6F1EC`, Deep Burgundy `#7B1E3A`, Muted Blush
  `#F4DDE4`, Dusty Rose `#D59AAE`, Soft Charcoal `#302B2C`, Raspberry
  `#A83258` (seasonal accent only).
- Fonts: Bodoni Moda (headlines), Cormorant Garamond (subheads), Inter (body).
- Light theme locked — never follow `prefers-color-scheme: dark`.
- No default browser blue/purple on any link or button, in any state.
- Minimal short copy. No insecurity-selling, fake urgency, or anti-aging
  fear framing. No unsupported claims.
- Checkout is not connected; the cart is mock.
- Mouth tape is research-only — never feature it as a product.

## The Nightstand and The Vanity

- `/nightstand`: the first collection on one still life, with the visitor's own selection (kept in localStorage, `lib/nightstand.ts`).
- `/cart`: the vanity. Every listed piece has a place on it (`lib/vanity-scenes.ts`).
- Sample prices are switched on or off in the customize panel (offers tab). Checkout is off (`CHECKOUT_CONNECTED` in `lib/data.ts`).
- Pictures: `node scripts/prepare-night-ritual.mjs`, then `swift scripts/prepare-night-cutouts.swift`, then `node scripts/shrink-night-cutouts.mjs` (run after the older art scripts; rerunning `prepare-art.swift` overwrites these cut-outs, so run the night scripts again after it).
