// Web pictures for The Night Ritual and the Dec 13 photographs in
// art-source/night/. Run after prepare-products.mjs:
//   node scripts/prepare-night-ritual.mjs
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const COLORS = ["burgundy", "ivory", "blush", "rose", "charcoal"];
const night = (name) => `art-source/night/${name}.jpg`;
const out = (path) => {
  mkdirSync(`public/products/${path}`.replace(/\/[^/]+$/, ""), { recursive: true });
  return `public/products/${path}.jpg`;
};
const save = (image, path) => image.jpeg({ quality: 86 }).toFile(out(path));
const region = (file, [left, top, width, height]) => sharp(file).extract({ left, top, width, height });

/** A 4:5 card from a picture too wide for one: the room is carried on above and
 *  below (softened), so nothing of the product is cropped away. */
async function card(image, path) {
  const buffer = await image.png().toBuffer();
  const { width, height } = await sharp(buffer).metadata();
  const tall = Math.round(width * 1.25);
  const above = Math.round((tall - height) / 2);
  // mirrored, so the table stays below and the wall above
  const mirrored = await sharp(buffer).extend({ top: above, bottom: tall - height - above, extendWith: "mirror" }).png().toBuffer();
  const back = await sharp(mirrored).blur(28).png().toBuffer();
  const feather = Buffer.from(
    `<svg width="${width}" height="${height}"><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".07" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><rect width="${width}" height="${height}" fill="url(#g)"/></svg>`
  );
  const shot = await sharp(buffer).ensureAlpha().composite([{ input: feather, blend: "dest-in" }]).png().toBuffer();
  await save(sharp(back).composite([{ input: shot, left: 0, top: above }]), path);
}

// the set and the beauty box, in her five colors
for (const color of COLORS) {
  await card(sharp(`art-source/night-ritual-set/${color}.png`), `night-ritual-set/${color}`);
  await save(sharp(`art-source/beauty-box/${color}.png`), `beauty-box/${color}`);
}
await save(sharp(night("box-ivory")), "night-ritual-set/ivory-closed-scene");
await save(sharp(night("box-burgundy")), "night-ritual-set/burgundy-open-scene");
await save(sharp(night("beauty-box-gift")), "beauty-box/gift-scene");

// sleep mask
await save(sharp(night("mask-burgundy")), "sleep-mask/burgundy-night-scene");
await save(sharp(night("mask-ivory")), "sleep-mask/ivory-night-scene");

// night cream and lip care: the jar and tube fit a 4:5 card whole
await save(region(night("cream-ivory"), [368, 0, 819, 1024]), "moisturizer/ivory-night");
await save(sharp(night("cream-open")), "moisturizer/ivory-open-scene");
await save(sharp(night("cream-rose")), "moisturizer/ivory-rose-scene");
await save(sharp(night("cream-open")), "moisturizer/scene");
await save(region(night("lip-ivory"), [360, 0, 819, 1024]), "lip-treatment/ivory-night");
await save(sharp(night("lip-ivory-open")), "lip-treatment/ivory-night-scene");
await save(sharp(night("lip-burgundy")), "lip-treatment/burgundy-night-scene");
await save(sharp(night("lip-ivory-open")), "lip-treatment/scene");

// rose water mist: her pair is a styled view and a marble view side by side
await save(region(night("mist-pair"), [0, 33, 766, 958]), "face-mist/night");
await save(region(night("mist-pair"), [771, 33, 765, 958]), "face-mist/marble");
await save(sharp(night("mist-book")), "face-mist/scene");

// drawer organizer
await card(region(night("organizer-ivory"), [130, 0, 1290, 1024]), "drawer-organizer/ivory");
await card(region(night("organizer-sheet"), [125, 248, 1045, 492]), "drawer-organizer/burgundy");
await save(region(night("organizer-sheet"), [0, 748, 1536, 276]), "drawer-organizer/colors-scene");
await save(sharp(night("organizer-ivory")), "drawer-organizer/scene");

// candle, journal and robe, from her three-piece sheet (clear of its headings;
// the scent line on the sheet is left out: no scent is decided)
const sheet = night("robe-journal-candle");
await save(region(sheet, [1075, 142, 416, 520]).resize(960, 1200).sharpen({ sigma: 0.7 }), "evening-candle");
await save(region(sheet, [560, 142, 416, 520]).resize(960, 1200).sharpen({ sigma: 0.7 }), "night-journal");
await card(region(sheet, [0, 138, 507, 530]), "robe");
await save(region(sheet, [0, 138, 507, 530]).resize(1014), "robe/scene");

// the nightstand: her still life, trimmed to the candle, journal and mask
await save(region(night("still-life"), [0, 90, 940, 920]), "nightstand");
console.log("night ritual pictures written");
