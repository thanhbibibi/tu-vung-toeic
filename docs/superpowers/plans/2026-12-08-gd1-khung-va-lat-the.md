# Giai đoạn 1 — Khung app và dạng lật thẻ: Kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Làm một app flashcard chạy được trên máy tính và trên iPhone qua Wi-Fi nhà, gồm: màn hình chính có 4 số liệu, "Học hôm nay" bằng thẻ lật theo hệ Leitner, Luyện tập, Cài đặt, nút loa, chế độ tối, 30 từ đầu tiên.

**Architecture:** Trang tĩnh, ES modules, không có bước build. Phần tính toán (ngày, Leitner, hàng đợi phiên học, dữ liệu, tiến độ) nằm trong các module thuần và có test bằng `node --test`. Phần giao diện gồm mỗi màn hình một module, có hàm `render(root, ctx)`, chuyển màn hình bằng `#hash`. Tiến độ lưu trong localStorage theo đúng cấu trúc ở mục 5.6 của thiết kế, để các giai đoạn sau gộp và đồng bộ được.

**Tech Stack:** HTML, CSS, JavaScript (ES2022 modules), Web Speech API, localStorage. Test bằng Node 26 (`node:test`, `node:assert/strict`). Không dùng thư viện nào.

**Spec:** `docs/design.md` (bản 3, đã duyệt 2026-12-08)

## Global Constraints

- HTML + CSS + JS thuần, ES modules, **không bước build, không thư viện**. `package.json` chỉ dùng cho `npm test`, không có dependency.
- **Mọi đường dẫn là đường dẫn tương đối** (`./js/app.js`, `./data/words.json`), vì GĐ2 chạy dưới `https://<tên>.github.io/<repo>/`.
- Giao diện tiếng Việt, xưng "bạn"; nút bấm cao ≥ 44px (nút chính khoảng 52px); có chế độ tối; ưu tiên khung 375×812; trên máy tính nội dung rộng tối đa 480px.
- Khóa localStorage là `tuvung.v1`, cấu trúc theo thiết kế mục 5.6 (`schema`, `deviceId`, `resetAt`, `words`, `days[ngày][máy]`, `shared`, `local`).
- Ngày dạng `YYYY-MM-DD` theo **giờ trên máy**. Không dùng `toISOString()` để lấy ngày. Dấu thời gian `lastAt` là ISO kèm múi giờ máy, ví dụ `2026-12-08T14:32:05.120+07:00`.
- Leitner: hộp 1–6, ôn lại sau `[1, 2, 4, 7, 14, 30]` ngày; hộp 6 = "đã thuộc". Từ mới mà "Đã nhớ" thì vào hộp 2, "Chưa nhớ" thì vào hộp 1.
- Số từ mới/ngày mặc định 10, chỉnh được 5–20; tính chung cho mọi máy (cộng `days[hôm nay][*].new`).
- Luyện tập không đổi lịch ôn và không tính vào chuỗi ngày.
- Tự đọc khi thẻ hiện: mặc định **tắt**. Giọng mặc định `en-US`, tốc độ `0.9`.
- Không đẩy code lên đâu cả. Chỉ commit trong repo git cục bộ.

## Review Focus

1. **localStorage hỏng hoặc không ghi được** (JSON lỗi, Safari báo đầy bộ nhớ): app vẫn mở được. Dữ liệu hỏng được cất sang khóa `tuvung.v1.corrupt-<thời điểm>`, app bắt đầu với tiến độ trống và báo cho bạn biết, không hiện trang trắng. Có test ở Task 3.
2. **Phiên học kéo qua nửa đêm:** câu trả lời sau 0h được tính cho ngày mới, cả `days` lẫn `due`. Có test ở Task 3.
3. **Hết từ mới và không còn từ đến hạn:** trang "Học hôm nay" hiện "Hôm nay xong rồi". Nút "Học thêm 5 từ" chỉ hiện khi còn từ chưa học. Có test ở Task 2 (`buildQueue`).
4. **`words.json` thay đổi khi đã có tiến độ** (từ bị xóa, bộ mới được thêm): số liệu bỏ qua những từ không còn trong file, từ mới xuất hiện đúng. Có test ở Task 2 (`computeStats`).
5. **Chạm nhanh 2 lần vào "Đã nhớ":** chỉ tính 1 lần, không nhảy qua thẻ kế. Có test ở Task 2 (`Session`). Ngoài ra, giao diện khóa nút đánh giá cho tới khi thẻ mới được lật.

---

### Task 1: Khung dự án và `dates.js`

**Files:**
- Create: `package.json`, `.gitignore`, `js/dates.js`
- Test: `tests/dates.test.js`

**Interfaces:**
- Produces:
  - `todayKey(now: Date = new Date()): string`, ngày `YYYY-MM-DD` theo giờ máy
  - `addDays(day: string, n: number): string`
  - `nowStamp(now: Date = new Date()): string`, ISO kèm múi giờ máy (`+07:00`)
  - `computeStreak(studied: Set<string>, today: string): number`

- [ ] **Step 1:** Chạy `git init -b main`. Tạo `package.json`: `{"name":"tu-vung-toeic","private":true,"type":"module","scripts":{"test":"TZ=Asia/Ho_Chi_Minh node --test"}}`. Tạo `.gitignore` gồm `.DS_Store` và `node_modules/`.
- [ ] **Step 2: Viết test lỗi** `tests/dates.test.js`:
  - `todayKey(new Date('2026-12-07T23:30:00Z')) === '2026-12-08'` (lúc đó ở VN là 06:30 sáng; `toISOString` sẽ ra ngày 07, sai)
  - `todayKey(new Date(2026, 11, 8, 0, 5)) === '2026-12-08'`
  - `addDays('2026-12-30', 3) === '2027-01-02'`, `addDays('2027-03-01', -1) === '2027-02-28'`
  - `nowStamp(new Date('2026-12-08T07:32:05.120Z')) === '2026-12-08T14:32:05.120+07:00'`
  - `computeStreak(new Set(['2026-12-06','2026-12-07','2026-12-08']), '2026-12-08') === 3`
  - `computeStreak(new Set(['2026-12-06','2026-12-07']), '2026-12-08') === 2` (hôm nay chưa học, chuỗi chưa đứt)
  - `computeStreak(new Set(['2026-12-05','2026-12-06']), '2026-12-08') === 0` (đã đứt)
  - `computeStreak(new Set(), '2026-12-08') === 0`
- [ ] **Step 3:** Chạy `npm test`. Kỳ vọng: FAIL vì chưa có module.
- [ ] **Step 4:** Viết `js/dates.js`. Dùng `getFullYear/getMonth/getDate`. `addDays` dựng ngày lúc 12:00 trưa giờ máy rồi cộng ngày, để không bị lệch do giờ mùa hè. `nowStamp` tự ghép phần chênh lệch múi giờ từ `getTimezoneOffset()`.
- [ ] **Step 5:** Chạy `npm test`. Kỳ vọng: PASS.
- [ ] **Step 6:** Commit `feat: khung dự án và tiện ích ngày`.

### Task 2: `srs.js` (Leitner, hàng đợi, số liệu) và `session.js`

**Files:**
- Create: `js/srs.js`, `js/session.js`
- Test: `tests/srs.test.js`, `tests/session.test.js`

**Interfaces:**
- Consumes: `addDays`, `computeStreak` từ `js/dates.js`
- Produces (`js/srs.js`):
  - `INTERVALS = [1, 2, 4, 7, 14, 30]`, `MASTERED_BOX = 6`
  - `applyAnswer(rec: WordRecord | undefined, remembered: boolean, today: string, stamp: string): WordRecord`. Trả bản ghi mới, không sửa bản ghi cũ. `WordRecord = { box, due, seen, wrong, firstDay, lastAt }`
  - `isDue(rec: WordRecord, today: string): boolean` (`rec.due <= today`)
  - `newDoneToday(progress, today): number`, tổng `days[today][*].new`
  - `newRemainingToday(progress, today): number` = `max(0, progress.shared.newPerDay - newDoneToday)`
  - `buildQueue(wordIds: string[], progress, today: string, newLimit: number): { reviews: string[], fresh: string[] }`. `wordIds` theo thứ tự trong file. `reviews` là các từ đến hạn, sắp xếp theo `due` tăng dần, cùng `due` thì `box` thấp trước. `fresh` là `newLimit` từ đầu tiên chưa có trong `progress.words`.
  - `computeStats(wordIds: string[], progress, today: string): { due: number, fresh: number, streak: number, mastered: number }`. `fresh = min(newRemainingToday, số từ chưa học)`. `streak` tính trên các ngày có ít nhất một bản ghi máy trong `days`. Bỏ qua các id không có trong `wordIds`.
- Produces (`js/session.js`):
  - `class Session { constructor(ids: string[], { requeueGap = 3 } = {}); current(): string | null; answer(remembered: boolean): { id: string, first: boolean } | null; get done(): boolean; get total(): number; get position(): number; summary(): { answered: number, forgot: number } }`

- [ ] **Step 1: Viết test lỗi** `tests/srs.test.js` (ngày `T = '2026-12-08'`, dấu thời gian `S`):
  - Từ mới, nhớ → `{box:2, due:'2026-12-10', seen:1, wrong:0, firstDay:T, lastAt:S}`
  - Từ mới, quên → `box 1`, `due '2026-12-09'`, `wrong 1`
  - Hộp 3, nhớ → `box 4`, `due '2026-12-15'`. Hộp 6, nhớ → `box 6`, `due '2027-01-07'`. Hộp 5, quên → `box 1`, `due '2026-12-09'`, `firstDay` giữ nguyên.
  - `buildQueue`: thứ tự `reviews` theo `due` rồi theo `box`; từ chưa đến hạn không có trong `reviews`; `fresh` theo thứ tự file và bị cắt theo `newLimit`
  - `buildQueue` khi mọi từ đã học và không có từ nào đến hạn → `{reviews:[], fresh:[]}` (Review Focus 3)
  - `newRemainingToday`: `newPerDay` 10, hai máy đã học 6 + 3 → còn 1; đã vượt hạn mức → 0
  - `computeStats` có một id mồ côi ở hộp 6, đến hạn → không tính vào `mastered` hay `due` (Review Focus 4)
- [ ] **Step 2: Viết test lỗi** `tests/session.test.js`:
  - `['a','b','c','d','e']`, quên `a` → `a` hiện lại ở vị trí thứ 4 (sau `b`, `c`, `d`); lần trả lời lại `a` trả về `first:false`
  - Quên ở gần cuối → thẻ được xếp vào cuối hàng
  - Sau khi xong, `answer()` trả `null` và `done === true` (chạm 2 lần ở thẻ cuối, Review Focus 5)
  - `summary()` sau khi quên `a` một lần → `{answered: 5, forgot: 1}` (chỉ đếm lần đầu)
- [ ] **Step 3:** Chạy `npm test`. Kỳ vọng: FAIL.
- [ ] **Step 4:** Viết `js/srs.js` và `js/session.js` theo các chữ ký ở trên.
- [ ] **Step 5:** Chạy `npm test`. Kỳ vọng: PASS.
- [ ] **Step 6:** Commit `feat: Leitner, hàng đợi và phiên học`.

### Task 3: `storage.js` (tiến độ)

**Files:**
- Create: `js/storage.js`
- Test: `tests/storage.test.js`

**Interfaces:**
- Consumes: `todayKey`, `nowStamp` (dates); `applyAnswer` (srs)
- Produces:
  - `KEY = 'tuvung.v1'`
  - `createEmptyProgress(deviceId?: string): Progress`. Mặc định: `shared:{newPerDay:10, updatedAt:null}`, `local:{theme:'auto', voice:'en-US', rate:0.9, autoSpeak:false, syncUrl:null, lastSyncAt:null, lastExportAt:null}`. `deviceId` dạng `'d-' + 6 ký tự hex ngẫu nhiên`.
  - `loadProgress(store = globalThis.localStorage): { progress: Progress, notice: string | null }`. Chưa có dữ liệu thì tạo mới. JSON hỏng thì cất bản gốc sang `tuvung.v1.corrupt-<Date.now()>`, tạo mới và trả `notice` (Review Focus 1). Bổ sung các khóa `shared`/`local` còn thiếu bằng giá trị mặc định.
  - `saveProgress(progress, store = globalThis.localStorage): boolean`. Trả `false` nếu `setItem` báo lỗi (không ném lỗi ra ngoài).
  - `recordAnswer(progress, wordId: string, remembered: boolean, now: Date = new Date()): void`. Sửa trực tiếp `progress`: cập nhật `words[wordId]` bằng `applyAnswer`. Nếu từ này chưa có trong `words` thì tăng `days[todayKey(now)][deviceId].new`, ngược lại tăng `.reviewed`.
  - `resetProgress(progress, now = new Date()): void`. Xóa `words` và `days`, đặt `resetAt = nowStamp(now)`, giữ nguyên `deviceId`, `shared`, `local`.
  - `setShared(progress, patch, now = new Date()): void` (cập nhật `updatedAt`); `setLocal(progress, patch): void`

- [ ] **Step 1: Viết test lỗi** `tests/storage.test.js`, dùng một `store` giả dựng trên `Map` (có `getItem`, `setItem`, `removeItem`, `key`, `length`):
  - Kho trống → tạo tiến độ mới, `deviceId` khớp `/^d-[0-9a-f]{6}$/`, `notice === null`
  - Kho có `'{hỏng'` → có `notice`, có khóa `tuvung.v1.corrupt-…` chứa nguyên văn `'{hỏng'`, tiến độ trống
  - Thiếu `local.autoSpeak` → được điền `false`
  - `recordAnswer` với từ mới rồi với từ đang ôn, cùng một ngày → `days[T][dev] = {new:1, reviewed:1}`
  - Trả lời lúc `new Date(2026,11,8,23,59)` rồi lúc `new Date(2026,11,9,0,1)` → có 2 ngày trong `days`; `due` của lần sau tính từ ngày `2026-12-09` (Review Focus 2)
  - `saveProgress` với kho có `setItem` ném lỗi → trả `false`
  - `resetProgress` → `words` rỗng, `resetAt` khác null, `local.theme` giữ nguyên
- [ ] **Step 2:** Chạy `npm test`. Kỳ vọng: FAIL.
- [ ] **Step 3:** Viết `js/storage.js`.
- [ ] **Step 4:** Chạy `npm test`. Kỳ vọng: PASS.
- [ ] **Step 5:** Commit `feat: lưu tiến độ trong localStorage`.

### Task 4: `data.js` và 30 từ đầu tiên

**Files:**
- Create: `js/data.js`, `data/words.json`
- Test: `tests/data.test.js`

**Interfaces:**
- Produces:
  - `POS_VI = { noun:'danh từ', verb:'động từ', adjective:'tính từ', adverb:'trạng từ', preposition:'giới từ', conjunction:'liên từ', pronoun:'đại từ', determiner:'từ hạn định', phrase:'cụm từ' }`
  - `validateDeck(raw): { deck: Deck, warnings: string[] }`, hàm thuần. `Deck = { sets: Array<{id, name, level, number, words: Word[]}>, wordIds: string[], byId: Map<string, Word & {setId}> }`. `number` bắt đầu từ 1, theo thứ tự trong file. Cảnh báo khi: trùng `id`, thiếu trường bắt buộc, `pos` không có trong `POS_VI`, `example` không chứa `word` như một từ nguyên vẹn (không phân biệt hoa thường, ký tự đặc biệt trong `word` phải được escape). Từ bị trùng `id` thì bỏ, từ có cảnh báo khác vẫn giữ.
  - `setLabel(set): string` → `'Bộ 1 · Văn phòng & công việc (A2)'`
  - `loadDeck(url = './data/words.json'): Promise<Deck>`. Gọi `fetch`, rồi `validateDeck`, rồi in từng cảnh báo bằng `console.warn`.

- [ ] **Step 1: Viết test lỗi** `tests/data.test.js`:
  - Bộ dữ liệu nhỏ hợp lệ → `warnings` rỗng, `number` là 1 và 2, `wordIds` đúng thứ tự
  - `word:'meeting'`, câu `'Two meetings today.'` → có cảnh báo (vì không phải nguyên từ)
  - `word:'a.m.'`, câu `'at 10 a.m. sharp'` → không cảnh báo (đã escape đúng)
  - Trùng `id` → có cảnh báo và chỉ còn một bản
  - **File thật** `data/words.json` (đọc bằng `fs`): 0 cảnh báo, đúng 2 bộ `a2-office` và `a2-meeting`, mỗi bộ 15 từ, không trùng `word` (không phân biệt hoa thường), mọi `id` có dạng `<mã bộ>-<từ viết thường, khoảng trắng thay bằng ->`
- [ ] **Step 2:** Chạy `npm test`. Kỳ vọng: FAIL.
- [ ] **Step 3:** Viết `js/data.js`.
- [ ] **Step 4:** Soạn `data/words.json` theo cấu trúc ở thiết kế mục 5.3:
  - Bộ `a2-office`, tên "Văn phòng & công việc", và bộ `a2-meeting`, tên "Họp & giao tiếp". Mỗi bộ 15 từ mức A2 trong Oxford 3000, hợp chủ đề, hay gặp trong TOEIC.
  - Phiên âm IPA theo giọng Mỹ, có dấu `/…/`.
  - Câu ví dụ đặt trong bối cảnh công sở, dài tối đa khoảng 14 từ, chứa đúng nguyên dạng `word`.
  - `exampleVi` dịch tự nhiên.
- [ ] **Step 5:** Chạy `npm test`. Kỳ vọng: PASS.
- [ ] **Step 6:** Commit `feat: nạp và kiểm tra dữ liệu từ vựng, thêm 30 từ đầu tiên`.

### Task 5: Khung giao diện, chế độ màu, trang chủ

**Files:**
- Create: `index.html`, `css/style.css`, `js/app.js`, `js/screens/home.js`

**Interfaces:**
- Consumes: `loadDeck`, `setLabel` (data); `loadProgress`, `saveProgress` (storage); `computeStats` (srs); `todayKey` (dates)
- Produces:
  - `AppContext = { deck: Deck, progress: Progress, save(): void, navigate(hash: string): void, toast(msg: string): void, speech }`. `save()` gọi `saveProgress`; nếu kết quả là `false` thì báo "Không lưu được tiến độ. Bộ nhớ trình duyệt có thể đã đầy."
  - Mỗi màn hình export `render(root: HTMLElement, ctx: AppContext, params: string[]): (() => void) | void`. Hàm trả về (nếu có) là hàm dọn dẹp, được gọi khi rời màn hình.
  - Các route: `#/` (trang chủ), `#/study`, `#/study/more` (học thêm 5 từ), `#/practice/<setId>`, `#/settings`
  - Các lớp CSS dùng chung: `.btn`, `.btn-primary`, `.btn-ghost`, `.card`, `.stat`, `.screen`, `.topbar`

- [ ] **Step 1:** Trước khi viết CSS, đọc kỹ năng `frontend-design` để chọn phong cách. Phong cách do mình tự quyết; ràng buộc là các mục Global Constraints.
- [ ] **Step 2:** Viết `index.html`:
  - `lang="vi"`, `viewport-fit=cover`, `theme-color` cho cả sáng và tối, `<main id="app">`.
  - Một script nhỏ chạy ngay trong `<head>`: đọc `tuvung.v1` → `local.theme`, rồi đặt `data-theme` lên `<html>` (`auto` thì không đặt). Đọc trong `try/catch`.
  - `<script type="module" src="./js/app.js">`.
- [ ] **Step 3:** Viết `css/style.css`:
  - Biến màu cho chế độ sáng và tối. Chế độ tối áp dụng khi có `@media (prefers-color-scheme: dark)` mà không có `[data-theme=light]`, hoặc khi có `[data-theme=dark]`.
  - `env(safe-area-inset-*)`; `touch-action: manipulation`; nút cao `min-height: 44px` (nút chính 52px); `max-width: 480px`.
  - `@media (prefers-reduced-motion: reduce)` thì tắt hiệu ứng chuyển động.
- [ ] **Step 4:** Viết `js/app.js`: nạp deck và tiến độ, dựng `ctx`, chuyển màn hình theo `hashchange`, gọi hàm dọn dẹp của màn hình cũ, có `toast`. Nếu `loadProgress` trả `notice` thì hiện ra. Nếu nạp `words.json` lỗi thì hiện thông báo tiếng Việt kèm nút "Thử lại". Gọi `navigator.storage?.persist?.()` một lần (bỏ qua nếu bị từ chối), theo thiết kế mục 5.6.
- [ ] **Step 5:** Viết `js/screens/home.js` theo phác thảo ở thiết kế mục 5.8:
  - 4 ô số liệu lấy từ `computeStats`, nút lớn "Học hôm nay", nút ⚙︎ dẫn tới `#/settings`.
  - Danh sách "Luyện tập": mỗi bộ có `setLabel`, dòng "đã học x/15" kèm thanh tiến độ.
- [ ] **Step 6: Kiểm tra trong trình duyệt:**
  - Chạy `python3 -m http.server 8000` ở chế độ nền, mở `http://localhost:8000` trong khung trình duyệt của app ở cỡ 375×812.
  - Kỳ vọng: trang chủ hiện "0 cần ôn · 10 từ mới · 0 ngày · 0 đã thuộc", có 2 bộ, console không có lỗi.
  - Đổi `colorScheme` sang tối: kỳ vọng màu đổi, chữ vẫn đọc rõ.
- [ ] **Step 7:** Commit `feat: khung giao diện, chế độ màu và trang chủ`.

### Task 6: Thẻ lật và "Học hôm nay"

**Files:**
- Create: `js/exercises/flashcard.js`, `js/screens/study.js`

**Interfaces:**
- Consumes: `Session`; `buildQueue`, `newRemainingToday` (srs); `recordAnswer` (storage); `ctx.speech.speak(text)`
- Produces:
  - `mountFlashcard(el: HTMLElement, word: Word, { onRate(remembered: boolean): void, speech, autoSpeak: boolean }): () => void`. Thẻ lật bằng chạm, `Space` hoặc `Enter`. Hai nút đánh giá bị khóa (`disabled`) cho tới khi thẻ đã lật. Phím `←` là "Chưa nhớ", `→` là "Đã nhớ", chỉ có tác dụng sau khi đã lật. Mặt trước: từ, phiên âm, từ loại (tiếng Việt), nút 🔊. Mặt sau: nghĩa, câu ví dụ (từ được in đậm bằng `<strong>`, chèn bằng `textContent`, không dùng chuỗi HTML ghép), nút 🔊 đọc câu, nghĩa của câu. Hàm trả về dùng để gỡ các bộ lắng nghe phím.

- [ ] **Step 1:** Viết `flashcard.js`. Lật bằng CSS 3D (`transform: rotateY`), dùng lớp `.is-flipped`. Nút 🔊 phải gọi `event.stopPropagation()` để chạm vào loa không làm lật thẻ.
- [ ] **Step 2:** Viết `study.js`:
  - Hàng đợi = `reviews` rồi `fresh`, với `newLimit = newRemainingToday`. Ở route `#/study/more` thì `newLimit = 5`, và chỉ lấy `fresh`.
  - Mỗi lần trả lời: `session.answer(remembered)`; nếu `first` là `true` thì gọi `recordAnswer` rồi `ctx.save()`. Sau đó gắn thẻ kế tiếp.
  - Thanh trên cùng có `✕` (về trang chủ) và `position/total`.
  - Hết phiên: hiện "Đã ôn X · Từ mới Y · Chưa nhớ Z" và nút "Về trang chủ".
  - Hàng đợi rỗng: hiện "Hôm nay xong rồi 🎉". Nút "Học thêm 5 từ" chỉ hiện khi còn từ chưa học.
- [ ] **Step 3: Kiểm tra trong trình duyệt** (375×812):
  - "Học hôm nay" có 10 thẻ. Nút đánh giá bị khóa trước khi lật.
  - Bấm "Chưa nhớ" ở thẻ 1 → thẻ đó hiện lại sau 3 thẻ.
  - Hết phiên thì hiện thống kê. Về trang chủ thấy "0 từ mới · 1 ngày".
  - Vào lại "Học hôm nay" → "Hôm nay xong rồi" kèm nút "Học thêm 5 từ".
  - Kiểm tra `localStorage['tuvung.v1']` bằng `javascript_tool`: có 10 từ, `days[hôm nay][máy].new === 10`.
  - Thử phím Space, ←, → ở khung trình duyệt máy tính.
- [ ] **Step 4:** Commit `feat: thẻ lật và Học hôm nay`.

### Task 7: Phát âm

**Files:**
- Create: `js/speech.js`
- Modify: `js/app.js` (gắn `ctx.speech`)

**Interfaces:**
- Produces: `createSpeech(getSettings: () => ({voice: string, rate: number})): { supported: boolean, speak(text: string): void, voicesFor(lang: string): SpeechSynthesisVoice[] }`

- [ ] **Step 1:** Viết `speech.js`:
  - Nếu không có `speechSynthesis` thì `supported` là `false`, và `flashcard.js` ẩn nút 🔊.
  - Danh sách giọng được nạp lại khi có sự kiện `voiceschanged`.
  - Chọn giọng: tên giọng ưu tiên (`Samantha` cho `en-US`, `Daniel` cho `en-GB`), nếu không có thì lấy giọng đầu tiên có `lang` khớp, nếu vẫn không có thì chỉ đặt `utterance.lang`.
  - Gọi `cancel()` trước mỗi lần `speak()`.
  - Tự đọc khi thẻ hiện ra chỉ chạy khi `local.autoSpeak` bật.
- [ ] **Step 2: Kiểm tra trong trình duyệt:** trên Mac, chạm 🔊 thì nghe được tiếng. Dùng `javascript_tool` gọi `speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en')).map(v=>v.name)` để xác nhận có giọng phù hợp. Kiểm tra chạm 🔊 không làm lật thẻ.
- [ ] **Step 3:** Commit `feat: phát âm bằng Web Speech API`.

### Task 8: Luyện tập và Cài đặt

**Files:**
- Create: `js/screens/practice.js`, `js/screens/settings.js`

**Interfaces:**
- Consumes: `mountFlashcard`, `Session`, `setLocal`, `setShared`, `resetProgress`, `ctx.save`

- [ ] **Step 1:** Viết `practice.js`:
  - Route `#/practice/<setId>` → màn hình chọn dạng bài. GĐ1 chỉ có "Lật thẻ"; các dạng của GĐ3 hiện mờ, ghi chú "Sắp có".
  - Chọn "Lật thẻ" → `Session` chứa các từ của bộ, xáo trộn bằng Fisher–Yates.
  - **Không** gọi `recordAnswer` và **không** `save()`.
  - `setId` không tồn tại → quay về `#/`.
- [ ] **Step 2:** Viết `settings.js`:
  - Giao diện (Tự động/Sáng/Tối): áp dụng ngay bằng cách đổi `data-theme`.
  - Giọng đọc (en-US/en-GB), Tốc độ đọc (Chậm = 0.75 / Bình thường = 0.9), Tự đọc khi thẻ hiện (bật/tắt). Các mục này lưu bằng `setLocal`.
  - Số từ mới/ngày: 5–20, bước 1, lưu bằng `setShared`.
  - Nút "Nghe thử".
  - "Xóa toàn bộ tiến độ": hỏi xác nhận 2 lần bằng `confirm()`, câu thứ hai phải ghi rõ là không hoàn tác được. Xóa xong gọi `resetProgress`, `save` rồi về trang chủ.
  - Mục "Đồng bộ" và "Xuất/Nhập": hiện mờ, ghi chú "Có ở giai đoạn sau".
- [ ] **Step 3: Kiểm tra trong trình duyệt:**
  - Luyện tập Bộ 1 → 15 thẻ. Sau khi luyện, `localStorage` không thay đổi (so sánh chuỗi JSON trước và sau).
  - Đổi sang chế độ Tối → màu đổi ngay; tải lại trang không bị chớp trắng.
  - Đổi số từ mới/ngày thành 12 → trang chủ cập nhật số từ mới.
  - Xóa tiến độ → trang chủ về 0, `resetAt` khác null.
- [ ] **Step 4:** Commit `feat: luyện tập và cài đặt`.

### Task 9: Hướng dẫn chạy và kiểm tra tổng thể

**Files:**
- Create: `README.md`

- [ ] **Step 1:** Viết `README.md` bằng tiếng Việt, gồm:
  - Cách chạy trên máy Mac: `python3 -m http.server 8000` rồi mở `http://localhost:8000`.
  - Cách mở trên iPhone qua cùng Wi-Fi: `http://<LocalHostName>.local:8000`. Lấy tên máy bằng `scutil --get LocalHostName`. Nếu macOS hỏi về tường lửa thì cho phép.
  - Cách chạy test: `npm test`.
  - Cách thêm bộ từ: định dạng file, quy tắc `id`, quy tắc câu ví dụ phải chứa đúng từ.
  - Ghi chú: GĐ1 chưa học offline được.
- [ ] **Step 2:** Chạy `npm test`. Kỳ vọng: tất cả PASS.
- [ ] **Step 3: Đi trọn một lượt ở khung 375×812, cả chế độ sáng và tối:** trang chủ → Học hôm nay (10 thẻ, có một thẻ "Chưa nhớ") → hết phiên → trang chủ → Luyện tập Bộ 2 → Cài đặt. Kiểm tra console không có lỗi và không có nút nào cao dưới 44px (dùng `javascript_tool` đo `getBoundingClientRect().height` của mọi `button`).
- [ ] **Step 4:** Commit `docs: hướng dẫn chạy giai đoạn 1`.
