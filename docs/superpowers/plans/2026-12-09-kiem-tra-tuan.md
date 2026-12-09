# Kiểm tra tuần: kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm "Kiểm tra tuần": một bài kiểm tra gồm các từ học lần đầu kể từ lần kiểm tra trước, dùng Nghe và gõ / Điền từ; làm sai thì từ về hộp 1; cuối bài có điểm và danh sách từ quên.

**Architecture:** Toàn bộ logic thuần (chọn từ, mốc ngày, ghi kết quả, đến hạn) nằm trong `js/weekcheck.js`, có test bằng `node --test`. Màn hình `js/screens/check.js` dùng `Session` và `mountExercise` có sẵn từ GĐ3, theo đúng khuôn của `js/screens/study.js`. Trạng thái lưu ở `progress.local.weekCheck`.

**Tech Stack:** Vanilla ES modules, không build, không thư viện; `npm test` = `TZ=Asia/Ho_Chi_Minh node --test`.

**Spec:** `docs/superpowers/specs/2026-12-09-kiem-tra-tuan-design.md`

## Global Constraints

- Không đổi `data/words.json`, `js/merge.js`, `js/srs.js`, `js/session.js`, `js/exercises/*`.
- Trong `js/storage.js` chỉ được đổi `defaultLocal` và `resetProgress`.
- Ghi kết quả **ngay lúc chọn hoặc chấm** (trong `onAnswer`), không đợi bấm "Tiếp". Chỉ lần trả lời đầu tiên của mỗi từ được tính (`res.first`).
- Làm đúng thì không đổi `progress.words[id]`. Làm sai thì gọi `recordAnswer(progress, id, false, now)`.
- File JS mới phải được thêm vào `ASSETS` trong `sw.js`. Sau mỗi task chạy `npm run bump` rồi `npm test`, kết quả phải là `fail 0`.
- Mọi chữ trên giao diện phải đúng nguyên văn như spec mục 4.5 và 4.6.
- Mỗi task một commit. Không push.

## Review Focus

- Thoát trước khi bấm "Tiếp" ở câu cuối, rồi mở lại: phải hiện kết quả và hoàn tất. Test `checkWordIds` rỗng nhưng `answered` khác rỗng nằm ở Task 1; phần kiểm tay ở Task 2.
- `local.weekCheck` hỏng (chuỗi, mảng, `answered` không phải mảng): phải coi như mặc định và không làm sập app. Test ở Task 1.
- Từ làm sai được xếp lại và hiện bằng lật thẻ: lần trả lời thứ hai không được ghi thêm vào `answered`, và không gọi lại `recordAnswer`. Test chống trùng ở Task 1; kiểm tay ở Task 2.
- Mốc ngày lấy cả từ học đúng vào ngày `since` (dùng `>=`). Test ở Task 1.
- Máy không đọc được, hoặc đã tắt "Dùng nghe và gõ khi ôn": mọi từ đều là Điền từ. Test `checkKind` ở Task 1; kiểm tay ở Task 2.

---

### Task 1: Logic thuần `js/weekcheck.js` và mặc định trong storage

**Files:**
- Create: `js/weekcheck.js`
- Create: `tests/weekcheck.test.js`
- Modify: `js/storage.js` (`defaultLocal`, `resetProgress`)
- Modify: `tests/storage.test.js`

**Interfaces:**
- Consumes: `recordAnswer(progress, wordId, remembered, now)` từ `js/storage.js`; `addDays(day, n)`, `todayKey(now)` từ `js/dates.js`.
- Produces (tất cả export từ `js/weekcheck.js`):
  - `defaultWeekCheck() → { lastDoneDay: null, since: null, answered: [] }`
  - `weekCheckState(progress) → object`: trả `progress.local.weekCheck`. Nếu giá trị đó không phải object thường, hoặc `answered` không phải mảng, hoặc `lastDoneDay` / `since` không phải `null` hay chuỗi, thì thay bằng `defaultWeekCheck()` (gán lại vào `progress.local.weekCheck`) rồi trả về.
  - `checkSince(progress, today) → 'YYYY-MM-DD'`: theo thứ tự ưu tiên `since` ?? `lastDoneDay` ?? `addDays(today, -6)`.
  - `checkWordIds(progress, wordIds, today) → string[]`: giữ thứ tự của `wordIds`; lấy những id có bản ghi, có `firstDay` là chuỗi, `firstDay >= checkSince(...)`, và chưa có trong `answered`.
  - `checkResult(progress) → { total, remembered, forgotIds }`: tính từ `answered`.
  - `recordCheck(progress, id, ok, now = new Date())`: nếu `since === null` thì gán `since = checkSince(progress, todayKey(now))` **trước** khi ghi. Nếu `id` đã có trong `answered` thì không làm gì. Nếu chưa, thêm `{ id, ok }`, và khi `!ok` thì gọi `recordAnswer(progress, id, false, now)`.
  - `finishCheck(progress, today)`: gán `lastDoneDay = today`, `since = null`, `answered = []`.
  - `isCheckDue(progress, wordIds, today) → boolean`: mốc tham chiếu là `lastDoneDay`, hoặc `firstDay` nhỏ nhất trong các bản ghi nếu chưa có `lastDoneDay` (không có thì `false`). Trả `true` khi `today >= addDays(ref, 7)` và `checkWordIds(...).length > 0`.
  - `checkKind(index, canListen) → 'listen' | 'cloze'`: `'listen'` khi `canListen` và `index % 2 === 0`, các trường hợp khác là `'cloze'`.

- [ ] **Step 1: Viết test fail trong `tests/weekcheck.test.js`**

Dùng `createEmptyProgress('d-test')`. Hàm phụ `rec(firstDay, box = 3)` trả `{ box, due: '2026-12-30', seen: 2, wrong: 0, firstDay, lastAt: '2026-12-01T08:00:00.000+07:00' }`. Lấy `today = '2026-12-20'`.

```js
test('checkSince: chưa kiểm tra lần nào thì là 7 ngày tính cả hôm nay', () => {
  assert.equal(checkSince(p, '2026-12-20'), '2026-12-14');
});
test('checkSince: dùng lastDoneDay, và since đang có thì ưu tiên since', () => {
  p.local.weekCheck.lastDoneDay = '2026-12-10';
  assert.equal(checkSince(p, '2026-12-20'), '2026-12-10');
  p.local.weekCheck.since = '2026-12-05';
  assert.equal(checkSince(p, '2026-12-20'), '2026-12-05');
});
test('checkWordIds lọc theo firstDay >= since, bỏ từ chưa học, thiếu firstDay, đã trả lời', () => {
  p.words = { a: rec('2026-12-13'), b: rec('2026-12-14'), c: rec('2026-12-20'), e: { ...rec('x'), firstDay: undefined } };
  assert.deepEqual(checkWordIds(p, ['a', 'b', 'c', 'd', 'e'], '2026-12-20'), ['b', 'c']);
  p.local.weekCheck.answered = [{ id: 'b', ok: true }];
  assert.deepEqual(checkWordIds(p, ['a', 'b', 'c', 'd', 'e'], '2026-12-20'), ['c']);
});
test('recordCheck sai: về hộp 1, hạn ngày mai, ghi answered và cố định since', () => {
  p.words = { b: rec('2026-12-14', 4) };
  recordCheck(p, 'b', false, new Date('2026-12-20T10:00:00+07:00'));
  assert.equal(p.words.b.box, 1);
  assert.equal(p.words.b.due, '2026-12-21');
  assert.deepEqual(p.local.weekCheck.answered, [{ id: 'b', ok: false }]);
  assert.equal(p.local.weekCheck.since, '2026-12-14');
});
test('recordCheck đúng: không đổi bản ghi từ', () => {
  p.words = { b: rec('2026-12-14', 4) };
  const before = structuredClone(p.words.b);
  recordCheck(p, 'b', true, new Date('2026-12-20T10:00:00+07:00'));
  assert.deepEqual(p.words.b, before);
  assert.deepEqual(p.local.weekCheck.answered, [{ id: 'b', ok: true }]);
});
test('recordCheck không ghi trùng một từ', () => {
  p.words = { b: rec('2026-12-14', 4) };
  const now = new Date('2026-12-20T10:00:00+07:00');
  recordCheck(p, 'b', false, now);
  const after = structuredClone(p.words.b);
  recordCheck(p, 'b', false, now);
  assert.equal(p.local.weekCheck.answered.length, 1);
  assert.deepEqual(p.words.b, after);
});
test('checkResult và finishCheck', () => {
  p.local.weekCheck.answered = [{ id: 'a', ok: true }, { id: 'b', ok: false }, { id: 'c', ok: true }];
  assert.deepEqual(checkResult(p), { total: 3, remembered: 2, forgotIds: ['b'] });
  finishCheck(p, '2026-12-20');
  assert.deepEqual(p.local.weekCheck, { lastDoneDay: '2026-12-20', since: null, answered: [] });
});
test('trả lời hết nhưng chưa finish: checkWordIds rỗng, checkResult vẫn còn kết quả', () => {
  p.words = { b: rec('2026-12-14') };
  p.local.weekCheck = { lastDoneDay: null, since: '2026-12-14', answered: [{ id: 'b', ok: true }] };
  assert.deepEqual(checkWordIds(p, ['b'], '2026-12-20'), []);
  assert.equal(checkResult(p).total, 1);
});
test('isCheckDue', () => {
  assert.equal(isCheckDue(p, ['a'], '2026-12-20'), false);            // chưa học từ nào
  p.words = { a: rec('2026-12-13'), b: rec('2026-12-14') };
  assert.equal(isCheckDue(p, ['a', 'b'], '2026-12-20'), true);        // 12-13 + 7 = 12-20
  assert.equal(isCheckDue(p, ['a', 'b'], '2026-12-19'), false);
  p.local.weekCheck.lastDoneDay = '2026-12-14';
  assert.equal(isCheckDue(p, ['a', 'b'], '2026-12-20'), false);
  p.words.c = rec('2026-12-15');
  assert.equal(isCheckDue(p, ['a', 'b', 'c'], '2026-12-21'), true);
  p.words = { a: rec('2026-12-01') };
  p.local.weekCheck.lastDoneDay = '2026-12-02';
  assert.equal(isCheckDue(p, ['a'], '2026-12-20'), false);            // đến hạn nhưng không còn từ
});
test('weekCheckState thay giá trị hỏng bằng mặc định', () => {
  for (const bad of ['x', [], null, { lastDoneDay: null, since: null, answered: 'x' }, { lastDoneDay: 5, since: null, answered: [] }]) {
    p.local.weekCheck = bad;
    assert.deepEqual(weekCheckState(p), { lastDoneDay: null, since: null, answered: [] });
    assert.deepEqual(p.local.weekCheck, { lastDoneDay: null, since: null, answered: [] });
  }
});
test('checkKind xen kẽ, không nghe được thì luôn là cloze', () => {
  assert.deepEqual([0, 1, 2, 3].map((i) => checkKind(i, true)), ['listen', 'cloze', 'listen', 'cloze']);
  assert.deepEqual([0, 1].map((i) => checkKind(i, false)), ['cloze', 'cloze']);
});
```

Mỗi test tạo `p` mới bằng `createEmptyProgress('d-test')`. Trong đoạn trên, `p` được viết gọn như biến dùng chung chỉ để dễ đọc.

Trong `tests/storage.test.js`:
- Sửa test `'createEmptyProgress has the default shape'`: thêm `weekCheck: { lastDoneDay: null, since: null, answered: [] }` vào `local`.
- Thêm test: bản lưu cũ có `local: { theme: 'dark' }` thì sau `loadProgress` có `progress.local.weekCheck` bằng mặc định và `theme` vẫn là `'dark'`.
- Thêm test: sau `resetProgress`, `p.local.weekCheck` về mặc định, dù trước đó đã có `lastDoneDay: '2026-12-01'` và `answered` khác rỗng.

- [ ] **Step 2: Chạy `npm test`, phải fail** (`ERR_MODULE_NOT_FOUND` cho `js/weekcheck.js`, cùng các test storage mới).

- [ ] **Step 3: Viết code**
  - `js/weekcheck.js` theo đúng khối Interfaces ở trên.
  - `js/storage.js`:
    - `defaultLocal` thêm `weekCheck: { lastDoneDay: null, since: null, answered: [] }`. Viết object mới ngay trong `defaultLocal`; không import từ `weekcheck.js`, để tránh hai file import vòng lẫn nhau.
    - `resetProgress` thêm `progress.local.weekCheck = { lastDoneDay: null, since: null, answered: [] }`.

- [ ] **Step 4: Chạy `npm run bump` rồi `npm test`, phải là `fail 0`.**

- [ ] **Step 5: Commit** `feat(kiem-tra): logic chọn từ và lưu kết quả kiểm tra tuần`

---

### Task 2: Màn hình `#/check`

**Files:**
- Create: `js/screens/check.js`
- Modify: `js/app.js` (thêm `import * as check from './screens/check.js';` và `check` vào bảng `routes`)
- Modify: `css/style.css`
- Modify: `sw.js` (thêm `'./js/screens/check.js'` và `'./js/weekcheck.js'` vào `ASSETS`, giữ thứ tự chữ cái như danh sách đang có)

**Interfaces:**
- Consumes:
  - Task 1: mọi hàm của `js/weekcheck.js`.
  - `Session` từ `js/session.js`.
  - `mountExercise(kind, host, word, opts)` từ `js/exercises/index.js`. Kiểu `'flip'` gọi `onAnswer` rồi `onNext` ngay.
  - `el` và `speakerBtn(label, text, speech)` từ `js/exercises/common.js`.
  - `shuffle` từ `js/exercises/pick.js`.
  - `todayKey` từ `js/dates.js`.
- Produces: `render(root, ctx) → cleanup function`, cùng khuôn với `js/screens/study.js`.

- [ ] **Step 1: Viết `render(root, ctx)`**
  - `today = todayKey()`; `ids = checkWordIds(progress, deck.wordIds, today)`.
  - `ids` rỗng và `checkResult(progress).total > 0` thì gọi `showEnd()` ngay. Đây là trường hợp đã trả lời hết nhưng thoát trước "Tiếp".
  - `ids` rỗng và `total === 0` thì hiện màn hình "Chưa có từ để kiểm tra" theo spec 4.6. Ngày `DD/MM` lấy từ `lastDoneDay`.
  - Ngược lại, tạo `session = new Session(shuffle(ids))` và `const kinds = new Map()`. Mỗi lần dựng thẻ trong `showCard()`:
    - Nếu id đã có trong `kinds` thì kind là `'flip'`. Nếu chưa, kind là `checkKind(kinds.size, canListen)`; sau đó lưu vào `kinds`.
    - `canListen = !!ctx.speech?.supported && progress.local.listenInStudy !== false`.
  - `onAnswer(correct)`: `const res = session.answer(correct)`. Nếu `res && res.first` thì `recordCheck(progress, res.id, correct)` rồi `ctx.save()`.
  - `onNext()` gọi `showCard()`. Khi `session.current() === null` thì gọi `showEnd()`.
  - `showEnd()`:
    - đọc `checkResult(progress)` **trước**, rồi `finishCheck(progress, todayKey())` và `ctx.save()`;
    - vẽ kết quả theo spec 4.6;
    - `Z = Math.round(remembered * 100 / total)`;
    - từ quên lấy qua `deck.byId.get(id)`. Bỏ qua id không còn trong deck.
  - Hàm cleanup dừng bài đang mở, giống `study.js`.
- [ ] **Step 2: Thêm route và CSS cho danh sách từ quên.** Dùng lại `.study-end` và `.study-summary`. Thêm `.check-forgot` (danh sách) và `.check-forgot-item` (mỗi dòng có từ đậm, nghĩa, nút 🔊 ở bên phải), chỉ dùng biến màu sẵn có.
- [ ] **Step 3: Thêm vào `ASSETS` trong `sw.js`, chạy `npm run bump` rồi `npm test` (`fail 0`).**
- [ ] **Step 4: Kiểm tay**
  - Dùng `python3 -m http.server 8000 --directory ~/Documents/tu-vung-toeic`.
  - Tạo dữ liệu thử trong console trình duyệt: `createEmptyProgress()` từ `/js/storage.js`, thêm 4 từ có `firstDay` là hôm nay và hộp 2–5, ghi vào `localStorage['tuvung.v1']`, rồi tải lại trang.
  - Kiểm các ý sau:
    1. Mở `#/check`: thẻ 1 và 3 là Nghe và gõ, thẻ 2 và 4 là Điền từ.
    2. Làm sai 1 từ: hộp của từ đó về 1 ngay khi chấm, trước cả khi bấm "Tiếp". Khi từ đó quay lại dưới dạng lật thẻ, `answered` không tăng thêm.
    3. Làm đúng 1 từ: bản ghi của từ không đổi.
    4. Thoát sau khi làm 2 từ rồi mở lại: chỉ còn 2 từ, và điểm cuối bài tính đủ 4 từ.
    5. Làm đến câu cuối rồi thoát trước "Tiếp", mở lại: hiện ngay kết quả. Sau đó `weekCheck` có `lastDoneDay` là hôm nay.
    6. Mở lại `#/check` lần nữa: hiện "Chưa có từ mới nào kể từ lần kiểm tra ngày DD/MM."
    7. Tắt "Dùng nghe và gõ khi ôn": mọi từ là Điền từ.
- [ ] **Step 5: Commit** `feat(kiem-tra): màn hình kiểm tra tuần`

---

### Task 3: Nút "Kiểm tra tuần" ở trang chủ

**Files:**
- Modify: `js/screens/home.js`
- Modify: `css/style.css`

**Interfaces:**
- Consumes: `weekCheckState`, `checkWordIds`, `isCheckDue` từ `js/weekcheck.js`.

- [ ] **Step 1: Thêm nút theo spec 4.5**
  - Thêm ngay sau nút "▶  Học hôm nay": `a.btn` với `href = '#/check'`.
  - Bên trong có hai phần: `span` chứa "📝  Kiểm tra tuần", và `span.check-sub` chứa dòng phụ.
  - `N = checkWordIds(progress, deck.wordIds, today).length`.
  - Đang làm dở (`weekCheckState(progress).since !== null && N > 0`): thêm class `btn-check-due`, dòng phụ "Làm tiếp · còn N từ".
  - Không làm dở mà đến hạn (`isCheckDue(...)`): thêm class `btn-check-due`, dòng phụ "Đến lúc kiểm tra rồi · N từ".
  - Các trường hợp khác: dòng phụ "N từ".
- [ ] **Step 2: CSS**
  - `.btn-check-due`: nổi bật, dùng `var(--accent)` và `var(--accent-soft)`.
  - `.check-sub`: chữ nhỏ, xuống dòng dưới tên nút.
  - Nút cao ít nhất 56px.
- [ ] **Step 3: Chạy `npm run bump` rồi `npm test` (`fail 0`).**
- [ ] **Step 4: Kiểm tay**
  - Không có dữ liệu: nút thường, dòng phụ "0 từ".
  - Có từ `firstDay` cách đây 7 ngày và một từ học hôm nay: nút nổi, dòng phụ "Đến lúc kiểm tra rồi · 1 từ". Từ 7 ngày trước nằm ngoài khoảng của lần đầu, nên chỉ đếm 1. *(Task 4 đổi thành "· 2 từ".)*
  - Làm dở 1 câu rồi về trang chủ: dòng phụ đổi thành "Làm tiếp · còn N từ".
- [ ] **Step 5: Commit** `feat(kiem-tra): nút kiểm tra tuần ở trang chủ`

---

### Task 4: Sửa sau review — lần kiểm tra đầu lấy mọi từ đã học

**Vì sao:** lần đầu lấy 7 ngày tính cả hôm nay, còn đến hạn tính từ `firstDay` sớm nhất cộng 7. Học ngày 01/12 thì nút sáng ngày 08/12, nhưng bài chỉ lấy từ 02/12, nên từ ngày 01/12 không bao giờ được hỏi. Sửa: lần đầu dùng chính `firstDay` sớm nhất làm mốc.

**Files:**
- Modify: `js/weekcheck.js`, `js/screens/check.js`
- Test: `tests/weekcheck.test.js`

**Interfaces:**
- Thêm và export `earliestFirstDay(progress) → 'YYYY-MM-DD' | null`: `firstDay` nhỏ nhất trong `progress.words`, bỏ qua bản ghi không phải object hoặc `firstDay` không phải chuỗi khác rỗng. Không có thì `null`.
- `checkSince(progress, today)`: đổi thứ tự ưu tiên thành `since` ?? `lastDoneDay` ?? `earliestFirstDay(progress)` ?? `today`.
- `isCheckDue`: thay vòng lặp tìm mốc hiện có bằng `wc.lastDoneDay ?? earliestFirstDay(progress)`. Kết quả không đổi.
- Các hàm khác giữ nguyên chữ ký.

- [ ] **Step 1: Sửa test trong `tests/weekcheck.test.js`**
  - Thêm `earliestFirstDay` vào import.
  - Thay test `'checkSince: chưa kiểm tra lần nào thì là 7 ngày tính cả hôm nay'` bằng:

```js
test('checkSince: chưa kiểm tra lần nào thì là firstDay sớm nhất, chưa học gì thì là hôm nay', () => {
  const p = createEmptyProgress('d-test');
  assert.equal(earliestFirstDay(p), null);
  assert.equal(checkSince(p, '2026-12-20'), '2026-12-20');
  p.words = { a: rec('2026-12-10'), b: rec('2026-12-03'), e: { ...rec('x'), firstDay: undefined } };
  assert.equal(earliestFirstDay(p), '2026-12-03');
  assert.equal(checkSince(p, '2026-12-20'), '2026-12-03');
});
```

  - Trong test `'checkWordIds lọc theo firstDay >= since, ...'`, thêm dòng `p.local.weekCheck.lastDoneDay = '2026-12-14';` ngay sau dòng gán `p.words`. Hai `assert` của test giữ nguyên (`['b', 'c']` rồi `['c']`).
  - Thêm test mới:

```js
test('lần đầu: từ làm nút sáng lên cũng có trong bài', () => {
  const p = createEmptyProgress('d-test');
  p.words = { a: rec('2026-12-01'), b: rec('2026-12-03') };
  assert.equal(isCheckDue(p, ['a', 'b'], '2026-12-08'), true);
  assert.deepEqual(checkWordIds(p, ['a', 'b'], '2026-12-08'), ['a', 'b']);
});
```

  - Các test khác giữ nguyên, kể cả test `recordCheck sai` (vẫn mong `since` là `'2026-12-14'`).
- [ ] **Step 2: Chạy `npm test`** — phải thấy fail ở 2 test vừa thay/thêm (`earliestFirstDay` chưa có).
- [ ] **Step 3: Sửa `js/weekcheck.js`** theo phần Interfaces.
- [ ] **Step 4: Sửa câu báo lần đầu trong `js/screens/check.js`**: `'Các từ bạn học trong 7 ngày gần nhất sẽ có ở đây.'` → `'Các từ bạn đã học sẽ có ở đây.'`
- [ ] **Step 5: Chạy `npm run bump` rồi `npm test` (`fail 0`).**
- [ ] **Step 6: Kiểm tay**
  - Chưa học từ nào, mở `#/check`: thấy "Các từ bạn đã học sẽ có ở đây."
  - Một từ `firstDay` cách đây 7 ngày và một từ học hôm nay, chưa kiểm tra lần nào: trang chủ hiện "Đến lúc kiểm tra rồi · 2 từ"; mở `#/check` thì bộ đếm là `1 / 2`.
- [ ] **Step 7: Commit** `fix(kiem-tra): lần kiểm tra đầu lấy mọi từ đã học`
