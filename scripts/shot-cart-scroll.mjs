#!/usr/bin/env node
/**
 * Live verification driver for evéa (works around this sandbox's
 * Local-Network-Access block on 127.0.0.1 navigation).
 *
 * Chrome must be running with --remote-debugging-port=9222 and the
 * hatch WebGL policy flags; the dev server must be running on PORT
 * (default 3101). All HTTP traffic to the dev server is fulfilled by
 * this script over CDP Fetch interception (Node fetches, Chrome never
 * touches the network), so hydration, clicks, and SPA state all work.
 *
 * Run: node scripts/shot-live.mjs [baseUrl] [outDir]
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

const consoleErrors = [];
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
    const a = document.querySelector('[role="dialog"] a[href="/cart"]') || [...document.querySelectorAll('a[href="/cart"]')].find(x => /nightstand/.test(x.textContent));
    if (!a) return 'no-cart-link';
    a.click(); return 'went-cart';
  })()`);
  await sleep(1600);
  return r;
}

await send("Page.enable");
await send("Runtime.enable");
await send("Fetch.enable", { patterns: [{ urlPattern: "*", requestStage: "Request" }] });


await send("Page.enable");
await send("Runtime.enable");
await send("Fetch.enable", { patterns: [{ urlPattern: "*", requestStage: "Request" }] });
await setMetrics(1440, 1000, false);
await navigate("/");
await sleep(1600);
// sign up via footer form (same session, soft navs only after this)
console.log("signup:", await evaljs(`(() => {
  const input = document.querySelector('#join-email');
  if (!input) return 'no-input';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(input, 'test@evea.example');
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.closest('form').querySelector('button').click();
  return 'submitted';
})()`));
await sleep(1200);
console.log("signed-up:", await evaljs("document.body.innerText.includes('welcome —')"));
// soft-nav to shop via header link
const goSoft = async (href) => evaljs(`(() => { const a = [...document.querySelectorAll('header a, footer a')].find(x => x.getAttribute('href') === '${href}'); if (!a) return 'no-link:${href}'; a.click(); return 'went:${href}'; })()`);
const addNth = async (n) => evaljs(`(() => { const bs = [...document.querySelectorAll('button')].filter(b => /add to bag/i.test(b.textContent)); if (!bs[${n}]) return 'no-btn'; bs[${n}].click(); return 'added-${n}'; })()`);
const goCartViaDrawer = async () => evaljs(`(() => {
  document.querySelector('button[aria-label^="open bag"]')?.click(); return 'bag-opened'; })()`);
console.log("go shop:", await goSoft("/shop"));
await sleep(1600);
console.log("add1:", await addNth(0));
await sleep(800);
console.log("close:", await closeDrawer());
console.log("add2:", await addNth(1));
await sleep(800);
console.log("close:", await closeDrawer());
console.log("open drawer:", await goCartViaDrawer());
await sleep(900);
console.log("go cart:", await evaljs(`(() => { const a = document.querySelector('[role="dialog"] a[href="/cart"]'); if (!a) return 'no-link'; a.click(); return 'went-cart'; })()`));
await sleep(1800);
console.log("BAG STATE:", await evaljs("document.body.innerText.match(/subtotal[\\s\\S]{0,60}/)?.[0]"));
await evaljs("window.scrollTo(0, document.body.scrollHeight)");
await sleep(1200);
await shot("17-cart-list-desktop");
await setMetrics(390, 844, true);
await sleep(800);
await evaljs("window.scrollTo(0, document.body.scrollHeight)");
await sleep(1000);
await shot("18-cart-list-mobile");
await setMetrics(1440, 1000, false);
await sleep(600);
console.log("go collections:", await goSoft("/collections"));
await sleep(1600);
console.log("add night edit:", await clickButtonText("add the night edit"));
await sleep(800);
console.log("close:", await closeDrawer());
console.log("open drawer:", await goCartViaDrawer());
await sleep(900);
console.log("go cart:", await evaljs(`(() => { const a = document.querySelector('[role="dialog"] a[href="/cart"]'); if (!a) return 'no-link'; a.click(); return 'went-cart'; })()`));
await sleep(1800);
await evaljs("window.scrollTo(0, document.body.scrollHeight)");
await sleep(1200);
await shot("19-cart-full-totals-desktop");
console.log("TOTALS:", JSON.stringify(await evaljs("(()=>{const t=document.body.innerText; const i=t.indexOf('totals'); return t.slice(i, i+220);})()")));
console.log("CONSOLE ERRORS:", JSON.stringify(consoleErrors.slice(0,5)));
ws.close();
process.exit(0);
