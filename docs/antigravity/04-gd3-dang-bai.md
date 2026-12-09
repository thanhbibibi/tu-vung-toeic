# Đề bài 04: GĐ3, ba dạng bài mới (code)

**Làm sau khi đã xong và commit đề bài 03.** Đề này viết code chứ không chỉ soạn nội dung, nên phải làm cẩn thận hơn các đề trước.

## Chuẩn bị
1. Trong `~/Documents/tu-vung-toeic`, đứng ở nhánh `noi-dung-a2-vong-2` và chắc chắn `git status` sạch.
2. Tạo nhánh mới: `git checkout -b gd3-dang-bai`.
3. Đọc hết hai file:
   - spec: `docs/superpowers/specs/2026-12-09-gd3-dang-bai-design.md`
   - kế hoạch: `docs/superpowers/plans/2026-12-09-gd3-dang-bai.md`

## Cách làm
- Làm **Task 1 → Task 6 theo đúng thứ tự** trong kế hoạch. Tên file, tên hàm, tham số và chữ trên giao diện phải đúng như kế hoạch ghi.
- Trong mỗi task có test: viết test trước, chạy để thấy fail, rồi mới viết code.
- Hết mỗi task: chạy `npm run bump` rồi `npm test`, kết quả phải là `fail 0`. Sau đó làm các bước "Kiểm tay" và commit đúng nội dung kế hoạch ghi, mỗi task một commit.
- Kế hoạch có chỗ nào mâu thuẫn hoặc không làm được thì **dừng ở task đó**, ghi rõ lý do vào báo cáo. Không tự đổi thiết kế.

## Không được
- Push, deploy, hay đổi `main`.
- Thêm thư viện, đổi `js/merge.js`, `js/srs.js` hay cấu trúc tiến độ.
- Đụng tới `data/words.json`.
- Chạy `http.server` ở thư mục home. Luôn dùng `--directory ~/Documents/tu-vung-toeic`.

## Báo cáo
Viết `docs/antigravity/04-bao-cao.md`, rồi commit cùng task cuối. Với mỗi task, ghi:
- mã commit;
- dòng tổng kết của `npm test`;
- kết quả từng bước kiểm tay, gồm cái gì đúng và cái gì chưa thử được;
- chỗ đã phải tự quyết hoặc còn chưa chắc.
