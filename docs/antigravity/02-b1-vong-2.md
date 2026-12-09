# Đề bài 02 — Sửa 4 từ A2 vòng 2 + soạn 8 bộ B1 vòng 2 (120 từ)

Làm tiếp trên nhánh `noi-dung-a2-vong-2` trong `~/Documents/tu-vung-toeic`. Mọi quy tắc của `docs/antigravity/01-a2-vong-2.md` vẫn áp dụng (định dạng từ, phiên âm Mỹ, không trùng từ, không đổi bộ cũ, không chép danh sách Oxford vào repo, không push), trừ những chỗ ghi khác dưới đây.

## Phần 1 — Thay 4 từ trong các bộ A2 vòng 2 (vừa soạn, chưa phát hành nên được phép thay)
- Trong `a2-food-2`: thay **pub** và **biscuit** bằng 2 từ A2 khác hợp chủ đề ăn uống/nhà hàng, phổ biến trong TOEIC (tránh từ mang đậm văn hóa Anh).
- Trong `a2-health-2`: thay **since** và **yet** bằng 2 từ A2 nội dung (danh/động/tính từ) hợp chủ đề sức khỏe hoặc thời gian/lịch hẹn.
- `id` của từ mới theo quy tắc `<id bộ>-<từ>`. Mỗi bộ vẫn đúng 15 từ.

## Phần 2 — Thêm 8 bộ B1 vòng 2
Thêm vào **cuối** mảng `sets`, đúng thứ tự, mỗi bộ 15 từ, `"level": "B1"`:

| id | name |
|---|---|
| `b1-office-2` | Văn phòng & công việc 2 |
| `b1-meeting-2` | Họp & giao tiếp 2 |
| `b1-shopping-2` | Mua sắm & tiền bạc 2 |
| `b1-travel-2` | Đi lại & du lịch 2 |
| `b1-food-2` | Ăn uống & nhà hàng 2 |
| `b1-home-2` | Nhà cửa & đời sống 2 |
| `b1-health-2` | Sức khỏe & thời gian 2 |
| `b1-general-2` | Tổng hợp 2 |

- Trình độ Oxford thấp nhất phải đúng **B1**.
- Ưu tiên từ nội dung (danh/động/tính/trạng từ); hạn chế giới từ, liên từ.
- Tránh từ mang đậm văn hóa Anh/Mỹ ít gặp ở Việt Nam.

## Test
Thêm test `real words.json: round-2 B1 sets exist with 15 words each` (giống test round-2 A2). Viết trước, chạy thấy fail, rồi mới soạn.

## Kiểm tra trước khi commit
1. `node ~/Documents/tu-vung-toeic-cong-cu/check-levels.mjs data/words.json` → `# total 600 words, 0 mismatches`.
2. `npm run bump`
3. `npm test` → `fail 0`.
4. Commit cả báo cáo cũ và mới, nội dung:
   ```
   content: sửa 4 từ A2 vòng 2, thêm 8 bộ B1 vòng 2 (120 từ)
   ```
   Không push.

## Báo cáo
Viết `docs/antigravity/02-bao-cao.md`: 4 từ thay thế (cũ → mới), danh sách 120 từ B1 theo bộ, kết quả 3 lệnh kiểm tra, các từ ít chắc nhất.
