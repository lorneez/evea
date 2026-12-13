// The Dec 13 cut-outs, made small enough for the web. Run after
// prepare-night-cutouts.swift:  node scripts/shrink-night-cutouts.mjs
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

for (const id of ["evening-candle", "night-journal", "robe", "night-ritual-set", "beauty-box", "drawer-organizer", "face-mist"]) {
  const file = `public/vanity/${id}.png`;
  const before = readFileSync(file);
  const after = await sharp(before).png({ palette: true, quality: 95, effort: 10, dither: 0.8 }).toBuffer();
  if (after.length < before.length) writeFileSync(file, after);
  console.log(id, before.length, "->", Math.min(after.length, before.length));
}
