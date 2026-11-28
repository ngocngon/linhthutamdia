# Triển khai trận online do máy chủ giữ trạng thái (o70)

Nhánh: `wt/o70` (commit 9c25a82, gốc gpu24). CHƯA triển khai. Không cần migration D1 mới, không cần secret mới.

## Cần có
- Secret GitHub Actions (đã có sẵn, không đổi): `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
- Secret Worker (đã có sẵn, không đổi): `ADMIN_TOKEN`, `SESSION_SECRET` (tuỳ chọn).
- Biến mới (công khai, đã đặt trong `server/wrangler.toml` `[vars]`): `ONLINE_MODE = "auth"`
  - `auth` (mặc định): máy chủ giữ trạng thái khi cả hai client là bản mới; client cũ vẫn ghép lockstep cũ.
  - `auth-only`: chặn client cũ (báo "cập nhật game") — bật khi đa số đã lên bản mới.
  - `lockstep`: tắt chế độ mới (quay về như gpu69) — không cần sửa client.
- Durable Object: KHÔNG đổi class / binding -> không cần `[[migrations]]` mới. D1: không có bảng mới.

## Các bước
1. Gộp `wt/o70` vào nhánh phát hành. Nếu sau này sửa `www/js/01-engine.js`: `node server/scripts/gen-engine.mjs` rồi commit `server/src/engine.gen.js`
   (CI `tests.yml` chạy `tests/online-auth.mjs`, báo lỗi nếu file sinh bị cũ). Máy chủ và client PHẢI cùng phiên bản engine.
2. Kiểm tra trên máy:
   ```
   cd server && npm ci && npm test                      # vitest/workerd, gồm test/auth.test.js
   node ../tests/online-auth.mjs                         # so khớp engine, quét rò rỉ, kết nối lại, đồng hồ
   npx wrangler d1 migrations apply linhthu --local && npx wrangler dev --local --port 8787 \
     --var ADMIN_TOKEN:<giá trị thử> --var SESSION_SECRET:<giá trị thử>
   ADMIN_TOKEN=<giá trị thử> PW_PATH=<playwright> node scripts/e2e-auth.mjs   # 2 Chrome, cắt mạng + tải lại trang
   ADMIN_TOKEN=<giá trị thử> PW_PATH=<playwright> node scripts/e2e.mjs        # đường lockstep dự phòng
   ```
3. Triển khai Worker TRƯỚC client (Worker mới vẫn phục vụ client cũ bằng lockstep):
   - Tự động: push lên `main` có thay đổi `server/**` -> workflow `deploy-server.yml` (npm test -> D1 migrations apply --remote (không có gì mới) -> wrangler deploy).
   - Tay: `cd server && npx wrangler deploy` (cần `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` trong môi trường).
4. Rồi phát hành client (Pages/APK) chứa `www/js/10-online-cf.js` mới. Client mới gửi `seek.cap=1`; ép lockstep trên một máy: `?lockstep=1` (bỏ: `?lockstep=0`).
5. Sau khi phần lớn người chơi đã lên bản mới: đặt `ONLINE_MODE = "auth-only"` rồi deploy lại Worker.

## Rủi ro / theo dõi
- CPU: giải một lượt ~5 ms (p95 ~13 ms, tối đa ~19 ms đo trên Node), dựng lại từ nhật ký khi DO bị dỡ ~8–18 ms. Gói Workers Free giới hạn 10 ms CPU/lần gọi -> nên dùng gói Paid hoặc theo dõi lỗi "exceeded CPU" trong Workers Logs.
- Băng thông: mỗi gói lượt ~16–45 KB (tối đa ~100 KB) vì gửi bản nhìn đầy đủ mỗi khung; có thể nén diff sau.
- Lệch phiên bản engine giữa Worker và client: luật theo máy chủ (đúng), nhưng client có thể cho xếp nước mà máy chủ từ chối, và bộ bài chứa thẻ máy chủ chưa biết bị từ chối (`bad_deck`).
- Tắt khẩn cấp: `ONLINE_MODE = "lockstep"` + deploy Worker.
