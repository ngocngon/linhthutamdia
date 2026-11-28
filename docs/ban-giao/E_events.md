# Lane E — sự kiện / trường trạng thái mới hoặc đổi (nhánh wt/e44)
# (cập nhật dần; định dạng: TÊN | ý nghĩa | trường)

## Thẻ (instance)
- c.cr / c.by / c.bu | thẻ được tạo (MỌI nguồn sau khi ván bắt đầu) | cr=true, by = id nguồn hoặc "L:<idChiếnĐịa>", bu = uid thẻ nguồn (0 = chiến địa/không rõ). Nguồn trong phản ứng Bị Tiêu Huỷ / Bị Vứt Bỏ / Khi Di Chuyển giờ = chính thẻ phản ứng (trước đây = thẻ gây ra).
- c.zg | Cương Thi Nuốt Sao đánh dấu | = uid lá Cương Thi (truthy); c.zgo = phe chủ. Sau khi biến: c.zg = 0, c.zgf = uid Cương Thi.
- c.tf | thẻ đổi danh tính | Càn Khôn Quyển -> Khai Quang, Nguyệt Thần đổi pha nay cũng có tf {o, by, t} (giữ cr/by).

## Trạng thái ván
- G.zgm = { p:[uid...], a:[uid...] } | 6 lá đánh dấu lúc Đầu Ván (rỗng sau khi Cương Thi lật). CHỈ hiển thị cho phe sở hữu.
- G.startFx[i].mk = [uid...] , .priv = side | mục Đầu Ván của Cương Thi: danh sách lá đánh dấu; priv = chỉ phe đó được thấy.

## Sự kiện (G.evs)
- "zgx" { uid: Cương Thi, side, v: sức mạnh bản sao, us: [{ uid, z: "board"|"hand"|"deck", li?, from: id cũ }] } | Cương Thi lật -> biến các lá đánh dấu.
- "morph" thêm trường { z: "hand"|"deck"|"board", src } khi biến đổi lá KHÔNG ở trên sân (Cương Thi, Càn Khôn Võ Thánh, Nguyệt Thần).
- "ritual" { uid: lá bước, side, step: 1|2|3, ok, dm: uid Hắc Diệm Đế|0, dz: "hand"|"deck"|"board"|null, v, from: [uid], why } | Nghi Thức Triệu Hồi.
- "absorb" (bước 1) { uid: Hắc Diệm Đế, from: uid thẻ bị nuốt (trong Mộ), fid, v, side, z: vùng Hắc Diệm Đế, pile: "dead" }.
- "summon"/"revive" nay LUÔN có { uid, id, side, li, ix, src } (+ from: "hand"|"deck"|"handdeck", clone, swap, self, react tuỳ đường). Áp cho: Thiên Dực, Mạt Thế Thiên Tuyển, Phân Thân, Lữ Khách Trời, Lính Thuê Lắm Mồm, tự hồi sinh (regen/regenX), revive.
- "skill" { uid, t: "react", z: "disc" } | kỹ năng Khi Bị Vứt Bỏ chạy (mới; trước không có).
- "skill" { uid, t: "react", w: "full" } + "destroy" | Nụ Hôn Độc tự huỷ khi phía đầy (mọi đường, quét sau mỗi bước).
- "draw" { side, uid, src } | Vua Lùn Rèn kéo thẻ tạo từ bộ bài lên tay (trước không phát).
- "tohand" cho thẻ Chợ Đen (chiến địa) tạo ra (trước không phát).
- "pbuff" thêm trường { src, why, ... }: why = "longbattu" (turns), "vukhix" (from: uid thẻ bị huỷ, cnt), "nhennon" (src: uid Nhện Non), "x2" | "+1" (Ngọn Đuốc Sống).
- "hbuff" Hồng Nữ Tinh Quái: 3 sự kiện riêng { uid, side, n: 2, us: [1 đích], pick: 1..3 } (chỉ nhân vật, không thẻ phép).
- "egain" thêm: Chúa Mặt Trời { uid, id, n, next: 1, turns }; Cậu Thợ Khéo khi Bát Túc Giáp hợp thể { uid: Cậu Thợ Khéo|0, id: "nhencogiap", n: 1, next: 1, from: uid Bát Túc Giáp }.
- "absorb" Bát Túc Giáp hợp thể { uid: thẻ nhận, from, fid, v, li, side, merge: 1 } (trước: lá biến mất không sự kiện).
- "abcopy" Ly Gián Ma Nữ { uid, from, st: 1, hand: 1, side } + "sil" { uid: lá bị cướp, src, hand: 1 }; nếu kỹ năng cướp là Lật -> "skill" { uid, t: "rev", ab }.
- "abcopy" Thần Đồng { uid, from, none: 0|1 } (none = thẻ phía trước không có kỹ năng); học Lật -> "skill" { uid, t: "rev", ab }.
- "skill" { uid: thẻ được lặp, t: "rev", by: uid Sầu Lão, rep: 1 } — Sầu Lão lặp Lật từng thẻ (rồi "destroy").
- "act" thêm { li, side }.
- "draw" { side, uid, src, from? } cho: Lính Tương Lai (from = phe đối thủ), Đá Tâm, Đá Không, Vua Lùn Rèn, chiến địa Hố Tay.

## Trường mới trên thẻ / ván
- i.tdg (Thần Đồng) = { f: uid thẻ trước|0, id, a: kỹ năng học|null, why: null|"none"|"sil"|"hidden"|"front"|"empty", t }.
- i.lbt (Rồng Bất Tử) = số lượt đã tính lúc lật; i.tcd (Chúa Mặt Trời) = số lượt dư năng lượng lúc lật.
- G.arana[side] nay là SỐ (cộng dồn), G.aranaU[side] = [uid Nhện Non đang chờ]. 12-dau-hieu đọc truthy vẫn đúng.
- G.lastChar[side] = uid nhân vật (không phải thẻ phép) đặt gần nhất. G.twoT[side] = lượt đã cộng cnt.two.
- G.cnt.playedNow chỉ đếm lá ĐẶT THÀNH CÔNG; lá bị trả về tay được HOÀN năng lượng (tính là chưa dùng).

## API mới (LT.*)
- LT.counter(G, c) -> { v, txt, tip } | null: bộ đếm sống cho chữ kỹ năng "(+0)"/"(0 lượt.)"/"(0/3)": longbattu, tinhchuathaiduong, vukhix, daitaxacsong, nhennon (đang chờ). Làn I/M: thay ngoặc trong chữ kỹ năng bằng txt, tooltip = tip.
- LT.twoTurns(G, side), LT.kissScan(G), LT.spellFix(G), LT.SKILLS (danh sách id thẻ phép).

## Luật đã đổi (để làn khác biết, không cần sửa)
- Thẻ phép (LT.SKILLS): sức mạnh luôn 0 cộng thêm (spellFix sau mỗi bước), không nhận/không tiêu buff "thẻ tiếp theo" (Nhện Non, Linh Độn Đốc forge, shuri); vẫn được giảm/tăng năng lượng.
- Nụ Hôn Độc: quét sau mỗi bước (doStep/stepEndTurn/startTurn), tự huỷ khi phía nó đầy vì bất kỳ lý do.
- Sầu Lão: chỉ thẻ có Lật. Ly Gián: Lật cướp được chạy ngay. Thần Đồng: Lật học được chạy ngay.
- Máy (aiPlan) xáo bộ bài đối thủ trong mô phỏng -> không lợi dụng thứ tự bộ bài người chơi (Phán Quan Trời...).

## Đợt audit 45 (làn E)
- "deckadd" { side, uid, id, src, priv: side, from?: li, back?: 1 } | thẻ được xáo vào bộ bài giữa trận (Lôi Thần -> Búa Sấm, Mã Diện Lôi -> Rìu Bão, Vương Triều Tái Lai trả thẻ từ sân: back=1, from=li). CHỈ phe priv thấy mặt lá; phe kia diễn mặt lưng bộ bài.
- G.vtt[side] = lượt sẽ nhận +2 năng lượng của Vương Triều Tái Lai (cho dấu hiệu chờ).
- Thẻ phép: luôn biến mất khỏi NƠI ĐANG ĐỨNG sau khi lật (trước đây có thể bị chiến địa dời rồi kẹt lại trên sân).
- Pool "nhân vật ngẫu nhiên" (Biến Hình Thuật, Vạn Hoá, Nữ Chúa Rừng, Hậu Duệ Thời Không, Tám Tay Tiên Ông, Vua Thợ Lặn, chiến địa Gương) không còn ra thẻ phép.
- c.by cho thẻ do chiến địa tạo = "L:<id>" (G.locMk khi chiến địa lộ diện / hiệu ứng chiến địa). Thẻ sinh ở lượt 1 (chiến địa lộ diện lượt 1) nay cũng cr=true.
- Hist sức mạnh (_nb) nay ghi đúng thẻ bị động gây ra (Thánh Kiếm Nữ, Hấp Năng Thủ, Thợ Săn, Cá Heo Con, Côn Ngư, Phượng Lửa +2...) thay vì thẻ đang thi triển.
- LT.counter thêm: giacquannhen, daidoan, chimnhai, xackimve, nhenbongdem "(t/8)", cuongnhanxam.
