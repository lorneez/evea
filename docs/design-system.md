# Design system

Direction: clean, elegant Apple-style glass with depth, in Evea's brand. The
site should feel alive while idle, never intrusive.
Brand values come from `evelina_business_vision.md`, which wins on conflict.

## Files

| File | Holds |
|---|---|
| `app/styles/tokens.css` | color, type, layout, radius, shadow, motion, z-index tokens |
| `app/styles/base.css` | element resets, focus ring |
| `app/styles/type.css` | `home-title`, `display-giant`, `h-section`, `h-card`, `lead`, `eyebrow`, `label` |
| `app/styles/glass.css` | `glass`/`paper`, `nav-glass`, `lacquer`, `lift` |
| `app/styles/ambient.css` | the one shine on the brand name; the flowing background is components/water.tsx (WebGL) |
| `app/styles/surfaces.css` | `page`, text-link underline, image zoom, landing vanity sizing |
| `app/styles/motion.css` | arrivals, sheets, reduced motion |
| `app/styles/keepsake.css` | the five on the home page: photographed leather, lace, paper, wax and clip (cut by scripts/prepare-materials.mjs). Decorative materials are photographs, not drawn in CSS |
| `app/styles/vanity.css` | the vanity scenes and their light |
| `components/ui/` | Radix primitives styled with CVA |

## Rules

- Large burgundy surfaces use the leather (`leather`, `leather-strip`); buttons
  and badges stay smooth, and light backgrounds stay as they are.
- Ivory leads, burgundy is the accent. Raspberry is for seasonal campaigns and
  form errors only.
- One primary button per view; other actions are text links.
- Panels are glass (`glass`), and need the ambient colour behind them.
- Pills for buttons and navigation, 26-36px corners for glass panels, the arch
  for page-opening images.
- One shine per view, and it belongs to the brand name. Photographs hold still.
- Idle motion is slow, low-contrast, CSS transform/opacity, and off under
  reduced motion. No particles, bouncing or flashing.
- Light on the vanity sits behind a product and never brightens it.
- Do not name a spacing token after a class (`--spacing-section` once generated
  an `h-section` height utility and broke every headline).
- `next/image` cannot be used for files in `public/`: the optimizer fetches them
  without the gate cookie and gets a 401.

## Not done yet

- `home`, `shop` and the other pages are still client components because the
  catalog and translations are read on the client.
- No Storybook or automated browser tests.
