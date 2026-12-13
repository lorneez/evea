// Web pictures for the sleep mask from art-source/sleep-mask/.
// Run: node scripts/prepare-sleep-mask.mjs, then swift scripts/prepare-art.swift
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const SRC = "art-source/sleep-mask/";
const OUT = "public/products/sleep-mask/";
mkdirSync(OUT, { recursive: true });

const W = 504;
const H = 330;
// a 4:5 card with room all round: the mask stays whole in square, wide and tall frames
const CW = 640;
const CH = 800;
const LEFT = (CW - W) / 2;
const TOP = (CH - H) / 2;

/** carry the plain backdrop on around the photograph */
async function framed(file) {
  const shot = await sharp(file).resize(W, H).removeAlpha().png().toBuffer();
  // squeezed almost flat along the edge before stretching, so no streaks carry outward
  const stretch = async (input, region, width, height) => {
    const flat = region.width > region.height ? { width: 2, height: region.height } : { width: region.width, height: 3 };
    const strip = await sharp(await sharp(input).extract(region).png().toBuffer()).resize({ ...flat, fit: "fill" }).png().toBuffer();
    return sharp(strip).resize(width, height, { fit: "fill" }).blur(14).png().toBuffer();
  };
  // the photograph fades into the backdrop over its outer rows and columns
  const ramp = (x2, y2, a, b) =>
    Buffer.from(
      `<svg width="${W}" height="${H}"><linearGradient id="g" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-opacity="0"/><stop offset="${a}" stop-opacity="1"/><stop offset="${b}" stop-opacity="1"/><stop offset="1" stop-opacity="0"/></linearGradient><rect width="${W}" height="${H}" fill="url(#g)"/></svg>`
    );
  const soft = await sharp(shot)
    .ensureAlpha()
    .composite([{ input: ramp(0, 1, 0.07, 0.93), blend: "dest-in" }])
    .png()
    .toBuffer();
  // first the middle column, top and bottom; then its own edges carried sideways
  const column = await sharp({ create: { width: W, height: CH, channels: 3, background: "#e6d6c6" } })
    .composite([
      { input: await stretch(shot, { left: 0, top: 0, width: W, height: 8 }, W, TOP + 24), left: 0, top: 0 },
      { input: await stretch(shot, { left: 0, top: H - 8, width: W, height: 8 }, W, TOP + 24), left: 0, top: CH - TOP - 24 },
      { input: soft, left: 0, top: TOP },
    ])
    .png()
    .toBuffer();
  const softSides = await sharp(column)
    .ensureAlpha()
    .composite([
      {
        input: Buffer.from(
          `<svg width="${W}" height="${CH}"><linearGradient id="g"><stop offset="0" stop-opacity="0"/><stop offset=".05" stop-opacity="1"/><stop offset=".95" stop-opacity="1"/><stop offset="1" stop-opacity="0"/></linearGradient><rect width="${W}" height="${CH}" fill="url(#g)"/></svg>`
        ),
        blend: "dest-in",
      },
    ])
    .png()
    .toBuffer();
  return sharp({ create: { width: CW, height: CH, channels: 3, background: "#e6d6c6" } })
    .composite([
      { input: await stretch(column, { left: 0, top: 0, width: 4, height: CH }, LEFT + 24, CH), left: 0, top: 0 },
      { input: await stretch(column, { left: W - 4, top: 0, width: 4, height: CH }, LEFT + 24, CH), left: CW - LEFT - 24, top: 0 },
      { input: softSides, left: LEFT, top: 0 },
    ])
    .jpeg({ quality: 90 });
}

for (const color of ["burgundy", "ivory", "rose"]) {
  await (await framed(SRC + color + "-angle.webp")).toFile(OUT + color + ".jpg");
  await (await framed(SRC + color + "-front.webp")).toFile(`${OUT}${color}-front.jpg`);
  // a close-up is meant to fill its frame
  await sharp(SRC + color + "-detail.webp").jpeg({ quality: 90 }).toFile(`${OUT}${color}-detail.jpg`);
}
// the default picture used by the collections and the ritual pages
await (await framed(SRC + "burgundy-angle.webp")).toFile("public/products/sleep-mask.jpg");
console.log("sleep mask pictures written");
