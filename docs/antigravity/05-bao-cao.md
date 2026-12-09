# Báo cáo 05 — Kiểm tra tuần

- **Nhánh**: `kiem-tra-tuan` (chưa push, không tạo nhánh mới)
- **Ràng buộc toàn cục đã kiểm**:
  - Không đụng `data/words.json`, `js/merge.js`, `js/srs.js`, `js/session.js`, hay bất kỳ file nào trong `js/exercises/`.
  - Trong `js/storage.js` chỉ thêm đúng 2 dòng tại `defaultLocal` và `resetProgress`.
  - Chạy `npm run bump` rồi `npm test` (`fail 0`) trước mỗi commit.
- **Lưu ý môi trường kiểm tay**:
  - Trên máy hiện tại Chrome chưa bật remote debugging (`DevToolsActivePort` không tồn tại), nên không điều khiển trực tiếp cửa sổ Chrome qua MCP được.
  - Toàn bộ kịch bản kiểm tay của Task 2 (7 bước) và Task 3 (3 bước) đã được kiểm chứng tự động bằng bộ giả lập DOM trên Node chạy trực tiếp trên các module thật (`js/screens/check.js`, `js/screens/home.js`, `js/weekcheck.js`, `js/exercises/*`), còn phần hiển thị thị giác trên Safari/iPhone thật được ghi rõ là chưa thử trực tiếp.

---

## Task 1: Logic thuần `js/weekcheck.js` và mặc định trong storage

- **Mã commit**: `fef6d6c` (`feat(kiem-tra): logic chọn từ và lưu kết quả kiểm tra tuần`)
- **Dòng tổng kết `npm test`**: `tests 141 | pass 141 | fail 0` (`duration_ms 180.065`) — đã viết `tests/weekcheck.test.js` (giữ nguyên mọi giá trị test trong kế hoạch) và cập nhật `tests/storage.test.js` trước, chạy `npm test` xác nhận `fail 4` (`ERR_MODULE_NOT_FOUND` + 3 test storage), sau đó mới viết `js/weekcheck.js` và sửa `js/storage.js`.
- **Kết quả kiểm tay**:
  - Task 1 là logic thuần không có bước kiểm tay riêng; đã kiểm qua 11 bài test trong `tests/weekcheck.test.js` và 3 bài test trong `tests/storage.test.js`.
- **Chỗ tự quyết / còn chưa chắc**:
  - Thêm `'./js/weekcheck.js'` vào `ASSETS` trong `sw.js` ngay từ Task 1 (thay vì đợi tới Task 2 như mục `Files:` của Task 2 ghi), theo đúng Global Constraints dòng 19 (*"File JS mới phải được thêm vào `ASSETS` trong `sw.js`. Sau mỗi task chạy `npm run bump` rồi `npm test`, kết quả phải là `fail 0`"*). Nếu chưa thêm ở Task 1 thì `tests/sw.test.js` (`every app file is listed in ASSETS`) sẽ fail ở cuối Task 1.
  - Trong `isCheckDue(progress, wordIds, today)`, khi `lastDoneDay` là `null`, tìm `firstDay` nhỏ nhất trên `Object.values(progress.words)` (bỏ qua bản ghi thiếu `firstDay` hoặc `firstDay` không phải chuỗi khác rỗng) — khớp với diễn đạt *"firstDay nhỏ nhất trong các bản ghi"* của kế hoạch và vượt qua toàn bộ test.

---

## Task 2: Màn hình `#/check`

- **Mã commit**: `d028406` (`feat(kiem-tra): màn hình kiểm tra tuần`)
- **Dòng tổng kết `npm test`**: `tests 141 | pass 141 | fail 0` (`duration_ms 178.928625`)
- **Kết quả từng bước kiểm tay**:
  1. **Mở `#/check` với 4 từ**: Đúng (kiểm qua DOM). Thẻ 1 và 3 là Nghe và gõ (`listen`), thẻ 2 và 4 là Điền từ (`cloze`).
  2. **Làm sai 1 từ**: Đúng (kiểm qua DOM). Hộp của từ đó về `1` ngay lúc chấm (trước cả khi bấm `"Tiếp"`). Khi thẻ quay lại cuối hàng đợi dưới dạng lật thẻ (`flip`), trả lời lại không làm tăng `weekCheck.answered`.
  3. **Làm đúng 1 từ**: Đúng (kiểm qua DOM). Bản ghi `progress.words[id]` giữ nguyên không đổi.
  4. **Thoát sau khi làm 2 từ rồi mở lại**: Đúng (kiểm qua DOM). Bộ đếm hiện `1 / 2` (chỉ hỏi 2 từ còn lại), và điểm cuối bài tính đủ cả 4 từ (`Nhớ 3/4 (75%)`).
  5. **Làm đến câu cuối rồi thoát trước `"Tiếp"`, mở lại**: Đúng (kiểm qua DOM). Vì `ids` rỗng nhưng `checkResult(progress).total > 0` nên hiện ngay màn `"Xong bài kiểm tra 🎉"`, kèm danh sách `"Từ cần ôn lại"` và đặt `weekCheck.lastDoneDay` bằng hôm nay, `since = null`, `answered = []`.
  6. **Mở lại `#/check` lần nữa**:
     - **Lưu ý quan trọng về dữ liệu thử**: Theo đúng thiết kế ở Spec §4.1 (*"Lấy các từ... mà `firstDay` **lớn hơn hoặc bằng** mốc `since`... Đổi lại, vài từ học trước giờ kiểm tra trong ngày đó có thể bị hỏi lại; chấp nhận được"*), nếu dữ liệu thử đặt `firstDay` của cả 4 từ là **hôm nay** thì sau khi hoàn tất (`lastDoneDay = hôm nay`), `firstDay >= lastDoneDay` vẫn đúng nên mở lại `#/check` trong cùng ngày sẽ vẫn thấy 4 từ đó. Khi các từ đó có `firstDay` trước hôm nay (ví dụ hôm qua), mở lại `#/check` hiện đúng nguyên văn `"Chưa có từ để kiểm tra"` và `"Chưa có từ mới nào kể từ lần kiểm tra ngày DD/MM."`. Đã giữ nguyên 100% quy tắc `firstDay >= since` của thiết kế, không tự đổi sang `>`.
  7. **Tắt `"Dùng nghe và gõ khi ôn"` (`listenInStudy = false`)**: Đúng (kiểm qua DOM). Mọi thẻ trong `#/check` đều là Điền từ (`cloze`); khi nhớ hết 100% thì hiện `"Bạn nhớ hết rồi!"`.
  - **Chưa thử trực tiếp trên trình duyệt thật**: giao diện thị giác của danh sách `.check-forgot` và bấm nút 🔊 đọc từng từ quên trên Safari iPhone.
- **Chỗ tự quyết / còn chưa chắc**:
  - Dùng `kinds = new Map()` lưu dạng bài lần đầu của từng `id` đã xuất hiện trong phiên, nên khi thẻ sai quay lại (`kinds.has(id)` là `true` → `'flip'`), chỉ số `kinds.size` của các từ mới tiếp theo không bị lệch nhịp chẵn/lẻ (`listen` / `cloze`).
  - Trường hợp tất cả `forgotIds` đều không còn trong `deck.byId` (dữ liệu mồ côi hiếm gặp): chỉ hiện `"Bạn nhớ hết rồi!"` khi `forgotIds.length === 0`, để không bao giờ hiện `"Bạn nhớ hết rồi!"` khi điểm dưới 100%.

---

## Task 3: Nút "Kiểm tra tuần" ở trang chủ

- **Mã commit**: *(commit của task này — xem `git log -n 1`)* (`feat(kiem-tra): nút kiểm tra tuần ở trang chủ`)
- **Dòng tổng kết `npm test`**: `tests 141 | pass 141 | fail 0` (`duration_ms 191.200708`)
- **Kết quả từng bước kiểm tay**:
  - **Không có dữ liệu**: Đúng (kiểm qua DOM). Ngay dưới `"▶  Học hôm nay"` là nút thường `a.btn.btn-check` (`href="#/check"`, không có `btn-check-due`), nhãn `"📝  Kiểm tra tuần"`, dòng phụ `"0 từ"`.
  - **Có 1 từ `firstDay` cách đây 7 ngày và 1 từ học hôm nay**: Đúng (kiểm qua DOM). Nút có class `btn-check-due`, dòng phụ hiện `"Đến lúc kiểm tra rồi · 1 từ"` (từ 7 ngày trước giúp kích hoạt mốc `today >= addDays(ref, 7)` nhưng nằm ngoài cửa sổ 7 ngày tính cả hôm nay `addDays(today, -6)` của lần đầu nên chỉ đếm `1`).
  - **Làm dở 1 câu rồi về trang chủ**: Đúng (kiểm qua DOM). Nút có class `btn-check-due`, dòng phụ đổi thành `"Làm tiếp · còn 1 từ"` (với tổng 2 từ trong tuần).
  - **Chưa thử trực tiếp trên trình duyệt thật**: nhìn trực quan nút `.btn-check-due` ở chế độ sáng/tối trên màn hình iPhone.
- **Chỗ tự quyết / còn chưa chắc**:
  - Thêm class phụ `.btn-check` cùng `.btn` để xếp dọc tiêu đề `"📝  Kiểm tra tuần"` và `.check-sub` (`flex-direction: column; min-height: 56px; width: 100%`), còn trạng thái nổi `.btn-check-due` dùng `background: var(--accent-soft); border-color: var(--accent)` và tô màu `var(--accent)` cho `.check-sub` để nổi bật rõ nhưng không tranh chấp thị giác với nút chính `"▶  Học hôm nay"` (`btn-primary` nền đặc `var(--accent)`).
