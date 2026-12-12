# Vanity image shot list

19 images: 5 scenes and 14 products. The lip treatment, moisturizer, sleep
mask and travel case already have photos, and the night edit is composed
from those four.

## How to make them

1. Use an image generator that accepts reference images.
2. Make `scene-vanity` first. Attach it as a reference for the other four scenes.
3. Attach `public/products/moisturizer.jpg` as a style reference for every product.
4. Save each file into `art-source/` under the name shown, as PNG or JPG.
5. Longest side at least 2400 px for scenes and 1600 px for products.
6. Do not remove backgrounds. That is done afterwards.

## Text to add to every prompt

**Scenes:**

> Photorealistic interior photograph, shot on a full-frame camera with a 50mm
> lens. Soft warm evening light from the upper left. Palette: warm ivory
> #F6F1EC, deep burgundy #7B1E3A, muted blush #F4DDE4, dusty rose #D59AAE,
> soft charcoal #302B2C. Understated, editorial, matte finishes. No people, no
> text, no logos, no gold foil, no glitter, no bows. No skincare products,
> bottles or jars anywhere. Leave the described surfaces clear.

**Products:**

> Photorealistic studio product photograph of a single object, in the same
> packaging family and lighting as the reference image: matte deep burgundy,
> frosted glass, brushed rose-toned metal. Soft light from the upper left.
> Plain seamless warm ivory background with clear contrast to the object. The
> whole object is in frame with a margin around it. No text, no logos, no
> labels with writing, no props, no hands.

## Scenes (landscape 5:4)

Keep everything important away from the left and right edges. The site crops
these slightly, to 7:6.

| File | Prompt |
|---|---|
| `scene-vanity` | A feminine dressing vanity seen straight on, camera slightly above the tabletop, the whole piece in frame down to the floor. Arched mirror framed in deep burgundy. Wide, mostly empty tabletop. On the left of the body, two stacked closed drawers, the lower one deeper. On the right, a closed cabinet with two doors. A small closed burgundy leather beauty box on the left of the tabletop. Warm blush wall, a few dried stems at the far edge. |
| `scene-little-drawer` | Looking straight down into the shallow top drawer of the same vanity, pulled open and filling the frame. Blush velvet lining, five generous empty compartments: three across the top, two below on the left and middle. |
| `scene-deep-drawer` | Looking straight down into the deep lower drawer of the same vanity, pulled open and filling the frame. Ivory linen lining, four large empty compartments: two tall ones on the left and middle, two stacked on the right. |
| `scene-cabinet` | The same cabinet with both doors open, seen straight on. Two deep empty shelves, one above the other, each with plenty of headroom. A folded ivory towel at the far edge only. |
| `scene-beauty-box` | Looking down at a steep angle into the same beauty box, lid open, filling the frame. Blush velvet tray with two large empty hollows side by side. |

## Products (square 1:1)

The viewpoint matters: it has to match the surface the object sits on.

| File | Viewpoint | Prompt |
|---|---|---|
| `cuticle-oil` | from directly above, lying flat | A small glass dropper bottle of pale amber oil with a burgundy cap. |
| `lip-liner` | from directly above, lying flat | A slim lip liner pencil in a rosy neutral, matte burgundy barrel, cap beside it. |
| `cheek-balm` | from directly above | An open round compact of sheer rose cream cheek balm. |
| `scrunchies` | from directly above | Three mulberry silk scrunchies, deep burgundy, dusty rose and muted blush, loosely overlapping. |
| `eye-patches` | from directly above | An open shallow round jar holding stacked crescent-shaped hydrogel eye patches. |
| `sheet-masks` | from directly above | Five sealed sheet mask sachets, matte blush and burgundy, fanned neatly. |
| `cleanser` | straight on, standing | A tall frosted pump bottle of gentle cleanser with a burgundy pump. |
| `serum` | straight on, standing | A frosted glass serum bottle with a brushed rose-toned pump. |
| `face-roller` | from directly above, lying flat | A rose quartz facial roller with a brushed rose-toned frame. |
| `gua-sha` | from directly above | A smooth palm-sized rose quartz gua sha stone. |
| `face-mist` | straight on, standing | A slim frosted spray bottle of pale rose water with a burgundy collar. |
| `hand-cream` | straight on, standing on its cap | A soft matte burgundy squeeze tube of hand cream. |
| `eye-cream` | straight on, standing | A very small frosted glass jar with a burgundy lid. |
| `hand-mirror` | straight on, upright | A small weighty round hand mirror with a burgundy leather-wrapped handle. |

## Gold trifold mirror (replaces the arched mirror)

Attach `art-source/standins/scene-vanity.png` and send:

> Edit this photo. Replace only the arched mirror with an antique European
> trifold dressing mirror: a tall arched centre panel with two narrower hinged
> side panels angled slightly inward, in a finely carved, aged, softly tarnished
> gold frame with a small floral crest. Elegant and feminine, matte antique
> gold, no glitter, no bows. The whole mirror must be inside the frame with a
> little space above it. Keep the vanity, drawers, cabinet, leather box, wall,
> floor, lighting, camera angle and image size exactly the same, and leave the
> tabletop as empty as it is now. Photorealistic, no text.

Save it as `art-source/scene-vanity.png`, then run `swift scripts/prepare-art.swift`.
The mirror light sweep and the tabletop slots in `lib/vanity-scenes.ts` then
need fitting to the new picture.

## Ivory vanity with the gold mirror (supersedes the burgundy prompts)

Ivory leads the palette. The box and towel are sold as products, so they must
not be in the scene pictures. Attach `art-source/standins/scene-vanity.png`:

> Edit this photo. Repaint the vanity in a soft warm ivory lacquer (#F6F1EC)
> with muted blush and dusty rose touches and only small deep burgundy accents.
> Replace the arched mirror with an antique European trifold dressing mirror: a
> tall arched centre panel and two narrower side panels angled inward, finely
> carved aged gold frame with a small floral crest, matte, no glitter, no bows,
> entirely inside the picture. Remove the leather box and leave the tabletop
> completely empty. Keep the camera angle, layout of drawers and cabinet, and
> image size. Photorealistic, no text.

For the cabinet, ask for two completely empty shelves with no towel. New
product files: `beauty-box`, `cotton-towel`, `drawer-organizer`.
