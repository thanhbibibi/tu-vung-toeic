# Thiết kế: App flashcard từ vựng TOEIC

*Ngày viết: 2026-12-08 · Bản 3 (đồng bộ qua máy Mac + Tailscale) · Trạng thái: chờ duyệt*

Ký hiệu: **(bạn chốt)**: bạn đã quyết; **(mình chọn)**: bạn giao mình quyết; **(đề xuất)**: mình tự điền, bạn sửa được.

---

## 1. Mục đích

Bạn là sinh viên năm 4, TOEIC 550, vốn từ còn mỏng, đang theo lộ trình 3 tháng với khoảng 10–15 từ mới mỗi ngày. App giúp bạn học và **ôn đúng lúc** từ vựng Oxford 3000 (mức A2, B1). Bạn học chủ yếu trên **iPhone khi ở ngoài** (xe buýt, ở trường), đôi khi trên máy tính. Chỉ một mình bạn dùng.

**Thành công nghĩa là:**
- Mở app ở bất cứ đâu, kể cả không có mạng, bấm một nút là biết hôm nay cần làm gì, ôn trong 10 phút.
- Số từ "đã thuộc" tăng đều theo tuần.
- Tối về, iPhone và máy Mac tự khớp tiến độ với nhau, dữ liệu chỉ nằm trên máy của bạn.

## 2. Mục tiêu, không làm, điều cần tránh

**Mục tiêu**
- Học offline trên iPhone, cài app lên màn hình chính.
- Lặp lại ngắt quãng: từ sai quay lại sớm, từ đúng giãn dần.
- Màn hình chính cho thấy: số từ cần ôn hôm nay, số từ mới, chuỗi ngày học, tổng số từ đã thuộc.
- 4 dạng bài: lật thẻ, trắc nghiệm 2 chiều, điền từ, nghe và gõ. Có nút loa phát âm.
- **Tự đồng bộ tiến độ qua máy Mac của bạn, dùng Tailscale (bạn chốt).** Thường là mỗi tối khi máy Mac bật.
- Bạn tự thêm từ mới bằng cách sửa một file JSON.

**Không làm**
- Không dùng dịch vụ lưu trữ của bên thứ ba: bản đồng bộ nằm trên máy Mac của bạn.
- Không có tài khoản trong app. Tài khoản duy nhất là tài khoản Tailscale, dùng để nối các máy với nhau; Tailscale không giữ dữ liệu học.
- Không framework, không bước build.
- Không có tính năng cho người khác (bảng xếp hạng, chia sẻ bộ từ).

**Điều cần tránh (dù app vẫn "chạy" thì vẫn coi là hỏng)**
- **Mất tiến độ**, do đổi địa chỉ app, do cache, do đồng bộ ghi đè, hay do máy Mac tắt hoặc ngủ.
- Phải có mạng hoặc phải bật máy Mac mới học được.
- Máy chủ đồng bộ bị mở ra internet công khai.
- Từ được tính "đã thuộc" trong khi thật ra chưa nhớ lâu.
- Nút nhỏ, khó bấm bằng một tay trên iPhone.

## 3. Ràng buộc

- **Thiết bị:** iPhone (Safari, app cài lên màn hình chính) và một máy Mac. Hiện máy Mac có git, Python 3, Node (`/usr/local/bin/node`), Homebrew, và còn trống 57 GB. Chưa có `gh` và Tailscale.
- **Máy Mac đang cài tự ngủ sau 1 phút không dùng.** Máy ngủ thì không đồng bộ được. Thiết kế chấp nhận điều này: đồng bộ diễn ra khi máy thức, chủ yếu là buổi tối.
- **Kỹ thuật (mình chọn):** HTML + CSS + JavaScript thuần, ES modules, không bước build. Máy chủ đồng bộ dùng Node, không cài thêm thư viện nào. Lý do ở mục 4.
- **Nơi chạy app (bạn chốt):** GitHub Pages, repo **công khai**. Repo chỉ chứa code và từ vựng. **Không chứa** tiến độ học, và **không chứa** địa chỉ máy Mac.
  - Trang nằm dưới đường dẫn con `https://<tên>.github.io/<repo>/`, nên **mọi đường dẫn trong app đều là đường dẫn tương đối** (`./`).
- **Tailscale:** bạn tự tạo tài khoản và cài lên iPhone cùng máy Mac. Máy chủ đồng bộ **chỉ truy cập được từ các máy trong mạng Tailscale của bạn**. Không dùng Tailscale Funnel (tính năng mở ra internet công khai).
- **Không đẩy lên GitHub khi chưa hỏi bạn.** Không tự cài phần mềm hay dịch vụ chạy nền trên máy Mac khi chưa hỏi bạn.
- **Giao diện:** tiếng Việt, xưng "bạn", nút bấm cao từ 44px trở lên, có chế độ tối. Phong cách hình ảnh do mình tự thiết kế.

## 4. Các cách đã cân nhắc

| Chủ đề | Các lựa chọn | Đã chọn | Lý do |
|---|---|---|---|
| Đưa app lên iPhone | (1) PWA + HTTPS tự tạo · (2) Chỉ mở qua Wi-Fi nhà · (3) GitHub Pages | **(3), bạn chốt** | Học ngoài đường cần offline. (1) phải cài chứng chỉ lên iPhone. (3) có sẵn HTTPS và cập nhật được qua 4G. |
| Kỹ thuật | Thuần · Framework (React/Svelte + Vite) · Một file HTML | **Thuần (mình chọn)** | App có khoảng 5 màn hình và 4 dạng bài. Framework kéo theo bước build và GitHub Actions mà không thêm lợi ích rõ ràng. Không build thì sửa xong đẩy lên là chạy, và bạn tự thêm từ không cần cài gì. |
| Một buổi học | (A) App dẫn dắt · (B) Tự chọn · (C) Kết hợp | **C, bạn chốt** | Có nút "Học hôm nay" kèm phần "Luyện tập". |
| Chia bộ | Theo chủ đề TOEIC · Theo chữ cái | **Chủ đề, bạn chốt** | Nhớ theo ngữ cảnh, sát đề TOEIC. |
| Thuật toán ôn | Leitner · SM-2 | **Leitner (đề xuất)** | Dễ hiểu. SM-2 bắt chấm điểm 0–5 cho mỗi thẻ, phiền trên điện thoại. |
| Chuyển tiến độ | Xuất/nhập ghi đè · Xuất/nhập có gộp · Tự đồng bộ | **Tự đồng bộ, bạn chốt** | Không phải nhớ chuyển file. |
| Nơi lưu bản đồng bộ | Supabase · Máy Mac + Tailscale · (Firebase, GitHub Gist đã loại sớm) | **Máy Mac + Tailscale, bạn chốt** | Dữ liệu chỉ nằm trên máy bạn, và hợp thói quen tối về mới mở máy Mac. Đánh đổi: chỉ đồng bộ được khi máy Mac thức. Tailscale cấp sẵn HTTPS, nên không phải cài chứng chỉ lên iPhone. |

## 5. Thiết kế

### 5.1 Bốn giai đoạn

| GĐ | Nội dung | Bạn thử bằng cách |
|---|---|---|
| **1** | Khung app, màn hình chính, "Học hôm nay" với dạng lật thẻ, Leitner, Luyện tập (lật thẻ), Cài đặt, nút loa, chế độ tối, **2 bộ đầu (30 từ)**. Dữ liệu tiến độ đã sẵn sàng để gộp (5.6) | Chạy trên máy Mac; mở thử trên iPhone qua Wi-Fi nhà |
| **2** | PWA (học offline, cài lên màn hình chính), xuất/nhập file kiểu **gộp**, cài đặt **Trình độ bắt đầu**, **đẩy lên GitHub Pages** (hỏi bạn trước), soạn **360 từ** đầu (vòng 1 của A1, A2, B1); sau đó các đợt nội dung đưa tổng lên **~1.080 từ (A1–B2)** | Cài lên iPhone thật, học ngoài đường |
| **3** | Trắc nghiệm 2 chiều, điền từ, nghe và gõ | Trên iPhone |
| **4** | **Đồng bộ qua máy Mac**: máy chủ Node, tự chạy khi đăng nhập, Tailscale, phần đồng bộ trong app | Học trên iPhone ban ngày, tối mở máy Mac thấy tiến độ đã khớp |

**Đồng bộ để sau cùng (đề xuất).** Từ GĐ2 đã có xuất/nhập kiểu gộp, nên học trên cả hai máy cũng không mất gì. Phần gộp (lõi của đồng bộ) có từ GĐ2, nên GĐ4 chỉ còn máy chủ và phần gửi/nhận. Bạn muốn có đồng bộ sớm hơn thì đổi chỗ GĐ3 và GĐ4 được.

Hết mỗi giai đoạn, mình dừng lại để bạn chạy thử.

### 5.2 Cấu trúc thư mục (đề xuất)

```
index.html
manifest.webmanifest        (GĐ2)
sw.js                       (GĐ2) service worker, nằm ở gốc
css/style.css
js/app.js                   khởi động, chuyển màn hình (theo #hash)
js/data.js                  tải và kiểm tra words.json
js/srs.js                   Leitner, chỉ gồm hàm thuần
js/dates.js                 ngày theo giờ máy, chuỗi ngày học
js/storage.js               đọc/ghi localStorage
js/merge.js                 (GĐ2) gộp hai bản tiến độ; hàm thuần, dùng chung cho app và máy chủ
js/transfer.js              (GĐ2) xuất/nhập file
js/sync.js                  (GĐ4) gửi/nhận với máy chủ đồng bộ
js/speech.js                phát âm
js/screens/home.js | study.js | practice.js | settings.js
js/exercises/flashcard.js   (GĐ1)
js/exercises/quiz.js | cloze.js | dictation.js   (GĐ3)
data/words.json
icons/                      (GĐ2) 180, 192, 512 px
server/sync-server.mjs      (GĐ4) máy chủ đồng bộ, Node thuần
server/install.sh           (GĐ4) cài và cập nhật máy chủ trên Mac
server/uninstall.sh         (GĐ4) gỡ máy chủ
tests/*.test.js             chạy bằng `node --test`
docs/design.md              tài liệu này
```

Thư mục `server/` nằm trong repo công khai nhưng không chứa bí mật hay địa chỉ máy nào. GitHub Pages có phát cả các file này ra ngoài, nhưng chúng chỉ là mã nguồn, không gây hại.

### 5.3 Dữ liệu từ vựng: `data/words.json`

```json
{
  "version": 1,
  "sets": [
    {
      "id": "a2-office",
      "name": "Văn phòng & công việc",
      "level": "A2",
      "words": [
        {
          "id": "a2-office-meeting",
          "word": "meeting",
          "ipa": "/ˈmiːtɪŋ/",
          "pos": "noun",
          "meaning": "cuộc họp",
          "example": "We have a meeting with the client at 10 a.m.",
          "exampleVi": "Chúng tôi có cuộc họp với khách hàng lúc 10 giờ sáng."
        }
      ]
    }
  ]
}
```

**Quy tắc**
- `id` của từ là duy nhất và **không bao giờ đổi**, vì tiến độ và đồng bộ gắn với `id`.
- Số "Bộ N" tính theo thứ tự sau khi app xếp bộ theo mức (xem bên dưới); các bộ cùng mức giữ thứ tự trong file. Tên hiển thị dạng `Bộ 3 · Ăn uống & nhà hàng (A2)`.
- `pos` lưu bằng mã tiếng Anh (`noun`, `verb`, `adjective`, `adverb`, `preposition`, `conjunction`, `pronoun`, `determiner`, `phrase`). App hiển thị tiếng Việt (danh từ, động từ…).
- `example` phải chứa đúng nguyên dạng `word` (không phân biệt hoa thường, nguyên từ), vì dạng điền từ ở GĐ3 cần điều này. Khi tải dữ liệu, app in cảnh báo ra console cho từ vi phạm.
- Phiên âm theo giọng Mỹ **(đề xuất)**. Mỗi từ chỉ xuất hiện một lần. Mỗi bộ khoảng 15 từ.
- Muốn thêm bộ, chép một khối `{ "id": …, "words": [...] }` vào cuối mảng `sets`.

**Khoảng 1.080 từ, 72 bộ, 4 mức từ người mới đến B2 (bạn chốt "khoảng 1.000 từ").**
- Một **vòng** gồm 8 bộ theo 8 chủ đề: Văn phòng & công việc; Họp & giao tiếp; Mua sắm & tiền bạc; Đi lại & du lịch; Ăn uống & nhà hàng; Nhà cửa & đời sống; Sức khỏe & thời gian; Tổng hợp. Mỗi vòng có 120 từ.
- Số vòng mỗi mức: **A1** 1 vòng (120 từ), **A2** 2 vòng (240), **B1** 3 vòng (360), **B2** 3 vòng (360).
- Mã bộ vòng 1: `a2-office`, `a2-meeting`, `a2-shopping`, `a2-travel`, `a2-food`, `a2-home`, `a2-health`, `a2-general`, và tương tự `a1-…`, `b1-…`, `b2-…`. Vòng 2 và 3 thêm hậu tố `-2`, `-3` vào cả mã và tên, ví dụ `b1-travel-3`, tên "Đi lại & du lịch 3".
- **Mức của từ:** theo danh sách Oxford 3000 chính thức (mức thấp nhất của từ), đã đối chiếu ngày 2026-12-09. Bộ mức nào chỉ chứa từ mức đó. Danh sách này chỉ dùng để đối chiếu, không đưa vào repo.
- **App xếp bộ theo mức** (A1 → A2 → B1 → B2). Các bộ cùng mức giữ thứ tự trong file, và "Bộ N" đánh số theo thứ tự đã xếp. Nhờ vậy bộ bạn tự thêm vào cuối file vẫn đứng đúng chỗ theo mức.
- **Soạn theo đợt:**
  - GĐ1 soạn `a2-office` và `a2-meeting`.
  - GĐ2 soạn vòng 1 của A1, A2 và B1 (360 từ đầu), để bạn học được từ A1 ngay khi cài app.
  - Phần còn lại soạn thành các đợt nội dung sau GĐ2, mỗi đợt một vòng (120 từ) và có rà soát riêng. App trên iPhone nhận từ mới qua thông báo "Có bản mới".
- Bạn nên xem lướt phiên âm, nghĩa và câu ví dụ.

**Lưu ý:** 1.080 từ, học 10–12 từ/ngày, đủ khoảng 3 tháng.

### 5.4 Ôn tập: hệ Leitner (đề xuất)

| Hộp | 1 | 2 | 3 | 4 | 5 | 6 = **đã thuộc** |
|---|---|---|---|---|---|---|
| Ôn lại sau | 1 ngày | 2 ngày | 4 ngày | 7 ngày | 14 ngày | 30 ngày |

- **Từ mới, lần đầu gặp:** "Đã nhớ" → hộp 2. "Chưa nhớ" → hộp 1.
- **Từ đang ôn:** "Đã nhớ" → lên 1 hộp (cao nhất là hộp 6). "Chưa nhớ" → về hộp 1, ôn lại ngày mai.
- **Trong một phiên:** chỉ **lần trả lời đầu tiên** mới quyết định lịch ôn. Thẻ "Chưa nhớ" được đưa xuống cuối hàng đợi và hiện lại cho tới khi bạn bấm "Đã nhớ"; các lần lặp này không đổi lịch.
- **Đến hạn:** ngày ôn rơi vào hôm nay hoặc trước đó. Bỏ học vài ngày thì từ quá hạn dồn lại, không bị phạt thêm.
- **"Đã thuộc":** số từ đang ở hộp 6.
- **Luyện tập không đổi lịch ôn (đề xuất).** Nếu có đổi, luyện một từ 5 lần liền là nó nhảy thẳng lên hộp 6.

### 5.5 "Học hôm nay"

1. Hàng đợi: các từ đến hạn trước (từ có hạn sớm hơn đứng trước; cùng hạn thì hộp thấp hơn đứng trước), sau đó tới từ mới.
2. Số từ mới = `số từ mới/ngày` (mặc định 10, chỉnh được 5–20) trừ số từ mới đã học hôm nay **trên mọi máy** (tính theo dữ liệu đã đồng bộ). Từ mới lấy theo thứ tự bộ đã xếp (5.3).
   - **Trình độ bắt đầu (bạn chốt):** từ mới chỉ lấy từ các bộ có mức bằng hoặc cao hơn trình độ này. Cài đặt dùng chung cho mọi máy, gồm A1/A2/B1/B2, mặc định **A1** (bạn muốn học lại từ đầu cho chắc).
   - Từ đã học vẫn được ôn đúng lịch, kể cả khi thấp hơn trình độ bắt đầu.
   - Các bộ thấp hơn vẫn luyện tập được trong "Luyện tập".
3. Lưu sau **mỗi** câu trả lời. Thoát giữa chừng không mất gì.
4. Hết phiên: hiện thống kê, có nút "Về trang chủ", và thử đồng bộ (GĐ4).
5. Hết việc trong ngày: hiện "Hôm nay xong rồi" kèm nút **"Học thêm 5 từ"** **(đề xuất)**.

**Chuỗi ngày học:** một ngày được tính khi bạn trả lời ít nhất 1 thẻ trong "Học hôm nay", trên máy nào cũng được. Chuỗi được tính lại từ lịch sử các ngày đã học. Hôm nay chưa học nhưng hôm qua có học thì chuỗi chưa đứt. **(đề xuất)**

**Ngày** tính theo giờ trên máy, qua 0h là sang ngày mới. **Không dùng** `toISOString()` để lấy ngày, vì hàm này trả ngày theo giờ UTC: ở Việt Nam (UTC+7), học trước 7h sáng sẽ bị tính là hôm qua.

### 5.6 Tiến độ trong localStorage

Từ GĐ1, dữ liệu đã được thiết kế để **gộp được**: mỗi từ có thời điểm học gần nhất, và số liệu theo ngày được tách riêng theo từng máy.

Khóa: `tuvung.v1`

```json
{
  "schema": 1,
  "deviceId": "d-7f3a91",
  "resetAt": null,
  "words": {
    "a2-office-meeting": {
      "box": 2, "due": "2026-12-10",
      "seen": 3, "wrong": 1,
      "firstDay": "2026-12-06",
      "lastAt": "2026-12-08T14:32:05.120+07:00"
    }
  },
  "days": {
    "2026-12-08": { "d-7f3a91": { "reviewed": 12, "new": 10 } }
  },
  "shared": { "newPerDay": 10, "startLevel": "A1", "updatedAt": "2026-12-01T09:00:00.000+07:00" },
  "local": {
    "theme": "auto", "voice": "en-US", "rate": 0.9, "autoSpeak": false,
    "syncUrl": null, "lastSyncAt": null, "lastExportAt": null
  }
}
```

- `deviceId`: mã ngẫu nhiên, tạo một lần cho mỗi máy.
- `days[ngày][máy]`: số liệu tách theo máy, để khi gộp không bị cộng trùng. Tổng của một ngày là tổng các máy.
- `shared`: cài đặt dùng chung cho mọi máy. `local`: cài đặt riêng từng máy, **không đồng bộ**, gồm cả địa chỉ máy chủ `syncUrl`.
- `resetAt`: thời điểm bấm "Xóa toàn bộ tiến độ". Khi gộp, các bản ghi cũ hơn mốc này bị bỏ, để máy khác không khôi phục lại tiến độ đã xóa.
- Từ chưa học thì không có trong `words`. Từ bị xóa khỏi `words.json` vẫn giữ trong tiến độ nhưng được bỏ qua.
- App gọi `navigator.storage.persist()` để xin iOS không tự xóa dữ liệu.

### 5.7 Quy tắc gộp (`js/merge.js`, dùng từ GĐ2)

Gộp bản A với bản B:
1. `resetAt`: lấy mốc muộn hơn.
2. **Từng từ:** lấy bản ghi có `lastAt` muộn hơn; nếu chỉ một bên có thì lấy bên đó. Bỏ bản ghi có `lastAt` sớm hơn `resetAt`.
3. **`days`:** hợp mọi ngày và mọi máy. Cùng ngày, cùng máy thì lấy số lớn hơn.
4. **`shared`:** lấy bản có `updatedAt` muộn hơn.
5. `local` và `deviceId`: giữ của máy đang chạy. Máy chủ không lưu `local`.

Tính chất bắt buộc: gộp 2 lần cho kết quả như gộp 1 lần, và gộp A với B cho kết quả như gộp B với A. Nhờ vậy đồng bộ lặp lại hay đồng bộ trễ đều an toàn. **Cùng một file `merge.js` được dùng ở cả app lẫn máy chủ**, nên không có hai cách gộp lệch nhau.

### 5.8 Màn hình

**Trang chủ**
```
┌───────────────────────────┐
│ Từ vựng TOEIC      ☁︎ ⚙︎   │   ← ☁︎ trạng thái đồng bộ (GĐ4)
│ ┌──────────┐ ┌──────────┐ │
│ │ 12 cần ôn│ │ 10 từ mới│ │
│ ├──────────┤ ├──────────┤ │
│ │🔥 5 ngày │ │48 đã thuộc│ │
│ └──────────┘ └──────────┘ │
│ [    ▶  HỌC HÔM NAY     ] │
│ Luyện tập                 │
│  Bộ 1 · Văn phòng (A2)    │
│        đã học 8/15  ▓▓▓░░ │
│  Bộ 2 · Họp & giao tiếp…  │
└───────────────────────────┘
```
"Đã học 8/15" là số từ của bộ đã từng gặp trong "Học hôm nay".

**Thẻ lật**
```
┌───────────────────────────┐
│ ✕               3 / 22    │
│ ┌───────────────────────┐ │
│ │      meeting       🔊 │ │   ← mặt trước: từ, phiên âm, từ loại
│ │     /ˈmiːtɪŋ/         │ │
│ │     danh từ           │ │
│ │  (chạm để lật)        │ │
│ └───────────────────────┘ │
│ [ Chưa nhớ ]  [ Đã nhớ ]  │   ← chỉ bấm được sau khi đã lật
└───────────────────────────┘
mặt sau: nghĩa · câu ví dụ (in đậm từ) 🔊 · nghĩa câu
```
- Chạm vào thẻ để lật (hiệu ứng lật 3D, tự tắt khi máy bật "giảm chuyển động"). Nút đánh giá chỉ bấm được sau khi lật.
- Có nút loa đọc **câu ví dụ** **(đề xuất)**. Trên máy tính: Space để lật, ← là Chưa nhớ, → là Đã nhớ **(đề xuất)**.

**Luyện tập:** chọn bộ → chọn dạng bài → học cả bộ theo thứ tự xáo trộn. Không đổi lịch ôn.

**Cài đặt:**
- Giao diện (Tự động/Sáng/Tối) · Giọng đọc (en-US/en-GB) · Tốc độ đọc (Chậm/Bình thường) · Số từ mới/ngày (5–20) · **Trình độ bắt đầu (A1/A2/B1/B2, mặc định A1)** · Tự đọc khi thẻ hiện (mặc định **tắt**).
- **Đồng bộ (GĐ4):**
  - Ô "Địa chỉ máy Mac", nhập **một lần trên mỗi máy**. Ví dụ `https://ten-may.tailxxxx.ts.net`.
  - Nút "Kiểm tra kết nối", nút "Đồng bộ ngay", thời điểm đồng bộ gần nhất.
- Xuất / Nhập file (GĐ2).
- Xóa toàn bộ tiến độ (xác nhận 2 lần).

### 5.9 Giao diện

- Ưu tiên điện thoại. Trên máy tính, nội dung rộng tối đa khoảng 480px và nằm giữa màn hình. Phong cách hình ảnh do mình thiết kế.
- Nút chính cao khoảng 52px (tối thiểu 44px). Nút đánh giá đặt ở nửa dưới màn hình, dễ bấm bằng ngón cái.
- Font hệ thống (`system-ui`), hiển thị tốt tiếng Việt.
- Màu sáng/tối dùng biến CSS. Một đoạn script nhỏ trong `<head>` áp chế độ màu trước khi trang hiện ra, để không bị chớp trắng.
- `viewport-fit=cover` và `env(safe-area-inset-*)` để tránh tai thỏ của iPhone. `touch-action: manipulation` để chạm 2 lần không bị phóng to. Ô nhập chữ cỡ ≥16px để iOS không tự phóng to.

### 5.10 Phát âm

- Dùng `speechSynthesis`. Chọn giọng đúng ngôn ngữ đã đặt; trên iOS ưu tiên Samantha (en-US) và Daniel (en-GB). Danh sách giọng có thể được nạp sau khi trang đã chạy, nên phải chờ thêm sự kiện `voiceschanged`.
- Giọng trên iPhone nằm sẵn trong máy, nên **đọc được cả khi offline**.
- iOS chỉ cho đọc sau khi người dùng đã chạm vào trang. Lần đọc đầu tiên luôn bắt đầu từ một lần chạm của bạn.
- Trình duyệt không hỗ trợ đọc thì ẩn nút loa.

### 5.11 Đồng bộ qua máy Mac + Tailscale (GĐ4)

**Nguyên tắc:** mỗi máy luôn tự lưu tiến độ của mình. Đồng bộ chỉ là **gộp** bản trên máy với bản trên máy Mac. Máy Mac tắt, đang ngủ, hay Tailscale chưa bật thì app vẫn học bình thường, chỉ hiện "Chưa kết nối được máy Mac" và thử lại ở lần sau.

```
iPhone (app) ──HTTPS, trong mạng Tailscale──► tailscale serve (trên Mac)
                                                  │ chuyển tiếp
Mac (trình duyệt, cũng là 1 máy học) ──────────►  ▼
                                          sync-server.mjs, chỉ nghe trên 127.0.0.1
                                                  │
                         ~/Library/Application Support/tuvung-sync/progress.json
```

**Máy chủ (`server/sync-server.mjs`)**
- Node thuần (`node:http`), không cài thư viện. **Chỉ nghe trên `127.0.0.1`** (ví dụ cổng 8787), nên các máy khác trong mạng Wi-Fi không vào được trực tiếp.
- `tailscale serve` đưa máy chủ này ra địa chỉ HTTPS `https://<tên-máy>.<tailnet>.ts.net`, và địa chỉ này **chỉ các máy trong mạng Tailscale của bạn** mới truy cập được.
- Các đường dẫn:
  - `GET /health`: trả về "ok", dùng cho nút "Kiểm tra kết nối".
  - `POST /sync`: nhận bản tiến độ của máy gửi lên, gộp với bản đang lưu (dùng `merge.js`), ghi lại, rồi trả bản đã gộp về. App gộp tiếp bản này vào máy mình, phòng khi bạn vừa học thêm trong lúc chờ.
- **Chỉ nhận yêu cầu từ đúng địa chỉ app** (kiểm tra header `Origin`, cho phép `https://<tên>.github.io` và `http://localhost:8000` khi làm thử), và chỉ nhận dữ liệu `application/json`. Mục đích: trang web lạ mở trên iPhone không gửi được dữ liệu vào máy chủ. Trả đủ các header CORS, xử lý yêu cầu kiểm tra trước `OPTIONS`, kèm `Access-Control-Allow-Private-Network: true` để Chrome không chặn.
- **Không có mật khẩu riêng (mình chọn):** chỉ thiết bị của bạn vào được mạng Tailscale, cộng với kiểm tra `Origin` là đủ. Như vậy trên iPhone bạn không phải gõ thêm khóa nào.
- **Ghi file an toàn:** ghi vào file tạm rồi đổi tên đè lên file chính, để mất điện giữa chừng không làm hỏng file. Mỗi ngày có đồng bộ thì giữ một bản sao `backups/progress-YYYY-MM-DD.json`, giữ 14 bản gần nhất.
- Từ chối dữ liệu sai định dạng hoặc quá 2 MB.

**Cài đặt trên máy Mac (`server/install.sh`; mình chỉ chạy khi bạn đồng ý)**
- Chép `sync-server.mjs` và `merge.js` vào `~/Library/Application Support/tuvung-sync/`. Như vậy máy chủ không phụ thuộc vào vị trí thư mục dự án; muốn cập nhật máy chủ thì chạy lại script.
- Tạo LaunchAgent `~/Library/LaunchAgents/com.tuvung.sync.plist` để máy chủ **tự chạy khi bạn đăng nhập** vào máy Mac và tự khởi động lại nếu bị dừng.
- In ra lệnh `tailscale serve --bg 8787` để bạn chạy một lần. Cấu hình này vẫn giữ sau khi khởi động lại máy. Bản Tailscale tải từ App Store không cài sẵn lệnh `tailscale` vào hệ thống, nên script tự tìm đường dẫn lệnh bên trong `/Applications/Tailscale.app`.
- LaunchAgent gọi Node bằng đường dẫn đầy đủ (`/usr/local/bin/node`), vì dịch vụ chạy nền không có sẵn PATH như Terminal.
- `server/uninstall.sh` gỡ sạch (dữ liệu tiến độ được giữ lại, trừ khi bạn chọn xóa).

**Phần bạn làm một lần (mình hướng dẫn từng bước)**
1. Tạo tài khoản Tailscale, cài Tailscale trên máy Mac và iPhone, đăng nhập cùng một tài khoản.
2. Trong trang quản lý Tailscale, bật MagicDNS và HTTPS Certificates.
3. **Đặt tên máy Mac trung tính** (không dùng họ tên thật), vì tên máy sẽ nằm trong chứng chỉ HTTPS, mà chứng chỉ thì được ghi vào sổ công khai.
4. Cho phép mình chạy `install.sh`, rồi tự chạy `tailscale serve --bg 8787`.
5. Trên mỗi máy, mở Cài đặt của app → Đồng bộ → dán địa chỉ máy Mac.
6. Để Tailscale trên iPhone luôn bật (tốn rất ít pin), hoặc bật lên trước khi đồng bộ.

**Khi nào đồng bộ:** mở app, xong một phiên học, rời app (chuyển app khác), có mạng trở lại, và khi bấm "Đồng bộ ngay". Các lần gần nhau trong vòng 5 giây được gộp làm một. Mỗi lần chờ phản hồi tối đa 5 giây.

**Trạng thái ☁︎:** đã đồng bộ / đang đồng bộ / không kết nối được máy Mac / lỗi. Không bao giờ chặn việc học.

**Một ngày điển hình:** ban ngày học trên iPhone (tiến độ lưu ngay trên máy). Tối về mở máy Mac rồi mở app trên iPhone, hai bên tự khớp. Sáng hôm sau mở app trước khi ra khỏi nhà (lúc máy Mac còn bật) là iPhone nhận được phần đã học trên máy Mac tối qua.

**Máy Mac ngủ:** cài đặt hiện tại (tự ngủ sau 1 phút) vẫn dùng được, vì lúc bạn đang dùng máy Mac thì nó thức. Muốn đồng bộ cả ban ngày thì có thể chỉnh để máy không ngủ khi cắm sạc. Việc này **tùy bạn**, không bắt buộc.

### 5.12 PWA, xuất/nhập file, GitHub Pages (GĐ2)

- **`manifest.webmanifest`:** tên "Từ vựng TOEIC", tên ngắn "Từ vựng", `start_url: "./"`, `display: standalone`, icon 192 và 512, thêm `apple-touch-icon` 180px.
- **Service worker:**
  - Sau lần mở đầu tiên có mạng, app chạy offline hoàn toàn (cả `words.json`).
  - Có bản mới thì bản đó xuất hiện sau 1–2 lần mở app có mạng, kèm thông báo "Có bản mới — chạm để tải lại".
  - **Không cache** yêu cầu tới máy chủ đồng bộ. Không đụng tới localStorage.
  - Tên cache có số phiên bản. Chi tiết chiến lược cache do người xây dựng quyết.
- **Xuất file:** `tien-do-tuvung-YYYY-MM-DD.json`. Trên iPhone ưu tiên `navigator.share({ files })` để hiện bảng chia sẻ (Lưu vào Tệp, AirDrop); nếu không được thì tải file xuống. Sau GĐ4, xuất file dùng để sao lưu thêm.
- **Nhập file:** chọn file `.json` → kiểm tra định dạng → hiện ngày xuất và số từ trong file → **gộp** với tiến độ hiện có (5.7).
- **Nhắc sao lưu:** nếu chưa cài đồng bộ và đã hơn 7 ngày chưa xuất file, trang chủ hiện một dòng nhắc nhẹ **(đề xuất)**.
- **Lưu ý cho bạn:** app cài trên màn hình chính lưu dữ liệu riêng, tách khỏi tab Safari. Luôn mở app từ biểu tượng.
- **Đẩy lên GitHub:** repo đề xuất `tu-vung-toeic`, công khai, bật Pages từ nhánh `main`. Bạn tự đăng nhập GitHub (cài `gh` rồi chạy `gh auth login`, hoặc tạo repo trên web). Mình hỏi bạn trước khi đẩy lần đầu.

### 5.13 Các dạng bài GĐ3 (phác thảo)

- **Trắc nghiệm:** chiều Anh → Việt và Việt → Anh, 4 đáp án. 3 đáp án nhiễu lấy cùng bộ, ưu tiên cùng từ loại.
- **Điền từ:** câu ví dụ để trống `____`, có nghĩa tiếng Việt của câu làm gợi ý.
- **Nghe và gõ:** app đọc, bạn gõ lại. Không phân biệt hoa thường, bỏ qua khoảng trắng thừa.
- **Còn mở, sẽ quyết ở GĐ3:** dạng điền từ trả lời bằng cách gõ hay chọn đáp án; các dạng này có vào "Học hôm nay" và có tính vào lịch ôn không.

## 6. Chạy và kiểm thử

- **Trên máy Mac:** trong thư mục dự án chạy `python3 -m http.server 8000`, rồi mở `http://localhost:8000`.
- **Trên iPhone qua Wi-Fi nhà (GĐ1):** mở `http://<tên-máy>.local:8000`. Lúc này chưa có PWA.
- **Test tự động (`node --test`):**
  - `srs.js`: lên/xuống hộp, từ mới, giới hạn từ mới cộng trên mọi máy.
  - `dates.js`: chuỗi ngày (đứt, chưa đứt, qua nửa đêm), ngày theo giờ máy.
  - `merge.js`: từ nào cũng lấy bản mới hơn, `resetAt`, `days` theo máy, gộp 2 lần như 1 lần, đổi thứ tự không đổi kết quả.
  - `sync-server.mjs`: chạy máy chủ trên cổng ngẫu nhiên với thư mục tạm, kiểm tra `/health`, `/sync` có gộp, từ chối `Origin` lạ, từ chối dữ liệu sai định dạng hoặc quá lớn, ghi file an toàn, giữ đúng 14 bản sao.
- **Giao diện:** khung hình điện thoại 375×812, chế độ sáng và tối.
- **Đồng bộ (GĐ4):** thử với hai trình duyệt, khi máy chủ đang tắt, khi xóa tiến độ ở một bên; sau đó thử thật trên iPhone qua Tailscale.

## 7. Để người xây dựng tự quyết

Màu sắc, kiểu chữ, hiệu ứng; chiến lược cache chi tiết; số cổng của máy chủ; cách tổ chức code bên trong các module; icon.

## 8. Những quyết định mình tự đưa ra, bạn nên xem

1. Leitner 6 hộp, ôn lại sau 1/2/4/7/14/30 ngày; hộp 6 là "đã thuộc".
2. Từ mới bấm "Đã nhớ" ngay lần đầu thì vào thẳng hộp 2.
3. Thẻ "Chưa nhớ" hiện lại trong cùng phiên; chỉ lần trả lời đầu tiên tính vào lịch.
4. Luyện tập không đổi lịch ôn và không tính vào chuỗi ngày.
5. Mặc định 10 từ mới/ngày (chỉnh được 5–20), giới hạn tính chung mọi máy; có nút "Học thêm 5 từ".
6. Chuỗi ngày được tính khi trả lời ít nhất 1 thẻ trong "Học hôm nay".
7. Phiên âm giọng Mỹ; giọng đọc mặc định en-US; tự đọc mặc định tắt.
8. **Máy chủ không đặt mật khẩu riêng**, chỉ dựa vào mạng Tailscale và kiểm tra địa chỉ app.
9. **Bản đồng bộ lưu ở `~/Library/Application Support/tuvung-sync/`**, giữ 14 bản sao theo ngày.
10. **Địa chỉ máy Mac nhập trong Cài đặt của từng máy**, không đưa vào repo công khai.
11. Đồng bộ làm ở GĐ4, sau các dạng bài; từ GĐ2 đã có xuất/nhập kiểu gộp.
12. Cài đặt giao diện và giọng đọc riêng từng máy; số từ mới/ngày dùng chung.
13. Có nút loa đọc câu ví dụ; có phím tắt trên máy tính.
14. Tên app "Từ vựng TOEIC"; tên repo `tu-vung-toeic`.
15. Chia ~1.080 từ thành A1 120 · A2 240 · B1 360 · B2 360 (bạn chốt "khoảng 1.000 từ" và cài đặt "Trình độ bắt đầu"; cách chia là của mình).
16. App xếp bộ theo mức rồi mới theo thứ tự trong file; "Bộ N" đánh số theo thứ tự đã xếp.
17. Trình độ bắt đầu mặc định A1, vì bạn muốn học lại từ đầu; muốn bỏ qua phần dễ thì chọn A2/B1/B2 trong Cài đặt.
