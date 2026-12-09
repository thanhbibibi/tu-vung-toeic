# Báo cáo 03 — Sửa câu `muscle` + 8 bộ B1 vòng 3 (120 từ)

- **Nhánh**: `noi-dung-a2-vong-2` (chưa push)
- **Các tệp thay đổi**: `data/words.json`, `tests/data.test.js`, `sw.js` (chỉ dòng `VERSION`), `docs/antigravity/03-bao-cao.md`
- **Quy trình test-first**: Đã thêm test `real words.json: round-3 B1 sets exist with 15 words each` vào `tests/data.test.js`, chạy `npm test` xác nhận fail (`missing set b1-office-3`), sau đó mới sửa câu `b1-health-2-muscle` và soạn 8 bộ B1 vòng 3.

---

## 1. Câu ví dụ mới cho `b1-health-2-muscle`

- **ID giữ nguyên**: `b1-health-2-muscle`
- **Cũ**:
  - `example`: `Light stretching after running helps prevent sore muscle pain tomorrow.`
  - `exampleVi`: `Giãn cơ nhẹ sau khi chạy bộ giúp tránh đau mỏi cơ bắp vào ngày mai.`
- **Mới**:
  - `example`: `Light stretching after running helps every muscle recover faster.`
  - `exampleVi`: `Giãn cơ nhẹ sau khi chạy bộ giúp mọi cơ bắp hồi phục nhanh hơn.`

---

## 2. Danh sách 120 từ B1 vòng 3 theo bộ

Thống kê từ loại trong 120 từ B1 vòng 3: **62 danh từ, 28 động từ, 25 tính từ, 5 trạng từ** (0 giới từ, 0 liên từ).

### 2.1. `b1-office-3` — Văn phòng & công việc 3 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `analysis` | `/əˈnæləsɪs/` | noun | bản phân tích; sự phân tích |
| 2 | `authority` | `/əˈθɔːrəti/` | noun | thẩm quyền; quyền hạn |
| 3 | `challenge` | `/ˈtʃælɪndʒ/` | noun | thách thức; thử thách |
| 4 | `development` | `/dɪˈveləpmənt/` | noun | sự phát triển |
| 5 | `employment` | `/ɪmˈplɔɪmənt/` | noun | việc làm; sự tuyển dụng |
| 6 | `function` | `/ˈfʌŋkʃn/` | noun | chức năng; nhiệm vụ |
| 7 | `profession` | `/prəˈfeʃn/` | noun | nghề nghiệp; ngành chuyên môn |
| 8 | `technique` | `/tekˈniːk/` | noun | phương pháp; kỹ thuật |
| 9 | `editor` | `/ˈedɪtər/` | noun | biên tập viên |
| 10 | `click` | `/klɪk/` | verb | nhấp chuột; bấm chọn |
| 11 | `concentrate` | `/ˈkɑːnsntreɪt/` | verb | tập trung |
| 12 | `revise` | `/rɪˈvaɪz/` | verb | chỉnh sửa; rà soát lại |
| 13 | `graduate` | `/ˈɡrædʒueɪt/` | verb | tốt nghiệp |
| 14 | `advanced` | `/ədˈvænst/` | adjective | nâng cao; tiên tiến |
| 15 | `leading` | `/ˈliːdɪŋ/` | adjective | hàng đầu; dẫn đầu |

### 2.2. `b1-meeting-3` — Họp & giao tiếp 3 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `announcement` | `/əˈnaʊnsmənt/` | noun | thông báo; lời công bố |
| 2 | `complaint` | `/kəmˈpleɪnt/` | noun | đơn khiếu nại; lời phàn nàn |
| 3 | `recommendation` | `/ˌrekəmenˈdeɪʃn/` | noun | lời đề xuất; thư giới thiệu |
| 4 | `headline` | `/ˈhedlaɪn/` | noun | tiêu đề (báo chí, bản tin) |
| 5 | `theme` | `/θiːm/` | noun | chủ đề |
| 6 | `reaction` | `/riˈækʃn/` | noun | phản ứng |
| 7 | `attitude` | `/ˈætɪtuːd/` | noun | thái độ |
| 8 | `claim` | `/kleɪm/` | verb | khẳng định; tuyên bố |
| 9 | `convince` | `/kənˈvɪns/` | verb | thuyết phục |
| 10 | `define` | `/dɪˈfaɪn/` | verb | xác định rõ; định nghĩa |
| 11 | `ignore` | `/ɪɡˈnɔːr/` | verb | bỏ qua; phớt lờ |
| 12 | `quote` | `/kwoʊt/` | verb | báo giá; trích dẫn |
| 13 | `honest` | `/ˈɑːnɪst/` | adjective | thẳng thắn; trung thực |
| 14 | `impressive` | `/ɪmˈpresɪv/` | adjective | ấn tượng; gây ấn tượng mạnh |
| 15 | `personally` | `/ˈpɜːrsənəli/` | adverb | đích thân; cá nhân |

### 2.3. `b1-shopping-3` — Mua sắm & tiền bạc 3 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `economy` | `/ɪˈkɑːnəmi/` | noun | nền kinh tế |
| 2 | `trade` | `/treɪd/` | noun | thương mại; hoạt động buôn bán |
| 3 | `growth` | `/ɡroʊθ/` | noun | sự tăng trưởng; mức tăng trưởng |
| 4 | `percentage` | `/pərˈsentɪdʒ/` | noun | tỷ lệ phần trăm |
| 5 | `spending` | `/ˈspendɪŋ/` | noun | sự chi tiêu; khoản chi tiêu |
| 6 | `limit` | `/ˈlɪmɪt/` | noun | hạn mức; giới hạn |
| 7 | `collection` | `/kəˈlekʃn/` | noun | bộ sưu tập |
| 8 | `luxury` | `/ˈlʌkʃəri/` | noun | hàng cao cấp; sự sang trọng |
| 9 | `leather` | `/ˈleðər/` | noun | da thuộc; chất liệu da |
| 10 | `cotton` | `/ˈkɑːtn/` | noun | vải bông; sợi cotton |
| 11 | `export` | `/ɪkˈspɔːrt/` | verb | xuất khẩu |
| 12 | `donate` | `/ˈdoʊneɪt/` | verb | quyên góp; ủng hộ |
| 13 | `weigh` | `/weɪ/` | verb | cân; cân nặng |
| 14 | `medium` | `/ˈmiːdiəm/` | adjective | cỡ vừa; trung bình |
| 15 | `total` | `/ˈtoʊtl/` | adjective | tổng cộng; toàn bộ |

### 2.4. `b1-travel-3` — Đi lại & du lịch 3 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `location` | `/loʊˈkeɪʃn/` | noun | vị trí; địa điểm |
| 2 | `custom` | `/ˈkʌstəm/` | noun | phong tục; tập quán |
| 3 | `campus` | `/ˈkæmpəs/` | noun | khuôn viên (trường học, công ty) |
| 4 | `tent` | `/tent/` | noun | cái lều |
| 5 | `sand` | `/sænd/` | noun | cát; bãi cát |
| 6 | `signal` | `/ˈsɪɡnəl/` | noun | tín hiệu (điện thoại, giao thông) |
| 7 | `helicopter` | `/ˈhelɪkɑːptər/` | noun | máy bay trực thăng |
| 8 | `wing` | `/wɪŋ/` | noun | cánh (máy bay); khu nhà phụ |
| 9 | `block` | `/blɑːk/` | verb | chặn; làm tắc nghẽn |
| 10 | `escape` | `/ɪˈskeɪp/` | verb | tránh xa; thoát khỏi |
| 11 | `global` | `/ˈɡloʊbl/` | adjective | toàn cầu |
| 12 | `native` | `/ˈneɪtɪv/` | adjective | bản địa; bản xứ |
| 13 | `outdoor` | `/ˈaʊtdɔːr/` | adjective | ngoài trời |
| 14 | `northern` | `/ˈnɔːrðərn/` | adjective | ở phía bắc; miền bắc |
| 15 | `ahead` | `/əˈhed/` | adverb | trước (thời hạn); phía trước |

### 2.5. `b1-food-3` — Ăn uống & nhà hàng 3 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `bite` | `/baɪt/` | noun | miếng ăn; miếng cắn |
| 2 | `roll` | `/roʊl/` | noun | bánh mì cuộn nhỏ; bánh cuộn |
| 3 | `shell` | `/ʃel/` | noun | vỏ (trứng, tôm, cua, hạt) |
| 4 | `mixture` | `/ˈmɪkstʃər/` | noun | hỗn hợp (nguyên liệu) |
| 5 | `content` | `/ˈkɑːntent/` | noun | hàm lượng; thành phần bên trong |
| 6 | `celebration` | `/ˌselɪˈbreɪʃn/` | noun | tiệc mừng; buổi lễ kỷ niệm |
| 7 | `pleasure` | `/ˈpleʒər/` | noun | niềm vui; sự hài lòng |
| 8 | `standard` | `/ˈstændərd/` | noun | tiêu chuẩn; mức chuẩn |
| 9 | `consume` | `/kənˈsuːm/` | verb | tiêu thụ; ăn uống |
| 10 | `freeze` | `/friːz/` | verb | bảo quản đông; đông lạnh |
| 11 | `press` | `/pres/` | verb | ép (nước trái cây, dầu) |
| 12 | `treat` | `/triːt/` | verb | chiêu đãi; mời (ăn uống) |
| 13 | `pleasant` | `/ˈpleznt/` | adjective | dễ chịu; ấm cúng |
| 14 | `prepared` | `/prɪˈperd/` | adjective | chế biến sẵn; chuẩn bị sẵn |
| 15 | `sharp` | `/ʃɑːrp/` | adjective | sắc (dao); đậm vị |

### 2.6. `b1-home-3` — Nhà cửa & đời sống 3 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `dirt` | `/dɜːrt/` | noun | bụi bẩn; vết bẩn |
| 2 | `iron` | `/ˈaɪərn/` | noun | bàn là; bàn ủi |
| 3 | `nail` | `/neɪl/` | noun | cái đinh |
| 4 | `string` | `/strɪŋ/` | noun | dây buộc; sợi dây |
| 5 | `surface` | `/ˈsɜːrfɪs/` | noun | bề mặt |
| 6 | `edge` | `/edʒ/` | noun | mép; cạnh |
| 7 | `length` | `/leŋθ/` | noun | chiều dài |
| 8 | `flood` | `/flʌd/` | noun | sự ngập lụt; lũ lụt |
| 9 | `relative` | `/ˈrelətɪv/` | noun | họ hàng; người thân |
| 10 | `lay` | `/leɪ/` | verb | lát (sàn, gạch); đặt |
| 11 | `stick` | `/stɪk/` | verb | dán; bị kẹt |
| 12 | `bend` | `/bend/` | verb | gập (gối, người); cúi xuống; uốn cong |
| 13 | `old-fashioned` | `/ˌoʊld ˈfæʃnd/` | adjective | kiểu cũ; cổ điển |
| 14 | `tight` | `/taɪt/` | adjective | chặt; chật hẹp |
| 15 | `shiny` | `/ˈʃaɪni/` | adjective | sáng bóng; bóng loáng |

### 2.7. `b1-health-3` — Sức khỏe & thời gian 3 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `lip` | `/lɪp/` | noun | môi |
| 2 | `tongue` | `/tʌŋ/` | noun | lưỡi |
| 3 | `toe` | `/toʊ/` | noun | ngón chân |
| 4 | `emotion` | `/ɪˈmoʊʃn/` | noun | cảm xúc |
| 5 | `injure` | `/ˈɪndʒər/` | verb | làm bị thương; gây chấn thương |
| 6 | `survive` | `/sərˈvaɪv/` | verb | vượt qua; sống sót |
| 7 | `pale` | `/peɪl/` | adjective | xanh xao; nhợt nhạt |
| 8 | `gentle` | `/ˈdʒentl/` | adjective | nhẹ nhàng; dịu nhẹ |
| 9 | `cheerful` | `/ˈtʃɪrfl/` | adjective | tươi tắn; vui vẻ |
| 10 | `upset` | `/ʌpˈset/` | adjective | khó chịu (dạ dày); buồn bã |
| 11 | `childhood` | `/ˈtʃaɪldhʊd/` | noun | thời thơ ấu |
| 12 | `generation` | `/ˌdʒenəˈreɪʃn/` | noun | thế hệ |
| 13 | `immediate` | `/ɪˈmiːdiət/` | adjective | ngay lập tức; tức thời |
| 14 | `sudden` | `/ˈsʌdn/` | adjective | đột ngột; bất ngờ |
| 15 | `regularly` | `/ˈreɡjələrli/` | adverb | đều đặn; thường xuyên |

### 2.8. `b1-general-3` — Tổng hợp 3 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `basis` | `/ˈbeɪsɪs/` | noun | nền tảng; cơ sở |
| 2 | `consequence` | `/ˈkɑːnsəkwens/` | noun | hậu quả; kết quả |
| 3 | `element` | `/ˈelɪmənt/` | noun | yếu tố; thành phần |
| 4 | `influence` | `/ˈɪnfluəns/` | noun | sự ảnh hưởng; tác động |
| 5 | `reality` | `/riˈæləti/` | noun | thực tế; hiện thực |
| 6 | `determine` | `/dɪˈtɜːrmɪn/` | verb | xác định; quyết định |
| 7 | `reflect` | `/rɪˈflekt/` | verb | phản ánh; thể hiện |
| 8 | `lack` | `/læk/` | verb | thiếu |
| 9 | `release` | `/rɪˈliːs/` | verb | phát hành; công bố |
| 10 | `gather` | `/ˈɡæðər/` | verb | thu thập; tập hợp |
| 11 | `basic` | `/ˈbeɪsɪk/` | adjective | cơ bản |
| 12 | `obvious` | `/ˈɑːbviəs/` | adjective | rõ ràng; hiển nhiên |
| 13 | `sensible` | `/ˈsensəbl/` | adjective | hợp lý; sáng suốt |
| 14 | `properly` | `/ˈprɑːpərli/` | adverb | đúng cách; cẩn thận |
| 15 | `fairly` | `/ˈferli/` | adverb | khá; tương đối |

---

## 3. Kết quả 3 lệnh kiểm tra

### 3.1. Kiểm tra trình độ Oxford 3000
```text
$ node ~/Documents/tu-vung-toeic-cong-cu/check-levels.mjs data/words.json
# b1-office-3 (B1, 15 words): {"B1":15}
# b1-meeting-3 (B1, 15 words): {"B1":15}
# b1-shopping-3 (B1, 15 words): {"B1":15}
# b1-travel-3 (B1, 15 words): {"B1":15}
# b1-food-3 (B1, 15 words): {"B1":15}
# b1-home-3 (B1, 15 words): {"B1":15}
# b1-health-3 (B1, 15 words): {"B1":15}
# b1-general-3 (B1, 15 words): {"B1":15}
# total 720 words, 0 mismatches
```

### 3.2. Cập nhật phiên bản service worker
```text
$ npm run bump
VERSION ca7730593d20 → 952708611058
```

### 3.3. Chạy toàn bộ bộ test
```text
$ npm test
ℹ tests 118
ℹ suites 0
ℹ pass 118
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

---

## 4. Các từ ít chắc nhất (cần rà soát thêm)

### Phiên âm Mỹ (khác theo từ loại hoặc có biến thể vùng miền)
- **`graduate` (`/ˈɡrædʒueɪt/`)**: Trong bộ này là **động từ** (*tốt nghiệp*) nên đọc `/ˈɡrædʒueɪt/`; dễ nhầm với dạng danh từ `/ˈɡrædʒuət/` (*sinh viên tốt nghiệp*).
- **`export` (`/ɪkˈspɔːrt/`)**: Dùng làm **động từ** nên nhấn âm 2 (`/ɪkˈspɔːrt/`), khác danh từ nhấn âm 1 (`/ˈekspɔːrt/`).
- **`content` (`/ˈkɑːntent/`)**: Dùng làm **danh từ** (*hàm lượng*) nên nhấn âm 1 (`/ˈkɑːntent/`), khác tính từ `/kənˈtent/` (*hài lòng*).
- **`upset` (`/ʌpˈset/`)**: Ghi theo từ điển OALD Mỹ `/ʌpˈset/`; tuy nhiên khi đứng trước danh từ trong cụm `an upset stomach`, người Mỹ thường chuyển trọng âm lên âm 1 thành `/ˈʌpset/`.
- **`luxury` (`/ˈlʌkʃəri/`)**: Dạng chính ở Mỹ, nhưng `/ˈlʌɡʒəri/` cũng rất phổ biến.
- **`donate` (`/ˈdoʊneɪt/`)**: Dạng Mỹ phổ biến nhất nhấn âm 1 (`/ˈdoʊneɪt/`), cũng có biến thể nhấn âm 2 (`/doʊˈneɪt/`).
- **`length` (`/leŋθ/`)**: Tương tự `strength`, nhiều người Mỹ phát âm thêm âm chèn `/k/` thành `/leŋkθ/`.
- **`consequence` (`/ˈkɑːnsəkwens/`)**: OALD Mỹ ghi âm cuối `/-kwens/` hoặc `/-kwəns/`.

### Nghĩa & câu ví dụ
- **`b1-food-3-roll` & `b1-food-3-shell`**: Dùng cụm danh từ ghép tự nhiên (`bread roll`, `egg shell`) để giữ nguyên dạng số ít bắt buộc.
- **`b1-home-3-bend`**: Ví dụ dùng cụm `bend your knees` (*khuỵu đầu gối*) nên đã đưa `gập (gối, người)` lên đầu nghĩa.
- **`b1-health-3-emotion`**: Dùng dạng danh từ số ít không đếm được (`human emotion`) để giữ đúng nguyên mẫu `emotion` một cách tự nhiên.
