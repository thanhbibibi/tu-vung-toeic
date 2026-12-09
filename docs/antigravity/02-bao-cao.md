# Báo cáo 02 — Sửa 4 từ A2 vòng 2 + 8 bộ B1 vòng 2 (120 từ)

- **Nhánh**: `noi-dung-a2-vong-2` (chưa push)
- **Các tệp thay đổi**: `data/words.json`, `tests/data.test.js`, `sw.js` (chỉ dòng `VERSION`), `docs/antigravity/02-bao-cao.md` (báo cáo cũ `docs/antigravity/01-bao-cao.md` đã được commit ở `bf908bc`)
- **Quy trình test-first**: Đã thêm test `real words.json: round-2 B1 sets exist with 15 words each` vào `tests/data.test.js`, chạy `npm test` xác nhận fail (`missing set b1-office-2`), sau đó mới sửa 4 từ A2 vòng 2 và soạn 8 bộ B1 vòng 2.

---

## 1. 4 từ thay thế trong A2 vòng 2 (cũ → mới)

| Bộ | Từ cũ | Từ mới | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|---|
| `a2-food-2` | `biscuit` (`a2-food-2-biscuit`) | `traditional` (`a2-food-2-traditional`) | `/trəˈdɪʃənl/` | adjective | truyền thống; cổ truyền |
| `a2-food-2` | `pub` (`a2-food-2-pub`) | `feed` (`a2-food-2-feed`) | `/fiːd/` | verb | phục vụ bữa ăn cho; cung cấp thức ăn cho; cho ăn |
| `a2-health-2` | `since` (`a2-health-2-since`) | `care` (`a2-health-2-care`) | `/ker/` | noun | dịch vụ chăm sóc; sự chăm sóc |
| `a2-health-2` | `yet` (`a2-health-2-yet`) | `everyday` (`a2-health-2-everyday`) | `/ˈevrideɪ/` | adjective | hằng ngày; thường nhật |

---

## 2. Danh sách 120 từ B1 vòng 2 theo bộ

Thống kê từ loại trong 120 từ B1 vòng 2: **64 danh từ, 25 động từ, 25 tính từ, 6 trạng từ** (0 giới từ, 0 liên từ).

### 2.1. `b1-office-2` — Văn phòng & công việc 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `assignment` | `/əˈsaɪnmənt/` | noun | nhiệm vụ được giao; công việc phân công |
| 2 | `duty` | `/ˈduːti/` | noun | nhiệm vụ; bổn phận |
| 3 | `shift` | `/ʃɪft/` | noun | ca làm việc |
| 4 | `marketing` | `/ˈmɑːrkɪtɪŋ/` | noun | hoạt động tiếp thị; ngành marketing |
| 5 | `production` | `/prəˈdʌkʃn/` | noun | sản lượng; hoạt động sản xuất |
| 6 | `operation` | `/ˌɑːpəˈreɪʃn/` | noun | hoạt động vận hành; sự vận hành |
| 7 | `security` | `/səˈkjʊrəti/` | noun | an ninh; bảo mật |
| 8 | `software` | `/ˈsɔːftwer/` | noun | phần mềm |
| 9 | `keyboard` | `/ˈkiːbɔːrd/` | noun | bàn phím |
| 10 | `effort` | `/ˈefərt/` | noun | nỗ lực; sự cố gắng |
| 11 | `scan` | `/skæn/` | verb | quét (tài liệu, mã vạch) |
| 12 | `quit` | `/kwɪt/` | verb | nghỉ việc; thôi việc |
| 13 | `experienced` | `/ɪkˈspɪriənst/` | adjective | có kinh nghiệm; lành nghề |
| 14 | `technical` | `/ˈteknɪkl/` | adjective | thuộc kỹ thuật; chuyên môn |
| 15 | `official` | `/əˈfɪʃl/` | adjective | chính thức |

### 2.2. `b1-meeting-2` — Họp & giao tiếp 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `reference` | `/ˈrefrəns/` | noun | tài liệu tham khảo; người giới thiệu |
| 2 | `diagram` | `/ˈdaɪəɡræm/` | noun | sơ đồ; biểu đồ |
| 3 | `channel` | `/ˈtʃænl/` | noun | kênh (liên lạc, truyền thông) |
| 4 | `impression` | `/ɪmˈpreʃn/` | noun | ấn tượng |
| 5 | `doubt` | `/daʊt/` | noun | sự nghi ngờ; sự phân vân |
| 6 | `advise` | `/ədˈvaɪz/` | verb | tư vấn; khuyên |
| 7 | `indicate` | `/ˈɪndɪkeɪt/` | verb | cho thấy; chỉ ra |
| 8 | `reject` | `/rɪˈdʒekt/` | verb | bác bỏ; từ chối |
| 9 | `admit` | `/ədˈmɪt/` | verb | thừa nhận; công nhận |
| 10 | `warn` | `/wɔːrn/` | verb | báo trước; cảnh báo |
| 11 | `highlight` | `/ˈhaɪlaɪt/` | verb | nhấn mạnh; làm nổi bật |
| 12 | `translate` | `/trænzˈleɪt/` | verb | dịch; biên dịch |
| 13 | `confident` | `/ˈkɑːnfɪdənt/` | adjective | tự tin; chắc chắn |
| 14 | `written` | `/ˈrɪtn/` | adjective | bằng văn bản; viết sẵn |
| 15 | `directly` | `/dəˈrektli/` | adverb | trực tiếp; thẳng |

### 2.3. `b1-shopping-2` — Mua sắm & tiền bạc 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `consumer` | `/kənˈsuːmər/` | noun | người tiêu dùng |
| 2 | `competitor` | `/kəmˈpetɪtər/` | noun | đối thủ cạnh tranh |
| 3 | `mall` | `/mɔːl/` | noun | trung tâm thương mại |
| 4 | `campaign` | `/kæmˈpeɪn/` | noun | chiến dịch (quảng cáo, bán hàng) |
| 5 | `value` | `/ˈvæljuː/` | noun | giá trị |
| 6 | `range` | `/reɪndʒ/` | noun | dòng, loạt (sản phẩm); phạm vi |
| 7 | `label` | `/ˈleɪbl/` | noun | nhãn mác; tem sản phẩm |
| 8 | `supply` | `/səˈplaɪ/` | noun | lượng hàng dự trữ; nguồn cung |
| 9 | `loss` | `/lɔːs/` | noun | khoản lỗ; tổn thất |
| 10 | `invest` | `/ɪnˈvest/` | verb | đầu tư |
| 11 | `expand` | `/ɪkˈspænd/` | verb | mở rộng (kinh doanh, cửa hàng) |
| 12 | `import` | `/ɪmˈpɔːrt/` | verb | nhập khẩu |
| 13 | `financial` | `/faɪˈnænʃl/` | adjective | thuộc tài chính |
| 14 | `valuable` | `/ˈvæljuəbl/` | adjective | có giá trị; đáng giá |
| 15 | `commercial` | `/kəˈmɜːrʃl/` | adjective | thuộc thương mại; kinh doanh |

### 2.4. `b1-travel-2` — Đi lại & du lịch 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `port` | `/pɔːrt/` | noun | cảng; bến cảng |
| 2 | `path` | `/pæθ/` | noun | lối đi; đường đi bộ |
| 3 | `spot` | `/spɑːt/` | noun | địa điểm; chỗ (đỗ xe, ngắm cảnh) |
| 4 | `sight` | `/saɪt/` | noun | cảnh đẹp; tầm nhìn |
| 5 | `statue` | `/ˈstætʃuː/` | noun | bức tượng |
| 6 | `stadium` | `/ˈsteɪdiəm/` | noun | sân vận động |
| 7 | `fuel` | `/ˈfjuːəl/` | noun | nhiên liệu; xăng dầu |
| 8 | `captain` | `/ˈkæptɪn/` | noun | cơ trưởng; thuyền trưởng |
| 9 | `safety` | `/ˈseɪfti/` | noun | sự an toàn |
| 10 | `leisure` | `/ˈliːʒər/` | noun | giải trí; thời gian rảnh rỗi |
| 11 | `host` | `/hoʊst/` | verb | đăng cai; tổ chức (sự kiện) |
| 12 | `hurry` | `/ˈhɜːri/` | verb | vội vã; đi nhanh lên |
| 13 | `central` | `/ˈsentrəl/` | adjective | ở trung tâm; trung tâm |
| 14 | `cultural` | `/ˈkʌltʃərəl/` | adjective | thuộc văn hóa |
| 15 | `worldwide` | `/ˌwɜːrldˈwaɪd/` | adverb | trên toàn thế giới |

### 2.5. `b1-food-2` — Ăn uống & nhà hàng 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `pot` | `/pɑːt/` | noun | bình (trà, cà phê); cái nồi |
| 2 | `container` | `/kənˈteɪnər/` | noun | hộp đựng; đồ chứa (thức ăn) |
| 3 | `grain` | `/ɡreɪn/` | noun | hạt ngũ cốc; ngũ cốc |
| 4 | `seed` | `/siːd/` | noun | hạt (mè, hướng dương); hạt giống |
| 5 | `powder` | `/ˈpaʊdər/` | noun | bột (gia vị, ca cao) |
| 6 | `liquid` | `/ˈlɪkwɪd/` | noun | chất lỏng |
| 7 | `leaf` | `/liːf/` | noun | lá (rau thơm, lá trà) |
| 8 | `layer` | `/ˈleɪər/` | noun | lớp (bánh, nguyên liệu) |
| 9 | `occasion` | `/əˈkeɪʒn/` | noun | dịp (đặc biệt); buổi tiệc |
| 10 | `combine` | `/kəmˈbaɪn/` | verb | kết hợp; trộn chung |
| 11 | `spread` | `/spred/` | verb | phết (bơ, mứt); dàn đều |
| 12 | `waste` | `/weɪst/` | verb | lãng phí (thức ăn) |
| 13 | `smooth` | `/smuːð/` | adjective | mịn; sánh mịn |
| 14 | `fancy` | `/ˈfænsi/` | adjective | sang trọng; cầu kỳ |
| 15 | `generous` | `/ˈdʒenərəs/` | adjective | đầy đặn (khẩu phần); hào phóng |

### 2.6. `b1-home-2` — Nhà cửa & đời sống 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `fence` | `/fens/` | noun | hàng rào |
| 2 | `frame` | `/freɪm/` | noun | khung (ảnh, cửa sổ) |
| 3 | `battery` | `/ˈbætəri/` | noun | pin |
| 4 | `bell` | `/bel/` | noun | chuông (cửa) |
| 5 | `dust` | `/dʌst/` | noun | bụi |
| 6 | `mess` | `/mes/` | noun | sự bừa bộn; đống lộn xộn |
| 7 | `cloth` | `/klɔːθ/` | noun | khăn lau; mảnh vải |
| 8 | `soil` | `/sɔɪl/` | noun | đất trồng |
| 9 | `hang` | `/hæŋ/` | verb | treo (tranh, quần áo) |
| 10 | `fold` | `/foʊld/` | verb | gấp (quần áo, khăn) |
| 11 | `measure` | `/ˈmeʒər/` | verb | đo; đo đạc |
| 12 | `private` | `/ˈpraɪvət/` | adjective | riêng tư; cá nhân |
| 13 | `peaceful` | `/ˈpiːsfl/` | adjective | yên bình; yên tĩnh |
| 14 | `indoor` | `/ˈɪndɔːr/` | adjective | trong nhà |
| 15 | `solid` | `/ˈsɑːlɪd/` | adjective | chắc chắn; đặc, nguyên khối |

### 2.7. `b1-health-2` — Sức khỏe & thời gian 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `muscle` | `/ˈmʌsl/` | noun | cơ bắp |
| 2 | `chest` | `/tʃest/` | noun | ngực; lồng ngực |
| 3 | `strength` | `/streŋθ/` | noun | sức mạnh; thể lực |
| 4 | `balance` | `/ˈbæləns/` | noun | sự cân bằng |
| 5 | `mood` | `/muːd/` | noun | tâm trạng |
| 6 | `pressure` | `/ˈpreʃər/` | noun | huyết áp; áp lực |
| 7 | `risk` | `/rɪsk/` | noun | nguy cơ; rủi ro |
| 8 | `painful` | `/ˈpeɪnfl/` | adjective | đau; gây đau đớn |
| 9 | `calm` | `/kɑːm/` | adjective | bình tĩnh; thư thái |
| 10 | `relaxed` | `/rɪˈlækst/` | adjective | thư giãn; thoải mái |
| 11 | `decade` | `/ˈdekeɪd/` | noun | thập kỷ (mười năm) |
| 12 | `latest` | `/ˈleɪtɪst/` | adjective | mới nhất; gần đây nhất |
| 13 | `continuous` | `/kənˈtɪnjuəs/` | adjective | liên tục; không ngắt quãng |
| 14 | `rarely` | `/ˈrerli/` | adverb | hiếm khi; ít khi |
| 15 | `originally` | `/əˈrɪdʒənəli/` | adverb | ban đầu; lúc đầu |

### 2.8. `b1-general-2` — Tổng hợp 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `impact` | `/ˈɪmpækt/` | noun | tác động; ảnh hưởng |
| 2 | `resource` | `/ˈriːsɔːrs/` | noun | nguồn tài liệu; nguồn lực |
| 3 | `category` | `/ˈkætəɡɔːri/` | noun | danh mục; hạng mục |
| 4 | `trend` | `/trend/` | noun | xu hướng |
| 5 | `version` | `/ˈvɜːrʒn/` | noun | phiên bản |
| 6 | `occur` | `/əˈkɜːr/` | verb | xảy ra; diễn ra |
| 7 | `prove` | `/pruːv/` | verb | chứng minh |
| 8 | `intend` | `/ɪnˈtend/` | verb | dự định; có ý định |
| 9 | `represent` | `/ˌreprɪˈzent/` | verb | đại diện cho; thể hiện |
| 10 | `tend` | `/tend/` | verb | có xu hướng; thường |
| 11 | `complex` | `/kəmˈpleks/` | adjective | phức tạp |
| 12 | `practical` | `/ˈpræktɪkl/` | adjective | thực tế; thiết thực |
| 13 | `familiar` | `/fəˈmɪliər/` | adjective | nắm rõ; quen thuộc |
| 14 | `generally` | `/ˈdʒenrəli/` | adverb | nhìn chung; nói chung |
| 15 | `slightly` | `/ˈslaɪtli/` | adverb | hơi; một chút |

---

## 3. Kết quả 3 lệnh kiểm tra

### 3.1. Kiểm tra trình độ Oxford 3000
```text
$ node ~/Documents/tu-vung-toeic-cong-cu/check-levels.mjs data/words.json
# a2-food-2 (A2, 15 words): {"A2":15}
# a2-health-2 (A2, 15 words): {"A2":15}
# b1-office-2 (B1, 15 words): {"B1":15}
# b1-meeting-2 (B1, 15 words): {"B1":15}
# b1-shopping-2 (B1, 15 words): {"B1":15}
# b1-travel-2 (B1, 15 words): {"B1":15}
# b1-food-2 (B1, 15 words): {"B1":15}
# b1-home-2 (B1, 15 words): {"B1":15}
# b1-health-2 (B1, 15 words): {"B1":15}
# b1-general-2 (B1, 15 words): {"B1":15}
# total 600 words, 0 mismatches
```

### 3.2. Cập nhật phiên bản service worker
```text
$ npm run bump
VERSION f9c528780d58 → ca7730593d20
```

### 3.3. Chạy toàn bộ bộ test
```text
$ npm test
ℹ tests 117
ℹ suites 0
ℹ pass 117
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

---

## 4. Các từ ít chắc nhất (cần rà soát thêm)

### Phiên âm Mỹ có nhiều biến thể
- **`leisure` (`/ˈliːʒər/`)**: Đây là dạng chuẩn Anh-Mỹ phổ biến nhất (khác Anh-Anh `/ˈleʒər/`). Sinh viên Việt hay quen giọng Anh nên dễ ngạc nhiên, nhưng khớp giọng Mỹ trên iPhone.
- **`complex` (`/kəmˈpleks/`)**: Với tính từ, OALD Mỹ chấp nhận cả `/kəmˈpleks/` (nhấn âm 2) lẫn `/ˈkɑːmpleks/` (nhấn âm 1, nhất là khi đứng trước danh từ như trong ví dụ `complex rules`). Cần nghe thử giọng TTS iPhone xem khớp nhấn âm 1 hay âm 2.
- **`resource` (`/ˈriːsɔːrs/`)**: Dạng chính ở Mỹ nhấn âm 1, nhưng `/rɪˈsɔːrs/` (nhấn âm 2) cũng rất phổ biến.
- **`import` (`/ɪmˈpɔːrt/`)**: Trong bộ này dùng làm **động từ** nên nhấn âm 2 (`/ɪmˈpɔːrt/`); dễ bị nhầm với dạng danh từ nhấn âm 1 (`/ˈɪmpɔːrt/`).
- **`translate` (`/trænzˈleɪt/`)**: OALD Mỹ ghi `/trænzˈleɪt/`, cũng có biến thể `/trænsˈleɪt/`.
- **`directly` (`/dəˈrektli/`)**: Chọn `/də-/` để đồng bộ với `direction` và `director` trong file; biến thể `/daɪˈrektli/` cũng rất phổ biến ở Mỹ.
- **`strength` (`/streŋθ/`)**: Một số từ điển Mỹ ghi thêm âm chèn `/k/` thành `/streŋkθ/`.
- **`financial` (`/faɪˈnænʃl/`)**: Biến thể khác ở Mỹ là `/fəˈnænʃl/`.
- **`reference` (`/ˈrefrəns/`)**, **`generally` (`/ˈdʒenrəli/`)**, **`battery` (`/ˈbætəri/`)**: Đều có biến thể rút gọn/đầy đủ 2–3 âm tiết ở Mỹ (`ˈrefərəns`, `ˈdʒenərəli`, `ˈbætri`).

### Nghĩa & câu ví dụ
- **`a2-food-2-feed`**: Câu ví dụ dùng ngữ cảnh tiệc/catering (`One large catering platter can easily feed twelve meeting guests.`) rất sát TOEIC, tuy nhiên nghĩa phổ biến nhất người học mới hay nhớ trước là *cho ăn* (trẻ em/thú cưng).
- **`b1-food-2-grain` & `b1-food-2-seed`**: Dùng trong cụm danh từ ghép (`whole grain wheat`, `sesame seed oil`) để giữ đúng dạng số ít nguyên mẫu của từ và tự nhiên trong ngữ cảnh nấu ăn/nhà hàng.
- **`b1-general-2-resource`**: Dùng nghĩa `nguồn tài liệu` trong ví dụ (`The company library is a helpful resource for new employees.`) — rất gần gũi với sinh viên, dù trong TOEIC kinh doanh còn hay gặp nghĩa `nguồn lực` (`human resources`).
