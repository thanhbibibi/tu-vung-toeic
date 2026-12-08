# Từ vựng TOEIC

Ứng dụng học từ vựng tiếng Anh bằng thẻ lật, có nghĩa tiếng Việt, phiên âm, câu ví dụ và phát âm. Ứng dụng chạy ngay trong trình duyệt, và có thể cài lên màn hình chính của iPhone (mục 3). Để chạy trên Mac chỉ cần `python3` (máy Mac thường đã có sẵn; nếu macOS hiện hộp thoại đề nghị cài công cụ dành cho nhà phát triển, bấm **Install**). Phần chạy test (mục 5) chỉ cần khi bạn thêm từ mới, và cần cài thêm Node.js.

## 1. Chạy trên máy Mac

Mở ứng dụng Terminal. Gõ `python3 -m http.server 8000 --directory ` (có một dấu cách ở cuối), chưa bấm Enter. Kéo thư mục dự án từ Finder thả vào cửa sổ Terminal: Terminal tự điền đường dẫn (nếu tên thư mục có dấu cách, Terminal tự thêm dấu `\` trước dấu cách, cứ để nguyên). **Không thêm dấu ngoặc kép.** Rồi bấm Enter. Lệnh hoàn chỉnh trông giống như sau, với đường dẫn của bạn:

```bash
python3 -m http.server 8000 --directory /Users/ten-ban/Documents/tu-vung-toeic
```

Phần `--directory` là bắt buộc: nó chỉ chia sẻ đúng thư mục dự án. Nếu chạy lệnh này từ thư mục cá nhân của bạn, mọi file cá nhân sẽ bị chia sẻ cho cả mạng Wi-Fi.

Sau đó mở trình duyệt và vào địa chỉ:

```text
http://localhost:8000
```

Muốn tắt, quay lại Terminal và bấm `Ctrl+C`.

Lưu ý: sau khi đã mở ứng dụng ở `http://localhost:8000`, trình duyệt giữ bản offline (service worker) của ứng dụng cho địa chỉ đó. Nếu sau này bạn chạy một dự án khác cũng ở cổng 8000, trình duyệt có thể vẫn hiện ứng dụng này: hãy chạy dự án kia ở cổng khác (ví dụ `8001`), hoặc xóa dữ liệu trang web của `localhost:8000` (việc này cũng xóa tiến độ học lưu ở địa chỉ đó, nên xuất tiến độ trước).

## 2. Mở trên iPhone qua cùng Wi-Fi

1. Mac và iPhone phải dùng **cùng một mạng Wi-Fi**.
2. Trên Mac, lấy tên máy bằng lệnh:

```bash
scutil --get LocalHostName
```

3. Chạy server đúng như ở mục 1: gõ `python3 -m http.server 8000 --directory ` (có một dấu cách ở cuối), kéo thư mục dự án thả vào Terminal (không thêm dấu ngoặc kép), rồi bấm Enter.
4. Nếu macOS hiện hộp thoại hỏi về tường lửa (firewall), bấm **Cho phép** (Allow).
5. Trên iPhone, mở Safari và vào địa chỉ sau, thay `<tên>` bằng tên máy vừa lấy ở bước 2 (bỏ cả hai dấu `<` `>`). Lệnh `scutil` chỉ in tên, không có `.local`, nên bạn tự thêm `.local` như dưới đây. Ví dụ tên máy là `may-cua-ban` thì địa chỉ là `http://may-cua-ban.local:8000`:

```text
http://<tên>.local:8000
```

6. Nếu không nghe thấy tiếng phát âm, hãy tăng âm lượng và gạt công tắc im lặng trên iPhone sang chế độ có tiếng.
7. Học xong, quay lại Terminal trên Mac và bấm `Ctrl+C` để tắt server.

## 3. Cài lên iPhone

Cách này dùng bản đặt trên GitHub Pages (xem mục 7), không dùng địa chỉ `.local` ở mục 2.

1. Trên iPhone, mở **Safari** và vào địa chỉ (thay `<tên>` bằng tên tài khoản GitHub của bạn, bỏ cả hai dấu `<` `>`):

```text
https://<tên>.github.io/tu-vung-toeic/
```

2. Bấm nút **Chia sẻ**, rồi chọn **Thêm vào MH chính** (Thêm vào Màn hình chính).
3. Từ nay luôn mở ứng dụng bằng biểu tượng trên màn hình chính, đừng mở lại bằng tab Safari.

Sau lần mở đầu tiên có internet, ứng dụng học được cả khi không có mạng. Khi thấy thanh thông báo **Có bản mới — chạm để tải lại**, hãy chạm vào đó để cập nhật.

## 4. Xuất / Nhập tiến độ

Vào **Cài đặt** rồi tìm phần **Xuất / Nhập**. Nên xuất tiến độ thường xuyên để có bản sao lưu: ứng dụng sẽ nhắc bạn nếu đã 7 ngày chưa xuất.

**Xuất:**

- Trên iPhone, bảng chia sẻ sẽ mở ra. Chọn **Lưu vào Tệp**.
- Trên máy tính, file được tải về máy.

**Nhập:**

1. Chọn file tiến độ đã xuất.
2. Kiểm tra ngày và số từ hiển thị.
3. Xác nhận. Việc nhập gộp file vào tiến độ hiện có: mỗi từ giữ lần học gần nhất. Riêng khi file có một lần **Xóa toàn bộ tiến độ** mới hơn (ví dụ bạn đã xóa tiến độ trên máy kia), các từ học trước lần xóa đó trên máy này sẽ bị xóa theo. Khi đó ứng dụng hỏi lại lần nữa và nói rõ số từ sẽ bị xóa; bấm **Hủy** thì tiến độ không thay đổi.
4. Sau khi gộp, ứng dụng báo số từ mới, số từ được cập nhật và số từ bị xóa (nếu có).

Lưu ý:

- Ứng dụng đã cài lên màn hình chính có dữ liệu riêng, tách biệt với tab Safari.
- Muốn mang tiến độ của giai đoạn 1 sang (từ địa chỉ `http://….local:8000` hoặc `localhost`): xuất ở đó trước, rồi nhập vào ứng dụng đã cài.

## Trình độ bắt đầu

Vào **Cài đặt** → **Học tập** → **Trình độ bắt đầu**. Từ mới sẽ lấy từ trình độ bạn chọn trở lên. Mặc định là **A1** (học từ đầu); chọn **A2**, **B1** hoặc **B2** để bỏ qua các từ dễ hơn. Những từ bạn đã học rồi vẫn giữ nguyên lịch ôn.

## 5. Chạy test

Mục này chỉ cần khi bạn thêm từ mới (mục 6). Cần cài Node.js trước (tải ở nodejs.org, hoặc chạy `brew install node` nếu bạn dùng Homebrew). Mở Terminal và đi tới thư mục dự án bằng cách gõ `cd ` (có một dấu cách sau chữ cd), kéo thư mục dự án từ Finder thả vào Terminal, rồi bấm Enter, rồi chạy:

```bash
npm test
```

Nếu thành công, cuối kết quả có dòng `ℹ fail 0` (số `pass` thay đổi khi có thêm test, miễn `fail` là 0).

## 6. Thêm bộ từ

Từ vựng nằm trong file `data/words.json`. Mỗi bộ từ là một khối trong mảng `sets`. Muốn thêm bộ mới, chép một khối bộ từ vào cuối mảng `sets`, rồi sửa nội dung. Nhớ đặt dấu phẩy `,` giữa hai khối bộ từ liền nhau (khối cuối cùng thì không có dấu phẩy sau nó). Các từ nằm bên trong mảng `words` của bộ, và giữa hai từ liền nhau cũng cần dấu phẩy.

Ví dụ một từ trong bộ `a2-office`:

```json
{
  "id": "a2-office-colleague",
  "word": "colleague",
  "ipa": "/ˈkɑːliːɡ/",
  "pos": "noun",
  "meaning": "đồng nghiệp",
  "example": "My colleague helped me finish the sales report on time.",
  "exampleVi": "Đồng nghiệp đã giúp tôi làm xong báo cáo doanh số đúng hạn."
}
```

Một bộ từ có dạng:

```json
{
  "id": "a2-food",
  "name": "Ăn uống & nhà hàng",
  "level": "A2",
  "words": []
}
```

Quy tắc cần nhớ:

- **`id` của từ** viết theo mẫu `<mã bộ>-<từ viết thường, khoảng trắng thay bằng ->`. Ví dụ từ `colleague` trong bộ `a2-office` có `id` là `a2-office-colleague`; cụm `take off` trong bộ `a2-travel` có `id` là `a2-travel-take-off`.
- **Không bao giờ đổi `id`** sau khi đã có, vì tiến độ học của bạn gắn với `id`. Đổi `id` là mất tiến độ của từ đó.
- **`id` không được trùng nhau**, và mỗi từ chỉ xuất hiện một lần.
- **`pos`** viết bằng tiếng Anh: `noun`, `verb`, `adjective`, `adverb`, `preposition`, `conjunction`, `pronoun`, `determiner` hoặc `phrase`. Ứng dụng tự hiển thị tiếng Việt.
- **Câu ví dụ (`example`) phải chứa đúng từ** ghi ở `word`, nguyên dạng (không phân biệt hoa thường). Ví dụ từ `colleague` thì câu phải có chữ `colleague`, không dùng `colleagues`.
- **`level` của bộ** phải là một trong `A1`, `A2`, `B1`, `B2`. Ứng dụng tự sắp các bộ theo trình độ, nên bộ thêm ở cuối file vẫn nằm đúng chỗ của trình độ đó. Số "Bộ N" trên màn hình đã tính theo thứ tự đó.

Thêm xong, chạy lần lượt hai lệnh dưới đây. Lệnh đầu cập nhật số phiên bản của ứng dụng:

```bash
npm run bump
```

Lệnh thứ hai kiểm tra lại dữ liệu:

```bash
npm test
```

Phải chạy `npm run bump` sau khi sửa `words.json`. Nếu quên, ứng dụng đã cài trên iPhone sẽ không biết có thay đổi và vẫn giữ danh sách từ cũ.

Nếu test báo lỗi, đọc thông báo để biết từ nào sai `id` hoặc thiếu từ trong câu ví dụ.

## 7. Đưa lên GitHub Pages

Bước này bạn tự làm trong Terminal. Cài công cụ `gh` (cần Homebrew):

```bash
brew install gh
```

Rồi đăng nhập GitHub:

```bash
gh auth login
```

Claude sẽ hỏi bạn trước khi đẩy (push) code lên lần đầu. Sau đó, trên trang GitHub của kho mã: **Settings** → **Pages** → **Deploy from a branch** → chọn `main` và `(root)`.

Kho mã này để công khai và chỉ chứa code cùng danh sách từ, không bao giờ chứa tiến độ học của bạn.

## Giới hạn hiện tại

- Hiện có 360 từ (8 bộ mỗi trình độ A1, A2, B1). Các từ còn lại (A2 đợt 2, B1 đợt 2-3 và B2) sẽ được thêm ở các đợt sau, hướng tới khoảng 1.080 từ. Cài đặt đã có lựa chọn B2 nhưng chưa có bộ B2, nên chọn B2 lúc này chưa có từ mới.
- Các dạng bài tập khác sẽ có ở giai đoạn 3.
- Đồng bộ giữa các thiết bị qua máy Mac sẽ có ở giai đoạn 4. Hiện tại muốn chuyển tiến độ sang thiết bị khác, hãy dùng Xuất / Nhập (mục 4).
- Mở bằng http thường qua Wi-Fi (mục 2) thì không học offline được. Muốn học offline, hãy dùng GitHub Pages (mục 7) hoặc `localhost`.
- Tiến độ học lưu riêng trong từng trình duyệt và từng ứng dụng đã cài. Xóa dữ liệu trang web sẽ làm mất tiến độ, nên hãy xuất để sao lưu.
- Tiến độ gắn với đúng địa chỉ trang: luôn mở cùng một địa chỉ; `localhost` và `127.0.0.1` được tính là hai địa chỉ khác nhau.
- Đừng dùng tab Duyệt web riêng tư (Private): đóng tab là mất tiến độ.
