# Đề bài 03 — Sửa 1 câu ví dụ + soạn 8 bộ B1 vòng 3 (120 từ)

Làm tiếp trên nhánh `noi-dung-a2-vong-2` trong `~/Documents/tu-vung-toeic`. Mọi quy tắc của `docs/antigravity/01-a2-vong-2.md` và `02-b1-vong-2.md` vẫn áp dụng (không đổi bộ cũ, không chép danh sách Oxford vào repo, không push).

## Phần 1 — Sửa 1 câu (bộ vừa soạn, chưa phát hành)
- `b1-health-2-muscle`: câu "…helps prevent sore muscle pain tomorrow" gượng. Viết lại câu tự nhiên dùng "muscle" làm danh từ, ví dụ kiểu "Light stretching after running helps every muscle recover faster." và sửa `exampleVi` tương ứng. Giữ nguyên `id`.

## Phần 2 — Thêm 8 bộ B1 vòng 3
Thêm vào **cuối** mảng `sets`, đúng thứ tự, mỗi bộ 15 từ, `"level": "B1"`:

| id | name |
|---|---|
| `b1-office-3` | Văn phòng & công việc 3 |
| `b1-meeting-3` | Họp & giao tiếp 3 |
| `b1-shopping-3` | Mua sắm & tiền bạc 3 |
| `b1-travel-3` | Đi lại & du lịch 3 |
| `b1-food-3` | Ăn uống & nhà hàng 3 |
| `b1-home-3` | Nhà cửa & đời sống 3 |
| `b1-health-3` | Sức khỏe & thời gian 3 |
| `b1-general-3` | Tổng hợp 3 |

Cùng quy tắc như đề bài 02 (Oxford đúng B1, ưu tiên từ nội dung, tránh từ đậm văn hóa Anh/Mỹ, không trùng từ nào đã có).

## Test
Thêm test `real words.json: round-3 B1 sets exist with 15 words each`. Viết trước, chạy thấy fail, rồi mới soạn.

## Kiểm tra trước khi commit
1. `node ~/Documents/tu-vung-toeic-cong-cu/check-levels.mjs data/words.json` → `# total 720 words, 0 mismatches`.
2. `npm run bump`
3. `npm test` → `fail 0`.
4. Commit kèm báo cáo, nội dung `content: sửa câu muscle, thêm 8 bộ B1 vòng 3 (120 từ)`. Không push.

## Báo cáo
`docs/antigravity/03-bao-cao.md`: câu muscle mới, 120 từ theo bộ, kết quả 3 lệnh, các từ ít chắc nhất.
