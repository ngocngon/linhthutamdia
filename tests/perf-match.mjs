// gpu72 (mục g): đo giật/lag CẢ TRẬN theo từng cảnh, giả lập điện thoại (412×915, DPR 3, cảm ứng) + CPU chậm 4× (CDP).
// Mức hình: Đầy đủ (ltd_p6lv=full, FXLV=1, 60 khung) — đo đúng đường chất lượng cao nhất (máy mạnh, Tự động).
// Cảnh: dau-tran (chia bài + chiến địa lộ lượt 1), luot1-3 (rút RB-B, chiến địa lộ, kết lượt, máy ra bài), cho (lượt người chơi, rảnh), keo (kéo thẻ trên tay bằng cảm ứng),
//       pa6 (thẻ S5 lật -> phóng lớn), mass (tuyệt kỹ diện rộng S5), vut (vứt bỏ 4 lá), huy (tiêu huỷ), trieu-hoi (kéo từ bộ bài + hồi sinh),
//       ket-tran (lượt cuối -> chuỗi tính điểm -> kết quả).
// Mỗi cảnh: khung rAF p50/p95/max, longtask (số, tổng, dài nhất) + từ trace CDP: CPU luồng chính (tdur), Layout/Style (số, ms), Paint, GC, giải mã ảnh, tác vụ lớn nhất.
// Chạy: CHROME_PATH=/usr/bin/google-chrome NODE_PATH=/opt/npm-tools/node_modules node tests/perf-match.mjs
//   PERF_STRICT=0: chỉ báo số. TRACE=<thư mục>: ghi trace từng cảnh. ONLY=pa6,mass: chỉ chạy vài cảnh. JSON=<tệp>: ghi kết quả.
import http from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const here = path.dirname(fileURLToPath(import.meta.url)), www = process.env.WWW || path.join(here, "..", "www");
const THR = +(process.env.CPU_THROTTLE || 4), STRICT = process.env.PERF_STRICT !== "0", TRACE = process.env.TRACE || "";
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require(process.env.PLAYWRIGHT_PATH || "/opt/npm-tools/node_modules/playwright")); }
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".woff2": "font/woff2" };
const server = http.createServer(async (req, res) => {
  try { let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
    const f = path.join(www, path.normalize(p)); if (!f.startsWith(www)) { res.writeHead(403); return res.end(); }
    const b = await readFile(f); res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); res.end(b);
  } catch { res.writeHead(404); res.end("nf"); } }).listen(0);
await new Promise(r => server.once("listening", r));
const BASE = `http://127.0.0.1:${server.address().port}/`;
if (TRACE) await mkdir(TRACE, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
let failed = false;
const ok = (c, m) => { console.log((c ? "  ok   " : "  LỖI  ") + m); if (!c) failed = true; };
const errors = [];
const IGN = /ERR_TUNNEL|ERR_PROXY|Failed to load resource/;
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: "block" });
const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
await page.route(/^https:\/\/([^/]*workers\.dev|tamdia\.pages\.dev)\//, r => r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":false,"items":[]}' }));
page.on("pageerror", e => errors.push("pageerror: " + e.message));
page.on("console", m => { if (m.type() === "error" && !IGN.test(m.text())) errors.push("console: " + m.text()); });
if (process.env.RAF) await page.addInitScript(() => { window.__RAF = 1; });
await page.addInitScript((seed) => {
  let a = seed >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  localStorage.setItem("ltd_p6lv", "full"); localStorage.setItem("ltd_fxlv", "1"); localStorage.setItem("ltd_fps", "60"); localStorage.removeItem("ltd_hx_all");
  window.__fr = []; window.__lt = []; window.__tap = [];
  const T = (k) => window.__tap.push([k, performance.now()]);
  window.PA6_TAP = T; window.MASS_TAP = T; window.MO_TAP = T; window.ACT_TAP = T;
  /* khung hình đo từ trace (DrawFrame của compositor) — KHÔNG chạy vòng rAF đo trong trang: vòng rAF buộc dựng khung luồng chính mỗi vsync,
     làm sai chính thứ đang đo (trang rảnh lẽ ra không cần khung luồng chính). RAF=1: thêm số liệu rAF cũ để so. */
  if (window.__RAF) { const raf = window.requestAnimationFrame.bind(window); let last = 0; const loop = t => { if (last) window.__fr.push([t, t - last]); last = t; raf(loop); }; raf(loop); }
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: "longtask", buffered: true }); } catch (e) {}
}, +(process.env.SEED || 12345));

const CATS = (process.env.INVAL ? "disabled-by-default-devtools.timeline.invalidationTracking," : "") + "devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.frame,blink.user_timing,v8,disabled-by-default-v8.gc,toplevel" + (TRACE ? ",disabled-by-default-devtools.timeline.stack,disabled-by-default-v8.cpu_profiler" : "");
async function traced(label, fn) {
  await cdp.send("Tracing.start", { categories: CATS, transferMode: "ReturnAsStream" });
  const t0 = await page.evaluate(() => { window.__fr.length = 0; window.__lt.length = 0; performance.mark("PM:t0"); return performance.now(); });
  await fn();
  const t1 = await page.evaluate(() => { performance.mark("PM:t1"); return performance.now(); });
  const tdone = new Promise(r => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); const { stream } = await tdone;
  let ts = ""; for (;;) { const c = await cdp.send("IO.read", { handle: stream }); ts += c.data; if (c.eof) break; }
  await cdp.send("IO.close", { handle: stream });
  if (TRACE) await writeFile(path.join(TRACE, label + ".json"), ts);
  const r = await page.evaluate(([a, b]) => {
    const fr = window.__fr.filter(x => x[0] >= a && x[0] <= b).map(x => x[1]).sort((x, y) => x - y);
    const lt = window.__lt.filter(x => x[0] + x[1] >= a && x[0] <= b);
    const q = p => fr.length ? fr[Math.min(fr.length - 1, Math.floor(fr.length * p))] : 0;
    return { n: fr.length, p50: q(.5), p95: q(.95), max: fr.length ? fr[fr.length - 1] : 0, j50: fr.filter(x => x > 50).length, lt: lt.length, ltMs: lt.reduce((s, x) => s + x[1], 0), ltMax: lt.reduce((s, x) => Math.max(s, x[1]), 0), win: b - a };
  }, [t0, t1]);
  try {
    const tev = JSON.parse(ts); const ev = Array.isArray(tev) ? tev : tev.traceEvents; let main = null;
    for (const e of ev) if (e.name === "thread_name" && e.args && e.args.name === "CrRendererMain") main = e.pid + ":" + e.tid;
    const s = { cpu: 0, big: 0, commit: 0, lay: 0, layMs: 0, sty: 0, styMs: 0, paint: 0, paintMs: 0, gc: 0, gcMs: 0, dec: 0, decMs: 0, by: {} };
    let tEnd = -1;
    for (const e of ev.filter(e => e.ph === "X").sort((a, b) => a.ts - b.ts || b.dur - a.dur)) {
      const d = (e.tdur != null ? e.tdur : e.dur || 0) / 1000;
      if (/^(Decode Image|ImageDecodeTask)$/.test(e.name)) { s.dec++; s.decMs += d; }
      if (e.pid + ":" + e.tid !== main) continue;
      /* tác vụ gốc (không lồng): CPU THẬT của luồng chính (tdur) */
      if (e.name === "RunTask" || e.name === "ThreadControllerImpl::RunTask") { if (e.ts >= tEnd) { s.cpu += d; if (d > s.big) s.big = d; tEnd = e.ts + e.dur; } }
      else if (e.name === "Commit") s.commit += d; /* máy đo không có GPU: WebGL đọc ngược điểm ảnh (ReadPixels) trong Commit — không có trên điện thoại */
      else if (e.name === "Layout") { s.lay++; s.layMs += d; }
      else if (e.name === "UpdateLayoutTree") { s.sty++; s.styMs += d; }
      else if (e.name === "Paint" || e.name === "PaintImage") { s.paint++; s.paintMs += d; }
      else if (/^(MinorGC|MajorGC|V8\.GC_SCAVENGER|V8\.GC_MARK_COMPACTOR|BlinkGC\.AtomicPhase)$/.test(e.name)) { s.gc++; s.gcMs += d; }
      if (e.name !== "RunTask" && e.name !== "ThreadControllerImpl::RunTask") s.by[e.name] = (s.by[e.name] || 0) + d;
    }
    /* khung hiện ra: DrawFrame của tiến trình trang (compositor); khoảng cách giữa hai khung liên tiếp */
    const pid = main.split(":")[0], df = ev.filter(e => e.name === "DrawFrame" && String(e.pid) === pid).map(e => e.ts).sort((a, b) => a - b);
    const t0 = (ev.find(e => e.name === "PM:t0") || {}).ts, t1 = (ev.find(e => e.name === "PM:t1") || {}).ts;
    const dfs = df.filter(t => (!t0 || t >= t0) && (!t1 || t <= t1)), iv = dfs.slice(1).map((t, i) => (t - dfs[i]) / 1000).sort((a, b) => a - b);
    const q = p => iv.length ? iv[Math.min(iv.length - 1, Math.floor(iv.length * p))] : 0;
    s.dn = iv.length; s.dp50 = q(.5); s.dp95 = q(.95); s.dmax = iv.length ? iv[iv.length - 1] : 0; s.dj = iv.filter(x => x > 50).length;
    s.bmf = ev.filter(e => e.name === "BeginMainThreadFrame" && String(e.pid) === pid && (!t0 || e.ts >= t0) && (!t1 || e.ts <= t1)).length;
    s.top = Object.entries(s.by).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => k + " " + v.toFixed(0)).join(", ");
    delete s.by; Object.assign(r, s);
  } catch (e) { r.cpu = -1; }
  return r;
}
const waitTurn = (ms = 240000) => page.waitForFunction(() => G.phase === "over" || (G.phase === "play" && !TURN_BUSY), null, { timeout: ms, polling: 250 });
const endTurn = async () => { await page.evaluate(() => document.getElementById("btnEnd").click()); await page.waitForTimeout(1200); await waitTurn(); await page.waitForTimeout(400); };
/* dàn bàn như destroy-summon / mass-s5 */
const setup = (o) => page.evaluate((o) => {
  G.turn = o.turn || 4;
  for (const L of G.locs) { L.rvl = true; L.id = "meadow"; L.gone = false; L.cards.p.length = 0; L.cards.a.length = 0; }
  const put = (id, side, li, b) => { const c = E.mk(G, id, side); c.rev = true; c.played = true; c.turn = 1; c.et = 1; if (b) c.bonus = b; G.locs[li].cards[side].push(c); return c; };
  for (const [id, li, b] of o.foe || []) put(id, "a", li, b);
  for (const [id, li, b] of o.own || []) put(id, "p", li, b);
  G.hand.p = (o.hand || []).map(([id]) => E.mk(G, id, "p"));
  for (const id of o.extraHand || []) G.hand.p.push(E.mk(G, id, "p"));
  G.hand.a = (o.foeHand || []).map(id => E.mk(G, id, "a")); G.energy.p = 40; G.energy.a = 0;
  G.disc.p = (o.disc || []).map(id => E.mk(G, id, "p"));
  while (G.deck.p.length < 6) G.deck.p.unshift(E.mk(G, "tunguyennu", "p"));
  while (G.deck.a.length < 6) G.deck.a.unshift(E.mk(G, "thachquai", "a"));
  if (o.deckTop) G.deck.p.push(E.mk(G, o.deckTop, "p"));
  render();
  const hu = G.hand.p.slice(0, (o.hand || []).length).map(c => c.uid);
  (o.hand || []).forEach(([id, li], k) => E.queuePlay(G, "p", hu[k], li));
  render();
}, o);
const BOARD = { own: [["chanthu", 0], ["docnhan", 0, 2], ["taymaynu", 1], ["chanthu", 1], ["thachquai", 2]], foe: [["chanthu", 0, -2], ["taymaynu", 0], ["docnhan", 1], ["thachquai", 2], ["quaituong", 2]] };

const res = [];
const want = (k) => !ONLY.length || ONLY.includes(k);
const run = async (k, fn) => { if (!want(k)) return; const r = await traced(k, fn); res.push([k, r]); prt(k, r); };
const prt = (k, r) => console.log(`${k.padEnd(10)} ${(r.win / 1000).toFixed(1).padStart(5)} s | khung ${r.dn}: p50 ${r.dp50.toFixed(1)} p95 ${r.dp95.toFixed(1)} max ${r.dmax.toFixed(0)} (>50ms ${r.dj}) | khung luồng chính ${r.bmf}${r.n ? ` | rAF ${r.n}: p95 ${r.p95.toFixed(0)} max ${r.max.toFixed(0)}` : ""} | longtask ${r.lt} tổng ${r.ltMs.toFixed(0)} max ${r.ltMax.toFixed(0)} | CPU ${r.cpu.toFixed(0)} (trừ Commit ${(r.cpu - r.commit).toFixed(0)}) lớn ${r.big.toFixed(0)} | Layout ${r.lay}/${r.layMs.toFixed(0)}ms Style ${r.sty}/${r.styMs.toFixed(0)}ms Paint ${r.paint}/${r.paintMs.toFixed(0)}ms GC ${r.gc}/${r.gcMs.toFixed(0)}ms Decode ${r.dec}/${r.decMs.toFixed(0)}ms\n           ${r.top}`);

await page.goto(BASE + "index.html", { waitUntil: "domcontentloaded" });
await page.waitForSelector("#ldr12", { state: "detached", timeout: 180000 });
const POSE = JSON.parse(await readFile(path.join(www, "img/pose/pose.json"), "utf8"));
const pick = await page.evaluate((POSE) => {
  const s5 = Object.keys(C).filter(k => C[k].h === "S5" && C[k].t === "rev" && C[k].c <= 6 && !SIGK.has(k) && POSE.includes(k) && /[+−-]\d+ sức mạnh/i.test(C[k].x || "") && !MASS.ids.includes(k));
  return { s5: s5[0], mass: "hongtam" };
}, POSE);
/* bộ bài: thẻ của các cảnh (để warmMatch12 làm nóng như ván thật) */
const DECK = [pick.s5, pick.mass, "dauto", "huyetdich", "phaohoanu", "minhhau", "giacquannhen", "cotnu", "matthevuong", "bayong", "soinu", "kiemsu"];
await page.evaluate(d => { document.body.dispatchEvent(new MouseEvent("click", { bubbles: true })); store.mute = true; store.decks[store.cur].ids = d; store.deck = d; }, DECK);
console.log(`412×915 DPR 3, CPU ×${THR}, mức Đầy đủ — S5: ${pick.s5}, mass: ${pick.mass}`);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: THR });
await run("dau-tran", async () => {
  await page.evaluate(() => document.getElementById("lbPlay").click());
  await page.waitForFunction(() => typeof G !== "undefined" && G && G.phase === "play" && !TURN_BUSY, null, { timeout: 240000, polling: 250 });
  await page.waitForTimeout(4000);
});
if (!want("dau-tran")) { await page.evaluate(() => document.getElementById("lbPlay").click()); await page.waitForFunction(() => typeof G !== "undefined" && G && G.phase === "play" && !TURN_BUSY, null, { timeout: 240000 }); await page.waitForTimeout(4000); }
await page.evaluate(() => { FFTURN.start = () => {}; });
for (let t = 1; t <= 3; t++) await run("luot" + t, async () => { await page.evaluate(() => { E.aiPlan(G, "p", 40); render(); }); await endTurn(); });
/* lượt của người chơi, chưa làm gì (đồng hồ lượt chạy, hạt nền, hào quang): trang gần như đứng yên — đo việc luồng chính "chạy không" */
await run("cho", async () => { await page.evaluate(() => { tLeft = TURN_SEC; tArmed = true; }); await page.waitForTimeout(6000); });
await run("keo", async () => {
  await page.evaluate(() => { G.energy.p = 10; tLeft = TURN_SEC; tArmed = true; render(); }); /* đồng hồ lượt chạy như thật, đủ giờ cho cả lúc đo kéo */
  const hc = await page.evaluate(() => { const e = document.querySelector("#hand [data-hc]:not(.no)"); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const ln = await page.evaluate(() => { const e = document.querySelectorAll("#board .loc")[1]; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.75 }; });
  if (!hc) return;
  const tp = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }] });
  for (let rep = 0; rep < 1; rep++) {
    await tp("touchStart", hc.x, hc.y);
    for (let i = 1; i <= 24; i++) { const k = i / 24; await tp("touchMove", hc.x + (ln.x - hc.x) * k + Math.sin(k * 9) * 30, hc.y + (ln.y - hc.y) * k); await page.waitForTimeout(16); }
    for (let i = 1; i <= 12; i++) { const k = i / 12; await tp("touchMove", ln.x + (hc.x - ln.x) * k, ln.y + (hc.y - ln.y) * k); await page.waitForTimeout(16); }
    await tp("touchEnd"); await page.waitForTimeout(600);
  }
});
const scen = async (k, o) => { if (!want(k)) return; await setup(o); await page.waitForTimeout(800); await run(k, endTurn); };
await scen("pa6", { ...BOARD, hand: [[pick.s5, 1]] });
await scen("mass", { ...BOARD, hand: [[pick.mass, 1]], extraHand: ["taymaynu", "chanthu", "docnhan"], foeHand: ["chanthu", "thachquai"] });
await scen("vut", { turn: 4, foe: [["thachquai", 0], ["thachquai", 1]], own: [["tunguyennu", 2]], hand: [["dauto", 1]], extraHand: ["matthevuong", "bayong", "cotnu", "dathuongnu"] });
await scen("huy", { turn: 4, own: [["cotnu", 1], ["thachquai", 1], ["vuotsoi", 2]], foe: [["soc", 0], ["thachquai", 1]], hand: [["huyetdich", 1], ["songchuynu", 0]] });
await scen("trieu-hoi", { turn: 4, own: [["thachquai", 1], ["thachquai", 0]], deckTop: "giacquannhen", disc: ["soinu"], hand: [["phaohoanu", 1], ["minhhau", 0], ["trungmau", 2]] });
if (want("ket-tran")) {
  await page.evaluate(() => { G.turn = E.turns(G); render(); });
  await run("ket-tran", async () => {
    await page.evaluate(() => { E.aiPlan(G, "p", 40); render(); document.getElementById("btnEnd").click(); });
    await page.waitForFunction(() => G.phase === "over", null, { timeout: 240000, polling: 250 });
    await page.waitForTimeout(14000);
  });
}
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
if (process.env.JSON) await writeFile(process.env.JSON, JSON.stringify(res, null, 1));
/* ngưỡng thận trọng (máy đo vẽ phần mềm, dùng chung): tác vụ lớn nhất và tổng longtask theo giây cảnh */
const LIM = { big: +(process.env.LIM_BIG || 900), ltPerS: +(process.env.LIM_LTS || 1300), p95: +(process.env.LIM_P95 || 200) };
if (STRICT) for (const [k, r] of res) ok(r.dn >= 10 && r.cpu >= 0 && r.big <= LIM.big && r.ltMs / (r.win / 1000) <= LIM.ltPerS && r.dp95 <= LIM.p95, `${k}: tác vụ lớn nhất ${r.big.toFixed(0)} ≤ ${LIM.big} ms, longtask ${(r.ltMs / (r.win / 1000)).toFixed(0)} ≤ ${LIM.ltPerS} ms/s, khung p95 ${r.dp95.toFixed(0)} ≤ ${LIM.p95} ms`);
if (errors.length) { console.error([...new Set(errors)].slice(0, 10).join("\n")); failed = true; }
await browser.close(); server.close();
console.log(failed ? "FAIL" : "OK");
process.exit(failed ? 1 : 0);
