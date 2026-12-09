#!/usr/bin/env node
/**
 * Headless-Chrome verification driver for evéa (no dependencies).
 * Uses Chrome DevTools Protocol over the built-in WebSocket client.
 *
 * Usage:
 *   1. Start Chrome: /opt/meta-chromium/chrome --headless=new --no-sandbox \
 *        --disable-gpu --remote-debugging-port=9222 --user-data-dir=/tmp/evea-chrome \
 *        --window-size=1440,900 about:blank
 *   2. Start the dev server on PORT (default 3000).
 *   3. node scripts/shot.mjs [baseUrl] [outDir]
 *
 * Screenshots + console errors are printed at the end.
 */
import { writeFile, mkdir } from "node:fs/promises";

const BASE = process.argv[2] ?? "http://127.0.0.1:3000";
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
  throw new Error("no chrome target found — is chrome running with --remote-debugging-port=9222?");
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
let virtualTimeResolve = null;
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.method === "Emulation.virtualTimeBudgetExpired" && virtualTimeResolve) {
    const r = virtualTimeResolve;
    virtualTimeResolve = null;
    r();
  }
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
  await sleep(1200);
}

/** Fast-forward virtual time so rAF-driven motion completes in throttled headless. */
async function settle(budgetMs = 4000) {
  await send("Emulation.setVirtualTimePolicy", {
    policy: "pauseIfNetworkFetchesPending",
    budget: budgetMs,
  });
  await new Promise((resolve) => {
    virtualTimeResolve = resolve;
    setTimeout(resolve, Math.min(budgetMs + 2000, 8000));
  });
  await send("Emulation.setVirtualTimePolicy", { policy: "pause" });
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

await send("Page.enable");
await send("Runtime.enable");

// ---------- desktop landing ----------
await setMetrics(1440, 1000, false);
await navigate("/index.html");
await settle();
await shot("01-landing-desktop");

// ---------- mobile landing ----------
await setMetrics(390, 844, true);
await navigate("/index.html");
await settle();
await shot("02-landing-mobile");

// ---------- shop (desktop) ----------
await setMetrics(1440, 1000, false);
await navigate("/shop.html");
await settle();
await shot("03-shop-desktop");

// add first product to bag, open drawer
await evaljs(`[...document.querySelectorAll('button')].find(b => b.textContent.trim().startsWith('add to bag'))?.click(); true`);
await settle(2000);
await shot("04-bag-drawer");

// ---------- collections ----------
await evaljs(`[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'close')?.click(); true`);
await navigate("/collections.html");
await settle();
await shot("05-collections-desktop");

// ---------- quiz flow ----------
await navigate("/quiz.html");
for (let q = 0; q < 4; q++) {
  await evaljs(`
    (() => {
      const btns = [...document.querySelectorAll('main button')].filter(b => b.querySelector('span'));
      const opt = btns.find(b => /choose/.test(b.textContent));
      if (opt) { opt.click(); return 'clicked'; }
      return 'none';
    })()
  `);
  await settle(1500);
}
await settle(2000);
await shot("06-quiz-result");

// ---------- signup flow (mobile) ----------
await setMetrics(390, 844, true);
await navigate("/index.html");
await evaljs(`document.querySelector('#join')?.scrollIntoView(); true`);
await settle(1500);
await evaljs(`
  (() => {
    const input = document.querySelector('#join-email');
    if (!input) return 'no-input';
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, 'lorne@example.com');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return 'typed';
  })()
`);
await sleep(300);
await evaljs(`[...document.querySelectorAll('button')].find(b => /claim 10% off/.test(b.textContent))?.click(); true`);
await settle(1500);
await evaljs(`document.querySelector('#join')?.scrollIntoView(); true`);
await settle(800);
await shot("07-signup-mobile");

// ---------- blue-text audit ----------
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
      // default-link blue / purple: blue channel dominant, low red
      if (b > 150 && b > r + 60 && g < 150 && el.childNodes.length && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) {
        bad.push(el.tagName + '.' + (el.className.baseVal !== undefined ? '' : String(el.className).slice(0,60)) + ' :: ' + el.textContent.trim().slice(0,60));
      }
    }
    return bad.slice(0, 20);
  })()
`);
console.log("BLUE-TEXT AUDIT:", JSON.stringify(blueAudit, null, 2));
console.log("CONSOLE ERRORS:", JSON.stringify(consoleErrors.slice(0, 10), null, 2));

ws.close();
process.exit(0);
