#!/usr/bin/env node
/**
 * Spotlight-softening verification driver (cart v3).
 * Chrome on --remote-debugging-port=9222, production server on 3101,
 * all HTTP fulfilled over CDP Fetch interception (same as shot-cart-v2).
 * Run: node scripts/shot-cart-v3.mjs [baseUrl] [outDir]
 */
import { writeFile, mkdir } from "node:fs/promises";

const BASE = process.argv[2] ?? "http://127.0.0.1:3101";
const OUT = process.argv[3] ?? "screenshots";
await mkdir(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const version = await (await fetch("http://127.0.0.1:9222/json/version")).json();
const ws = new WebSocket(version.webSocketDebuggerUrl);
await new Promise((res, rej) => {
  ws.onopen = res;
  ws.onerror = rej;
});

let id = 0;
const pending = new Map();
const consoleErrors = [];
function sendRaw(message) {
  ws.send(JSON.stringify(message));
}
function call(method, params = {}, sessionId) {
  const mid = ++id;
  return new Promise((resolve, reject) => {
    pending.set(mid, { resolve, reject });
    sendRaw({ id: mid, sessionId, method, params });
  });
}

ws.onmessage = async (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
    return;
  }
  if (msg.method === "Fetch.requestPaused") {
    const { requestId, request } = msg.params;
    const sessionId = msg.sessionId;
    const reply = (method, params) =>
      sendRaw({ id: ++id, sessionId, method, params });
    try {
      if (!request.url.startsWith(BASE)) {
        reply("Fetch.continueRequest", { requestId });
        return;
      }
      const headers = {};
      for (const [k, v] of Object.entries(request.headers ?? {})) {
        const lk = k.toLowerCase();
        if (["host", "connection", "content-length"].includes(lk)) continue;
        headers[k] = v;
      }
      const init = { method: request.method, headers };
      if (request.postData) init.body = request.postData;
      const r = await fetch(request.url, init);
      const buf = Buffer.from(await r.arrayBuffer());
      const responseHeaders = [];
      r.headers.forEach((v, k) => {
        if (["content-length", "content-encoding", "connection"].includes(k.toLowerCase())) return;
        responseHeaders.push({ name: k, value: v });
      });
      reply("Fetch.fulfillRequest", {
        requestId,
        responseCode: r.status,
        responseHeaders,
        body: buf.toString("base64"),
      });
    } catch {
      reply("Fetch.failRequest", { requestId, errorReason: "Failed" });
    }
    return;
  }
  if (msg.method === "Runtime.exceptionThrown") {
    consoleErrors.push(
      msg.params.exceptionDetails.text +
        " " +
        (msg.params.exceptionDetails.exception?.description ?? "")
    );
  }
  if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
    consoleErrors.push(
      msg.params.args.map((a) => a.value ?? a.description ?? "").join(" ")
    );
  }
};

const target = await call("Target.createTarget", { url: "about:blank" });
const session = await call("Target.attachToTarget", {
  targetId: target.targetId,
  flatten: true,
});
const SID = session.sessionId;
const send = (method, params = {}) => call(method, params, SID);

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

async function closeDrawer() {
  await sleep(900);
  await evaljs(`(() => {
    const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim().toLowerCase() === 'close');
    if (b) b.click(); return true;
  })()`);
  await sleep(700);
}

async function addToBagIndex(i) {
  const r = await evaljs(`(() => {
    const btns = [...document.querySelectorAll('main button')].filter(b => b.textContent.trim() === 'add to bag');
    const b = btns[${i}];
    if (!b) return 'missing:' + ${i};
    b.click(); return 'added:' + ${i};
  })()`);
  console.log("add:", r);
  await closeDrawer();
  return r;
}

async function goCartViaDrawer() {
  await evaljs(`document.querySelector('button[aria-label^="open bag"]')?.click(); true`);
  await sleep(900);
  const r = await evaljs(`(() => {
    const a = document.querySelector('[role="dialog"] a[href="/cart"]') || [...document.querySelectorAll('a[href="/cart"]')].find(x => /nightstand/.test(x.textContent));
    if (!a) return 'no-cart-link';
    a.click(); return 'went-cart';
  })()`);
  console.log("goCart:", r);
  await sleep(1600);
  return r;
}

async function spaNav(href) {
  const r = await evaljs(`(() => {
    const a = [...document.querySelectorAll('a')].find(x => x.getAttribute('href') === ${JSON.stringify(href)});
    if (!a) return 'no-link';
    a.click(); return 'clicked';
  })()`);
  console.log("spaNav", href, r);
  await sleep(1600);
  return r;
}

async function hoverSpot(productId) {
  const pt = await evaljs(`(() => {
    const el = document.querySelector('[data-spot="${productId}"] button');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
  if (!pt) {
    console.log("hoverSpot: no element for", productId);
    return;
  }
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: pt.x, y: pt.y });
  await sleep(1100);
}

async function tapSpot(productId) {
  const pt = await evaljs(`(() => {
    const el = document.querySelector('[data-spot="${productId}"] button');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
  if (!pt) {
    console.log("tapSpot: no element for", productId);
    return;
  }
  await send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: pt.x, y: pt.y, id: 1 }],
  });
  await sleep(120);
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await sleep(1100);
}

await send("Page.enable");
await send("Runtime.enable");
await send("Fetch.enable", { patterns: [{ urlPattern: "*", requestStage: "Request" }] });

// ================= DESKTOP =================
await setMetrics(1440, 1000, false);
await navigate("/shop");
await sleep(800);
for (let i = 0; i < 3; i++) await addToBagIndex(i);
await goCartViaDrawer();

// spotlight on moisturizer (middle item) — the key comparison shot
await hoverSpot("moisturizer");
await shot("34-spotlight-soft-desktop");
// spotlight on lip treatment, second angle
await hoverSpot("no-001");
await shot("35-spotlight-soft-desktop-lip");

// ================= MOBILE =================
await setMetrics(390, 844, true);
await navigate("/shop");
await sleep(800);
for (let i = 0; i < 4; i++) await addToBagIndex(i);
await goCartViaDrawer();
await tapSpot("sleep-mask");
await shot("36-spotlight-soft-mobile");
console.log("mobile state:", JSON.stringify(await evaljs(`(() => ({
  hovercard: !!document.querySelector('[role="status"]'),
  scrollW: document.documentElement.scrollWidth,
  innerW: window.innerWidth,
}))()`)));

// ================= audits =================
await setMetrics(1440, 1000, false);
await navigate("/cart");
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
