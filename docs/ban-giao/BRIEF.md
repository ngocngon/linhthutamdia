# Đợt sửa 44 lỗi (2026-11-28) — tài liệu chung cho mọi agent

Danh sách lỗi người dùng gửi (nguyên văn): /home/claude/b44/user_44.txt (đọc hết).
Người dùng muốn: trò chơi đẹp, tối ưu, không lag, KHÔNG lỗi logic; mỗi lỗi là ví dụ — phải tự tìm và sửa các thẻ cùng loại.

## Repo & quy tắc chung
- Repo /home/claude/linhthutamdia, nhánh gpu24 (bản gpu68 đang chạy). Mỗi agent làm trong worktree riêng tạo từ commit 7ddf0a2 (nhánh wt/audit đã có sẵn nhiều sửa: Linh Môi Sư, Lôi Quang Tiên có dấu hiệu/hào quang, Nụ Hôn Độc, Bảng Test VFX mới):
  `git -C /home/claude/linhthutamdia worktree add -b wt/<tên> /home/claude/wt/<tên> 7ddf0a2`
- Chỉ commit trong worktree của mình. Không push, không publish, không đổi chuỗi phiên bản.
- Test chạy MỘT cái một lúc: `CHROME_PATH=/usr/bin/google-chrome NODE_PATH=/opt/npm-tools/node_modules node tests/<t>.mjs`. hx-chain có lúc sót canvas khi máy tải nặng → chạy lại 1 lần trước khi kết luận. Bộ test cần giữ đạt: engine-sim, logic-audit, rules-*, sig-deck, vis-rules, pa6-chain, hx-chain, vfx-lab, ui-smoke (chỉ chạy những cái liên quan + ui-smoke cuối).
- Ảnh chụp nhỏ, xoá file tạm. Không ghi ảnh vào /home/claude/shots-hx3.
- Nhiều agent chạy song song; mỗi agent CHỈ sửa phần được giao. Khi bắt buộc chạm file của làn khác, giữ thay đổi nhỏ, cô lập, ghi vào báo cáo.

## Kiến trúc cần nắm
- 01-engine.js: luật, dữ liệu thẻ C[id] (.n tên gốc, .h bậc, .t kiểu rev/on/act/end…, .x chữ kỹ năng), sự kiện engine (G.ev / emit…). Tên hiển thị Việt hoá ghi đè ở 03-data-store.js (vd tamlinhtu = "Linh Môi Sư", diennu = "Lôi Quang Tiên") → tìm thẻ theo tên hiển thị trong 03-data-store.js.
- 05-vfx-core.js (CFX/FX, holdFx, playFxCore), 06-ui-match.js (bàn đấu, thông tin thẻ trong trận), 09-card-choreo.js (hoạt cảnh kỹ năng), 12-dau-hieu.js (dấu hiệu/emblem trên thẻ), 13-fxr.js, 15-pa6.js (chuỗi Hồn Xuất + QUY LUẬT DIỄN ở đầu file + P6.stat ngôn ngữ đổi chỉ số), 16-hx.js (HX: RB-B rút, DT-B Duy Trì, HX-xx), 17-sig.js (hiệu ứng riêng 12 thẻ, registry SIGK), 08-vfx-webgl.js (hạt WebGL), dev-vfx-lab.js (Bảng Test VFX/audit).
- Quy tắc người dùng đã chốt: kỹ năng của thẻ chạy trước hiệu ứng chiến địa; thẻ bị đưa xuống chiến địa bởi bất kỳ hiệu ứng nào vẫn chạy kỹ năng của nó trừ khi bị cấm; Cường Hoá tính mọi lần tăng sức mạnh trừ từ Duy Trì; tốc độ mặc định "Rất chậm"; chỉ tự tua khi lượt > 60 s; hiệu ứng nhiều mục tiêu chạy cùng lúc; không chồng lấn che chữ; không vẽ hình bằng code thô xấu — dùng ảnh/đạo cụ (có thể vẽ bằng ChatGPT trên Chrome Mac nếu agent được giao Chrome).
- Luật tham chiếu: Marvel Snap.

## Phân làn
- E (logic engine): mục 3,5,6(luật),10,11,13,14,16,19,22,25,26,27,28,34,37,39(luật),40,42,44 + rà các thẻ cùng loại.
- M (dấu hiệu/hào quang/đánh dấu): mục 6(VFX đánh dấu to rõ),9,21,29,31,32,36,38,43 + mọi thẻ đánh dấu/theo dõi/điều kiện.
- A (hoạt cảnh hành động): mục 2,4(+demo),7,12,15,17(VFX),20,33,35,41 + thẻ cùng loại.
- I (thông tin thẻ + kéo di chuyển): mục 1,8,17(thông số),18,23,30,39(thông tin),24.
- R (rà soát, agent cũ): hoàn tất việc đang dở + mục 45: bảng audit toàn bộ thẻ.

## Báo cáo cuối (≤25 dòng)
Bảng ngắn theo mục (số mục: nguyên nhân → cách sửa), thẻ cùng loại đã sửa thêm, file đổi, kết quả test, chỗ còn nghi, 1 dòng "KHÓ KHĂN:".

## Đợt gpu71 (2026-11-28 chiều)
Yêu cầu mới của người dùng: /home/claude/b44/user_70.txt. Base: gpu24 (4a43bc2). Đang chạy song song: wt/x70 (7 đề xuất + kéo thẻ cảm ứng, sửa 01/06/15/18…), wt/o70 (online, server/ + 10-online-cf.js, đã xong).
Làn mới: L1 (mục a,b), C (mục c), D (mục d,e), F (mục f). Mục g (tối ưu) làm SAU khi gộp. Không đổi chuỗi phiên bản (người gộp sẽ đặt gpu71).
QUY TẮC MỚI: bỏ chạm-màn-hình-để-tua; chỉ có nút "Bỏ qua" riêng, chỉ hiện khi hoạt ảnh của lượt > 60 s.
- Online (wt/o70): người dùng dùng Cloudflare FREE → khi gộp đặt ONLINE_MODE="lockstep" (tắt chế độ máy chủ giữ trạng thái, chờ nâng gói). Lượt online giữ 90 s (người dùng chốt 28/11).
