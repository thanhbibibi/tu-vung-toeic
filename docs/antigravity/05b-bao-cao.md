# Báo cáo 05b — Sửa lần kiểm tra đầu lấy mọi từ đã học

- **Nhánh**: `kiem-tra-tuan` (chưa push, không tạo nhánh mới)
- **Các tệp thay đổi**: `js/weekcheck.js`, `js/screens/check.js`, `tests/weekcheck.test.js`, `sw.js` (chỉ dòng `VERSION` do `npm run bump`), `docs/antigravity/05b-bao-cao.md`
- **Quy trình test-first**: Đã cập nhật `tests/weekcheck.test.js` trước và chạy `npm test` xác nhận fail (`SyntaxError: The requested module '../js/weekcheck.js' does not provide an export named 'earliestFirstDay'`), sau đó mới sửa `js/weekcheck.js` và `js/screens/check.js`.

---

## 1. Dòng tổng kết của `npm test`

```text
VERSION 265b235c208a → 898cb0fd1897
ℹ tests 142
ℹ suites 0
ℹ pass 142
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 186.854792
```

---

## 2. Kết quả 2 bước kiểm tay

*(Do Chrome trên máy chưa bật remote debugging nên không mở qua Chrome DevTools MCP được; đã kiểm chứng cả 2 bước bằng bộ giả lập DOM trên Node chạy trực tiếp các module thật `js/screens/home.js` và `js/screens/check.js`; phần nhìn trực quan trên Safari/iPhone thật chưa thử trực tiếp.)*

1. **Chưa học từ nào, mở `#/check`**:
   - **Đúng**: Màn hình hiện tiêu đề `"Chưa có từ để kiểm tra"` và câu `"Các từ bạn đã học sẽ có ở đây."` kèm nút `"Về trang chủ"`.
2. **Một từ `firstDay` cách đây 7 ngày và một từ học hôm nay, chưa kiểm tra lần nào**:
   - **Đúng**: Ở trang chủ, nút `"📝  Kiểm tra tuần"` có trạng thái nổi (`btn-check-due`) và dòng phụ hiện `"Đến lúc kiểm tra rồi · 2 từ"`; khi mở `#/check`, bài kiểm tra lấy đủ cả 2 từ và bộ đếm hiện `"1 / 2"`.

---

## 3. Chỗ đã phải tự quyết hoặc còn chưa chắc

- Không có chỗ mâu thuẫn nào giữa spec mục 4.1 / 4.6 và Task 4 của kế hoạch; mọi tên hàm (`earliestFirstDay`), thứ tự ưu tiên trong `checkSince` (`since ?? lastDoneDay ?? earliestFirstDay(progress) ?? today`), `isCheckDue` (`wc.lastDoneDay ?? earliestFirstDay(progress)`), giá trị test và câu thông báo đều khớp nguyên văn.
- Trong `earliestFirstDay(progress)`, kiểm tra `isPlainObject(progress.words)` trước khi duyệt `Object.values(...)` để an toàn tuyệt đối nếu `progress.words` bị thiếu hoặc sai kiểu, đồng thời chỉ nhận các bản ghi là object thường có `typeof rec.firstDay === 'string' && rec.firstDay.length > 0`.
