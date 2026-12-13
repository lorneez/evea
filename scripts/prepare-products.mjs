// Web pictures for the photographed products, from art-source/<product>/.
// Run: swift scripts/prepare-art.swift, then node scripts/prepare-products.mjs
import { existsSync, mkdirSync } from "node:fs";
import sharp from "sharp";

const SRC = "art-source/sleep-mask/";
const OUT = "public/products/sleep-mask/";
mkdirSync(OUT, { recursive: true });

const W = 560;
const H = 367;
// a 4:5 card with room all round: the mask stays whole in square, wide and tall frames
const CW = 640;
const CH = 800;
const LEFT = (CW - W) / 2;
const TOP = (CH - H) / 2;

/** carry the backdrop on around the photograph, with no visible edge */
async function framed(file) {
  const shot = await sharp(file).resize(W, H).removeAlpha().png().toBuffer();
  // behind: the photograph's own outer pixels, run outwards and softened away
  const spread = await sharp(shot)
    .extend({ top: Math.floor(TOP), bottom: Math.ceil(TOP), left: LEFT, right: LEFT, extendWith: "copy" })
    .png()
    .toBuffer();
  const back = await sharp(spread).blur(38).png().toBuffer();
  // in front: the photograph, its rim fading into that
  const F = 34;
  const feather = await sharp(
    Buffer.from(
      `<svg width="${W}" height="${H}"><rect x="${F}" y="${F}" width="${W - 2 * F}" height="${H - 2 * F}" rx="${F}" fill="#fff"/></svg>`
    )
  )
    .blur(F / 2.2)
    .png()
    .toBuffer();
  const soft = await sharp(shot).ensureAlpha().composite([{ input: feather, blend: "dest-in" }]).png().toBuffer();
  return sharp(back).composite([{ input: soft, left: LEFT, top: Math.floor(TOP) }]).jpeg({ quality: 90 });
}

for (const color of ["burgundy", "ivory", "rose"]) {
  await (await framed(SRC + color + "-angle.webp")).toFile(OUT + color + ".jpg");
  await (await framed(SRC + color + "-front.webp")).toFile(`${OUT}${color}-front.jpg`);
  // a close-up is meant to fill its frame
  await sharp(SRC + color + "-detail.webp").jpeg({ quality: 90 }).toFile(`${OUT}${color}-detail.jpg`);
}
// the default picture used by the collections and the ritual pages
await (await framed(SRC + "burgundy-angle.webp")).toFile("public/products/sleep-mask.jpg");

/** a square of marble from the clean patch */
async function carry(file, side, region) {
  const patch = await sharp(file).extract(region).removeAlpha().png().toBuffer();
  return sharp(patch).resize(side, side, { fit: "cover" }).png().toBuffer();
}

// Every other piece is shown on the marble it was photographed on. Frames on the
// site crop from square to 4:3 and 4:5, so each card is a square with room round
// the product: `side` is that square, in the photograph's own pixels, and `clean`
// is a patch of the same photograph with nothing on it, to carry the marble on.
async function marble(file, side, clean) {
  const { width, height } = await sharp(file).metadata();
  const w = Math.min(width, side);
  const h = Math.min(height, side);
  const rim = Math.max(2, Math.round(side * 0.022));
  const shot = await sharp(file)
    .extract({ left: Math.floor((width - w) / 2), top: Math.floor((height - h) / 2), width: w, height: h })
    .ensureAlpha()
    .png()
    .toBuffer();
  // "mirror": the photograph has bare stone above and below, so it is simply turned over at those edges
  if (clean === "mirror") {
    const rows = Math.ceil((side - height) / 2);
    const more = await sharp(file)
      .extract({ left: Math.floor((width - side) / 2), top: 0, width: side, height })
      .extend({ top: rows, bottom: rows, extendWith: "mirror" })
      .png()
      .toBuffer();
    return sharp(await sharp(more).extract({ left: 0, top: 0, width: side, height: side }).png().toBuffer())
      .resize(1200, 1200)
      .jpeg({ quality: 88 });
  }
  const back = await carry(file, side, clean(width, height));
  // only the edges that meet the added marble are feathered
  const x = w < side ? rim : -rim * 4;
  const y = h < side ? rim : -rim * 4;
  const feather = await sharp(
    Buffer.from(`<svg width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w - 2 * x}" height="${h - 2 * y}" fill="#fff"/></svg>`)
  )
    .blur(rim / 2)
    .png()
    .toBuffer();
  const soft = await sharp(shot).composite([{ input: feather, blend: "dest-in" }]).png().toBuffer();
  const flat = await sharp(back)
    .composite([{ input: soft, left: Math.floor((side - w) / 2), top: Math.floor((side - h) / 2) }])
    .png()
    .toBuffer();
  const enlarged = sharp(flat).resize(1200, 1200);
  return (side < 600 ? enlarged.sharpen({ sigma: 0.7 }) : enlarged).jpeg({ quality: 88 });
}

const left = (share) => (width, height) => ({ left: 0, top: 0, width: Math.round(width * share), height });
const right = (share) => (width, height) => ({ left: Math.round(width * (1 - share)), top: 0, width: Math.round(width * share), height });

// the same piece lifted onto a plain cream sweep: a further view in the product panel
const sweep = Buffer.from(
  `<svg width="${CW}" height="${CH}"><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d2bca8"/><stop offset=".5" stop-color="#cdb4a1"/><stop offset=".68" stop-color="#d8c1af"/><stop offset="1" stop-color="#dac3b1"/></linearGradient><rect width="${CW}" height="${CH}" fill="url(#g)"/></svg>`
);
async function plain(cutout, box) {
  const piece = await sharp(cutout).trim().resize({ ...box, fit: "inside" }).png().toBuffer();
  const { width, height } = await sharp(piece).metadata();
  const top = Math.round((CH - height) / 2);
  const shadow = Buffer.from(
    `<svg width="${CW}" height="${CH}"><ellipse cx="${CW / 2}" cy="${top + height}" rx="${width * 0.52}" ry="14" fill="#4a241c" opacity=".38"/></svg>`
  );
  return sharp(sweep)
    .composite([
      { input: await sharp(shadow).blur(12).png().toBuffer() },
      { input: piece, left: Math.round((CW - width) / 2), top },
    ])
    .jpeg({ quality: 90 });
}

// cut from a contact sheet, about 250 x 200 each: small, until full files arrive
// id, square, clean patch, cutout key, size on the plain sweep
const PIECES = [
  ["lip-treatment", 268, right(0.2), "no-001", { width: 420, height: 430 }],
  ["moisturizer", 232, right(0.14), "moisturizer", { width: 430, height: 430 }],
  ["travel-case", 252, right(0.028), "travel-case", { width: 480, height: 430 }],
];
for (const [id, side, clean, key, box] of PIECES) {
  const out = `public/products/${id}/`;
  mkdirSync(out, { recursive: true });
  for (const color of ["burgundy", "ivory", "rose"]) {
    await (await marble(`art-source/${id}/${color}-front.webp`, side, clean)).toFile(`${out}${color}.jpg`);
    const cut = `public/vanity/${key}${color === "burgundy" ? "" : "--" + color}.png`;
    await (await plain(cut, box)).toFile(`${out}${color}-plain.jpg`);
    // the angled and close-up photographs stay whole tiles, only enlarged
    for (const view of ["angle", "detail"]) {
      await sharp(`art-source/${id}/${color}-${view}.webp`)
        .resize({ width: 800 })
        .sharpen({ sigma: 0.6 })
        .jpeg({ quality: 90 })
        .toFile(`${out}${color}-${view}.jpg`);
    }
  }
  await (await marble(`art-source/${id}/burgundy-front.webp`, side, clean)).toFile(`public/products/${id}.jpg`);
}

// full-size photographs with no color choice; a styled scene is the second view
const SINGLES = [
  ["scrunchies", 1150, "mirror", { width: 440, height: 430 }],
  ["serum", 1260, left(0.33), { width: 300, height: 470 }],
  ["eye-cream", 1024, left(0.25), { width: 440, height: 430 }],
  ["hand-cream", 1300, left(0.3), { width: 300, height: 470 }],
  ["hand-mirror", 1340, left(0.3), { width: 340, height: 470 }],
  ["face-roller", 1450, "mirror", { width: 300, height: 470 }],
];
for (const [id, side, clean, box] of SINGLES) {
  mkdirSync(`public/products/${id}/`, { recursive: true });
  await (await marble(`art-source/${id}.webp`, side, clean)).toFile(`public/products/${id}.jpg`);
  await (await plain(`public/vanity/${id}.png`, box)).toFile(`public/products/${id}/plain.jpg`);
  if (!existsSync(`art-source/${id}-scene.webp`)) continue;
  await sharp(`art-source/${id}-scene.webp`).resize({ width: 1400 }).jpeg({ quality: 86 }).toFile(`public/products/${id}/scene.jpg`);
}
// Some photographs can't be made square: too wide with flowers to their edges, or
// a narrow upright tile. Their cards stand the lifted piece on a bare stretch of
// her marble; the styled photograph is the second view.
async function placed(id, box, plainBox) {
  const stone = await carry("art-source/hand-mirror.webp", 1200, { left: 0, top: 0, width: 520, height: 1003 });
  const piece = await sharp(`public/vanity/${id}.png`).trim().resize({ ...box, fit: "inside" }).png().toBuffer();
  const { width, height } = await sharp(piece).metadata();
  const at = { left: Math.round((1200 - width) / 2), top: Math.round((1200 - height) / 2) };
  const alpha = await sharp(piece).extractChannel("alpha").linear(0.35, 0).toBuffer();
  const shade = await sharp({ create: { width, height, channels: 3, background: "#5a3426" } }).joinChannel(alpha).png().toBuffer();
  const cast = await sharp(shade).extend({ top: 40, bottom: 40, left: 40, right: 40, background: "#00000000" }).blur(14).png().toBuffer();
  await sharp(stone)
    .composite([{ input: cast, left: at.left - 28, top: at.top - 22 }, { input: piece, ...at }])
    .jpeg({ quality: 90 })
    .toFile(`public/products/${id}.jpg`);
  mkdirSync(`public/products/${id}/`, { recursive: true });
  await (await plain(`public/vanity/${id}.png`, plainBox)).toFile(`public/products/${id}/plain.jpg`);
  const scene = sharp(`art-source/${id}-scene.webp`);
  // the liner's is a full-size wide one; the others are small upright tiles
  await (id === "lip-liner" ? scene.resize({ width: 1400 }).jpeg({ quality: 86 }) : scene.resize({ width: 900 }).sharpen({ sigma: 0.6 }).jpeg({ quality: 88 })).toFile(
    `public/products/${id}/scene.jpg`
  );
}
await placed("lip-liner", { width: 900, height: 700 }, { width: 500, height: 430 });
await placed("cleanser", { width: 700, height: 840 }, { width: 300, height: 470 });
await placed("cheek-balm", { width: 700, height: 800 }, { width: 380, height: 450 });
await placed("sheet-masks", { width: 700, height: 800 }, { width: 380, height: 450 });
// the scrunchies keep their full-size card; the boxed photograph is one more view
await sharp("art-source/scrunchies-scene.webp").resize({ width: 900 }).sharpen({ sigma: 0.6 }).jpeg({ quality: 88 }).toFile("public/products/scrunchies/scene.jpg");
console.log("product pictures written");
