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
- Framer Motion for motion
- Mock data only — no backend yet

Deferred to the real-build phase: AWS SST hosting, Convex (probable)
database, AWS Cognito auth, Stripe payments, SES email, S3 + CloudFront
media, Route 53 + Cloudflare DNS.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

## Verify visually

```bash
npm run dev &
/opt/meta-chromium/chrome --headless=new --no-sandbox --disable-gpu \
  --remote-debugging-port=9222 --user-data-dir=/tmp/evea-chrome \
  --window-size=1440,900 about:blank &
node scripts/shot.mjs http://127.0.0.1:3000 screenshots
```

Screenshots land in `screenshots/`. The driver also audits the page for
default-blue link text and reports console errors.

## Brand rules (from the brief)

- Palette: Warm Ivory `#F6F1EC`, Deep Burgundy `#7B1E3A`, Muted Blush
  `#F4DDE4`, Dusty Rose `#D59AAE`, Soft Charcoal `#302B2C`, Raspberry
  `#A83258` (seasonal accent only).
- Fonts: Bodoni Moda (headlines), Cormorant Garamond (subheads), Inter (body).
- Light theme locked — never follow `prefers-color-scheme: dark`.
- No default browser blue/purple on any link or button, in any state.
- Minimal short copy. No insecurity-selling, fake urgency, or anti-aging
  fear framing. No unsupported claims.
- Email signup is simulated front-end only (no backend, no network calls).
  Checkout is not connected.
- Mouth tape is research-only — never feature it as a product.
