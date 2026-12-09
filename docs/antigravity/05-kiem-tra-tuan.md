# Đề bài 05: Kiểm tra tuần (code)

Đề này viết code. Làm cẩn thận như đề 04.

## Chuẩn bị
1. Trong `~/Documents/tu-vung-toeic`, chuyển sang nhánh `kiem-tra-tuan` (`git checkout kiem-tra-tuan`) và chắc chắn `git status` sạch. Nhánh này đã có sẵn spec và kế hoạch. **Không tạo nhánh mới.**
2. Đọc hết hai file:
   - spec: `docs/superpowers/specs/2026-12-09-kiem-tra-tuan-design.md`
   - kế hoạch: `docs/superpowers/plans/2026-12-09-kiem-tra-tuan.md`

## Cách làm
- Làm **Task 1 → Task 3 theo đúng thứ tự** trong kế hoạch. Tên file, tên hàm, tham số và chữ trên giao diện phải đúng như kế hoạch ghi.
- Task 1: viết test trước, chạy để thấy fail, rồi mới viết code. Các giá trị trong test phải giữ nguyên như kế hoạch.
- Hết mỗi task:
  1. chạy `npm run bump` rồi `npm test`, kết quả phải là `fail 0`;
  2. làm các bước "Kiểm tay";
  3. commit với đúng tên commit kế hoạch ghi, mỗi task một commit.
- Nếu kế hoạch có chỗ mâu thuẫn hoặc không làm được, **dừng ở task đó** và ghi rõ lý do vào báo cáo. Không tự đổi thiết kế.

## Không được
- Push, deploy, hay đổi `main`.
- Thêm thư viện.
- Đổi `data/words.json`, `js/merge.js`, `js/srs.js`, `js/session.js` hay các file trong `js/exercises/`.
- Trong `js/storage.js`, đổi bất cứ chỗ nào ngoài `defaultLocal` và `resetProgress`.
- Chạy `http.server` ở thư mục home. Luôn dùng `--directory ~/Documents/tu-vung-toeic`.

## Báo cáo
Viết `docs/antigravity/05-bao-cao.md`, rồi commit cùng task cuối. Với mỗi task, ghi:
- mã commit;
- dòng tổng kết của `npm test`;
- kết quả từng bước kiểm tay, gồm cái gì đúng và cái gì chưa thử được;
- chỗ đã phải tự quyết hoặc còn chưa chắc.
