# Thiết kế GĐ3: ba dạng bài mới (trắc nghiệm, điền từ, nghe và gõ)

Bổ sung cho `docs/design.md` §5.13. Chỗ nào văn bản này khác §5.4 hay §5.13 thì theo văn bản này.

## 1. Mục đích

Trong Luyện tập, ba nút "Trắc nghiệm", "Điền từ", "Nghe và gõ" đang ghi "Sắp có", nên bạn chưa thử được trên iPhone. GĐ3 làm cho cả ba dạng chạy được. Bạn chọn **cho kết quả của chúng tính vào lịch ôn**, theo **Cách 1**: các dạng bài được trộn vào "Học hôm nay", còn Luyện tập vẫn là luyện tự do.

Thế nào là thành công: trên iPhone, "Học hôm nay" không còn chỉ có lật thẻ. Từ càng thuộc thì dạng bài càng khó. Ba nút trong Luyện tập đều bấm được.

## 2. Mục tiêu, không làm, điều cần tránh

**Mục tiêu**
- Có ba dạng bài: trắc nghiệm hai chiều, điền từ, nghe và gõ.
- "Học hôm nay" chọn dạng bài theo hộp Leitner của từ. Làm đúng thì từ lên hộp, làm sai thì về hộp 1.
- Luyện tập: ba nút mới bấm được và chạy trên 15 từ của bộ.

**Không làm**
- Không đổi cấu trúc dữ liệu tiến độ, quy tắc gộp, khoảng cách các hộp hay số từ mới mỗi ngày.
- Không thêm dạng bài nào khác, không có điểm số hay bảng xếp hạng.

**Điều cần tránh**
- Lịch ôn bị sai. Luyện tập không bao giờ được ghi vào tiến độ.
- Phải nghe được mới học được. Khi ở ngoài đường, máy để im lặng, hoặc trình duyệt không đọc được, bạn vẫn phải học tiếp được.
- Mất tiến độ đã có.

## 3. Ràng buộc

Giữ nguyên các ràng buộc của `docs/design.md`:
- Viết bằng JS thuần với ES module, không có bước build, không dùng thư viện npm.
- Giao diện tiếng Việt, gọi người dùng là "bạn". Nút cao ít nhất 44px, ô nhập chữ cỡ từ 16px. Chạy được ở chế độ tối và trong vùng an toàn của iPhone.
- Chạy offline: sửa file app xong phải chạy `npm run bump`, và `npm test` phải qua hết.
- Phần logic không đụng tới DOM phải có test bằng `node --test`.

## 4. Các cách đã cân nhắc

| Cách | Nội dung | Được | Mất |
|---|---|---|---|
| **1. Trộn vào "Học hôm nay" (bạn chọn)** | Từ đến hạn ôn hiện bằng một dạng bài, chọn theo hộp. Luyện tập không đổi lịch. | Lịch ôn luôn chuẩn. Học hằng ngày bớt nhàm. | Muốn bài tính vào lịch thì phải làm trong "Học hôm nay". |
| 2. Luyện tập cũng tính | Sai thì về hộp 1. Đúng thì chỉ lên hộp khi từ đã đến hạn. | Làm ở đâu cũng được tính. | Luật khó đoán: có lúc làm đúng mà không lên hộp. Phải bỏ dòng chú thích trên màn hình. |
| 3. Mọi lần làm đều tính | — | — | Bị loại: luyện một từ 5 lần là nó nhảy lên hộp 6 (§5.4 đã cảnh báo). |

Lý do kỹ thuật cho Cách 1: các dạng bài mới chấm điểm bằng đúng `recordAnswer(progress, id, remembered)` mà lật thẻ đang dùng. Vì vậy tiến độ, quy tắc gộp và đồng bộ ở GĐ4 đều không phải sửa.

## 5. Thiết kế

### 5.1 Chọn dạng bài trong "Học hôm nay"

- **Từ mới** vẫn hiện bằng lật thẻ.
- **Từ đến hạn ôn** được chọn dạng bài theo hộp *trước khi trả lời*:

| Hộp | Dạng bài |
|---|---|
| 1–2 | Trắc nghiệm Anh → Việt |
| 3 | Trắc nghiệm Việt → Anh |
| 4 | Điền từ |
| 5–6 | Nghe và gõ |

- **Khi không dùng được dạng nghe:** nếu máy không đọc được, hoặc bạn đã tắt cài đặt "Dùng nghe và gõ khi ôn", thì từ ở hộp 5–6 chuyển sang điền từ.
- **Từ làm sai bị đưa xuống cuối hàng đợi** (khoảng cách và quy tắc giữ như hiện nay). Lần hiện lại thì luôn dùng **lật thẻ**, để bạn xem lại từ, và các lần hiện lại này không đổi lịch ôn. Như §5.4, chỉ lần trả lời đầu tiên mới quyết định lịch.
- **Cách tính điểm:** làm đúng tương đương bấm "Đã nhớ", làm sai tương đương bấm "Chưa nhớ". Số "đã ôn" và "từ mới" của mỗi ngày đếm như cũ.

### 5.2 Trắc nghiệm (hai chiều)

- **Anh → Việt:** hiện từ, phiên âm, từ loại và nút 🔊. Có 4 đáp án là nghĩa tiếng Việt.
- **Việt → Anh:** hiện nghĩa tiếng Việt và từ loại. Có 4 đáp án là từ tiếng Anh. Phiên âm và nút loa ẩn cho tới khi trả lời xong, để không lộ đáp án.
- **Đáp án nhiễu** (3 đáp án sai):
  - Lấy trong cùng bộ, ưu tiên từ cùng từ loại.
  - Không lấy đáp án có chữ hiển thị trùng với đáp án đúng.
  - Nếu cùng bộ không đủ thì lấy thêm từ các bộ khác cùng mức.
  - Thứ tự 4 đáp án được xáo trộn.
- **Sau khi chọn:**
  - Đáp án bạn chọn hiện xanh nếu đúng, đỏ nếu sai. Đáp án đúng luôn hiện xanh.
  - Hiện từ kèm phiên âm và nghĩa. Nếu bạn bật "tự đọc" thì app đọc từ.
  - Có nút **"Tiếp"**. App không tự chuyển câu, để bạn kịp đọc.
- **Trên Mac:** phím 1–4 để chọn đáp án, Enter để bấm "Tiếp".

### 5.3 Điền từ (chọn đáp án)

- Hiện câu `example`, trong đó chỗ của từ khóa được thay bằng `____`. Bên dưới là `exampleVi` để gợi ý.
  - Cách tìm từ khóa giống như in đậm trong lật thẻ: không phân biệt hoa thường, và phải khớp nguyên từ.
  - Nên tách phần tìm này thành một hàm dùng chung cho cả hai nơi.
- Có 4 đáp án là từ tiếng Anh, chọn đáp án nhiễu theo luật ở §5.2 (cùng từ loại để câu vẫn đúng ngữ pháp).
- Sau khi chọn: hiện lại câu đầy đủ với từ khóa in đậm, kèm nút 🔊 đọc cả câu và nút "Tiếp".
- Vì sao chọn đáp án thay vì gõ (mình quyết, bạn chưa phản đối): học bằng một tay ngoài đường thì chọn dễ hơn, và dạng nghe và gõ đã luyện chính tả rồi.

### 5.4 Nghe và gõ

- **Lúc mở thẻ:** thẻ có một nút lớn "🔊 Nghe lại". App thử tự đọc từ ngay khi mở thẻ. Nếu iOS chặn vì chưa có lần chạm, bạn bấm nút để nghe.
- **Ô nhập:** cỡ chữ từ 16px, đặt sẵn `autocomplete="off"`, `autocapitalize="none"`, `autocorrect="off"`, `spellcheck="false"` và `enterkeyhint="done"`.
- **Ba nút:**
  - **"Kiểm tra"**, hoặc bấm Enter.
  - **"Không biết"**: tính là sai.
  - **"Không nghe được"**: đổi riêng thẻ này sang điền từ, không tính sai.
- **Cách chấm:** bỏ khoảng trắng ở hai đầu, gộp nhiều khoảng trắng liền nhau thành một, rồi so sánh không phân biệt hoa thường. Phải khớp đúng từng chữ. Gõ sai một chữ cái cũng tính là sai, vì dạng này để luyện chính tả.
- **Sau khi chấm:** hiện đúng hay sai, kèm từ đúng, phiên âm, nghĩa và nút "Tiếp". Nếu bạn gõ sai thì hiện lại chữ bạn đã gõ để so.

### 5.5 Luyện tập

- Ba nút mới bấm được. Riêng nút "Trắc nghiệm" có thêm lựa chọn chiều: **Anh → Việt** hoặc **Việt → Anh**.
- **Mỗi lượt luyện:**
  - Dùng đủ 15 từ của bộ, xáo thứ tự. Từ làm sai được đưa xuống cuối như lật thẻ hiện nay.
  - Hết lượt thì hiện "Đúng ngay lần đầu: x/15", nút "Luyện lại" và nút "Về trang chủ".
- **Không ghi gì vào tiến độ.** Dòng "Luyện tập không ảnh hưởng đến tiến độ học" giữ nguyên.
- Máy không đọc được thì nút "Nghe và gõ" bị khóa, kèm dòng chú thích "Máy không hỗ trợ đọc".

### 5.6 Cài đặt

- Thêm một cài đặt riêng cho từng máy, nằm trong `local` và không đồng bộ: **"Dùng nghe và gõ khi ôn"**, bật sẵn.
- Lý do: ngoài đường ồn hoặc máy để im lặng thì bạn tắt đi, khỏi phải bấm "Không nghe được" ở từng thẻ.

### 5.7 Tổ chức code (đề xuất cho người xây dựng)

- **`js/exercises/pick.js`**: phần logic thuần, không đụng DOM, có test. Gồm:
  - `exerciseFor(rec, { canListen })`, trả về `'flip' | 'quiz-en' | 'quiz-vi' | 'cloze' | 'listen'`;
  - `pickDistractors(word, deck, count, rng)`;
  - `blankSentence(sentence, word)`, trả về `{ before, answer, after }` hoặc `null`;
  - `checkTyped(input, word)`.
- **`js/exercises/quiz.js`, `cloze.js`, `listen.js`**: mỗi file dựng một dạng bài, cùng kiểu với `mountFlashcard`: `mountX(host, word, { deck, speech, onAnswer(correct), ... })`, trả về hàm dọn dẹp.
- **`js/screens/study.js`**: chọn dạng bài bằng `exerciseFor`. Lần hiện lại sau khi sai thì luôn dùng lật thẻ.
- **`js/screens/practice.js`**: bỏ danh sách `COMING`, nối ba dạng bài mới vào.
- **`rng`** được truyền vào hàm để test cho ra kết quả cố định.

## 6. Ai làm, kiểm tra thế nào

- **Antigravity viết code** theo kế hoạch từng bước do Claude soạn, theo kiểu các đề bài trong `docs/antigravity/`. **Claude review** sau mỗi bước.
- Làm trên một nhánh riêng tạo từ `main`, chỉ sau khi đợt nội dung 03 đã được gộp vào `main`. Không push nếu bạn chưa cho phép.
- **Test tự động:** cho các hàm trong `pick.js`. Các trường hợp cần có:
  - đáp án nhiễu không trùng đáp án đúng và ưu tiên cùng từ loại;
  - bộ có ít hơn 4 từ thì lấy thêm từ bộ khác;
  - chọn đúng dạng bài cho từng hộp;
  - máy không đọc được thì dạng nghe chuyển thành điền từ;
  - tìm và để trống được từ khóa khi nó viết hoa, khi đứng ở đầu câu và khi có dấu câu liền kề;
  - chấm chữ gõ đúng khi có khoảng trắng thừa hay khác hoa thường.
- **Bạn thử trên iPhone:** làm "Học hôm nay" khi có từ ở các hộp khác nhau; thử ba nút Luyện tập; thử khi máy để im lặng và khi tắt cài đặt nghe.

### 5.8 Các trường hợp biên (mình quyết, sau khi soát)

- **Nút "Không nghe được"** đổi dạng bài ngay tại chỗ trong cùng thẻ. Thẻ không quay lại hàng đợi, và toàn bộ thẻ chỉ gọi `onAnswer` đúng một lần.
- **Câu ví dụ không tìm được từ khóa**, tức `blankSentence` trả về `null`: dạng điền từ chuyển thành trắc nghiệm Anh → Việt.
  - Dữ liệu hiện tại có 0 từ rơi vào trường hợp này, vì luật dữ liệu bắt câu ví dụ phải chứa đúng nguyên dạng từ.
  - Nhánh này vẫn phải có test.
- **Thứ tự nới khi thiếu đáp án nhiễu:**
  1. cùng bộ và cùng từ loại;
  2. cùng bộ, khác từ loại;
  3. bộ khác cùng mức;
  4. bộ bất kỳ.
  - Chỉ khi cả kho từ không đủ mới hiện ít hơn 4 đáp án. Có test cho trường hợp kho nhỏ.
- **Chữ hiển thị trùng:**
  - Anh → Việt so trường `meaning`: hai từ khác nhau mà cùng chuỗi nghĩa thì không được cùng làm đáp án.
  - Việt → Anh và điền từ so trường `word`.
  - So sánh không phân biệt hoa thường và bỏ khoảng trắng ở hai đầu.
- **"Học thêm 5 từ"** chỉ gồm từ mới, nên luôn dùng lật thẻ.
- **Cài đặt "Dùng nghe và gõ khi ôn":**
  - Khóa `local.listenInStudy`, mặc định `true`, khai báo trong phần giá trị mặc định của `local` ở `storage.js`.
  - Ô chọn đặt cạnh ô "tự đọc" (`autoSpeak`) trong `settings.js`.
  - Bản tiến độ cũ chưa có khóa này thì được điền `true`, và có test cho việc điền này.
- **Nút "Luyện lại"** trong trắc nghiệm giữ nguyên chiều bạn đã chọn.

## 7. Để người xây dựng tự quyết

- Bố cục, màu và hiệu ứng chi tiết của từng thẻ, miễn theo đúng kiểu giao diện hiện có.
- Cách dựng hàm `rng` mặc định và đặt tên các hàm nội bộ.

## 8. Những quyết định mình tự đưa ra, bạn nên xem

1. Dạng bài khó dần theo hộp, theo bảng ở §5.1.
2. Từ làm sai, khi hiện lại trong cùng phiên, luôn dùng lật thẻ.
3. Điền từ chọn 1 trong 4 đáp án, không gõ.
4. Nghe và gõ phải khớp đúng từng chữ, gõ sai một chữ cái cũng tính sai.
5. Có nút "Không nghe được" ở từng thẻ, và có cài đặt tắt dạng nghe khi ôn.
6. Trắc nghiệm không tự chuyển câu, phải bấm "Tiếp".
