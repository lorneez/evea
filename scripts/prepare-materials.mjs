// Cuts the photographed materials in art-source/materials/ into public/materials/.
// Run: node scripts/prepare-materials.mjs
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const SRC = "art-source/materials/";
const OUT = "public/materials/";
mkdirSync(OUT, { recursive: true });

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const clear = { r: 0, g: 0, b: 0, alpha: 0 };
const raw = async (img) => {
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
};
const png = ({ data, width, height }) => sharp(data, { raw: { width, height, channels: 4 } }).png().toBuffer();
const luma = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

/* ---------- lace: photographed on black, so brightness is opacity ---------- */
const T = 270; // depth of the edging in the photograph
const P = 348; // one repeat of its pattern
const strip = await raw(sharp(SRC + "lace-edging.jpg").extract({ left: 405, top: 627, width: P, height: T }));
for (let i = 0; i < strip.data.length; i += 4) {
  const a = clamp((luma(strip.data, i) - 38) / 80);
  // take the black backing back out of the half-covered pixels
  for (let c = 0; c < 3; c++) strip.data[i + c] = clamp((strip.data[i + c] / Math.max(a, 0.55)) * 1.12, 0, 255);
  strip.data[i + 3] = a * 255;
}
const bottom = await png(strip);
const turn = (deg) => sharp(bottom).rotate(deg).png().toBuffer();
const [top, left, right] = await Promise.all([turn(180), turn(90), turn(270)]);

/** where two sides meet they are cut on the diagonal, as the maker sewed them */
async function corner(horizontal, vertical, keepHorizontal) {
  const h = await raw(sharp(horizontal).extract({ left: 0, top: 0, width: T, height: T }));
  const v = await raw(sharp(vertical).extract({ left: 0, top: 0, width: T, height: T }));
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      const i = (y * T + x) * 4;
      if (!keepHorizontal(x, y)) v.data.copy(h.data, i, i, i + 4);
    }
  return png(h);
}
const corners = {
  tl: await corner(top, left, (x, y) => y < x),
  tr: await corner(top, right, (x, y) => y < T - x),
  bl: await corner(bottom, left, (x, y) => T - y < x),
  br: await corner(bottom, right, (x, y) => y > x),
};
const frame = await sharp({ create: { width: 2 * T + P, height: 2 * T + P, channels: 4, background: clear } })
  .composite([
    { input: corners.tl, left: 0, top: 0 },
    { input: top, left: T, top: 0 },
    { input: corners.tr, left: T + P, top: 0 },
    { input: left, left: 0, top: T },
    { input: right, left: T + P, top: T },
    { input: corners.bl, left: 0, top: T + P },
    { input: bottom, left: T, top: T + P },
    { input: corners.br, left: T + P, top: T + P },
  ])
  .png()
  .toBuffer();
// half size: corners are then 135px, which the stylesheet slices on
await sharp(frame).resize((2 * T + P) / 2).webp({ quality: 90, alphaQuality: 95 }).toFile(OUT + "lace-frame.webp");

/* ---------- paper: a clean stretch of the letter, mirrored so it tiles ---------- */
const sheet = await sharp(SRC + "wax-seal-letter.webp")
  .extract({ left: 45, top: 455, width: 560, height: 225 })
  .modulate({ brightness: 1.09, saturation: 0.55 })
  .png()
  .toBuffer();
const flip = await sharp(sheet).flop().png().toBuffer();
const row = await sharp({ create: { width: 1120, height: 225, channels: 3, background: "#fff" } })
  .composite([{ input: sheet, left: 0, top: 0 }, { input: flip, left: 560, top: 0 }])
  .png()
  .toBuffer();
await sharp({ create: { width: 1120, height: 450, channels: 3, background: "#fff" } })
  .composite([{ input: row, left: 0, top: 0 }, { input: await sharp(row).flip().png().toBuffer(), left: 0, top: 225 }])
  .jpeg({ quality: 86 })
  .toFile(OUT + "paper.jpg");

/* ---------- wax: the real seal, recoloured, with our monogram pressed in ---------- */
const D = 236;
const at = { left: 522 - D / 2, top: 337 - D / 2, width: D, height: D };
const wax = await raw(sharp(SRC + "wax-seal-letter.webp").extract(at));
// the middle is smoothed so the sender's lettering goes
const smooth = await raw(sharp(SRC + "wax-seal-letter.webp").extract(at).blur(7));
const mono = await sharp(OUT + "../brand/monogram-ivory.png")
  .resize(118, 118, { fit: "contain", background: clear })
  .extractChannel("alpha")
  .blur(0.8)
  .raw()
  .toBuffer();
const press = (x, y) => {
  const mx = x - (D - 118) / 2;
  const my = y - (D - 118) / 2;
  return mx >= 0 && my >= 0 && mx < 118 && my < 118 ? mono[Math.floor(my) * 118 + Math.floor(mx)] / 255 : 0;
};
for (let y = 0; y < D; y++)
  for (let x = 0; x < D; x++) {
    const i = (y * D + x) * 4;
    const [r, g] = wax.data.subarray(i, i + 2);
    const r2 = Math.hypot(x - D / 2, y - D / 2);
    const alpha = r2 < 98 ? 1 : clamp((r - g - 28) / 30);
    const middle = clamp((97 - r2) / 6);
    let l = luma(wax.data, i) * (1 - middle) + luma(smooth.data, i) * middle;
    // light from the upper left: one edge of each stroke catches it, the other falls in shadow
    l += (press(x + 2, y + 2) - press(x - 2, y - 2)) * -90 + press(x, y) * 34;
    // the rim of the die, pressed in around the letters
    const rim = Math.exp(-(((r2 - 84) / 2.4) ** 2));
    l += rim * ((x - D / 2 + y - D / 2) / r2) * 34;
    const k = l / 80;
    wax.data[i] = clamp(104 * k, 0, 255);
    wax.data[i + 1] = clamp(14 * k * k, 0, 255);
    wax.data[i + 2] = clamp(30 * k * k, 0, 255);
    wax.data[i + 3] = alpha * 255;
  }
await sharp(await png(wax)).resize(180).webp({ quality: 92 }).toFile(OUT + "wax-seal.webp");

/* ---------- binder clip: off its white ground, plated gold, turned upright ---------- */
const clip = await raw(sharp(SRC + "binder-clip.webp").flatten({ background: "#fff" }));
// shadow, body, sheen and glint of polished gold, from dark to light
const GOLD = [[74, 48, 14], [160, 116, 46], [204, 164, 82], [240, 212, 138], [255, 244, 208]];
for (let y = 0; y < clip.height; y++)
  for (let x = 0; x < clip.width; x++) {
    const i = (y * clip.width + x) * 4;
    const l = luma(clip.data, i);
    clip.data[i + 3] = clamp((156 - l) / 30) * 255;
    // the black enamel is nearly flat, so a soft band of light is laid across it
    const band = Math.exp(-((((x + y) / (clip.width + clip.height) - 0.62) / 0.07) ** 2)) * 0.22;
    const t = clamp((l / 150) ** 0.5 * 0.85 + 0.12 + band) * (GOLD.length - 1);
    const step = Math.min(Math.floor(t), GOLD.length - 2);
    for (let c = 0; c < 3; c++) clip.data[i + c] = GOLD[step][c] + (GOLD[step + 1][c] - GOLD[step][c]) * (t - step);
  }
const upright = await sharp(await png(clip)).rotate(131, { background: clear }).png().toBuffer();
await sharp(await sharp(upright).trim({ threshold: 20 }).png().toBuffer())
  .resize({ height: 220 })
  .webp({ quality: 92 })
  .toFile(OUT + "clip.webp");

/* ---------- leather: crocodile, dyed deep burgundy and made to tile ---------- */
const photo = () => sharp(SRC + "croc-leather.webp").resize(1024).greyscale();
const hide = await photo().raw().toBuffer({ resolveWithObject: true });
// the photograph is lit more on one side: dividing by its own blur levels it, so repeats don't show
const light = await photo().blur(70).raw().toBuffer();
const { width: HW, height: HH } = hide.info;
const ch = hide.info.channels;
const SEAM = 90; // the far edge is faded over the near one, so repeats meet cleanly
const TW = HW - SEAM;
const TH = HH - SEAM;
const grey = (x, y) => clamp((hide.data[(y * HW + x) * ch] / Math.max(20, light[(y * HW + x) * ch])) * 128, 0, 255);
const across = (x, y) => (x < SEAM ? grey(x, y) * (x / SEAM) + grey(x + TW, y) * (1 - x / SEAM) : grey(x, y));
// crease, hide and the light on each scale, from dark to light
const DYE = [[34, 0, 11], [66, 7, 25], [90, 15, 38], [112, 28, 52], [140, 52, 76]];
const lit = Buffer.alloc(TW * TH * 3);
for (let y = 0; y < TH; y++)
  for (let x = 0; x < TW; x++) {
    const v = y < SEAM ? across(x, y) * (y / SEAM) + across(x, y + TH) * (1 - y / SEAM) : across(x, y);
    const t = clamp(v / 255) * (DYE.length - 1);
    const step = Math.min(Math.floor(t), DYE.length - 2);
    for (let c = 0; c < 3; c++) lit[(y * TW + x) * 3 + c] = DYE[step][c] + (DYE[step + 1][c] - DYE[step][c]) * (t - step);
  }
await sharp(lit, { raw: { width: TW, height: TH, channels: 3 } }).jpeg({ quality: 78 }).toFile(OUT + "leather.jpg");

console.log("materials written");
