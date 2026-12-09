# Kiểm tra tuần: thiết kế

Người dùng duyệt ngày 2026-12-09.

## 1. Vì sao cần

Sau khoảng một tuần, người học muốn làm lại các từ đã học trong tuần đó để **xác nhận mình còn nhớ**. "Học hôm nay" đã tự đưa từ quay lại theo lịch Leitner, nhưng nó trộn với các từ khác, mỗi ngày chỉ vài từ, và không cho ra kết quả kiểu "tuần này nhớ 42/50 từ". Kiểm tra tuần gom cả tuần vào một bài kiểm tra có điểm rõ ràng.

## 2. Mục tiêu và giới hạn

- **Mục tiêu:**
  - một bài kiểm tra gồm những từ học lần đầu kể từ lần kiểm tra trước;
  - chỉ dùng dạng bài khó, để kết quả thật sự xác nhận được trí nhớ;
  - cuối bài hiện điểm cùng danh sách các từ đã quên;
  - từ làm sai được đưa về để ôn lại.
- **Không làm:** nhắc bằng thông báo đẩy; kiểm tra theo bộ hoặc theo cấp độ; chọn khoảng ngày bằng tay.
- **Không được:** đẩy từ lên hộp cao hơn lịch (làm đúng không được thăng hộp sớm); đổi `data/words.json`, `js/merge.js`, `js/srs.js`, `js/session.js`.

## 3. Các cách đã cân nhắc

- **A. Có tính (người dùng chọn):** làm sai thì từ về hộp 1, ngày mai quay lại trong "Học hôm nay"; làm đúng thì giữ nguyên lịch. Bài kiểm tra vừa xác nhận vừa sửa chỗ quên.
- **B. Chỉ xem điểm:** không đổi lịch, giống Luyện tập. An toàn hơn nhưng từ đã quên phải chờ đến lượt ôn bình thường.

## 4. Thiết kế

### 4.1 Lấy từ nào
- Lấy các từ đã có bản ghi tiến độ mà `firstDay` (ngày học lần đầu) **lớn hơn hoặc bằng** mốc `since`.
- Cách tính `since`:
  1. Nếu đang có một lần kiểm tra dở thì dùng `since` đã cố định lúc bắt đầu lần đó.
  2. Nếu không, dùng ngày hoàn tất lần kiểm tra trước (`lastDoneDay`).
  3. Chưa kiểm tra lần nào thì lấy `firstDay` sớm nhất trong các từ đã học, tức là lấy mọi từ đã học. Chưa học từ nào thì dùng hôm nay.
- Mốc của lần đầu trùng với mốc tham chiếu tính đến hạn ở mục 4.5, nên từ làm nút sáng lên luôn có trong bài. (Sửa sau review ngày 09/12: bản trước lấy 7 ngày tính cả hôm nay, làm sót các từ học ngày đầu tiên.)
- Dùng "lớn hơn hoặc bằng" để không sót từ học vào chính ngày kiểm tra trước. Đổi lại, vài từ học trước giờ kiểm tra trong ngày đó có thể bị hỏi lại; chấp nhận được.
- Bản ghi nào thiếu `firstDay` thì bỏ qua.
- Thứ tự từ trong bài được xáo ngẫu nhiên.

### 4.2 Dạng bài
- Dùng xen kẽ Nghe và gõ với Điền từ theo thứ tự trong bài: từ thứ 1, 3, 5… là Nghe và gõ, từ thứ 2, 4, 6… là Điền từ.
- Nếu máy không đọc được, hoặc đã tắt `local.listenInStudy`, thì mọi từ đều là Điền từ.
- "Không nghe được" vẫn đổi sang Điền từ ngay tại chỗ như ở GĐ3.
- Không dùng lật thẻ cho lần hỏi đầu. Từ làm sai được `Session` xếp lại sau 3 thẻ và hiện bằng lật thẻ để ôn nhẹ, giống "Học hôm nay". Lần hiện lại này không được tính.

### 4.3 Chấm và lưu
- Chỉ lần trả lời đầu tiên của mỗi từ được tính, và được ghi **ngay lúc chọn hoặc chấm**, không đợi bấm "Tiếp".
- Làm sai: gọi `recordAnswer(progress, id, false)`, nên từ về hộp 1 với hạn ôn là ngày mai, và được tính vào thống kê ôn của ngày.
- Làm đúng: không đổi bản ghi của từ.
- Mỗi câu trả lời được thêm vào `answered` của lần kiểm tra đang làm.

### 4.4 Lưu trạng thái (`progress.local.weekCheck`, riêng từng máy)
```
weekCheck: { lastDoneDay: null | 'YYYY-MM-DD', since: null | 'YYYY-MM-DD', answered: [{ id, ok }] }
```
- **Mặc định:** `{ lastDoneDay: null, since: null, answered: [] }`. Bản lưu cũ chưa có khóa này thì được điền mặc định.
- **Giá trị hỏng** (không phải object, hoặc sai kiểu) thì coi như mặc định.
- **Bắt đầu một lần kiểm tra:** khi có câu trả lời đầu tiên, nếu `since` đang là `null` thì gán `since` theo mục 4.1.
- **Hoàn tất:** khi không còn từ nào chưa trả lời, gán `lastDoneDay` bằng hôm nay, `since` về `null` và `answered` về `[]`.
- **Thoát giữa chừng:** các câu đã trả lời vẫn được tính. Lần sau mở lại chỉ hỏi những từ còn lại, và điểm cuối bài cộng cả các câu đã làm trước đó.
- **Mở lại khi đã trả lời hết** (ví dụ người dùng thoát trước khi bấm "Tiếp" ở câu cuối): hiện kết quả rồi hoàn tất.
- **"Xóa toàn bộ tiến độ"** đặt `weekCheck` về mặc định.
- Phần gộp dữ liệu (`merge.js`) đã giữ nguyên `local` của máy hiện tại, nên không cần đổi.

### 4.5 Trang chủ
- Ngay dưới "▶ Học hôm nay" có nút "📝  Kiểm tra tuần" (link `#/check`), cùng một dòng phụ:
  - đang có lần kiểm tra dở và còn từ: nút nổi, dòng phụ "Làm tiếp · còn N từ";
  - đến hạn kiểm tra: nút nổi, dòng phụ "Đến lúc kiểm tra rồi · N từ";
  - các trường hợp khác: nút thường, dòng phụ "N từ" (có thể là 0).
- **Đến hạn** khi đủ ba điều kiện: có mốc tham chiếu, hôm nay muộn hơn hoặc bằng mốc cộng 7 ngày, và còn ít nhất 1 từ để hỏi. Mốc tham chiếu là `lastDoneDay`, hoặc `firstDay` sớm nhất trong các từ nếu chưa kiểm tra lần nào.

### 4.6 Màn hình `#/check`
- **Không có từ nào để hỏi:**
  - tiêu đề "Chưa có từ để kiểm tra";
  - lần đầu, câu "Các từ bạn đã học sẽ có ở đây.";
  - đã từng kiểm tra, câu "Chưa có từ mới nào kể từ lần kiểm tra ngày DD/MM.";
  - nút "Về trang chủ".
- **Khi làm bài:** thanh trên có nút ✕ và bộ đếm, giống "Học hôm nay".
- **Kết thúc:**
  - tiêu đề "Xong bài kiểm tra 🎉";
  - dòng "Nhớ X/Y (Z%)", với Z làm tròn đến số nguyên;
  - nếu có từ quên, tiêu đề phụ "Từ cần ôn lại", rồi danh sách các từ, mỗi dòng gồm từ, nghĩa và nút 🔊 (nút 🔊 chỉ có khi máy đọc được);
  - dưới danh sách, câu "Các từ này sẽ quay lại trong Học hôm nay từ ngày mai.";
  - không quên từ nào thì hiện câu "Bạn nhớ hết rồi!";
  - nút "Về trang chủ".

## 5. Để người làm tự quyết
- Màu và kiểu của nút nổi, miễn là dùng biến màu sẵn có và bấm dễ bằng một tay (cao ít nhất 56px).
- Cách trình bày danh sách từ đã quên.
