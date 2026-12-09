#!/usr/bin/env node
/**
 * Verification driver v2 for evéa: new design directions + cart nightstand.
 * Same CDP setup as shot.mjs: chrome with --remote-debugging-port=9222,
 * dev server on PORT (default 3100). Run: node scripts/shot-v2.mjs [baseUrl] [outDir]
 */
import { writeFile, mkdir } from "node:fs/promises";

const BASE = process.argv[2] ?? "http://127.0.0.1:3100";
const OUT = process.argv[3] ?? "screenshots";
await mkdir(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getTarget() {
  for (let i = 0; i < 30; i++) {
    try {
      const list = await (await fetch("http://127.0.0.1:9222/json/list")).json();
      const page = list.find((t) => t.type === "page");
      if (page) return page;
    } catch {}
    await sleep(500);
  }
  throw new Error("no chrome target found");
}

const target = await getTarget();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => {
  ws.onopen = res;
  ws.onerror = rej;
});

let id = 0;
const pending = new Map();
const consoleErrors = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
  }
  if (msg.method === "Runtime.exceptionThrown") {
    consoleErrors.push(msg.params.exceptionDetails.text + " " + (msg.params.exceptionDetails.exception?.description ?? ""));
  }
  if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
    consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? "").join(" "));
  }
};

function send(method, params = {}) {
  const mid = ++id;
  return new Promise((resolve, reject) => {
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
}

async function evaljs(expression) {
  const res = await send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (res.exceptionDetails) {
    throw new Error("page eval failed: " + JSON.stringify(res.exceptionDetails).slice(0, 400));
  }
  return res.result?.value;
}

async function shot(name) {
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  await writeFile(`${OUT}/${name}.png`, Buffer.from(data, "base64"));
  console.log("saved", `${OUT}/${name}.png`);
}

async function navigate(path) {
  await send("Page.navigate", { url: BASE + path });
  await sleep(2200);
}

async function setMetrics(width, height, mobile) {
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: mobile ? 2 : 1,
    mobile,
  });
  await sleep(400);
}

async function scrollToY(y) {
  await evaljs(`window.scrollTo({top: ${y}, behavior: 'instant'}); true`);
  await sleep(900);
}

async function clickButtonText(match, scope = "main") {
  return evaljs(`(() => {
    const btns = [...document.querySelectorAll('${scope} button')];
    const b = btns.find(x => x.textContent.trim().toLowerCase().includes(${JSON.stringify(match)}));
    if (!b) return 'missing:' + ${JSON.stringify(match)};
    b.click(); return 'clicked:' + ${JSON.stringify(match)};
  })()`);
}

async function closeDrawer() {
  await sleep(900);
  const r = await clickButtonText("close", "body");
  await sleep(700);
  return r;
}

async function openBagAndGoCart() {
  await evaljs(`document.querySelector('button[aria-label^="open bag"]')?.click(); true`);
  await sleep(900);
  const r = await evaljs(`(() => {
    const a = [...document.querySelectorAll('a[href="/cart"]')].find(x => /nightstand/.test(x.textContent));
    if (!a) return 'no-cart-link';
    a.click(); return 'went-cart';
  })()`);
  await sleep(1600);
  return r;
}

await send("Page.enable");
await send("Runtime.enable");

// ---------- landing: giant hero ----------
await setMetrics(1440, 1000, false);
await navigate("/");
await sleep(1400);
await shot("01-landing-desktop");

await setMetrics(390, 844, true);
await navigate("/");
await sleep(1400);
await shot("02-landing-mobile");

// ---------- chapter mid-scroll ----------
await setMetrics(1440, 1000, false);
await navigate("/");
await sleep(1200);
const chapterTop = await evaljs(`(() => {
  const sticky = document.querySelector('.sticky');
  return sticky?.parentElement?.offsetTop ?? 1200;
})()`);
await scrollToY(chapterTop + 900);
await sleep(700);
await shot("10-chapter-mid");

// ---------- shop + collections (photos) ----------
await navigate("/shop");
await sleep(800);
await shot("03-shop-desktop");
await navigate("/collections");
await sleep(800);
await shot("04-collections-desktop");

// ---------- quiz mood: answer Q1, capture Q2 wash ----------
await navigate("/quiz");
await sleep(600);
console.log("quiz q1:", await clickButtonText("winding down"));
await sleep(1000);
await shot("05-quiz-mood");

// ---------- ritual + builder ----------
await navigate("/ritual");
await sleep(800);
await shot("06-ritual-desktop");
const builderTop = await evaljs(`(() => {
  const el = [...document.querySelectorAll('section')].find(s => s.getAttribute('aria-label') === 'build your ritual');
  if (!el) return 0;
  return el.getBoundingClientRect().top + window.scrollY - 80;
})()`);
await scrollToY(builderTop);
console.log("builder toggle darken:", await clickButtonText("darken"));
await sleep(500);
console.log("builder toggle pack:", await clickButtonText("pack"));
await sleep(1200);
await shot("07-builder-desktop");

await setMetrics(390, 844, true);
await navigate("/ritual");
await sleep(800);
const builderTopM = await evaljs(`(() => {
  const el = [...document.querySelectorAll('section')].find(s => s.getAttribute('aria-label') === 'build your ritual');
  if (!el) return 0;
  return el.getBoundingClientRect().top + window.scrollY - 80;
})()`);
await scrollToY(builderTopM);
await sleep(900);
await shot("08-builder-mobile");

// ---------- about ----------
await setMetrics(1440, 1000, false);
await navigate("/about");
await sleep(900);
await shot("09-about-desktop");

// ---------- CART: empty ----------
await navigate("/cart");
await sleep(1000);
await shot("11-cart-empty-desktop");
await setMetrics(390, 844, true);
await navigate("/cart");
await sleep(1000);
await shot("12-cart-empty-mobile");

// ---------- CART: two items ----------
await setMetrics(1440, 1000, false);
await navigate("/shop");
await sleep(800);
console.log("add1:", await evaljs(`(() => {
  const btns = [...document.querySelectorAll('main button')].filter(b => b.textContent.trim() === 'add to bag');
  if (btns[0]) { btns[0].click(); return 'added-1'; } return 'none';
})()`));
await closeDrawer();
console.log("add2:", await evaljs(`(() => {
  const btns = [...document.querySelectorAll('main button')].filter(b => b.textContent.trim() === 'add to bag');
  if (btns[1]) { btns[1].click(); return 'added-2'; } return 'none';
})()`));
await sleep(900);
console.log("go cart:", await openBagAndGoCart());
await shot("13-cart-two-desktop");

// mobile, two items (fresh state via reload)
await setMetrics(390, 844, true);
await navigate("/shop");
await sleep(800);
await evaljs(`(() => {
  const btns = [...document.querySelectorAll('main button')].filter(b => b.textContent.trim() === 'add to bag');
  if (btns[0]) btns[0].click(); return true;
})()`);
await closeDrawer();
await evaljs(`(() => {
  const btns = [...document.querySelectorAll('main button')].filter(b => b.textContent.trim() === 'add to bag');
  if (btns[2]) btns[2].click(); return true;
})()`);
await sleep(900);
console.log("go cart mobile:", await openBagAndGoCart());
await shot("14-cart-two-mobile");

// ---------- CART: full stand (4 singles + night edit) ----------
await setMetrics(1440, 1000, false);
await navigate("/shop");
await sleep(800);
for (let i = 0; i < 4; i++) {
  console.log("add single", i, await evaljs(`(() => {
    const btns = [...document.querySelectorAll('main button')].filter(b => b.textContent.trim() === 'add to bag');
    const b = btns[${i}];
    if (b) { b.click(); return 'ok'; } return 'missing';
  })()`));
  await closeDrawer();
}
// client-side nav to collections (state preserved), add the night edit
console.log("nav collections:", await evaljs(`(() => {
  const a = [...document.querySelectorAll('header a')].find(x => x.getAttribute('href') === '/collections');
  if (!a) return 'no-link';
  a.click(); return 'clicked';
})()`));
await sleep(1500);
console.log("add night edit:", await evaljs(`(() => {
  const b = [...document.querySelectorAll('main button')].find(x => /add the night edit/.test(x.textContent));
  if (!b) return 'missing';
  b.click(); return 'ok';
})()`));
await sleep(900);
console.log("go cart full:", await openBagAndGoCart());
await shot("15-cart-full-desktop");

await setMetrics(390, 844, true);
await navigate("/shop");
await sleep(800);
for (let i = 0; i < 4; i++) {
  await evaljs(`(() => {
    const btns = [...document.querySelectorAll('main button')].filter(b => b.textContent.trim() === 'add to bag');
    const b = btns[${i}];
    if (b) b.click(); return true;
  })()`);
  await closeDrawer();
}
await evaljs(`(() => {
  const a = [...document.querySelectorAll('nav a')].find(x => x.getAttribute('href') === '/collections');
  if (a) a.click(); return true;
})()`);
await sleep(1500);
await evaljs(`(() => {
  const b = [...document.querySelectorAll('main button')].find(x => /add the night edit/.test(x.textContent));
  if (b) b.click(); return true;
})()`);
await sleep(900);
console.log("go cart full mobile:", await openBagAndGoCart());
await shot("16-cart-full-mobile");

// ---------- blue-text audit ----------
await navigate("/");
await sleep(800);
const blueAudit = await evaljs(`
  (() => {
    const bad = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
    let el;
    while ((el = walker.nextNode())) {
      const cs = getComputedStyle(el);
      const m = cs.color.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/);
      if (!m) continue;
      const [r, g, b] = [ +m[1], +m[2], +m[3] ];
      if (b > 150 && b > r + 60 && g < 150 && el.childNodes.length && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) {
        bad.push(el.tagName + ' :: ' + el.textContent.trim().slice(0,60));
      }
    }
    return bad.slice(0, 20);
  })()
`);
console.log("BLUE-TEXT AUDIT:", JSON.stringify(blueAudit, null, 2));
console.log("CONSOLE ERRORS:", JSON.stringify(consoleErrors.slice(0, 10), null, 2));
console.log("H-OVERFLOW:", await evaljs(`document.documentElement.scrollWidth + ' vs ' + window.innerWidth`));

ws.close();
process.exit(0);
