/* i72 — quét 01-engine.js để dựng bảng "thẻ liên quan · thẻ phụ" (LINKS) TỪ CHÍNH ENGINE.
   Thẻ phụ của 1 thẻ chính = thẻ mà kỹ năng của nó TẠO RA (mk/handAdd/summon/deckAdd), BIẾN THÀNH (transform / .id = ...),
   đưa vào trận lúc Đầu Ván, TRIỆU HỒI từ tay/bộ bài, hoặc thẻ do TƯƠNG TÁC của nó mà thành (chuỗi nghi thức, tiến hoá, Bầy Xác...).
   Không tính: thẻ ngẫu nhiên từ cả bộ sưu tập (COLLECT), bản sao của thẻ khác (c.id / t.id), chính nó.
   Dùng: node tools/rel72-scan.cjs [--write]   (--write: ghi lại LINKS trong www/js/05-vfx-core.js + /home/claude/b44/related72.csv nếu có thư mục)
*/
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const ENG = path.join(ROOT, "www", "js", "01-engine.js");
const CARD_OBJS = ["REV", "ACT", "END", "DESTROYED", "DISCARDED", "MOVED"];

function argAt(s, i) { let d = 0, o = "", q = null; for (; i < s.length; i++) { const ch = s[i]; if (q) { o += ch; if (ch === q) q = null; continue; } if (ch === '"' || ch === "'" || ch === "`") { q = ch; o += ch; continue; } if ("([{".includes(ch)) d++; else if (")]}".includes(ch)) { if (!d) break; d--; } else if (ch === "," && !d) break; o += ch; } return [o.trim(), i]; }
function callArgs(s, i, n) { const a = []; for (let k = 0; k < n; k++) { const [x, j] = argAt(s, i); a.push(x); i = j + 1; if (s[j] !== ",") break; } return a; }

function scan(src, C) {
  const lines = src.split("\n"), isCard = x => !!(x && C[x]);
  /* bể thẻ cố định: const X = ["a", "b"] (mọi phần tử là id thẻ) */
  const POOLS = {};
  for (const m of src.matchAll(/\b([A-Z][A-Z0-9_]*) = \[([^\]\n]*)\]/g)) { const ids = [...m[2].matchAll(/"([a-z0-9]+)"/g)].map(x => x[1]); if (ids.length && ids.every(isCard) && ids.length === m[2].split(",").length) POOLS[m[1]] = ids; }
  const EVO = {}; { const m = src.match(/const EVO = \{([^}]*)\}/); if (m) for (const x of m[1].matchAll(/([a-z0-9]+): "([a-z0-9]+)"/g)) EVO[x[1]] = x[2]; }

  /* chia đơn vị: phương thức thẻ trong REV/ACT/END/... (chủ = khoá), hàm cấp cao (helper), dòng chung */
  const unitOf = []; let obj = null, key = null, fn = null;
  lines.forEach((L, n) => {
    const mo = L.match(/^const ([A-Z]+) = \{/); if (mo) { obj = CARD_OBJS.includes(mo[1]) ? mo[1] : null; key = null; fn = null; }
    if (/^\};?\s*$/.test(L)) { obj = null; key = null; }
    const mf = L.match(/^(?:async )?function ([A-Za-z0-9_]+)\s*\(/); if (mf) { fn = mf[1]; obj = null; key = null; } else if (/^(?:const|let|var|for|if) /.test(L)) fn = null;
    if (obj) { const mk = L.match(/^\s{2}"?([a-z0-9]+)"?\s*(?:\(|:)/); if (mk) key = isCard(mk[1]) ? mk[1] : null; }
    unitOf[n] = { card: obj ? key : null, fn: obj ? null : fn };
  });
  /* cờ trạng thái: thẻ K đặt G.flag[...] = i.uid -> dòng chung đọc G.flag[ là tương tác của K (vd Chú Trượng Nữ -> nicoCast) */
  const FLAG = {};
  lines.forEach((L, n) => { const u = unitOf[n]; if (!u.card) return; for (const m of L.matchAll(/G\.([a-zA-Z0-9_]+)\[[^\]]*\] = i\.uid/g)) FLAG[m[1]] = u.card; });

  const REFRE = /is\(G, [^,()]+, "([a-z0-9]+)"\)|\.id === "([a-z0-9]+)"|includes\("([a-z0-9]+)"\)|ab\([^)]*\) === "([a-z0-9]+)"|case "([a-z0-9]+)":/g;
  function ownerAt(n, col) {
    const u = unitOf[n]; if (u.card) return { card: u.card };
    const L = lines[n], pre = L.slice(0, col); let own = null;
    for (const m of pre.matchAll(REFRE)) { const id = m[1] || m[2] || m[3] || m[4] || m[5]; own = isCard(id) && !m[5] && !/\bL\.id ===/.test(m[0] + pre.slice(m.index - 2, m.index)) ? id : "#loc"; }
    if (own === "#loc") return { skip: 1 }; /* hiệu ứng chiến địa (case "den", L.id === "anthill") — không phải thẻ */
    /* khối nhiều dòng: if (is(G, c, "x") ...) {\n ... transform(...) } (vd Nhiệm Vụ Khởi Nguyên Vương / Huyết Trưởng Lão) */
    if (!own) for (let b = n - 1; b >= Math.max(0, n - 6) && !own; b--) { if (unitOf[b].fn !== u.fn) break; for (const m of lines[b].matchAll(/is\(G, [^,()]+, "([a-z0-9]+)"\)/g)) { if (!isCard(m[1])) continue; const txt = lines[b].slice(m.index) + "\n" + lines.slice(b + 1, n).join("\n") + "\n" + pre; let d = 0; for (const ch of txt.replace(/"[^"\n]*"/g, "")) d += ch === "{" ? 1 : ch === "}" ? -1 : 0; if (d > 0) own = m[1]; } }
    if (!own) for (const f in FLAG) if (L.includes("G." + f + "[")) own = FLAG[f];
    return own ? { card: own } : { fn: u.fn };
  }
  function resolve(A, n, col, self) {
    const L = lines[n], pre = L.slice(0, col);
    let m = A.match(/^"([a-z0-9]+)"$/); if (m) return isCard(m[1]) ? { ids: [m[1]], how: "lit" } : null;
    if (/^(?:i|inst)\.id$/.test(A)) return { ids: [], how: "self" };
    const poolIn = e => { const ps = Object.keys(POOLS).filter(p => new RegExp("\\b" + p + "\\b").test(e)); if (ps.length === 1) return ps[0]; if (/\bpool\b/.test(e)) { const pm = [...pre.matchAll(/\bpool = ([A-Z][A-Z0-9_]*)\.slice\(\)/g)].pop(); if (pm && POOLS[pm[1]]) return pm[1]; } return null; };
    let p = poolIn(A);
    if (!p && /^[a-z][a-zA-Z0-9]*$/.test(A)) { const dm = [...pre.matchAll(new RegExp("(?:const|let|var)?\\s*\\b" + A + "\\s*(?:=|of)\\s*([^;{]*)", "g"))].pop(); if (dm) p = poolIn(dm[1]); }
    if (p) return { ids: POOLS[p].slice(), how: "pool:" + p };
    return null; /* ngẫu nhiên từ COLLECT / bản sao thẻ khác -> không phải thẻ phụ cố định */
  }
  const SITE = [
    [/\bmk\(G,\s*/g, a => a[0], "tạo (mk)"],
    [/\bhandAdd\(G,\s*/g, a => a[1], "tạo lên tay"],
    [/\bsummon\(G,\s*/g, a => a[1], "triệu hồi (summon)"],
    [/\btransform\(G,\s*/g, a => a[1], "biến thành (transform)"],
    [/\britNext\(G,\s*/g, a => a[1], "nghi thức kế (ritNext)"],
  ];
  const rel = {}, helper = {}, calls = [], dyn = {};
  const add = (o, id, src) => { if (!o || !isCard(id)) return; if (o.card) { if (id === o.card) return; const r = rel[o.card] = rel[o.card] || {}; (r[id] = r[id] || new Set()).add(src); } else if (o.fn) { const h = helper[o.fn] = helper[o.fn] || {}; (h[id] = h[id] || new Set()).add(src); } };
  lines.forEach((L, n) => {
    if (/^\s*(\/\*|\/\/|\*)/.test(L) && !/\*\/.*\w+\(G/.test(L)) return;
    for (const [re, pickA, why] of SITE) for (const m of L.matchAll(re)) {
      const o = ownerAt(n, m.index); if (o.skip) continue; if (o.fn && /^(mk|summon|transform|handAdd|toHand|deckAdd|clone1|addRand|ritNext)$/.test(o.fn)) continue;
      const A = pickA(callArgs(L, m.index + m[0].length, 3)); const r = resolve(A || "", n, m.index, o.card);
      if (r) for (const id of r.ids) add(o, id, why + (r.how.startsWith("pool") ? " · bể " + r.how.slice(5) : ""));
      else if (o.card) (dyn[o.card] = dyn[o.card] || []).push(A); /* tạo ngẫu nhiên / bản sao: không phải thẻ phụ cố định */
    }
    for (const m of L.matchAll(/\.id = "([a-z0-9]+)"/g)) { const o = ownerAt(n, m.index); if (!o.skip) add(o, m[1], "biến thành (.id =)"); }
    /* triệu hồi từ tay/bộ bài: fromHandDeck(... c.id === "x") rồi place(...) trong cùng kỹ năng */
    for (const m of L.matchAll(/fromHandDeck\(G, [^,]+, c => c\.id === "([a-z0-9]+)"\)/g)) { const u = unitOf[n]; if (!u.card) continue; let body = ""; for (let k = n; k < lines.length && unitOf[k].card === u.card; k++) body += lines[k]; if (/\bplace\(G, /.test(body)) add({ card: u.card }, m[1], "triệu hồi từ tay/bộ bài"); }
    /* gọi helper: ghi lại để lan truyền */
    for (const m of L.matchAll(/\b([a-z][A-Za-z0-9_]*)\(G\b/g)) { const o = ownerAt(n, m.index); if (!o.skip) calls.push([o, m[1]]); }
  });
  /* kỹ năng tạo thẻ ngẫu nhiên (addRand) / dùng kỹ năng thẻ khác (REV[...]) / sao chép: thẻ tạo ra không cố định */
  lines.forEach((L, n) => { const u = unitOf[n]; if (u.card) for (const m of L.matchAll(/\b(addRand|clone1|copyInto)\(G|\bREV\[/g)) (dyn[u.card] = dyn[u.card] || []).push(m[0]); });
  /* lan truyền helper -> chủ (điểm bất động) */
  for (let it = 0; it < 6; it++) for (const [o, f] of calls) if (helper[f] && o && (o.card || (o.fn && o.fn !== f))) for (const id in helper[f]) for (const s of helper[f][id]) add(o, id, s.includes("qua ") ? s : s + " qua " + f + "()");
  /* tiến hoá (bảng EVO, Tiến Hoá Sư) */
  for (const b in EVO) { add({ card: "tienhoasu" }, EVO[b], "tiến hoá (EVO)"); add({ card: b }, EVO[b], "tiến hoá (EVO, cần Tiến Hoá Sư)"); }
  /* chuỗi thẻ phụ: thẻ do THẺ PHỤ (tok, tạo trực tiếp — không qua bể ngẫu nhiên) của nó tạo/triệu hồi cũng thuộc thẻ chính
     (vd Nghi Thức I -> II -> III -> triệu hồi Hắc Diệm Đế; Hắc Diệm Đế -> Nghi Thức I -> II -> III) */
  const out = {};
  for (const k in rel) out[k] = Object.keys(rel[k]).map(id => ({ id, src: [...rel[k][id]].join("; ") }));
  for (let it = 0; it < 4; it++) for (const k in out) for (const e of out[k].slice()) if (C[e.id].tok && out[e.id]) for (const e2 of out[e.id]) if (e2.id !== k && !out[k].some(x => x.id === e2.id) && (C[e2.id].tok || !/bể /.test(e.src + e2.src))) out[k].push({ id: e2.id, src: "chuỗi: qua " + e.id });
  Object.defineProperty(out, "_dyn", { value: dyn, enumerable: false });
  return out;
}
function links(map) { const o = {}; for (const k of Object.keys(map)) if (map[k].length) o[k] = map[k].map(e => e.id); return o; }
function loadC() { return require(ENG).C; }
module.exports = { scan: (src, C) => scan(src || fs.readFileSync(ENG, "utf8"), C || loadC()), links };

if (require.main === module) {
  const C = loadC(), map = module.exports.scan(), L = links(map);
  const VF = path.join(ROOT, "www", "js", "05-vfx-core.js"), vf = fs.readFileSync(VF, "utf8");
  const m = vf.match(/^const LINKS=(\{.*\});$/m); const old = m ? JSON.parse(m[1]) : {};
  let wrong = 0, miss = 0; const det = [];
  for (const k of new Set([...Object.keys(old), ...Object.keys(L)])) { const a = old[k] || [], b = L[k] || []; const w = a.filter(x => !b.includes(x)), ms = b.filter(x => !a.includes(x)); wrong += w.length; miss += ms.length; if (w.length || ms.length) det.push(k + ": -" + w.join(",") + " +" + ms.join(",")); }
  console.log("thẻ chính có thẻ phụ:", Object.keys(L).length, "· sai (bỏ):", wrong, "· thiếu (thêm):", miss);
  if (process.argv.includes("-v")) console.log(det.join("\n"));
  if (process.argv.includes("--write")) {
    fs.writeFileSync(VF, vf.replace(/^const LINKS=\{.*\};$/m, "const LINKS=" + JSON.stringify(L) + ";"));
    const q = s => '"' + String(s).replace(/"/g, '""') + '"';
    const rows = [["main_id", "main_name", "related_ids", "related_names", "source"].join(",")];
    for (const k of Object.keys(map._dyn)) if (!map[k]) map[k] = [];
    for (const k of Object.keys(map).sort()) if (map[k].length || map._dyn[k]) rows.push([k, C[k].n, map[k].map(e => e.id).join(" | "), map[k].map(e => C[e.id].n).join(" | "), map[k].map(e => e.id + ": " + e.src).concat(map._dyn[k] ? ["(không ghi: tạo ngẫu nhiên/bản sao/dùng kỹ năng thẻ khác — chỉ hiện trong trận khi đã tạo)"] : []).join(" | ")].map(q).join(","));
    const out = process.env.REL72_CSV || "/home/claude/b44/related72.csv"; if (fs.existsSync(path.dirname(out))) fs.writeFileSync(out, rows.join("\n") + "\n");
    console.log("đã ghi LINKS + " + out);
  }
}
