// Web pictures for the photographed products, from art-source/<product>/.
// Run: swift scripts/prepare-art.swift, then node scripts/prepare-products.mjs
import { mkdirSync } from "node:fs";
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

// The other three are cut from a contact sheet, about 250 x 200 per tile. That
// is too tight to carry the backdrop on, so each card stands the lifted product
// (from public/vanity) on a plain cream sweep like the mask's.
const PIECES = [
  // id, cutout key, size it may fill
  ["lip-treatment", "no-001", { width: 420, height: 430 }],
  ["moisturizer", "moisturizer", { width: 430, height: 430 }],
  ["travel-case", "travel-case", { width: 480, height: 430 }],
];
const sweep = Buffer.from(
  `<svg width="${CW}" height="${CH}"><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d2bca8"/><stop offset=".5" stop-color="#cdb4a1"/><stop offset=".68" stop-color="#d8c1af"/><stop offset="1" stop-color="#dac3b1"/></linearGradient><rect width="${CW}" height="${CH}" fill="url(#g)"/></svg>`
);

async function card(cutout, box) {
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

for (const [id, key, box] of PIECES) {
  const out = `public/products/${id}/`;
  mkdirSync(out, { recursive: true });
  for (const color of ["burgundy", "ivory", "rose"]) {
    const cut = `public/vanity/${key}${color === "burgundy" ? "" : "--" + color}.png`;
    await (await card(cut, box)).toFile(`${out}${color}.jpg`);
    // the angled and close-up photographs stay whole tiles, only enlarged
    for (const view of ["angle", "detail"]) {
      await sharp(`art-source/${id}/${color}-${view}.webp`)
        .resize({ width: 800 })
        .sharpen({ sigma: 0.6 })
        .jpeg({ quality: 90 })
        .toFile(`${out}${color}-${view}.jpg`);
    }
  }
  await (await card(`public/vanity/${key}.png`, box)).toFile(`public/products/${id}.jpg`);
}
console.log("product pictures written");
