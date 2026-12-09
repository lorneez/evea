#!/usr/bin/env node
/**
 * Playwright verification driver v2 for evéa: new design directions +
 * cart nightstand in three fill states. Dev server must be running on
 * 127.0.0.1:3100. Run: node scripts/pw-shot-v2.mjs [baseUrl] [outDir]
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

async function shot(page, name) {
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
  console.log("saved", `${OUT}/${name}.png`);
}

async function goCart(page) {
  await page.getByRole("button", { name: /open bag/ }).click();
  await page.waitForTimeout(900);
  await page.getByRole("link", { name: /nightstand/ }).click();
  await page.waitForTimeout(1600);
}

async function closeDrawer(page) {
  await page.waitForTimeout(900);
  await page.getByRole("button", { name: "close" }).click();
  await page.waitForTimeout(600);
}

// ---------- landing: giant hero ----------
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(1600);
  await shot(page, "01-landing-desktop");
  await ctx.close();
}
{
  const { ctx, page } = await newPage(390, 844, true);
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(1600);
  await shot(page, "02-landing-mobile");
  await ctx.close();
}

// ---------- chapter mid-scroll ----------
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(800);
  const top = await page.evaluate(() => {
    const sticky = document.querySelector(".sticky");
    return sticky?.parentElement?.offsetTop ?? 1200;
  });
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top + 900);
  await page.waitForTimeout(900);
  await shot(page, "10-chapter-mid");
  await ctx.close();
}

// ---------- shop + collections (photos) ----------
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/shop", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(900);
  await shot(page, "03-shop-desktop");
  await page.goto(BASE + "/collections", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(900);
  await shot(page, "04-collections-desktop");
  await ctx.close();
}

// ---------- quiz mood: answer Q1, capture Q2 wash ----------
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/quiz", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(600);
  await page.locator("main button", { hasText: "winding down" }).click();
  await page.waitForTimeout(1100);
  await shot(page, "05-quiz-mood");
  await ctx.close();
}

// ---------- ritual + builder ----------
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/ritual", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(900);
  await shot(page, "06-ritual-desktop");
  await page.locator('section[aria-label="build your ritual"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.locator("button", { hasText: "darken" }).first().click();
  await page.waitForTimeout(400);
  await page.locator("button", { hasText: "pack" }).first().click();
  await page.waitForTimeout(1200);
  await shot(page, "07-builder-desktop");
  await ctx.close();
}
{
  const { ctx, page } = await newPage(390, 844, true);
  await page.goto(BASE + "/ritual", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(800);
  await page.locator('section[aria-label="build your ritual"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await shot(page, "08-builder-mobile");
  await ctx.close();
}

// ---------- about ----------
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/about", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(900);
  await shot(page, "09-about-desktop");
  await ctx.close();
}

// ---------- CART: empty ----------
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/cart", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(1000);
  await shot(page, "11-cart-empty-desktop");
  await ctx.close();
}
{
  const { ctx, page } = await newPage(390, 844, true);
  await page.goto(BASE + "/cart", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(1000);
  await shot(page, "12-cart-empty-mobile");
  await ctx.close();
}

// ---------- CART: two items, desktop ----------
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/shop", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(800);
  await page.locator("main button", { hasText: /^add to bag$/ }).nth(0).click();
  await closeDrawer(page);
  await page.locator("main button", { hasText: /^add to bag$/ }).nth(1).click();
  await page.waitForTimeout(900);
  await goCart(page);
  await shot(page, "13-cart-two-desktop");
  await ctx.close();
}

// ---------- CART: two items, mobile ----------
{
  const { ctx, page } = await newPage(390, 844, true);
  await page.goto(BASE + "/shop", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(800);
  await page.locator("main button", { hasText: /^add to bag$/ }).nth(0).click();
  await closeDrawer(page);
  await page.locator("main button", { hasText: /^add to bag$/ }).nth(2).click();
  await page.waitForTimeout(900);
  await goCart(page);
  await shot(page, "14-cart-two-mobile");
  await ctx.close();
}

// ---------- CART: full stand, desktop ----------
{
  const { ctx, page } = await newPage(1440, 1000, false);
  await page.goto(BASE + "/shop", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(800);
  for (let i = 0; i < 4; i++) {
    await page.locator("main button", { hasText: /^add to bag$/ }).nth(i).click();
    await closeDrawer(page);
  }
  await page.getByRole("link", { name: "collections" }).first().click();
  await page.waitForTimeout(1400);
  await page.getByRole("button", { name: /add the night edit/ }).click();
  await page.waitForTimeout(900);
  await goCart(page);
  await shot(page, "15-cart-full-desktop");
  await ctx.close();
}

// ---------- CART: full stand, mobile ----------
{
  const { ctx, page } = await newPage(390, 844, true);
  await page.goto(BASE + "/shop", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(800);
  for (let i = 0; i < 4; i++) {
    await page.locator("main button", { hasText: /^add to bag$/ }).nth(i).click();
    await closeDrawer(page);
  }
  await page.getByRole("link", { name: "collections" }).first().click();
  await page.waitForTimeout(1400);
  await page.getByRole("button", { name: /add the night edit/ }).click();
  await page.waitForTimeout(900);
  await goCart(page);
  await shot(page, "16-cart-full-mobile");
  await ctx.close();
}

// ---------- blue-text audit + overflow ----------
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
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth + " vs " + window.innerWidth
  );
  console.log("H-OVERFLOW:", overflow);
  await ctx.close();
}

console.log("CONSOLE/PAGE ERRORS:", JSON.stringify(errors.slice(0, 10), null, 2));
await browser.close();
console.log("DONE v2");
