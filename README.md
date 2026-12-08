# Từ vựng TOEIC

Ứng dụng học từ vựng tiếng Anh bằng thẻ lật, có nghĩa tiếng Việt, phiên âm, câu ví dụ và phát âm. Ứng dụng chạy ngay trong trình duyệt, không cần cài thêm gì ngoài Python (máy Mac đã có sẵn).

## 1. Chạy trên máy Mac

Mở ứng dụng Terminal, đi tới thư mục của dự án, rồi chạy:

```bash
python3 -m http.server 8000
```

Sau đó mở trình duyệt và vào địa chỉ:

```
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
5. Trên iPhone, mở Safari và vào địa chỉ sau, thay `<tên>` bằng tên máy vừa lấy ở bước 2:

```
http://<tên>.local:8000
```

6. Học xong, quay lại Terminal trên Mac và bấm `Ctrl+C` để tắt server.

## 3. Chạy test

Cần có Node.js. Trong thư mục dự án, chạy:

```bash
npm test
```

Nếu tất cả đều PASS là ổn.

## 4. Thêm bộ từ

Từ vựng nằm trong file `data/words.json`. Mỗi bộ từ là một khối trong mảng `sets`. Muốn thêm bộ mới, chép một khối bộ từ vào cuối mảng `sets`, rồi sửa nội dung.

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
