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
- Mock catalog and cart (no payments, no auth). The bag is saved in the
  browser (product id, color, quantity only) and a vanity can be shared as a
  `/cart?v=…` link
- Convex: email signup only (`convex/signups.ts`); stores addresses, deduped
- SST config for AWS hosting (`sst.config.ts`) — not deployed yet

Deferred to the real-build phase: AWS Cognito auth, Stripe payments, SES email, S3 + CloudFront
media, Route 53 + Cloudflare DNS.

## Languages

The header menu switches between English (default), Spanish, Korean, Chinese,
Japanese, French, German, Portuguese and Vietnamese; the choice is kept in a
`lang` cookie. English text in the code is the lookup key for
`lib/messages/*.json`, so a changed or new string shows in English until its
translations are added. The control panel stays in English. Translations have
not been reviewed by native speakers.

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
and ~390px: `/`, `/shop`, `/collections`, `/ritual`, `/about`, `/quiz`, `/cart`.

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
- Email signup stores the address in Convex (dev deployment for now).
  Checkout is not connected; the cart is mock.
- Mouth tape is research-only — never feature it as a product.
