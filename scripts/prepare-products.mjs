// Web pictures for the photographed products, from art-source/<product>/.
// Run: swift scripts/prepare-art.swift, then node scripts/prepare-products.mjs
import { existsSync, mkdirSync } from "node:fs";
import sharp from "sharp";

// a 4:5 card for the plain-backdrop views
const CW = 640;
const CH = 800;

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
// Some pieces have no marble photograph that can be made square. Their cards stand
// the lifted piece on a bare stretch of her marble.
async function stand(cut, box, out) {
  const stone = await carry("art-source/hand-mirror.webp", 1200, { left: 0, top: 0, width: 470, height: 1003 });
  const piece = await sharp(cut).trim().resize({ ...box, fit: "inside" }).png().toBuffer();
  const { width, height } = await sharp(piece).metadata();
  const at = { left: Math.round((1200 - width) / 2), top: Math.round((1200 - height) / 2) };
  const alpha = await sharp(piece).extractChannel("alpha").linear(0.35, 0).toBuffer();
  const shade = await sharp({ create: { width, height, channels: 3, background: "#5a3426" } }).joinChannel(alpha).png().toBuffer();
  const cast = await sharp(shade).extend({ top: 40, bottom: 40, left: 40, right: 40, background: "#00000000" }).blur(14).png().toBuffer();
  await sharp(stone)
    .composite([{ input: cast, left: at.left - 28, top: at.top - 22 }, { input: piece, ...at }])
    .jpeg({ quality: 90 })
    .toFile(out);
}
async function placed(id, box, plainBox) {
  await stand(`public/vanity/${id}.png`, box, `public/products/${id}.jpg`);
  mkdirSync(`public/products/${id}/`, { recursive: true });
  await (await plain(`public/vanity/${id}.png`, plainBox)).toFile(`public/products/${id}/plain.jpg`);
}
await placed("hand-cream", { width: 640, height: 900 }, { width: 300, height: 470 });
await placed("gua-sha", { width: 600, height: 640 }, { width: 340, height: 420 });
await placed("cleanser", { width: 700, height: 840 }, { width: 300, height: 470 });
await placed("cheek-balm", { width: 700, height: 800 }, { width: 380, height: 450 });
await placed("eye-patches", { width: 760, height: 800 }, { width: 400, height: 450 });

await placed("lip-liner", { width: 900, height: 700 }, { width: 500, height: 430 });
await placed("sheet-masks", { width: 860, height: 800 }, { width: 500, height: 450 });

// styled scenes not already written with the singles
for (const id of ["lip-liner", "cleanser", "sheet-masks", "eye-patches", "scrunchies", "cheek-balm", "hand-cream"]) {
  await sharp(`art-source/${id}-scene.webp`).resize({ width: 1400 }).jpeg({ quality: 86 }).toFile(`public/products/${id}/scene.jpg`);
}
// the sleep mask and the travel case: each color on her marble, then her styled
// photograph of it, then the plain backdrop
for (const [id, colors, box, plainBox] of [
  ["sleep-mask", ["burgundy", "ivory", "rose", "charcoal"], { width: 920, height: 700 }, { width: 500, height: 430 }],
  ["travel-case", ["burgundy", "ivory", "rose"], { width: 860, height: 800 }, { width: 480, height: 430 }],
]) {
  const out = `public/products/${id}/`;
  mkdirSync(out, { recursive: true });
  for (const color of colors) {
    const cut = `public/vanity/${id}${color === "burgundy" ? "" : "--" + color}.png`;
    await stand(cut, box, `${out}${color}.jpg`);
    await (await plain(cut, plainBox)).toFile(`${out}${color}-plain.jpg`);
    await sharp(`art-source/${id}/${color}-scene.webp`).jpeg({ quality: 86 }).toFile(`${out}${color}-scene.jpg`);
  }
  await stand(`public/vanity/${id}.png`, box, `public/products/${id}.jpg`);
}
await placed("face-mist", { width: 500, height: 780 }, { width: 300, height: 470 });
await placed("beauty-box", { width: 820, height: 700 }, { width: 460, height: 430 });
await placed("drawer-organizer", { width: 860, height: 760 }, { width: 480, height: 430 });
console.log("product pictures written");
