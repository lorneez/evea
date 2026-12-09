#!/usr/bin/env node
/**
 * Cart v2 verification driver (nightstand scene + spotlight + totals row).
 * Same sandbox workaround as scripts/shot-live.mjs: Chrome on
 * --remote-debugging-port=9222, production server on PORT (default 3101),
 * all HTTP fulfilled over CDP Fetch interception.
 *
 * Run: node scripts/shot-cart-v2.mjs [baseUrl] [outDir]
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
  await sleep(900);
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
  await sleep(900);
}

async function toggleTotals() {
  const r = await evaljs(`(() => {
    const b = [...document.querySelectorAll('button')].find(x => /nightstand total/.test(x.textContent));
    if (!b) return 'missing';
    b.click(); return 'toggled';
  })()`);
  console.log("toggleTotals:", r);
  await sleep(900);
  return r;
}

async function stateSummary() {
  return evaljs(`(() => {
    const spots = [...document.querySelectorAll('[data-spot]')].map(el => ({
      id: el.getAttribute('data-spot'),
      hasButton: !!el.querySelector('button'),
      badge: el.querySelector('span')?.textContent ?? null,
      rect: (() => { const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })(),
    }));
    return {
      spots,
      hovercard: !!document.querySelector('[role="status"]'),
      totalsExpanded: document.querySelector('button[aria-expanded]')?.getAttribute('aria-expanded'),
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
    };
  })()`);
}

await send("Page.enable");
await send("Runtime.enable");
await send("Fetch.enable", { patterns: [{ urlPattern: "*", requestStage: "Request" }] });

// ================= DESKTOP =================
await setMetrics(1440, 1000, false);

// empty cart
await navigate("/cart");
await sleep(1000);
await shot("20-cart-v2-empty-desktop");
console.log("empty state:", JSON.stringify(await stateSummary()));

// 1 item
await spaNav("/shop");
await addToBagIndex(0);
await goCartViaDrawer();
await shot("21-cart-v2-one-desktop");
console.log("one state:", JSON.stringify(await stateSummary()));

// hover spotlight on the one item (lip treatment)
await hoverSpot("no-001");
await shot("22-cart-v2-spotlight-desktop");
console.log("spotlight state:", JSON.stringify(await stateSummary()));

// totals collapsed + expanded (desktop, 1 item)
await evaljs(`window.scrollTo({top: document.body.scrollHeight, behavior: 'instant'}); true`);
await sleep(800);
await shot("23-cart-v2-totals-collapsed-desktop");
await toggleTotals();
await shot("24-cart-v2-totals-expanded-desktop");

// add 2 more singles -> 3 items, then x2 on the first
await spaNav("/shop");
await addToBagIndex(1);
await addToBagIndex(2);
await addToBagIndex(0); // second lip treatment -> x2 badge
await goCartViaDrawer();
await shot("25-cart-v2-three-x2-desktop");
console.log("three/x2 state:", JSON.stringify(await stateSummary()));

// hover spotlight on moisturizer (middle item)
await hoverSpot("moisturizer");
await shot("26-cart-v2-spotlight-moisturizer-desktop");

// full stand: add travel case + night edit via collections
await spaNav("/shop");
await addToBagIndex(3);
await spaNav("/collections");
await sleep(800);
console.log("add night edit:", await evaljs(`(() => {
  const b = [...document.querySelectorAll('main button')].find(x => /add the night edit/.test(x.textContent));
  if (!b) return 'missing';
  b.click(); return 'ok';
})()`));
await closeDrawer();
await goCartViaDrawer();
await shot("27-cart-v2-full-desktop");
console.log("full state:", JSON.stringify(await stateSummary()));

// totals expanded, full stand
await evaljs(`window.scrollTo({top: document.body.scrollHeight, behavior: 'instant'}); true`);
await sleep(800);
await toggleTotals();
await shot("28-cart-v2-totals-expanded-full-desktop");

// ================= MOBILE =================
await setMetrics(390, 844, true);

// mobile full stand (fresh load loses bag state -> rebuild quickly)
await navigate("/shop");
await sleep(800);
for (let i = 0; i < 4; i++) await addToBagIndex(i);
await spaNav("/collections");
await sleep(800);
await evaljs(`(() => {
  const b = [...document.querySelectorAll('main button')].find(x => /add the night edit/.test(x.textContent));
  if (b) b.click(); return true;
})()`);
await closeDrawer();
await goCartViaDrawer();
await shot("29-cart-v2-full-mobile");
console.log("mobile full state:", JSON.stringify(await stateSummary()));

// mobile tap spotlight (sleep mask)
await tapSpot("sleep-mask");
await shot("30-cart-v2-spotlight-mobile");
console.log("mobile spotlight state:", JSON.stringify(await stateSummary()));

// mobile totals collapsed + expanded
await evaljs(`window.scrollTo({top: document.body.scrollHeight, behavior: 'instant'}); true`);
await sleep(800);
await shot("31-cart-v2-totals-collapsed-mobile");
await toggleTotals();
await shot("32-cart-v2-totals-expanded-mobile");

// mobile empty cart
await navigate("/cart");
await sleep(1000);
await shot("33-cart-v2-empty-mobile");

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
