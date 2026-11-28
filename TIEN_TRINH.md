# TIẾN TRÌNH DỰ ÁN — ĐỌC FILE NÀY ĐẦU TIÊN KHI MỞ PHIÊN MỚI

Cập nhật: **2026-11-29, khoảng 03:40 (giờ VN)**. Bàn giao từ phiên Claude cũ sang phiên mới.
- Bản đang chạy trên trang chính và tester: **gpu72**.
- Bản đang làm dở: **gpu73**, chỉ gồm phần giảm lag, ở nhánh `gpu73-perf`.

Tài liệu đi kèm:
- `docs/ban-giao/`: dữ liệu của các đợt sửa 44 → 72 (danh sách lỗi người dùng gửi nguyên văn, bảng audit, phạm vi tác động, thẻ phụ, brief cho agent).
- Hai tài liệu trong Project "Neo" trên claude.ai: `ghi-chu/QUY_TRINH_DA_AGENT.md` và `ghi-chu/NHAT_KY_AGENT.md`.

---

## 0. Việc đầu tiên khi mở phiên mới (theo thứ tự)

1. `git clone https://github.com/ngocngon/linhthutamdia && cd linhthutamdia && git checkout gpu24`. `gpu24` là nhánh làm việc; `main` là bản phát hành, hiện bằng `gpu24`.
2. Đọc hết file này, rồi đến `docs/ban-giao/user_72.txt` (danh sách lỗi mới nhất của người dùng).
3. Việc dở số 1 là **gpu73 — giảm lag**, xem mục 4.1.
4. Kiểm tra môi trường test (mục 6). Nếu thiếu Chrome hoặc playwright thì cài trước.

---

## 1. Link, nơi chạy, định danh

| Thứ | Địa chỉ / giá trị |
|---|---|
| Repo | github.com/ngocngon/linhthutamdia (công khai). Làm trên `gpu24`. Phát hành: `git push origin gpu24 && git push origin gpu24:main` |
| Trang chính | https://tamdia.pages.dev (Cloudflare Pages). Push lên `main` là workflow `deploy-trang.yml` tự triển khai. Không đưa link GitHub cho người chơi. |
| Bản tester | https://claude.ai/artifact/9o9yqZvSfZK6RNABdv7aMn · slug `473adb56-d39d-44da-88d7-20ec1af09819` · tiêu đề "Linh Thú Tam Địa" · shared_live `public` · bản cuối **`1795896911-a205`** (gpu72) |
| Máy chủ | Cloudflare Worker `linhthu-server` (https://linhthu-server.likiop00.workers.dev). Đi qua https://tamdia.pages.dev/api (Pages Functions trong `trang/`). Mã ở `server/`. Push `server/**` lên main thì `deploy-server.yml` tự test, migrate D1 rồi deploy. |
| Trang quản trị | https://linhthu-server.likiop00.workers.dev/admin. Đăng nhập bằng ADMIN_TOKEN, người dùng tự giữ; KHÔNG lưu ở đâu. |
| Bảng audit thẻ | https://claude.ai/artifact/6rKqmLaTixESfX12KJH64z (Sheets, slug `2f60bfc2-b3a2-4594-a963-e39dc60764ab`). Gồm các trang "Kết quả sau sửa", "Đề xuất mới", "Audit 585 thẻ". Bản CSV nằm ở `docs/ban-giao/`. |
| Quy trình bảo mật | https://claude.ai/artifact/XMajRz26G9CkijnF9Eq2CE |
| APK | Chỉ dựng khi người dùng yêu cầu (workflow `android.yml`). |

---

## 2. Quy tắc của người dùng (bắt buộc)

**Cách làm việc**
- Luôn trả lời bằng tiếng Việt, ngắn gọn.
- Sau mỗi đợt sửa, gửi **bảng trạng thái** (✅/⏳) kèm CẢ HAI link (trang chính và tester).
- **Không quay video demo.**
- KHÔNG nhắc người dùng đổi khoá ElevenLabs nữa.
- Lỗi thì tự sửa, không hỏi; báo rõ đã sửa gì.
- Mỗi lỗi người dùng báo chỉ là ví dụ: phải tìm và sửa **mọi thẻ cùng loại**.
- Đề xuất đổi luật phải có lý giải chi tiết để người dùng xem trước; không hợp lý thì không áp dụng.
- Mỗi lần phát hành đẩy cả trang chính và tester. APK chỉ khi được yêu cầu.
- Được phép chạy agent song song, model phù hợp từng việc, và báo về khi từng phần xong. Skill `dieu-phoi-agent` chỉ chạy khi người dùng gọi.
- Ảnh: dùng ChatGPT trên Chrome máy Mac của người dùng (đã đăng nhập), lưới 2×2 hoặc 4×4. Ảnh mới được tự đưa lên mà không cần hỏi.
- Bảo mật: repo công khai, KHÔNG commit khoá, mật khẩu, token. Không gõ mật khẩu hoặc token vào trang web thay người dùng. Không lưu ADMIN_TOKEN. Bật 2FA và chấp nhận điều khoản là việc của người dùng. Bản sao lưu D1 không đưa lên GitHub.

**Trình diễn trong trận**
- Tốc độ mặc định: **"Rất chậm"**.
- KHÔNG có chạm-màn-hình-để-tua. Chỉ có nút **"Bỏ qua"** riêng, và nút chỉ hiện khi hoạt ảnh của một lượt **> 60 s**. Dưới 60 s phải diễn đủ, thoại đọc hết.
- KHÔNG hiện chữ phụ đề thoại khi thẻ phóng to; vẫn giữ tiếng.
- Thẻ S5 không bay tới đánh mục tiêu. Thẻ chỉ xuất hiện và dùng tuyệt kỹ với VFX riêng, không sơ sài; **lấy Tiểu Trạng Nguyên làm mẫu chất lượng**.
- Hiệu ứng nhiều mục tiêu chạy cùng lúc. Thứ tự cố định: thẻ phóng to/thoại xong rồi mới đến kỹ năng; không chồng lấn, không che chữ.

**Cảm ứng và hiển thị bàn đấu**
- Chạm thẻ trên sân phải mở thông tin **thẻ**. Bảng chiến địa chỉ mở khi chạm đúng ô chiến địa (`.locw`).
- Kéo thẻ sang chiến địa mới thì thẻ nằm ngay ở ô đích cho đến hết lượt (kiểu Marvel Snap).
- Hồi sinh hoặc triệu hồi: thẻ **mọc lên tại ô**, không bay từ Mộ. Kéo bài lên sân phải thấy rõ nguồn: bộ bài, Mộ, tay, sân đối thủ.
- Vứt bỏ: thẻ phóng lớn giữa màn → một nhát chém → tan biến, không để lại gì.
- Thẻ trở về tay thì bay **thẳng về tay**, không qua Mộ.
- Màn kết thúc phải nhanh: đóng dấu "THẮNG" lên các chiến địa thắng, có tiếng "Victory"/"Defeat".
- Không được giảm chất lượng hình và VFX khi tối ưu.
- UI không chồng nhau, không cắt chữ, vừa mọi màn hình.

**Luật đã chốt**
- Thẻ đặt xuống là cố định. Thẻ chỉ trở về tay khi đó là hiệu ứng của chiến địa, kỹ năng của chính thẻ đó, hoặc thẻ đó chép đúng kỹ năng trả về tay. **Không có hoàn năng lượng.**
- Kỹ năng của thẻ chạy trước hiệu ứng chiến địa.
- Thẻ bị đưa xuống sân bởi bất kỳ hiệu ứng nào vẫn chạy kỹ năng của nó, trừ khi bị cấm.
- Cường Hoá tính mọi lần tăng sức mạnh, trừ tăng từ Duy Trì.
- Thây Ma Ánh Sao tiêu huỷ tại chiến địa nó đứng lúc kích hoạt.
- Gã Hái Sao chỉ chọn mục tiêu trên tay và trên sân.
- Ngọc Hoàng kích hoạt lại **mọi** thẻ Lật ở chiến địa của nó; nếu có thẻ x2 Lật thì nhân lên.
- Hắc Diệm Đế: Nghi thức I chạy kỹ năng rồi II lên tay; II chạy rồi III lên tay; III chạy rồi triệu hồi Hắc Diệm Đế với sức mạnh đã tích.
- Thẻ phép bị trục xuất ngay sau khi dùng, không nằm trên sân.
- Hiệu ứng diện rộng chỉ tác động đúng phía ghi trong chữ kỹ năng.
- Thẻ phụ chỉ gồm thẻ do thẻ chính tạo ra hoặc tạo thành qua tương tác.

**Online**
- Cloudflare đang dùng **gói Free**, nên chế độ máy chủ giữ trạng thái đã có mã nhưng TẮT: `server/wrangler.toml` có `ONLINE_MODE = "lockstep"`.
- Khi người dùng lên Workers Paid thì đổi thành `"auth"` (xem `docs/ban-giao/ONLINE_DEPLOY.md`).
- Lượt online 90 s.

Ghi nhớ đầy đủ của người dùng nằm trong memory Project "Neo" (`areas/card-game.md`, `preferences.md`).

---

## 3. Lịch sử gần đây (gpu57 → gpu72)

- **gpu58**: vẽ lại 120 ảnh chiến địa (ChatGPT, thần thoại Á–Âu, 768 px).
- **gpu61–64**: "Hồn Xuất" (HX). PA6 làm lõi; HX-01…20; RB-B rút bài; DT-B Duy Trì. `15-pa6.js`, `16-hx.js`.
- **gpu65/66**: ảnh tư thế Hồn Xuất cho 194 thẻ S5 và 91 thẻ S4.
- **gpu67**: ấn ký riêng cho 12 thẻ của bộ thử `LTTD1-b0-EaGDGvDaDYDbCtBcH7E.AeFq-QuG7mSBiw6BpIDM` (`17-sig.js`).
- **gpu68**: luật trình diễn SEQ [A]→[B], ngôn ngữ đổi chỉ số `P6.stat`, Bảng Test VFX diễn qua lượt thật, chế độ audit theo bậc.
- **gpu69**: đợt 44 lỗi, chia 4 làn E/M/A/I (`docs/ban-giao/BRIEF.md`, `user_44.txt`). Thêm hoạt cảnh hành động `18-act.js`, audit 585 thẻ (50 ✗ + 292 ⚠, người dùng duyệt sửa hết).
- **gpu70**: 8 đề xuất mới; kéo thẻ bằng cảm ứng; online máy chủ giữ trạng thái (đã có mã nhưng tắt).
- **gpu71**: mục a–f của `user_70.txt`. Gồm: nút Bỏ qua > 60 s; tuyệt kỹ diện rộng S5 (`19-mass.js`, `P6.noFly`); vứt bỏ và tiêu huỷ (`19-mo.js`); hồi sinh mọc tại ô; nguồn kéo bài; thẻ dời nằm ở ô đích; Victory/Defeat ElevenLabs.
- **gpu71h** (hotfix): chạm thẻ trên sân trên Android lại mở chiến địa.
  - Nguyên nhân: tilt hover `.gpu-hov` ở `08-vfx-webgl.js` làm Chrome Android chuyển click sang `.slot`.
  - Cách sửa: không tilt khi `pointerType==="touch"`; pointerdown capture ghi nhớ thẻ dưới ngón tay (20 px / 1,5 s); bảng chiến địa chỉ mở trên `.locw`.
- **gpu72** (đã phát hành 29/11 ~03:15): sửa 9 lỗi trong `docs/ban-giao/user_72.txt`.
  - Ngọc Hoàng: mỗi thẻ được kích lại có sự kiện `skill` riêng; helper `revMult`; chặn vòng lặp `G.phD`.
  - Phạm vi diện rộng: bảng `LT.AREA` và sự kiện `area {uid,id,side,li,sc,us,ps,ls}`; presenter chỉ vẽ phía bị tác động qua `data-vkz`. Đã rà 84 thẻ (`scope72.csv`).
  - Hắc Diệm Đế: `ritNext()`, mỗi bước tạo đúng một thẻ kế; III rời sân trước khi triệu hồi.
  - Thẻ về tay: sự kiện `ret:"hand", skipMo:1`, `tohand {direct:1, from}`, bay thẳng về tay (`MO.homeD/homeLeft`).
  - Vứt bỏ: sprite `img/v16/v_vet_chem` → tách đôi → tan.
  - Kết trận khoảng 5,2–5,6 s.
  - Thẻ phụ: `tools/rel72-scan.cjs` quét engine để dựng `LINKS` (trong `05-vfx-core.js`); trong trận `relIds` thêm thẻ tạo ra trong ván (`related72.csv`, 75 thẻ chính có thẻ phụ).
  - Thêm 67 case logic-audit (tổng 112 đạt).
  - Tất cả test đạt: engine-sim, logic-audit, related72, loc-info, move-touch, end-match, destroy-summon, action44, vis-rules, sig-deck, pa6-chain, mass-s5, ui-smoke, online-auth, và server vitest 53/53.

---

## 4. VIỆC ĐANG DỞ / CÒN LẠI (ưu tiên từ trên xuống)

### 4.1 gpu73 — giảm lag, giữ nguyên chất lượng hình và VFX (ĐANG DỞ)

Yêu cầu gốc là mục g trong `user_70.txt`: "Tối ưu giảm giật lag … không được giảm chất lượng hình ảnh và vfx". Người dùng còn báo **lag khi thẻ phóng to sau khi lật**. Máy test của người dùng là Galaxy S21 Ultra, bật "Đồ hoạ GPU (thử nghiệm)".

**Nhánh:** `gpu73-perf` trên GitHub (worktree cũ `wt/g72`). Nhánh đã gộp gpu72 (92ac52b) và đã đổi phiên bản thành gpu73. Chưa phát hành.

**Đã làm (các commit 46dde47, af31603, e402007):**
- `animationstart` hoãn sau khung.
- Đo FPS đầu trận bỏ 10% khung dài.
- Vòng rAF khi GPU rảnh đổi sang nhịp 80 ms.
- Nền Gió/Gương chuyển sang transform.
- Bớt ép bố cục: opp metrics, `finishPlace`, kéo thẻ.
- Lọc hạt tại chỗ (`08-vfx-webgl.js`).
- `tests/perf-match.mjs` đo cả trận theo từng pha.
- Bỏ thay đổi đồng hồ lượt vì đo không thấy lợi.
- File đổi: `05-vfx-core.js`, `06-ui-match.js`, `08-vfx-webgl.js`, `css/04-vfx-gpu.css`, `tests/perf-match.mjs`, `index.html`, `04-audio.js` (phiên bản).

**Số đo gần nhất** (máy làm việc, vẽ bằng phần mềm nên chậm hơn điện thoại; chỉ dùng để so trước/sau): mọi pha đạt ngưỡng.

| Pha | Khung p95 |
|---|---|
| kéo thẻ (`keo`) | 75 ms (longtask max 273) |
| kết trận (`ket-tran`) | 62 ms (longtask max 426) |
| pa6 | 60 ms |
| vứt bỏ (`vut`) | 49 ms |
| tiêu huỷ (`huy`) | 44 ms |
| triệu hồi (`trieu-hoi`) | 41 ms |

Thời gian CPU chủ yếu nằm ở Commit/Layerize, UpdateLayoutTree (style recalc) và TimerFire.

**Còn phải làm:**
1. Đo pha "thẻ phóng to sau khi lật" (zoom) bằng `tests/perf-zoom.mjs` và giảm lag ở đó; người dùng báo chỗ này nhiều nhất.
2. Giảm style recalc khi kéo thẻ và khi kết trận (pha nặng nhất).
3. Chạy lại: perf-match, perf-zoom, ui-smoke, move-touch, end-match, pa6-chain, mass-s5, sig-deck, vis-rules.
4. Gộp vào gpu24 (fast-forward hoặc merge), phát hành, rồi báo bảng trước/sau.

Nếu agent của phiên cũ kịp ghi chi tiết, file sẽ nằm ở `docs/PERF_WIP_gpu73.md` trên nhánh `gpu73-perf`.

### 4.2 Việc cần kiểm tra bằng mắt sau gpu72 (chưa ai xem)

- Sóng hiệu ứng diện rộng chỉ phủ đúng phía. Thử Ngư Tinh, Lạc Long Quân và vài thẻ trong `scope72.csv`.
- Chuỗi Hắc Diệm Đế trên điện thoại.
- Màn kết trận mới và hiệu ứng chém khi vứt bỏ.

### 4.3 Test hay chập chờn khi máy tải nặng

`mass-s5`, `destroy-summon`, `hx-chain` có lúc lỗi do thời gian. Chạy lại một lần trước khi kết luận; bản gốc cũng lỗi y như vậy khi máy tải nặng.

### 4.4 Việc lớn đang chờ người dùng

- Bật online máy chủ giữ trạng thái: chờ người dùng nâng Cloudflare Workers Paid. Xem `docs/ban-giao/ONLINE_DEPLOY.md`. CPU mỗi lượt khoảng 5 ms (p95 13 ms), vượt giới hạn 10 ms của gói Free.
- Đăng nhập Google: mã có sẵn nhưng đang ẩn, chờ OAuth Client ID.
- Thử trận online thật giữa hai máy trên tamdia.pages.dev.

---

## 5. Kiến trúc mã (www/js)

| File | Vai trò |
|---|---|
| `01-engine.js` | Luật. Dữ liệu thẻ `C[id]` (`.n` tên gốc, `.h` bậc, `.t` kiểu rev/on/act/end, `.x` chữ kỹ năng). Kỹ năng ở `REV[id](G,i,li)`. Sự kiện qua `G.ev`/`emit`. Nguồn thay đổi (provenance) qua `setSrc`/`via`; thẻ tạo ra có `c.cr/c.by/c.bu`. Còn có `LT.AREA` (phạm vi diện rộng), `ritNext`, `revMult`. Sửa file này thì PHẢI chạy `node server/scripts/gen-engine.mjs` và commit `server/src/engine.gen.js` (CI kiểm). |
| `03-data-store.js` | Tên hiển thị Việt hoá ghi đè tên gốc (ví dụ `tamlinhtu` = "Linh Môi Sư"). Tìm thẻ theo tên hiển thị ở đây. |
| `04-audio.js`, `04a-sfx-fam.js` | Âm thanh, tiếng riêng từng thẻ, thoại S5. |
| `05-vfx-core.js` | CFX/FX, `holdFx`, `playFxCore`, `LINKS` (thẻ phụ, sinh bằng `tools/rel72-scan.cjs --write`). |
| `06-ui-match.js` | Bàn đấu. Bộ xử lý chạm/click bàn (pointerdown capture), FFTURN và nút Bỏ qua > 60 s, `showEnd`/ES (màn kết), bảng thông tin thẻ, `relIds`. |
| `07-meta-modes.js` | Sảnh, chế độ chơi, bộ sưu tập, meta. |
| `08-vfx-webgl.js` | Hạt WebGL, hover tilt (tắt khi cảm ứng). |
| `09-card-choreo.js` | Hoạt cảnh kỹ năng cũ. |
| `10-online-cf.js` | Client online (lockstep và auth). |
| `11-nen-the.js` | Nền thẻ. |
| `12-dau-hieu.js` | Dấu hiệu, hào quang TT. |
| `13-fxr.js` | Hiệu ứng tình huống theo hệ. |
| `14-hopthu.js` | Hộp thư. |
| `15-pa6.js` | Chuỗi Hồn Xuất. Đầu file ghi QUY LUẬT DIỄN (SEQ). Có `P6.stat`, `P6.noFly`. |
| `16-hx.js` | Hiệu ứng HX (RB-B, DT-B, HX-xx). |
| `17-sig.js` | Hiệu ứng riêng 12 thẻ của bộ thử (registry `SIGK`). |
| `18-act.js` | Hoạt cảnh hành động (`discardBeat2`, mặt lưng bộ bài…). |
| `19-mass.js` | Tuyệt kỹ diện rộng S5 (mẫu Tiểu Trạng Nguyên). |
| `19-mo.js` | `MO.destroy`, `MO.gate`, `MO.homeD`/`homeLeft` (về tay). |
| `19-loc-info.js` | Bảng thông tin chiến địa. |
| `dev-vfx-lab.js` | Bảng Test VFX và audit theo bậc. |

Máy chủ (`server/src`): `authgame.js` có danh sách trắng `VIEW_KEYS` (chống lộ thông tin như `G.pmv` của đối thủ); `engine.gen.js` sinh từ engine.

---

## 6. Lệnh thường dùng

```bash
# Test (chạy MỘT cái một lúc; cần Chrome và playwright)
CHROME_PATH=/usr/bin/google-chrome NODE_PATH=/opt/npm-tools/node_modules node tests/<ten>.mjs
#   (nếu không có /opt/npm-tools: cd tests && npm i)
# Bộ test chuẩn trước khi phát hành: xem docs/ban-giao/run_tests_gpu72.sh
#   engine-sim logic-audit related72 loc-info move-touch end-match destroy-summon action44
#   vis-rules sig-deck pa6-chain mass-s5 ui-smoke online-auth  (+ perf-match/perf-zoom cho gpu73)
cd server && npm ci && npm test        # vitest; cấu hình test đặt ONLINE_MODE:"auth" trong bindings

# Sau khi sửa 01-engine.js
node server/scripts/gen-engine.mjs     # rồi commit server/src/engine.gen.js
# Sau khi sửa kỹ năng tạo/biến thẻ
node tools/rel72-scan.cjs --write      # dựng lại LINKS; nhận mk/handAdd/summon/transform/ritNext

# Đổi phiên bản (ví dụ 72 -> 73): 38 chỗ trong index.html (kể cả sw.js?v=) + 04-audio.js
sed -i 's/gpu72/gpu73/g' www/index.html www/js/04-audio.js

# Phát hành (chỉ khi test đạt; dùng &&)
git push origin gpu24 && git push origin gpu24:main

# Tester
python3 tools/dung_tester.py /duong/dan/MOI_chua_ton_tai     # dựng bản pak
diff -rq <bản tester trước> <bản mới>                         # lấy danh sách tệp đổi
# rồi publish_files lên artifact: slug ở trên, base_version = bản cuối,
# shared_live "public", artifact_title "Linh Thú Tam Địa", CHỈ tệp đổi, index.html sau cùng.
# Nếu không còn bản dựng cũ để diff: list_files artifact rồi so sha256.
```

**Quy trình làm việc đã dùng:**
- Mỗi làn một worktree: `git worktree add -b wt/<ten> ../wt/<ten> gpu24`.
- Agent chỉ commit trong worktree của mình, không push, không đổi phiên bản.
- Người gộp tạo worktree `int`, merge các làn, chạy gen-engine và rel72-scan, đặt phiên bản, chạy bộ test, rồi fast-forward gpu24 và push.
- Brief mẫu: `docs/ban-giao/BRIEF.md`.

---

## 7. Bí mật (KHÔNG có trong repo — phải xin lại người dùng nếu cần)

- **Khoá ElevenLabs:** người dùng có gói trả phí. Phiên cũ giữ khoá ở `/home/claude/.secrets/` (máy làm việc cũ, không chuyển sang được). Cần tạo tiếng hoặc thoại mới thì xin khoá trong chat và lưu ngoài repo.
- **ADMIN_TOKEN, SESSION_SECRET, CLOUDFLARE_API_TOKEN/ACCOUNT_ID:** nằm trong GitHub Secrets; workflow tự dùng.

---

## 8. Dữ liệu bàn giao (`docs/ban-giao/`)

| Tệp | Nội dung |
|---|---|
| `user_44.txt`, `user_70.txt`, `user_72.txt` | Danh sách lỗi và yêu cầu nguyên văn của người dùng qua 3 đợt. |
| `BRIEF.md` | Brief chung cho agent, phân làn, quy tắc. |
| `A_events.md`, `E_events.md` | Sự kiện engine mới (react/borrow/provenance…). |
| `audit45_sheet.csv` | Audit 585 thẻ (✗/⚠). |
| `ketqua_sheet.csv` | Kết quả sau sửa. |
| `dexuat_sheet.csv` | Đề xuất mới, đã duyệt hết. |
| `approved_[AEIM].csv` | Danh sách thẻ duyệt sửa theo làn. |
| `scope72.csv` | 84 thẻ diện rộng: phạm vi đúng theo chữ kỹ năng. |
| `related72.csv` | Thẻ chính → thẻ phụ. |
| `ONLINE_DEPLOY.md` | Các bước bật online máy chủ giữ trạng thái. |
| `run_tests_gpu72.sh` | Script chạy bộ test tuần tự, có log. Sửa đường dẫn log trước khi dùng. |
