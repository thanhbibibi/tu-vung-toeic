# Báo cáo 01 — 8 bộ A2 vòng 2 (120 từ)

- **Nhánh**: `noi-dung-a2-vong-2` (chưa push)
- **Commit**: `5ccda95` — `content: thêm 8 bộ A2 vòng 2 (120 từ)`
- **Các tệp đã sửa trong commit**: `data/words.json`, `tests/data.test.js`, `sw.js` (chỉ dòng `VERSION`)
- **Quy trình test-first**: Đã thêm test `real words.json: round-2 A2 sets exist with 15 words each` trong `tests/data.test.js`, chạy `npm test` thấy fail (`missing set a2-office-2`), sau đó mới soạn và thêm 8 bộ vào cuối `data/words.json`.

---

## 1. Danh sách 120 từ theo bộ

### 1.1. `a2-office-2` — Văn phòng & công việc 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `assistant` | `/əˈsɪstənt/` | noun | trợ lý; nhân viên phụ tá |
| 2 | `director` | `/dəˈrektər/` | noun | giám đốc; người điều hành |
| 3 | `employer` | `/ɪmˈplɔɪər/` | noun | chủ sử dụng lao động; nhà tuyển dụng |
| 4 | `position` | `/pəˈzɪʃn/` | noun | vị trí (công việc); chức vụ |
| 5 | `training` | `/ˈtreɪnɪŋ/` | noun | khóa đào tạo; sự tập huấn |
| 6 | `process` | `/ˈprɑːses/` | noun | quy trình; quá trình |
| 7 | `progress` | `/ˈprɑːɡres/` | noun | tiến độ; sự tiến bộ |
| 8 | `factory` | `/ˈfæktəri/` | noun | nhà máy; xưởng sản xuất |
| 9 | `organization` | `/ˌɔːrɡənəˈzeɪʃn/` | noun | tổ chức; doanh nghiệp |
| 10 | `laptop` | `/ˈlæptɑːp/` | noun | máy tính xách tay |
| 11 | `data` | `/ˈdeɪtə/` | noun | dữ liệu; số liệu |
| 12 | `print` | `/prɪnt/` | verb | in (tài liệu) |
| 13 | `manage` | `/ˈmænɪdʒ/` | verb | quản lý; điều hành |
| 14 | `develop` | `/dɪˈveləp/` | verb | phát triển; xây dựng |
| 15 | `successful` | `/səkˈsesfl/` | adjective | thành công; đạt kết quả tốt |

### 1.2. `a2-meeting-2` — Họp & giao tiếp 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `audience` | `/ˈɔːdiəns/` | noun | khán giả; người nghe |
| 2 | `speech` | `/spiːtʃ/` | noun | bài phát biểu; lời phát biểu |
| 3 | `survey` | `/ˈsɜːrveɪ/` | noun | cuộc khảo sát; bảng khảo sát |
| 4 | `attention` | `/əˈtenʃn/` | noun | sự chú ý; sự quan tâm |
| 5 | `permission` | `/pərˈmɪʃn/` | noun | sự cho phép; giấy phép |
| 6 | `mail` | `/meɪl/` | noun | đường bưu điện; thư từ; bưu phẩm |
| 7 | `accept` | `/əkˈsept/` | verb | chấp nhận; đồng ý nhận |
| 8 | `refuse` | `/rɪˈfjuːz/` | verb | từ chối; khước từ |
| 9 | `respond` | `/rɪˈspɑːnd/` | verb | phản hồi; trả lời |
| 10 | `greet` | `/ɡriːt/` | verb | chào đón; chào hỏi |
| 11 | `express` | `/ɪkˈspres/` | verb | bày tỏ; diễn đạt |
| 12 | `promise` | `/ˈprɑːmɪs/` | verb | hứa; cam kết |
| 13 | `connect` | `/kəˈnekt/` | verb | nối máy; kết nối |
| 14 | `formal` | `/ˈfɔːrml/` | adjective | chính thức; trang trọng |
| 15 | `polite` | `/pəˈlaɪt/` | adjective | lịch sự; nhã nhặn |

### 1.3. `a2-shopping-2` — Mua sắm & tiền bạc 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `store` | `/stɔːr/` | noun | cửa hàng; tiệm bán lẻ |
| 2 | `advertisement` | `/ˌædvərˈtaɪzmənt/` | noun | mẫu quảng cáo; bài quảng cáo |
| 3 | `gift` | `/ɡɪft/` | noun | món quà; quà tặng |
| 4 | `size` | `/saɪz/` | noun | kích cỡ; cỡ (quần áo, giày dép) |
| 5 | `quantity` | `/ˈkwɑːntəti/` | noun | số lượng |
| 6 | `rate` | `/reɪt/` | noun | mức giá; cước phí; tỷ lệ |
| 7 | `material` | `/məˈtɪriəl/` | noun | chất liệu; nguyên vật liệu |
| 8 | `clothing` | `/ˈkloʊðɪŋ/` | noun | quần áo; trang phục |
| 9 | `option` | `/ˈɑːpʃn/` | noun | lựa chọn; phương án |
| 10 | `borrow` | `/ˈbɑːroʊ/` | verb | vay; mượn |
| 11 | `collect` | `/kəˈlekt/` | verb | đến lấy (hàng); thu gom |
| 12 | `produce` | `/prəˈduːs/` | verb | sản xuất; chế tạo |
| 13 | `raise` | `/reɪz/` | verb | tăng (giá, mức); nâng lên |
| 14 | `low` | `/loʊ/` | adjective | thấp; rẻ |
| 15 | `included` | `/ɪnˈkluːdɪd/` | adjective | đã bao gồm; được tính kèm |

### 1.4. `a2-travel-2` — Đi lại & du lịch 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `vehicle` | `/ˈviːəkl/` | noun | phương tiện giao thông; xe cộ |
| 2 | `railway` | `/ˈreɪlweɪ/` | noun | đường sắt; tuyến tàu hỏa |
| 3 | `seat` | `/siːt/` | noun | chỗ ngồi; ghế ngồi |
| 4 | `pilot` | `/ˈpaɪlət/` | noun | phi công |
| 5 | `bridge` | `/brɪdʒ/` | noun | cây cầu |
| 6 | `corner` | `/ˈkɔːrnər/` | noun | góc đường; góc phố |
| 7 | `gallery` | `/ˈɡæləri/` | noun | phòng trưng bày; triển lãm nghệ thuật |
| 8 | `view` | `/vjuː/` | noun | tầm nhìn; quang cảnh |
| 9 | `coast` | `/koʊst/` | noun | bờ biển; vùng duyên hải |
| 10 | `tourism` | `/ˈtʊrɪzəm/` | noun | ngành du lịch; hoạt động du lịch |
| 11 | `cross` | `/krɔːs/` | verb | băng qua; đi qua |
| 12 | `reach` | `/riːtʃ/` | verb | đến nơi; tới được |
| 13 | `enter` | `/ˈentər/` | verb | bước vào; đi vào |
| 14 | `international` | `/ˌɪntərˈnæʃənl/` | adjective | quốc tế |
| 15 | `foreign` | `/ˈfɔːrən/` | adjective | nước ngoài; ngoại quốc |

### 1.5. `a2-food-2` — Ăn uống & nhà hàng 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `fork` | `/fɔːrk/` | noun | cái nĩa; dĩa ăn |
| 2 | `knife` | `/naɪf/` | noun | con dao (ăn, làm bếp) |
| 3 | `spoon` | `/spuːn/` | noun | cái thìa; cái muỗng |
| 4 | `oven` | `/ˈʌvn/` | noun | lò nướng |
| 5 | `bean` | `/biːn/` | noun | hạt đậu; hạt cà phê |
| 6 | `lemon` | `/ˈlemən/` | noun | quả chanh vàng |
| 7 | `nut` | `/nʌt/` | noun | các loại hạt (hạnh nhân, đậu phộng...) |
| 8 | `jam` | `/dʒæm/` | noun | mứt trái cây |
| 9 | `chip` | `/tʃɪp/` | noun | mẩu nhỏ (sô-cô-la); lát khoai tây chiên |
| 10 | `biscuit` | `/ˈbɪskɪt/` | noun | bánh mì nướng nhỏ (kiểu Mỹ); bánh quy |
| 11 | `pub` | `/pʌb/` | noun | quán ăn bình dân (kiểu Anh); quán rượu |
| 12 | `sweet` | `/swiːt/` | adjective | ngọt; có vị ngọt |
| 13 | `heat` | `/hiːt/` | verb | hâm nóng; đun nóng |
| 14 | `burn` | `/bɜːrn/` | verb | làm cháy (thức ăn); bị bỏng |
| 15 | `contain` | `/kənˈteɪn/` | verb | chứa; có thành phần |

### 1.6. `a2-home-2` — Nhà cửa & đời sống 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `hall` | `/hɔːl/` | noun | hành lang; tiền sảnh |
| 2 | `mirror` | `/ˈmɪrər/` | noun | cái gương |
| 3 | `lamp` | `/læmp/` | noun | đèn bàn; đèn ngủ |
| 4 | `towel` | `/ˈtaʊəl/` | noun | khăn tắm; khăn lau |
| 5 | `soap` | `/soʊp/` | noun | xà phòng |
| 6 | `bin` | `/bɪn/` | noun | thùng rác; thùng chứa |
| 7 | `tool` | `/tuːl/` | noun | dụng cụ; đồ nghề |
| 8 | `wood` | `/wʊd/` | noun | gỗ |
| 9 | `fix` | `/fɪks/` | verb | sửa chữa; khắc phục |
| 10 | `shut` | `/ʃʌt/` | verb | đóng (cửa, cửa sổ) |
| 11 | `knock` | `/nɑːk/` | verb | gõ (cửa) |
| 12 | `comfortable` | `/ˈkʌmfərtəbl/` | adjective | thoải mái; êm ái |
| 13 | `tidy` | `/ˈtaɪdi/` | adjective | gọn gàng; ngăn nắp |
| 14 | `broken` | `/ˈbroʊkən/` | adjective | bị hỏng; bị vỡ |
| 15 | `bright` | `/braɪt/` | adjective | sáng sủa; nhiều ánh sáng |

### 1.7. `a2-health-2` — Sức khỏe & thời gian 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `illness` | `/ˈɪlnəs/` | noun | bệnh tật; cơn ốm |
| 2 | `injury` | `/ˈɪndʒəri/` | noun | chấn thương; vết thương |
| 3 | `temperature` | `/ˈtemprətʃər/` | noun | thân nhiệt; nhiệt độ |
| 4 | `stomach` | `/ˈstʌmək/` | noun | dạ dày; bụng |
| 5 | `heart` | `/hɑːrt/` | noun | tim; trái tim |
| 6 | `weight` | `/weɪt/` | noun | cân nặng; trọng lượng |
| 7 | `energy` | `/ˈenərdʒi/` | noun | năng lượng; sức lực |
| 8 | `physical` | `/ˈfɪzɪkl/` | adjective | thuộc thể chất; thể lực |
| 9 | `active` | `/ˈæktɪv/` | adjective | năng động; tích cực vận động |
| 10 | `prevent` | `/prɪˈvent/` | verb | phòng ngừa; ngăn chặn |
| 11 | `season` | `/ˈsiːzn/` | noun | mùa (trong năm); mùa vụ |
| 12 | `normally` | `/ˈnɔːrməli/` | adverb | thông thường; thường lệ |
| 13 | `finally` | `/ˈfaɪnəli/` | adverb | cuối cùng; sau cùng |
| 14 | `since` | `/sɪns/` | preposition | kể từ; từ khi |
| 15 | `yet` | `/jet/` | adverb | (vẫn) chưa; cho đến nay |

### 1.8. `a2-general-2` — Tổng hợp 2 (15 từ)

| # | Từ | Phiên âm Mỹ | Từ loại | Nghĩa |
|---|---|---|---|---|
| 1 | `except` | `/ɪkˈsept/` | preposition | ngoại trừ; trừ ra |
| 2 | `among` | `/əˈmʌŋ/` | preposition | trong số; giữa (nhiều người, vật) |
| 3 | `almost` | `/ˈɔːlmoʊst/` | adverb | gần như; hầu như |
| 4 | `actually` | `/ˈæktʃuəli/` | adverb | thực ra; trên thực tế |
| 5 | `certainly` | `/ˈsɜːrtnli/` | adverb | chắc chắn; tất nhiên |
| 6 | `specific` | `/spəˈsɪfɪk/` | adjective | cụ thể; rõ ràng |
| 7 | `likely` | `/ˈlaɪkli/` | adjective | có khả năng; nhiều khả năng |
| 8 | `allow` | `/əˈlaʊ/` | verb | cho phép |
| 9 | `consider` | `/kənˈsɪdər/` | verb | cân nhắc; xem xét |
| 10 | `depend` | `/dɪˈpend/` | verb | phụ thuộc; tùy thuộc |
| 11 | `continue` | `/kənˈtɪnjuː/` | verb | tiếp tục |
| 12 | `affect` | `/əˈfekt/` | verb | ảnh hưởng; tác động đến |
| 13 | `advantage` | `/ədˈvæntɪdʒ/` | noun | lợi thế; ưu điểm |
| 14 | `condition` | `/kənˈdɪʃn/` | noun | tình trạng; điều kiện |
| 15 | `purpose` | `/ˈpɜːrpəs/` | noun | mục đích; mục tiêu |

---

## 2. Kết quả 3 lệnh kiểm tra

### 2.1. Kiểm tra trình độ Oxford 3000
```text
$ node ~/Documents/tu-vung-toeic-cong-cu/check-levels.mjs data/words.json
# a2-office-2 (A2, 15 words): {"A2":15}
# a2-meeting-2 (A2, 15 words): {"A2":15}
# a2-shopping-2 (A2, 15 words): {"A2":15}
# a2-travel-2 (A2, 15 words): {"A2":15}
# a2-food-2 (A2, 15 words): {"A2":15}
# a2-home-2 (A2, 15 words): {"A2":15}
# a2-health-2 (A2, 15 words): {"A2":15}
# a2-general-2 (A2, 15 words): {"A2":15}
# total 480 words, 0 mismatches
```

### 2.2. Cập nhật phiên bản service worker
```text
$ npm run bump
VERSION 3009c83097fc → f9c528780d58
```

### 2.3. Chạy toàn bộ bộ test
```text
$ npm test
ℹ tests 116
ℹ suites 0
ℹ pass 116
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

---

## 3. Các từ ít chắc nhất (cần rà soát kỹ hơn)

### Phiên âm Mỹ (có nhiều biến thể được chấp nhận)
- **`advertisement` (`/ˌædvərˈtaɪzmənt/`)**: Dạng Mỹ phổ biến nhất nhấn âm 3, nhưng người Mỹ cũng có biến thể `/ədˈvɜːrtɪsmənt/`. Cần kiểm tra giọng TTS trên iPhone có khớp nhấn âm này không.
- **`director` (`/dəˈrektər/`)**: Chọn `/də-/` để đồng bộ với `direction` (`/dəˈrekʃn/`) đã có sẵn trong file; tiếng Anh-Mỹ cũng rất hay đọc `/daɪˈrektər/`.
- **`data` (`/ˈdeɪtə/`)**: Dạng chính ở Mỹ, nhưng `/ˈdætə/` cũng khá phổ biến.
- **`vehicle` (`/ˈviːəkl/`)**: Chuẩn từ điển OALD Mỹ (âm `/h/` câm), tuy nhiên nhiều người Mỹ vẫn phát âm `/ˈviːhɪkl/`.
- **`comfortable` (`/ˈkʌmfərtəbl/`)**: Ghi dạng đầy đủ theo OALD Mỹ cho dễ nhìn; trong giao tiếp nhanh người Mỹ thường nuốt âm thành 3 âm tiết `/ˈkʌmftərbl/` hoặc `/ˈkʌmftəbl/`.
- **`temperature` (`/ˈtemprətʃər/`)**: Ghi dạng 3 âm tiết phổ biến nhất theo OALD Mỹ (biến thể 4 âm tiết là `/ˈtempərətʃər/`).
- **`factory` (`/ˈfæktəri/`)**: Ghi 3 âm tiết rõ ràng cho người học Việt (OALD Mỹ cũng chấp nhận dạng 2 âm tiết `/ˈfæktri/`).
- **`tourism` (`/ˈtʊrɪzəm/`)**: OALD Mỹ ghi `/ˈtʊrɪzəm/`, một số giọng Mỹ đọc gần `/ˈtɔːrɪzəm/`.
- **`borrow` (`/ˈbɑːroʊ/`)** và **`foreign` (`/ˈfɔːrən/`)**: Nguyên âm đầu dao động giữa `/ɑː/` và `/ɔː/` tùy vùng ở Mỹ; đã bám theo cách ghi của OALD Mỹ.

### Nghĩa và câu ví dụ (sắc thái Anh-Mỹ / Anh-Anh)
- **`biscuit` (`a2-food-2-biscuit`)**: Nghĩa tiếng Anh-Mỹ (*bánh mì nướng nhỏ ăn kèm bơ/súp*) khác với nghĩa quen thuộc hơn ở Việt Nam theo Anh-Anh (*bánh quy*). Câu ví dụ (`Each soup order comes with a warm biscuit and butter.`) đang đi theo nghĩa Mỹ; nên cân nhắc xem người học TOEIC Việt Nam có thích nghĩa *bánh quy* đứng trước hay không.
- **`chip` (`a2-food-2-chip`)**: Vì quy tắc yêu cầu giữ nguyên dạng số ít `chip`, câu ví dụ chọn cụm `chocolate chip muffin` (*mẩu nhỏ sô-cô-la*) thay vì nghĩa *khoai tây chiên* (thường dùng số nhiều `chips`). Tuy đúng ngữ pháp và tự nhiên ở tiệm bánh, đây là điểm đáng rà lại nếu muốn ưu tiên nghĩa *lát khoai tây chiên*.
- **`pub` (`a2-food-2-pub`)**: Mang sắc thái Anh-Anh nhiều hơn (Mỹ ít dùng hơn *bar*), nhưng rất hay xuất hiện trong phần nghe giọng Anh/Úc của TOEIC. Câu ví dụ đã đưa vào bối cảnh ăn trưa lành mạnh (`a quiet pub near the station`) để tránh nhấn vào đồ uống có cồn.
- **`bin` (`a2-home-2-bin`)**: Dùng cụm `recycling bin` vốn tự nhiên ở cả Mỹ lẫn Anh, nhưng nghĩa độc lập *thùng rác* phổ biến hơn ở Anh (Mỹ hay gọi *trash can*).
- **`mail` (`a2-meeting-2-mail`)**: Trong câu ví dụ (`arrive in the mail`), `mail` thiên về *đường bưu điện* hơn là *thư từ* nói chung nên đã đảo `đường bưu điện` lên đầu.
