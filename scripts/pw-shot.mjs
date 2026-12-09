#!/usr/bin/env node
/**
 * Playwright verification driver for evéa, using the runtime-bundled
 * playwright-core and the sandboxed Hatch Chromium (pipe transport).
 *
 * Usage (dev server must be running on 127.0.0.1:3100):
 *   node scripts/pw-shot.mjs [baseUrl] [outDir]
 */
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";

const require = createRequire(import.meta.url);
const { chromium } = require(
  "/opt/muse/assets/spaces/ts-runtime/dist/node_modules/playwright-core"
);

const BASE = process.argv[2] ?? "http://127.0.0.1:3100";
const OUT = process.argv[3] ?? "screenshots";
await mkdir(OUT, { recursive: true });

const POLICY_PATH =
  "/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt";
const POLICY_SHA =
  "8097045f0459c96c4cdc76e3a1af4e0f43f640b4b59c43d6db35e3641c0264c6";

const browser = await chromium.launch({
  executablePath: "/opt/hatch/bin/hatch-chromium-sandbox",
  args: [
    "--disable-sync",
    "--disable-domain-reliability",
    "--disable-component-update",
    "--disable-http2",
    "--disable-quic",
    "--proxy-bypass-list=<-loopback>",
    `--hatch-webgl-allowed-domains-file=${POLICY_PATH}`,
    `--hatch-webgl-allowed-domains-sha256=${POLICY_SHA}`,
  ],
});

const errors = [];
async function newPage(width, height, mobile) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    isMobile: mobile,
    deviceScaleFactor: mobile ? 2 : 1,
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push("pageerror: " + String(e).slice(0, 300)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push("console: " + m.text().slice(0, 300));
  });
  return { ctx, page };
}

const shots = [];
async function shot(page, name) {
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
  shots.push(name);
  console.log("saved", `${OUT}/${name}.png`);
}

// desktop landing
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(1500);
  await shot(page, "01-landing-desktop");
  await ctx.close();
}

// mobile landing
{
  const { ctx, page } = await newPage(390, 844, true);
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(1500);
  await shot(page, "02-landing-mobile");
  await ctx.close();
}

// shop + bag drawer (desktop)
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/shop", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(800);
  await shot(page, "03-shop-desktop");
  await page.getByRole("button", { name: /^add to bag$/ }).first().click();
  await page.waitForTimeout(1200);
  await shot(page, "04-bag-drawer");
  await ctx.close();
}

// collections
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/collections", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(800);
  await shot(page, "05-collections-desktop");
  await ctx.close();
}

// quiz flow
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/quiz", { waitUntil: "networkidle", timeout: 30000 });
  for (let i = 0; i < 4; i++) {
    await page.locator("main button", { hasText: "choose →" }).first().click();
    await page.waitForTimeout(700);
  }
  await page.waitForTimeout(600);
  await shot(page, "06-quiz-result");
  await ctx.close();
}

// signup flow (mobile)
{
  const { ctx, page } = await newPage(390, 844, true);
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 30000 });
  await page.locator("#join").scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await page.fill("#join-email", "lorne@example.com");
  await page.getByRole("button", { name: /claim 10% off/ }).click();
  await page.waitForTimeout(1200);
  await page.locator("#join").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await shot(page, "07-signup-mobile");
  await ctx.close();
}

// blue-text audit on the landing page
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 30000 });
  const bad = await page.evaluate(() => {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
    let el;
    while ((el = walker.nextNode())) {
      const cs = getComputedStyle(el);
      const m = cs.color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!m) continue;
      const [r, g, b] = [+m[1], +m[2], +m[3]];
      const hasText = [...el.childNodes].some(
        (n) => n.nodeType === 3 && n.textContent.trim()
      );
      if (hasText && b > 150 && b > r + 60 && g < 150) {
        out.push(el.tagName + " :: " + el.textContent.trim().slice(0, 60));
      }
    }
    return out.slice(0, 20);
  });
  console.log("BLUE-TEXT AUDIT:", JSON.stringify(bad, null, 2));
  await ctx.close();
}

console.log("CONSOLE/PAGE ERRORS:", JSON.stringify(errors.slice(0, 10), null, 2));
await browser.close();
console.log("DONE", shots.join(", "));
