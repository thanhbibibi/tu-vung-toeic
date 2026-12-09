# Báo cáo 04 — GĐ3: Ba dạng bài mới (trắc nghiệm, điền từ, nghe và gõ)

- **Nhánh**: `gd3-dang-bai` (tách từ `noi-dung-a2-vong-2`, chưa push)
- **Ràng buộc toàn cục đã kiểm**:
  - Không đụng `data/words.json`, `js/merge.js`, `js/srs.js`, không đổi cấu trúc dữ liệu tiến độ, không thêm thư viện hay bước build.
  - Mọi file JS mới đều được thêm vào `ASSETS` trong `sw.js` và chạy `npm run bump` + `npm test` (`fail 0`) trước mỗi commit.
- **Lưu ý môi trường kiểm tay**:
  - Đã bật máy chủ tĩnh `python3 -m http.server 8000 --directory /Users/thanhbi/Documents/tu-vung-toeic`, nhưng công cụ Chrome DevTools MCP không kết nối được tới Chrome trên máy (`ENOENT: .../Google/Chrome/DevToolsActivePort` — Chrome chưa bật remote debugging).
  - Do đó, các bước **kiểm tay** về luồng DOM, sự kiện bàn phím (`1–4`, `Enter`, `e.repeat`), chặn bấm hai lần, đổi thẻ tại chỗ, và cập nhật tiến độ đã được kiểm chứng tự động bằng bộ giả lập DOM trên Node chạy trực tiếp các module thật (`practice.js`, `study.js`, `quiz.js`, `cloze.js`, `listen.js`), còn phần **hiển thị trực quan trên trình duyệt thật và âm thanh TTS trên iPhone** được ghi rõ là **chưa thử trực tiếp** để người review kiểm tra trên máy.

---

## Task 1: Logic thuần `pick.js`, và thẻ lật dùng chung hàm tìm từ

- **Mã commit**: `51c7ff4` (`feat(gd3): logic chọn dạng bài, đáp án nhiễu, đục lỗ, chấm chữ gõ`)
- **Dòng tổng kết `npm test`**: `tests 126 | pass 126 | fail 0` (`duration_ms 187.837416`) — đã viết `tests/pick.test.js` trước và xác nhận chạy fail (`ERR_MODULE_NOT_FOUND`) rồi mới viết `js/exercises/pick.js`.
- **Kết quả kiểm tay**:
  - Task 1 trong kế hoạch không có mục kiểm tay riêng. Đã kiểm tra qua bộ test tự động 8 bài trong `tests/pick.test.js` và xác nhận `flashcard.js` dùng `blankSentence` giữ nguyên cấu trúc DOM `<strong>` của câu ví dụ.
- **Chỗ tự quyết / còn chưa chắc**:
  - `exerciseFor(rec, { canListen = false } = {})`: đặt giá trị mặc định `{ canListen = false } = {}` để an toàn nếu người gọi bỏ qua tham số thứ hai.
  - `checkTyped`: khi `input` hoặc `word` sau chuẩn hóa là chuỗi rỗng thì luôn trả `false` (tránh trường hợp cả hai rỗng lại khớp nhau).

---

## Task 2: Cài đặt "Dùng nghe và gõ khi ôn"

- **Mã commit**: `e78dcfe` (`feat(gd3): cài đặt dùng nghe và gõ khi ôn`)
- **Dòng tổng kết `npm test`**: `tests 127 | pass 127 | fail 0` (`duration_ms 159.434417`) — đã viết 2 test trong `tests/storage.test.js` trước, xác nhận `fail 2`, rồi mới sửa `js/storage.js` và `js/screens/settings.js`.
- **Kết quả kiểm tay**:
  - **Đúng**: `defaultLocal()` có `listenInStudy: true`; bản lưu cũ không có khóa này được tự điền `true` mà không ghi đè các khóa khác (`theme: 'dark'`); trong `settings.js`, dòng `switch-row` `"Dùng nghe và gõ khi ôn"` nằm ngay dưới `"Tự đọc khi thẻ hiện"` và chỉ hiện khi `ctx.speech.supported`.
  - **Chưa thử trực tiếp trên trình duyệt thật**: thao tác gạt công tắc bằng tay trên Safari iPhone.
- **Chỗ tự quyết / còn chưa chắc**:
  - Cập nhật thêm test cũ `'createEmptyProgress has the default shape'` trong `tests/storage.test.js` vì test đó so `assert.deepEqual` toàn bộ `local`, nên bắt buộc phải có `listenInStudy: true`.

---

## Task 3: Phần dùng chung, trắc nghiệm, và Luyện tập chạy được với mọi dạng bài

- **Mã commit**: `e34d75b` (`feat(gd3): trắc nghiệm hai chiều trong Luyện tập`)
- **Dòng tổng kết `npm test`**: `tests 127 | pass 127 | fail 0` (`duration_ms 169.940416`)
- **Kết quả từng bước kiểm tay**:
  - **Trắc nghiệm ở cả hai chiều (`Anh → Việt` và `Việt → Anh`)**: Đúng (kiểm qua DOM). 4 đáp án không trùng nhau; chiều `Việt → Anh` ẩn từ tiếng Anh, phiên âm và nút 🔊 trước khi chọn, sau khi chọn mới hiện `revealNode` và nút `"Tiếp"`; gắn đúng class `is-correct` / `is-wrong`.
  - **Bấm nhanh hai lần vào một đáp án / nút "Tiếp"**: Đúng (kiểm qua DOM). Cờ `answered` và `done` khóa ngay ở lần đầu, bộ đếm giữ ở `1 / 15` cho đến khi bấm `"Tiếp"`, và bấm đúp `"Tiếp"` chỉ sang đúng `2 / 15`.
  - **Phím `1–4` rồi `Enter` (kèm bỏ qua `e.repeat`)**: Đúng (kiểm qua DOM). Sự kiện có `repeat: true` bị bỏ qua; bấm `2` chỉ chấm câu hiện tại, bấm `Enter` đi đúng 1 bước sang `3 / 15`.
  - **Nút "Luyện lại"**: Đúng (kiểm qua DOM). Gọi lại `startRun(kind)` nên giữ nguyên chiều đã chọn (`quiz-en` hoặc `quiz-vi`), màn kết thúc hiện đúng `"Đúng ngay lần đầu: X/15"`, và `progress.words` vẫn rỗng (không lưu tiến độ).
  - **Lật thẻ**: Đúng (kiểm qua DOM). Vẫn lật mặt trước/sau và chấm `"Chưa nhớ"` / `"Đã nhớ"` như cũ.
  - **Chưa thử trực tiếp trên trình duyệt thật**: độ tương phản thị giác thực tế của màu `.is-correct` / `.is-wrong` ở chế độ sáng/tối (CSS đã dùng đúng biến `var(--accent)`, `var(--accent-soft)`, `var(--danger)` và `color-mix` có fallback màu nền).
- **Chỗ tự quyết / còn chưa chắc**:
  - Nút `"‹ Quay lại"` khi đang chọn chiều trắc nghiệm dùng cùng kiểu `.btn.mode-item` trong danh sách để cao >= 56px, dễ bấm một tay trên iPhone.
  - Hai nút `"Điền từ"` và `"Nghe và gõ"` khi còn `disabled` ở Task 3 giữ nhãn phụ `"Sắp có"` cho đồng bộ giao diện trước khi mở ở Task 4 và Task 5.

---

## Task 4: Điền từ

- **Mã commit**: `79ac711` (`feat(gd3): dạng điền từ`)
- **Dòng tổng kết `npm test`**: `tests 127 | pass 127 | fail 0` (`duration_ms 292.590125`)
- **Kết quả từng bước kiểm tay**:
  - **Luyện điền từ một bộ (kể cả từ khóa viết hoa đầu câu)**: Đúng (kiểm qua DOM trên bộ có từ khóa đứng đầu câu như `Almost`). Chỗ từ khóa luôn thay bằng `<span class="cloze-blank">____</span>`, câu không lộ từ khóa.
  - **Sau khi chọn**: Đúng (kiểm qua DOM). Câu đầy đủ hiện lại với `<strong>` giữ đúng chữ hoa/thường gốc trong câu, nút 🔊 cạnh câu đọc toàn bộ `word.example`, bên dưới hiện `revealNode` và nút `"Tiếp"`.
  - **Nhánh dự phòng `blankSentence(...) === null`**: Đúng (kiểm qua DOM). `mountExercise('cloze', ...)` tự chuyển sang `'quiz-en'`.
  - **Chưa thử trực tiếp trên trình duyệt thật**: nghe giọng đọc TTS đọc cả câu ví dụ trên Safari/macOS/iOS.
- **Chỗ tự quyết / còn chưa chắc**:
  - Trong `mountCloze`, khi `autoSpeak === true` (tham số có trong chữ ký hàm theo kế hoạch), sau khi người dùng chọn đáp án thì tự đọc `word.word` (giống chiều `Việt → Anh` của `quiz.js`), không đọc trước khi chọn để tránh lộ đáp án.
  - Spec §5.8 có câu "Nhánh này (`blankSentence` trả `null`) vẫn phải có test": `tests/pick.test.js` đã test các trường hợp `blankSentence` trả `null`, còn nhánh điều phối DOM trong `mountExercise` không đưa vào `tests/` để giữ đúng danh sách file của Task 4 trong kế hoạch (vì môi trường `node --test` thuần không có DOM).

---

## Task 5: Nghe và gõ

- **Mã commit**: `c710843` (`feat(gd3): dạng nghe và gõ`)
- **Dòng tổng kết `npm test`**: `tests 127 | pass 127 | fail 0` (`duration_ms 161.407541`)
- **Kết quả từng bước kiểm tay**:
  - **Gõ đúng, gõ sai, thừa khoảng trắng, viết hoa, ô trống**: Đúng (kiểm qua DOM). Ô trống bấm `"Kiểm tra"` hay `Enter` đều không chấm; gõ hoa + khoảng trắng hai đầu chấm `"Đúng rồi"`; gõ sai chấm `"Chưa đúng"` và hiện `"Bạn gõ: …"`.
  - **`Enter` để chấm rồi `Enter` để sang thẻ kế (không nhảy hai thẻ)**: Đúng (kiểm qua DOM). Sự kiện `Enter` trong `<input>` gọi `preventDefault()` + `stopPropagation()`, khóa `<input>`, nên `nextButton` vừa gắn trên `document` không bị kích ngay trong cùng một lần bấm phím; chỉ lần `Enter` thứ hai mới sang thẻ kế.
  - **Nút "Không nghe được"**: Đúng (kiểm qua DOM). Đổi ngay tại chỗ sang thẻ điền từ (`cloze`), không tăng số thẻ, `onAnswer` chỉ chạy 1 lần khi trả lời thẻ điền từ, và màn kết thúc tính đúng `14/15` khi chỉ có 1 thẻ khác gõ sai.
  - **Máy không hỗ trợ đọc (`speech.supported === false`)**: Đúng (kiểm qua DOM). Nút `"Nghe và gõ"` trong Luyện tập bị `disabled` và hiện ghi chú `"Máy không hỗ trợ đọc"`.
  - **Chưa thử trực tiếp trên thiết bị thật**: hành vi Safari iOS chặn tự đọc ở lần mở thẻ đầu tiên khi chưa có thao tác chạm và việc bấm `"🔊 Nghe lại"` mở khóa âm thanh trên iPhone thật.
- **Chỗ tự quyết / còn chưa chắc**:
  - Khi bấm `"Không biết"` mà chưa gõ gì vào ô nhập (`input.value.trim() === ''`), chỉ hiện `"Chưa đúng"` chứ không hiện dòng `"Bạn gõ: "` rỗng; nếu người dùng đã gõ dở chữ trong ô rồi bấm `"Không biết"` thì vẫn hiện `"Bạn gõ: …"` để tiện đối chiếu.
  - Nhận diện thiết bị cảm ứng để tránh tự bật bàn phím ảo bằng `matchMedia('(pointer: coarse)')` hoặc `navigator.maxTouchPoints > 0`.

---

## Task 6: Trộn dạng bài vào "Học hôm nay"

- **Mã commit**: *(commit của task này — xem `git log -n 1`)* (`feat(gd3): trộn dạng bài vào Học hôm nay theo hộp`)
- **Dòng tổng kết `npm test`**: `tests 127 | pass 127 | fail 0` (`duration_ms 178.167708`)
- **Kết quả từng bước kiểm tay**:
  - **5 từ đến hạn ở hộp 1, 3, 4, 5, 6**: Đúng (kiểm qua DOM). Thứ tự dạng bài hiện ra đúng chuẩn: `quiz-en` (Trắc nghiệm Anh → Việt) → `quiz-vi` (Trắc nghiệm Việt → Anh) → `cloze` (Điền từ) → `listen` (Nghe và gõ) → `listen` (Nghe và gõ).
  - **Làm sai một từ**: Đúng (kiểm qua DOM). Hộp của từ đó trong `progress.words` về ngay `1`; khi thẻ quay lại ở cuối hàng đợi, vì `id` đã có trong `shown` nên luôn hiện bằng lật thẻ (`flip`), và lần trả lời lại không lưu đè hay tăng hộp.
  - **Tắt cài đặt `"Dùng nghe và gõ khi ôn"` (`listenInStudy: false`)**: Đúng (kiểm qua DOM). Các từ đến hạn ở hộp 5 và 6 tự chuyển sang điền từ (`cloze`).
  - **Chọn đáp án rồi thoát ngay trước khi bấm `"Tiếp"`**: Đúng (kiểm qua DOM). `recordAnswer` và `ctx.save()` chạy ngay trong `onAnswer` lúc chọn/chấm nên hộp và thống kê ngày đã được lưu trước khi bấm `"Tiếp"`.
  - **Từ mới và `"Học thêm 5 từ"` (`#/study/more`)**: Đúng (kiểm qua DOM). Đều chưa có bản ghi trong `progress.words` nên luôn hiện bằng lật thẻ (`flip`).
  - **Chưa thử trực tiếp trên iPhone thật**: trải nghiệm cầm một tay làm trọn một phiên `"Học hôm nay"` hỗn hợp trên Safari iOS / PWA màn hình chính.
- **Chỗ tự quyết / còn chưa chắc**:
  - Đánh dấu `shown.add(id)` ngay khi thẻ được dựng trong `showCard()`. Cách này đảm bảo khi trả lời sai ở hộp 4 (`recordAnswer` đưa từ về hộp 1 ngay lúc chấm), lần hiện lại sau đó vẫn dựa vào `shown.has(id) === true` để hiện `'flip'` thay vì đọc hộp mới (`1`) thành `'quiz-en'`.
