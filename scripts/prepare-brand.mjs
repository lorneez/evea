// Builds every logo file from the originals in art-source/brand/.
// Run: node scripts/prepare-brand.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const SRC = "art-source/brand/";
const OUT = "public/brand/";
mkdirSync(OUT, { recursive: true });

const IVORY = "#fbf3e8";
const src = (name) => SRC + name + ".png";
const clear = { r: 0, g: 0, b: 0, alpha: 0 };

/** a transparent original, cut to its ink */
const trimmed = (name) => sharp(src(name)).trim({ threshold: 20 }).png().toBuffer();

const tile = await sharp(src("app-tile")).extract({ left: 40, top: 627, width: 1, height: 1 }).raw().toBuffer();
const BURGUNDY = { r: tile[0], g: tile[1], b: tile[2] };

/** `art` centred on a `w`×`h` ground, taking `fill` of the tighter side */
async function place(art, w, h, fill, background) {
  const inner = await sharp(art)
    .resize(Math.round(w * fill), Math.round(h * fill), { fit: "inside" })
    .png()
    .toBuffer();
  return sharp({ create: { width: w, height: h, channels: 4, background } })
    .composite([{ input: inner, gravity: "centre" }])
    .png()
    .toBuffer();
}

/** the monogram's hairlines vanish when tiny: fatten them before scaling down */
async function tiny(size) {
  const big = size * 8;
  const art = await place(await trimmed("monogram-ivory"), big, big, 0.9, clear);
  const alpha = await sharp(art).extractChannel("alpha").blur(big / 90).linear(3.2, 0).toColourspace("b-w").raw().toBuffer();
  const ink = await sharp({ create: { width: big, height: big, channels: 3, background: IVORY } })
    .joinChannel(alpha, { raw: { width: big, height: big, channels: 1 } })
    .png()
    .toBuffer();
  const radius = big * 0.2;
  const ground = Buffer.from(
    `<svg width="${big}" height="${big}"><rect width="${big}" height="${big}" rx="${radius}" fill="rgb(${tile[0]},${tile[1]},${tile[2]})"/></svg>`
  );
  const full = await sharp(ground).composite([{ input: ink }]).png().toBuffer();
  return sharp(full).resize(size, size).png().toBuffer();
}

/** an .ico is a small index followed by PNGs */
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size % 256, at);
    head.writeUInt8(size % 256, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.data)]);
}

const save = (path, data) => writeFileSync(path, data);

// ---- logos, transparent ----
const wordmark = await trimmed("wordmark-burgundy");
const { width, height } = await sharp(wordmark).metadata();
const wordmarkIvory = await sharp({ create: { width, height, channels: 3, background: IVORY } })
  .joinChannel(await sharp(wordmark).extractChannel("alpha").raw().toBuffer(), { raw: { width, height, channels: 1 } })
  .png()
  .toBuffer();
save(OUT + "wordmark-burgundy.png", wordmark);
save(OUT + "wordmark-ivory.png", wordmarkIvory);
for (const name of ["lockup-burgundy", "lockup-ivory", "monogram-burgundy", "monogram-ivory"]) {
  save(OUT + name + ".png", await trimmed(name));
}

// ---- browser and home-screen icons ----
const mono = await trimmed("monogram-ivory");
const square = (size, fill) => place(mono, size, size, fill, { ...BURGUNDY, alpha: 1 });
save("app/favicon.ico", ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await tiny(size) })))));
save("app/icon.png", await tiny(96));
save("app/apple-icon.png", await square(180, 0.72)); // iOS rounds the corners itself
save(OUT + "app-icon-192.png", await square(192, 0.72));
save(OUT + "app-icon-512.png", await square(512, 0.72));
save(OUT + "app-icon-maskable-512.png", await square(512, 0.56)); // inside Android's safe circle
save(OUT + "app-icon-1024.png", await square(1024, 0.72));

// ---- link previews ----
const card = await sharp(src("banner")).resize(1200, 630, { fit: "cover" }).png({ palette: true, quality: 90 }).toBuffer();
for (const name of ["opengraph-image", "twitter-image"]) {
  save(`app/${name}.png`, card);
  save(`app/${name}.alt.txt`, "evéa — the art of taking care.");
}

// ---- social ----
save(OUT + "social-profile-1080.png", await square(1080, 0.6)); // safe under a circle crop
const lockup = await trimmed("lockup-burgundy");
save(OUT + "social-post-1080.png", await place(lockup, 1080, 1080, 0.82, "#fdf3ec"));
save(OUT + "social-story-1080x1920.png", await place(lockup, 1080, 1920, 0.84, "#fdf3ec"));
save(OUT + "email-header-1200x400.png", await place(lockup, 1200, 400, 0.82, "#fdf3ec"));
save(OUT + "seal-ring-1024.png", await sharp(src("monogram-ring")).resize(1024, 1024).png().toBuffer());

console.log("brand files written", { width, height, BURGUNDY });
