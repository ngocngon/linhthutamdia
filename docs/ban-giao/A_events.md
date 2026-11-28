# Lane A — sự kiện engine thêm (nhánh wt/a44) — để làn E gộp
- "skill" { uid, t:"react", w:"d"|"x", id, chg } — phản ứng Khi Bị Tiêu Huỷ (w:"d", sự kiện cũ thêm id+chg) / Khi Bị Vứt Bỏ (w:"x", MỚI).
  chg = [[uid, Δbonus, Δcm], …] các lá trên bàn/tay đổi trong lúc phản ứng chạy. Làn E cũng thêm react {z:"disc"} -> khi gộp giữ MỘT sự kiện, giữ chg (18-act đọc w:"x" hoặc z:"disc").
- "borrow" { uid: thẻ chạy, id: thẻ được mượn kỹ năng, n, chg } — mọi lần REV[id] chạy với thẻ không phải id (Vua Thời Gian, Tướng Loạn Trí, chép kỹ năng…). Sự kiện phát trong lúc đó mang as:id. (bọc REV ở cuối 01-engine, chỉ khi G.evs)
- stepEndTurn: Cuối Lượt chỉ đổi sức mạnh thẻ khác nay tính là có tác dụng (so bnSnap trước/sau) — trước đây Tiểu Long/… bị bỏ diễn + bỏ log.
- end_hand: Kình Thiên Trụ / Nộ Diện Cự Nhân / Gã Hái Sao trên tay phát "skill" { uid, t:"end", hand:1 }.
- Thiện Xạ: 2 Mũi Tên khác loại (rút không hoàn lại từ ARROWS).
