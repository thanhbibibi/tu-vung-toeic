# Từ vựng TOEIC

Ứng dụng học từ vựng tiếng Anh bằng thẻ lật, có nghĩa tiếng Việt, phiên âm, câu ví dụ và phát âm. Ứng dụng chạy ngay trong trình duyệt. Để chạy chỉ cần `python3` (máy Mac thường đã có sẵn; nếu macOS hiện hộp thoại đề nghị cài công cụ dành cho nhà phát triển, bấm **Install**). Phần chạy test (mục 3) chỉ cần khi bạn thêm từ mới, và cần cài thêm Node.js.

## 1. Chạy trên máy Mac

Mở ứng dụng Terminal, rồi đi tới thư mục của dự án: gõ `cd ` (có một dấu cách sau chữ cd), kéo thư mục dự án từ Finder thả vào cửa sổ Terminal, rồi bấm Enter. Sau đó chạy:

```bash
python3 -m http.server 8000
```

Sau đó mở trình duyệt và vào địa chỉ:

```text
http://localhost:8000
```

Muốn tắt, quay lại Terminal và bấm `Ctrl+C`.

## 2. Mở trên iPhone qua cùng Wi-Fi

1. Mac và iPhone phải dùng **cùng một mạng Wi-Fi**.
2. Trên Mac, lấy tên máy bằng lệnh:

```bash
scutil --get LocalHostName
```

3. Chạy server như ở mục 1:

```bash
python3 -m http.server 8000
```

4. Nếu macOS hiện hộp thoại hỏi về tường lửa (firewall), bấm **Cho phép** (Allow).
5. Trên iPhone, mở Safari và vào địa chỉ sau, thay `<tên>` bằng tên máy vừa lấy ở bước 2 (bỏ cả hai dấu `<` `>`). Lệnh `scutil` chỉ in tên, không có `.local`, nên bạn tự thêm `.local` như dưới đây. Ví dụ tên máy là `may-cua-ban` thì địa chỉ là `http://may-cua-ban.local:8000`:

```text
http://<tên>.local:8000
```

6. Nếu không nghe thấy tiếng phát âm, hãy tăng âm lượng và gạt công tắc im lặng trên iPhone sang chế độ có tiếng.
7. Học xong, quay lại Terminal trên Mac và bấm `Ctrl+C` để tắt server.

## 3. Chạy test

Mục này chỉ cần khi bạn thêm từ mới. Cần cài Node.js trước (tải ở nodejs.org, hoặc chạy `brew install node` nếu bạn dùng Homebrew). Mở Terminal và đi tới thư mục dự án như ở mục 1 (gõ `cd `, kéo thư mục vào Terminal, bấm Enter), rồi chạy:

```bash
npm test
```

Nếu thành công, cuối kết quả có các dòng `ℹ pass 62` và `ℹ fail 0` (số `pass` có thể khác khi có thêm test, miễn `fail` là 0).

## 4. Thêm bộ từ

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
- Số "Bộ N" trên màn hình tính theo thứ tự các bộ trong file, nên thêm bộ mới ở cuối.

Thêm xong, kiểm tra lại bằng:

```bash
npm test
```

Nếu test báo lỗi, đọc thông báo để biết từ nào sai `id` hoặc thiếu từ trong câu ví dụ.

## Giới hạn của giai đoạn 1

- Chưa học offline được: cần mở qua server như hướng dẫn ở trên.
- Chưa cài lên màn hình chính của iPhone như một ứng dụng.
- Chưa đồng bộ giữa các thiết bị.
- Tiến độ học lưu riêng trong từng trình duyệt. Dùng trình duyệt hoặc thiết bị khác thì tiến độ bắt đầu lại từ đầu, và xóa dữ liệu trang web của trình duyệt sẽ làm mất tiến độ.
- Tiến độ gắn với đúng địa chỉ trang: luôn mở cùng một địa chỉ (cùng tên `.local` và cùng cổng); `localhost` và `127.0.0.1` được tính là hai địa chỉ khác nhau.
- Đừng dùng tab Duyệt web riêng tư (Private): đóng tab là mất tiến độ.
- Khi app chuyển lên GitHub Pages (giai đoạn 2), tiến độ sẽ được mang sang bằng chức năng xuất/nhập.
