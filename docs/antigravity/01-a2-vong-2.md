# Đề bài 01 — Soạn 8 bộ A2 vòng 2 (120 từ)

Bạn là người soạn nội dung cho app học từ vựng TOEIC (HTML/CSS/JS thuần, không thư viện). Người học: sinh viên Việt Nam, TOEIC ~550, học trên iPhone. Mỗi từ hiển thị kèm phiên âm Mỹ, nên phiên âm phải chính xác.

## Làm việc ở đâu
- Thư mục: `~/Documents/tu-vung-toeic`, nhánh `noi-dung-a2-vong-2` (đã tạo sẵn, đừng đổi nhánh, đừng push).
- Chỉ sửa: `data/words.json`, `tests/data.test.js`, `sw.js` (chỉ dòng VERSION, do `npm run bump` tự sửa).
- Không đổi bất kỳ bộ hay từ nào đã có: mã (`id`) không bao giờ được đổi.

## Cần làm
Thêm 8 bộ vào **cuối** mảng `sets` trong `data/words.json`, đúng thứ tự, mỗi bộ đúng 15 từ, `"level": "A2"`:

| id | name |
|---|---|
| `a2-office-2` | Văn phòng & công việc 2 |
| `a2-meeting-2` | Họp & giao tiếp 2 |
| `a2-shopping-2` | Mua sắm & tiền bạc 2 |
| `a2-travel-2` | Đi lại & du lịch 2 |
| `a2-food-2` | Ăn uống & nhà hàng 2 |
| `a2-home-2` | Nhà cửa & đời sống 2 |
| `a2-health-2` | Sức khỏe & thời gian 2 |
| `a2-general-2` | Tổng hợp 2 |

Xem các bộ A2 hiện có trong file để làm theo đúng định dạng.

## Quy tắc cho từng từ
- Trình độ thấp nhất trong Oxford 3000 phải đúng **A2**. Kiểm tra bằng:
  `node ~/Documents/tu-vung-toeic-cong-cu/check-levels.mjs data/words.json`
  Kết quả phải là `# total 480 words, 0 mismatches`. Danh sách Oxford nằm ngoài repo — **không bao giờ chép nó vào repo**.
- Không trùng với bất kỳ từ nào đã có trong file (không phân biệt hoa thường).
- Hợp chủ đề và bối cảnh TOEIC (văn phòng, cửa hàng, đi lại, nhà hàng, nhà ở, khám bệnh, lịch hẹn). "Tổng hợp" dành cho từ hữu ích không thuộc chủ đề nào.
- Tránh nghĩa bạo lực, tội phạm, ma túy, tình dục.
- `id` = `<id bộ>-<từ viết thường, dấu cách → ->`, ví dụ `a2-office-2-deliver`.
- `pos` là một trong: `noun, verb, adjective, adverb, preposition, conjunction, pronoun, determiner, phrase`.
- `ipa`: phiên âm Mỹ trong dấu `/…/`, có dấu nhấn `ˈ` `ˌ` cho từ nhiều âm tiết.
- `meaning`: tiếng Việt, nghĩa dùng trong câu ví dụ đứng đầu, tối đa 3 nghĩa, ngăn bằng `; `.
- `example`: một câu tự nhiên 6–16 từ, kiểu TOEIC, chứa **đúng nguyên dạng** của từ (động từ để nguyên mẫu, sau to/will/can/should/please…).
- `exampleVi`: bản dịch tiếng Việt tự nhiên của câu ví dụ.

## Test cần thêm (viết trước, chạy thấy fail, rồi mới soạn từ)
Trong `tests/data.test.js`, theo kiểu các test "round-1 … sets exist" đã có, thêm test
`real words.json: round-2 A2 sets exist with 15 words each`: tìm 8 bộ trên theo id; mỗi bộ có đúng name như bảng, 15 từ, level `A2`.

## Kiểm tra trước khi commit
1. `node ~/Documents/tu-vung-toeic-cong-cu/check-levels.mjs data/words.json` → `0 mismatches`, tổng 480.
2. `npm run bump` (bắt buộc vì `data/words.json` đổi — nếu không, app trên iPhone giữ danh sách cũ).
3. `npm test` → `fail 0`.
4. Commit một lần, nội dung:
   ```
   content: thêm 8 bộ A2 vòng 2 (120 từ)
   ```
   Không push.

## Báo cáo khi xong
Viết vào `docs/antigravity/01-bao-cao.md`: danh sách 120 từ theo bộ, kết quả 3 lệnh kiểm tra, và các từ bạn ít chắc nhất (phiên âm, nghĩa, câu ví dụ).
