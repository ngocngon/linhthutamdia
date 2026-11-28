// i72 — "thẻ liên quan · thẻ phụ" phải ĐÚNG thẻ mà thẻ chính tạo ra / biến thành / triệu hồi / do tương tác mà thành.
// Phần 1 (node): LINKS (05-vfx-core.js) == bảng quét từ engine (tools/rel72-scan.cjs) + vài mốc tay (chuỗi nghi thức, không còn liên kết ngược).
// Phần 2 (node): chạy thật engine — đặt từng thẻ, mọi lá nó tạo ra (cr + bu = uid nó) phải nằm trong LINKS[thẻ] (trừ thẻ tạo ngẫu nhiên / bản sao).
// Phần 3 (trình duyệt, bỏ qua nếu UI72=0): bộ sưu tập (renderCard) + dải trong trận (relIds/relHTML) hiện ĐÚNG các thẻ đó, không thêm thẻ lạ.
// Chạy: CHROME_PATH=/usr/bin/google-chrome NODE_PATH=/opt/npm-tools/node_modules node tests/related72.mjs
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import http from "node:http";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, ".."), www = path.join(root, "www");
const LT = require(path.join(www, "js", "01-engine.js")), C = LT.C;
const SC = require(path.join(root, "tools", "rel72-scan.cjs"));

let pass = 0; const fails = [];
async function test(name, fn) { try { await fn(); pass++; console.log("  ✓ " + name); } catch (e) { fails.push(name); console.error("  ✗ " + name + "\n    " + (e && e.message ? e.message : e)); } }
const ok = (v, m) => { if (!v) throw new Error(m || "điều kiện sai"); };
const same = (a, b, m) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error((m || "") + "\n      mong đợi " + y + "\n      nhận     " + x); };

const MAP = SC.scan(), SCAN = SC.links(MAP), DYN = MAP._dyn;
const LINKS = JSON.parse(readFileSync(path.join(www, "js", "05-vfx-core.js"), "utf8").match(/^const LINKS=(\{.*\});$/m)[1]);

console.log("Phần 1 — bảng thẻ phụ khớp engine");
await test("LINKS trong game == kết quả quét engine (chạy `node tools/rel72-scan.cjs --write` khi đổi kỹ năng)", () => {
  same(Object.keys(LINKS).sort(), Object.keys(SCAN).sort(), "danh sách thẻ chính");
  for (const k in SCAN) same(LINKS[k], SCAN[k], "thẻ phụ của " + k);
});
await test("mọi id hợp lệ, không tự trỏ chính nó, không trùng", () => {
  for (const k in LINKS) { ok(C[k], "thẻ chính lạ " + k); ok(new Set(LINKS[k]).size === LINKS[k].length, "trùng ở " + k); for (const t of LINKS[k]) { ok(C[t], k + " -> id lạ " + t); ok(t !== k, k + " tự trỏ"); } }
});
await test("mốc tay: chuỗi Hắc Diệm Đế / nghi thức, Ma Điện Lôi, Cơ Hoàng Vô Cực, Nguyệt Thần, Chú Trượng Nữ", () => {
  same(LINKS.hacdiemchua, ["nghithuctrieuhoii", "nghithuctrieuhoiii", "nghithuctrieuhoiiii"]);
  same(LINKS.nghithuctrieuhoii, ["nghithuctrieuhoiii", "nghithuctrieuhoiiii", "hacdiemchua"]);
  same(LINKS.nghithuctrieuhoiii, ["nghithuctrieuhoiiii", "hacdiemchua"]);
  same(LINKS.nghithuctrieuhoiiii, ["hacdiemchua"]);
  same(LINKS.madienloi, ["riubao"]);
  ok(LINKS.cohoangvocuc.includes("maybaycon") && LINKS.cohoangvocuc.length === 7, "Cơ Hoàng: 6 viên đá + Máy Bay Con (qua Đá Thực Tại)");
  same(LINKS.nguyetthan, ["nguyetthanbannguyet", "nguyetthantrangtron"]);
  same(LINKS.chutruongnu, ["quy"]);
  same(LINKS.khoinguyenvuong, ["matthethientuyen"]); same(LINKS.huyettruonglao, ["cuthudotham"]);
});
await test("không còn liên kết ngược / thẻ không do nó tạo (Rìu Bão->Ma Điện Lôi, Thời Cổ Thuật->Cổ Nhãn Sư, đá->Bá Vương Tím…)", () => {
  for (const k of ["riubao", "aoanh", "bansaota", "buasam", "manhkiemquy", "kiemphuchy", "khientuong", "thoicothuat", "giaohutmau", "daluc", "dakhong", "dathoi", "dasucmanh", "dakhonggian", "baocohauthe", "hienthanvangioi"]) ok(!LINKS[k], k + " không tạo thẻ nào nhưng có " + JSON.stringify(LINKS[k]));
  ok(!LINKS.baochuahauthe.includes("baoco"), "Bạo Chúa Hậu Thế chỉ thêm Bạo Cơ Hậu Thế");
  ok(!LINKS.dathuctai.includes("cohoangvocuc"), "Đá Thực Tại không tạo Cơ Hoàng");
});

console.log("Phần 2 — chạy engine: thẻ tạo ra ⊆ LINKS");
function setup(seed) {
  const G = LT.newGame(LT.randomDeck(() => 0.5), LT.randomDeck(() => 0.5), { seed, locs: ["meadow", "meadow", "meadow"] });
  for (const s of ["p", "a"]) { G.hand[s] = []; G.disc[s] = []; G.dead[s] = []; }
  G.turn = 3; G.phase = "play"; G.locs.forEach(L => { L.rvl = true; L.cards.p = []; L.cards.a = []; });
  G.energy = { p: 30, a: 30 }; G.evs = []; return G;
}
const onBoard = (G, s, id, li) => { const c = LT.mk(G, id, s); c.rev = true; c.turn = 1; c.played = true; G.locs[li].cards[s].push(c); return c; };
function allInst(G) { const o = []; for (const s of ["p", "a"]) { for (const k of ["hand", "deck", "disc", "dead"]) o.push(...(G[k][s] || [])); for (const L of G.locs) o.push(...L.cards[s]); } return o; }
await test("mọi thẻ: lá tạo ra (cr, bu = uid thẻ) thuộc LINKS — trừ thẻ tạo ngẫu nhiên/bản sao", () => {
  const bad = []; let made = 0;
  for (const id of Object.keys(C)) for (const seed of [3, 11]) {
    const G = setup(seed); onBoard(G, "p", "da", 0); onBoard(G, "p", "chonvacay", 1); onBoard(G, "a", "da", 0); onBoard(G, "a", "nhennu", 2);
    const dd = LT.mk(G, "chonvacay", "p"); G.dead.p.push(dd);
    for (const s of ["p", "a"]) for (let k = 0; k < 3; k++) G.hand[s].push(LT.mk(G, LT.COLLECT[(k * 37 + seed) % LT.COLLECT.length], s));
    const me = LT.mk(G, id, "p"); G.hand.p.push(me);
    try {
      if (!LT.queuePlay(G, "p", me.uid, 0)) continue;
      for (const st of LT.beginReveal(G)) LT.doStep(G, st);
      try { if (LT.canActivate(G, "p", me)) { LT.queueAct(G, "p", me.uid); for (const st of LT.beginReveal(G)) LT.doStep(G, st); } } catch (e) {}
      for (const st of LT.beginEndTurn(G)) LT.stepEndTurn(G, st); LT.finishEndTurn(G);
    } catch (e) { continue; }
    for (const c of allInst(G)) if (c.cr && c.bu === me.uid && c !== me && !c.cpOf && c.id !== id) { made++; if (!(LINKS[id] || []).includes(c.id) && !DYN[id]) bad.push(id + " tạo " + c.id); }
  }
  ok(made > 20, "quá ít thẻ được tạo (" + made + ") — kiểm tra dựng ván");
  ok(!bad.length, "tạo thẻ ngoài LINKS: " + [...new Set(bad)].join(", "));
});

if (process.env.UI72 !== "0") {
  console.log("Phần 3 — giao diện");
  let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require(process.env.PLAYWRIGHT_PATH || "/opt/npm-tools/node_modules/playwright")); }
  const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".woff2": "font/woff2" };
  const server = http.createServer(async (req, res) => { try { let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html"; const f = path.join(www, path.normalize(p)); if (!f.startsWith(www)) { res.writeHead(403); return res.end(); } const b = await readFile(f); res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); res.end(b); } catch { res.writeHead(404); res.end("nf"); } }).listen(0);
  await new Promise(r => server.once("listening", r));
  const BASE = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
  const page = await (await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })).newPage();
  const errs = []; page.on("pageerror", e => errs.push(e.message));
  await page.route(/^https:\/\/([^/]*workers\.dev|tamdia\.pages\.dev)\//, r => r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":false,"error":"offline"}' }));
  await page.goto(BASE + "index.html", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#ldr12", { state: "detached", timeout: 180000 });
  await test("trang dùng đúng LINKS đã quét", async () => { same(await page.evaluate(() => LINKS), LINKS); });
  await test("bộ sưu tập: dải thẻ liên quan = thẻ chính + đúng LINKS (mọi thẻ chính), thẻ không có thẻ phụ thì không có dải", async () => {
    const r = await page.evaluate(() => { const out = {}; for (const k of Object.keys(C).filter(k => !C[k].tok || LINKS[k]).slice(0, 4000)) { try { cardId = k; cardAlt = 0; cardPrev = 0; renderCard(); } catch (e) { out[k] = "ERR " + e.message; continue; } const b = [...document.querySelectorAll("#ovCard .cvri")].map(x => +x.dataset.alt); out[k] = b.length; } return out; });
    const bad = []; for (const k in r) { const want = LINKS[k] ? LINKS[k].length + 1 : 0; if (r[k] !== want) bad.push(k + ": " + r[k] + "≠" + want); }
    ok(!bad.length, bad.slice(0, 12).join("; "));
  });
  await test("trong trận: relIds = thẻ nó đã tạo trong ván + LINKS; bỏ nguồn chép/bản gốc/nguồn tạo; relHTML đếm đúng", async () => {
    const r = await page.evaluate(() => {
      const G0 = G; const res = [];
      try {
        G = E.newGame(E.randomDeck(() => .5), E.randomDeck(() => .5), { seed: 5 }); G.live = true;
        const md = E.mk(G, "madienloi", "p"); md.rev = true; G.locs[0].cards.p.push(md);
        const t = E.mk(G, "riubao", "p"); t.cr = true; t.by = "madienloi"; t.bu = md.uid; G.deck.p.push(t);
        const x = E.mk(G, "satvuong", "p"); x.cr = true; x.by = "madienloi"; x.bu = md.uid; G.hand.p.push(x); /* thẻ nó tạo ngẫu nhiên trong ván */
        const foe = E.mk(G, "thaphoan", "a"); foe.cr = true; foe.bu = md.uid; G.hand.a.push(foe); /* lá trên tay đối thủ: không được lộ */
        md.ab = "kerinh"; md.cpOf = "nhennu"; md.tf = { o: "conhan", f: "docnu" }; md.hist = [{ k: "use", a: "bangca" }];
        made72(G); G.hand.p.splice(G.hand.p.indexOf(x), 1); /* đã bị tiêu huỷ: vẫn nhớ */
        res.push(["md", relIds(md), (relHTML(md, null).match(/class="zri/g) || []).length]);
        const tk = E.mk(G, "riubao", "p"); tk.cr = true; tk.by = "madienloi"; tk.bu = 999999;
        res.push(["tok", relIds(tk), relHTML(tk, null)]);
        for (const k of Object.keys(LINKS)) { const c = E.mk(G, k, "p"); res.push(["L:" + k, relIds(c)]); }
      } finally { G = G0; }
      return res;
    });
    same(r[0][1], ["riubao", "satvuong"], "Ma Điện Lôi"); same(r[0][2], 3, "số ô trong dải (thẻ này + 2)");
    same(r[1][1], [], "Rìu Bão không có thẻ phụ"); same(r[1][2], "", "không vẽ dải");
    for (const [k, ids] of r.slice(2)) same(ids, LINKS[k.slice(2)], k);
  });
  await test("không lỗi trang", () => { ok(!errs.length, errs.slice(0, 3).join(" | ")); });
  await browser.close(); server.close();
}
console.log(`\n${pass} đạt, ${fails.length} lỗi`); process.exit(fails.length ? 1 : 0);
