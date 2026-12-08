# Giai đoạn 2: PWA, xuất/nhập kiểu gộp, đủ 240 từ — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the GĐ1 flashcard app installable and fully offline on iPhone, move progress between devices with merge-style export/import, and grow the deck to 360 words (round 1 of A1, A2 and B1; the remaining 720 words come in a separate content plan) — ready to push to GitHub Pages (the push itself is NOT in this plan; the controller asks the user first).

**Architecture:** Two new pure modules (`js/merge.js`, `js/transfer.js`) carry all merge/import logic and are unit-tested in Node. A classic service worker (`sw.js`) precaches every app file under a cache named after a content hash of those files; a Node script recomputes the hash and a test fails when it is stale. UI changes are confined to Settings (Xuất / Nhập), a one-line reminder on Home, and an update banner.

**Tech Stack:** Vanilla HTML/CSS/JS ES modules, no build, no dependencies; Node built-ins only for scripts and `node --test`.

**Spec:** `docs/design.md` (§2, §3, §5.3, §5.6, §5.7, §5.12; §5.1 row GĐ2).

## Global Constraints

- HTML + CSS + JavaScript thuần, ES modules, **không framework, không bước build, không thư viện npm**. Node scripts use built-ins only.
- **Mọi đường dẫn trong app đều là đường dẫn tương đối (`./`)** — the site lives under `https://<tên>.github.io/<repo>/`.
- UI tiếng Việt, xưng "bạn". Nút cao ≥44px (nút chính ~52px). Sáng/tối bằng biến CSS. Ô nhập chữ ≥16px.
- Build DOM only with `createElement` / `textContent` (no `innerHTML` with data). Each screen keeps its own small `el()` helper (sharing it is deferred to GĐ3).
- **Never lose progress:** import always merges (§5.7), never overwrites. Word `id`s in `data/words.json` **never change**.
- Day keys come from `todayKey()` (js/dates.js); timestamps from `nowStamp()`. **Never** `toISOString()` for a day.
- localStorage key `tuvung.v1`; progress shape per §5.6. `local` settings (incl. `syncUrl`) stay on the device: they are not written to export files.
- Service worker: **không cache yêu cầu tới máy chủ khác** (other origins pass through untouched), **không đụng tới localStorage**, cache name carries a version.
- `npm test` (`TZ=Asia/Ho_Chi_Minh node --test`) passes after every task.
- Commit messages end with a blank line then `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. **No push, no deploy.**
- The Oxford level list at `/private/tmp/claude-501/s/202166484748/scratchpad/oxford3000-levels.txt` is a private reference: **never copy it into the repo.**

## Review Focus

1. Importing the same file twice, or a file exported from this same device → the second import changes nothing (0 words changed, day counts not doubled). Test: Task 2 `mergeInto twice`.
2. Another device reset its progress after this device studied → merged result drops pre-reset words and day entries, keeps what was studied after the reset. Test: Task 1 `resetAt`.
3. Devices whose clocks use different UTC offsets (travel) → "later" means the later instant, not the larger string. Test: Task 1 `instants, not strings`.
4. Wrong file chosen for import (photo renamed `.json`, another app's JSON, empty file, file from a newer app version) → one clear Vietnamese error, progress untouched. Test: Task 2 `parseImport rejects`.
5. `words.json` or code changed but `sw.js` not updated → the installed iPhone app keeps the old version forever. Test: Task 7 `VERSION matches the asset hash`.

---

### Task 1: `js/merge.js` — merge two progress copies (§5.7)

**Files:**
- Create: `js/merge.js`
- Test: `tests/merge.test.js`

**Interfaces:**
- Consumes: progress objects shaped as in §5.6 (`schema, deviceId, resetAt, words, days, shared, local`); `local` may be absent on the second argument.
- Produces: `mergeProgress(mine, other) → Progress` — a NEW object: `{ schema, deviceId: mine.deviceId, resetAt, words, days, shared, local: mine.local }`. Shares no object references with its inputs; never mutates them. Pure; no imports from DOM code. GĐ4's server will import this same file.

Rules (exact):
- Instants: compare timestamps with `Date.parse`; missing/unparseable → `-Infinity`.
- `resetAt` = the later of the two (null loses).
- `words`: union of ids. For each id take the record with the later `lastAt`; one-sided → that one. Drop any record whose `lastAt` instant is earlier than `resetAt`'s instant.
- `days`: union of day keys and device keys; same day + same device → per numeric field (`reviewed`, `new`) the max. When `resetAt` is set, drop day keys `< resetAt.slice(0, 10)`.
- `shared`: the side with the later `updatedAt` (null loses).
- Ties (equal instants, different content) are broken by comparing a canonical JSON (keys sorted) string and taking the larger, so `mergeProgress(a,b)` and `mergeProgress(b,a)` agree.
- `schema` = max of the two.

- [ ] **Step 1: Write the failing tests** in `tests/merge.test.js` (build small fixtures inline; `rec(lastAt, box)` helper):
  - `newer lastAt wins per word, from either side`
  - `word present on one side only is kept`
  - `instants, not strings: +07:00 vs +00:00` — mine `'2026-12-08T10:00:00.000+07:00'` (03:00Z, box 2) vs other `'2026-12-08T05:00:00.000+00:00'` (05:00Z, box 4) → result box 4.
  - `resetAt: later reset wins, drops older words and day entries before the reset day` — other `resetAt '2026-12-08T09:00:00.000+07:00'`; mine has word A `lastAt` 2026-12-07 (dropped), word B `lastAt` 2026-12-08T10:00+07:00 (kept), days `2026-12-07` (dropped) and `2026-12-08` (kept).
  - `days: union of days and devices, max per field` — mine `{ '2026-12-08': { 'd-a': {reviewed:3,new:2} } }`, other `{ '2026-12-08': { 'd-a': {reviewed:5,new:1}, 'd-b': {reviewed:1,new:4} } }` → `d-a {5,2}`, `d-b {1,4}`.
  - `shared: later updatedAt wins; null loses`
  - `local and deviceId always come from the first argument`
  - `idempotent: merge(merge(a,b), b) deep-equals merge(a,b)`
  - `commutative except local/deviceId` — delete `local`/`deviceId` from both results, then `deepEqual`.
  - `equal lastAt, different records: same winner in both orders`
  - `does not mutate inputs and shares no references` — `structuredClone` inputs first; after merge, inputs `deepEqual` their clones; mutating `result.words[id].box` leaves inputs unchanged.

- [ ] **Step 2: Run to verify they fail**
  Run: `npm test` — Expected: `tests/merge.test.js` fails (module not found).

- [ ] **Step 3: Implement `mergeProgress(mine, other)` in `js/merge.js`** following the rules above.

- [ ] **Step 4: Run tests** — `npm test`, Expected: all pass (the 63 earlier tests + the new ones).

- [ ] **Step 5: Commit** — `feat: gộp hai bản tiến độ (merge.js)`

---

### Task 2: `js/transfer.js` — export/import logic

**Files:**
- Create: `js/transfer.js`
- Test: `tests/transfer.test.js`

**Interfaces:**
- Consumes: `mergeProgress` (Task 1); `replaceContents(target, source)` from `js/storage.js`; `todayKey`, `nowStamp`, `addDays` from `js/dates.js`.
- Produces (pure, Node-safe — no DOM access at import time):
  - `exportFileName(now = new Date()) → 'tien-do-tuvung-YYYY-MM-DD.json'` (day from `todayKey(now)`).
  - `buildExport(progress, now = new Date()) → { filename, text }` — `text = JSON.stringify({ app: 'tuvung', format: 1, exportedAt: nowStamp(now), progress: { schema, deviceId, resetAt, words, days, shared } }, null, 2)` (no `local`).
  - `parseImport(text) → { ok: true, progress, exportedAt, wordCount, skipped } | { ok: false, error }`.
  - `mergeInto(target, incoming) → { changed }` — `merged = mergeProgress(target, incoming)`; `changed` = number of word ids whose record differs (JSON) between `target` before and `merged` (added, changed or removed); then `replaceContents(target, merged)`.
  - `needsBackupReminder(progress, today) → boolean`.
  - `formatDayVi(stampOrDay) → 'dd/mm/yyyy'` from the first 10 characters.
- Produces (browser-only, not unit-tested):
  - `async shareOrDownload({ filename, text }) → 'shared' | 'downloaded' | 'cancelled'` — build `new File([text], filename, { type: 'application/json' })`; if `navigator.canShare?.({ files: [file] })` → `await navigator.share({ files: [file], title: 'Tiến độ Từ vựng TOEIC' })` → `'shared'`; an `AbortError` → `'cancelled'`; any other error, or no share support → download via Blob URL + `<a download>` (revoke the URL after a short timeout) → `'downloaded'`.

`parseImport` rules:
- Empty / not JSON → `{ ok:false, error: 'File không đọc được: không phải dữ liệu JSON.' }`
- Not an object with `app === 'tuvung'`, numeric `format`, and `progress.words` a plain object → `'File này không phải bản xuất tiến độ của app Từ vựng TOEIC.'`
- `format > 1` → `'File được tạo bởi phiên bản app mới hơn. Hãy tải lại app rồi thử lại.'`
- Sanitize: keep a word record only if it is a plain object with integer `box` 1–6, `due` matching `/^\d{4}-\d{2}-\d{2}$/` and a `Date.parse`-able `lastAt`; count the rest in `skipped`. Keep `days` entries whose key matches the date pattern; device counts must be plain objects, non-number fields → 0. `shared` must have integer `newPerDay` 5–20, else `{ newPerDay: 10, updatedAt: null }`. `resetAt`: parseable string or `null`. `deviceId`: string, else `'import'`. Returned `progress` has no `local`.
- `wordCount` = kept word records; `exportedAt` = the file's `exportedAt` string or `null`.

`needsBackupReminder(progress, today)`: `false` if `progress.local.syncUrl` is truthy or `progress.words` is empty. Anchor = `progress.local.lastExportAt.slice(0,10)` if set, else the earliest key of `progress.days` (none → `false`). Return `addDays(anchor, 7) <= today`.

- [ ] **Step 1: Write the failing tests** in `tests/transfer.test.js`:
  - `exportFileName uses the local day` — `new Date(2026, 11, 9, 6, 30)` → `'tien-do-tuvung-2026-12-09.json'`.
  - `buildExport omits local and round-trips through parseImport` — `parseImport(buildExport(p).text)` → `ok`, `wordCount` = number of words, `progress.words` deep-equals `p.words`, no `local` key in the file JSON.
  - `parseImport rejects` (one `test` per case, exact error strings above): `''`, `'not json'`, a PNG-like binary string, `'{"foo":1}'`, `JSON.stringify({ app:'tuvung', format:2, progress:{ words:{} } })`.
  - `parseImport drops broken word records and counts them` — 2 good records + `{ box: 9 }` + `'x'` → `wordCount 2`, `skipped 2`.
  - `mergeInto twice: second call reports 0 changes and days unchanged` — import a file built from another device's progress twice; second `changed === 0`; `days` deep-equals after the first.
  - `mergeInto keeps the target object identity` — same reference before/after.
  - `needsBackupReminder` cases: no words → false; syncUrl set → false; never exported, first day 7 days ago → true; 6 days ago → false; exported 8 days ago → true.
  - `formatDayVi` — `'2026-12-09T08:00:00.000+07:00'` → `'09/12/2026'`.

- [ ] **Step 2: Run to verify they fail** — `npm test`, Expected: transfer tests fail (module not found).

- [ ] **Step 3: Implement** the functions above in `js/transfer.js`.

- [ ] **Step 4: Run tests** — `npm test`, Expected: all pass.

- [ ] **Step 5: Commit** — `feat: xuất/nhập file tiến độ (transfer.js)`

---

### Task 3: Hardening before import ships (storage blocked, corrupt backup once, render errors, keep scroll)

**Files:**
- Modify: `js/storage.js` (loadProgress, new notice, new store helper)
- Modify: `js/app.js` (store selection, route error handling, refresh keeps scroll, notice de-dup)
- Test: `tests/storage.test.js`

**Interfaces:**
- Produces in `js/storage.js`:
  - `STORAGE_BLOCKED_NOTICE = 'Trình duyệt đang chặn lưu dữ liệu, nên tiến độ sẽ mất khi đóng trang. Hãy tắt duyệt riêng tư hoặc cho phép trang web lưu dữ liệu.'` (exported).
  - `createMemoryStore() → { getItem, setItem, removeItem, key, length }` (Map-backed).
  - `loadProgress(store)`: when `getItem` throws → `{ progress: createEmptyProgress(), notice: STORAGE_BLOCKED_NOTICE }` (today it wrongly returns the corrupt notice). Corrupt value: write `tuvung.v1.corrupt-<Date.now()>` **only if no existing `tuvung.v1.corrupt-*` key already holds the identical raw string** (scan via `store.length` / `store.key(i)`; if the store lacks them, just write).
- Produces in `js/app.js`:
  - One `store` chosen at start: `window.localStorage` if reading it and calling `getItem(KEY)` does not throw; else `createMemoryStore()` and toast `STORAGE_BLOCKED_NOTICE`. Every load/save/refresh uses this `store` (no other direct `localStorage` use in app.js).
  - `route({ keepScroll = false } = {})`: wraps `screen.render(...)` in try/catch; on error `console.error` and show the error view with message `'Có lỗi khi hiển thị màn hình này.'` and a button `'Về trang chủ'` that sets `location.hash = '#/'` (on the home route itself the button is `'Thử lại'` and calls `route()`). Generalize to `showError(message, { label = 'Thử lại', action = start } = {})`.
  - `refreshProgress()` re-renders with `route({ keepScroll: true })` (restore `scrollY` after render instead of jumping to top) and toasts a notice only if it differs from the last notice shown.

- [ ] **Step 1: Write the failing tests** in `tests/storage.test.js`:
  - `getItem throwing gives the storage-blocked notice` — notice `=== STORAGE_BLOCKED_NOTICE`.
  - `corrupt value is backed up once even when loaded twice` — `loadProgress` twice on a store holding `'{bad'` → exactly one key starting `tuvung.v1.corrupt-`.
  - `createMemoryStore round-trips and supports key/length`.
- [ ] **Step 2: Run to verify they fail** — `npm test`.
- [ ] **Step 3: Implement** the storage.js and app.js changes.
- [ ] **Step 4: Run tests** — `npm test`, all pass.
- [ ] **Step 5: Browser check** (serve with `python3 -m http.server 8000` from the project folder, `--bind 127.0.0.1`): home → scroll down → `document.dispatchEvent(new Event('visibilitychange'))` → scroll position kept. Put `'{bad'` in `localStorage['tuvung.v1']`, reload twice → one corrupt backup key, app shows empty progress. Clean up storage and stop the server.
- [ ] **Step 6: Commit** — `fix: chặn lưu dữ liệu, sao lưu dữ liệu hỏng một lần, lỗi hiển thị`

---

### Task 4: Settings "Xuất / Nhập" and the Home backup reminder

**Files:**
- Modify: `js/screens/settings.js` (replace `disabledSection('Xuất / Nhập')`)
- Modify: `js/screens/home.js` (reminder line)
- Modify: `css/style.css` (reminder + any new classes)

**Interfaces:**
- Consumes: `buildExport`, `parseImport`, `mergeInto`, `shareOrDownload`, `needsBackupReminder`, `formatDayVi` (Task 2); `setLocal` (storage.js); `nowStamp`, `todayKey` (dates.js); `ctx.save()`, `ctx.toast()`, `ctx.navigate()`.

Exact behavior and copy:
- Section `<h2>` **"Xuất / Nhập"** (the "Đồng bộ" section stays disabled):
  - Note: `Lần xuất gần nhất: dd/mm/yyyy` or `Chưa xuất lần nào.`
  - Button **"Xuất file tiến độ"** → `r = await shareOrDownload(buildExport(progress))`. If `r !== 'cancelled'`: `setLocal(progress, { lastExportAt: nowStamp() })`, `ctx.save()`, toast `'Đã tạo file tiến độ.'` (shared) or `'Đã tải file tiến độ xuống.'` (downloaded), update the note. Cancelled → change nothing.
  - Button **"Nhập file tiến độ"** → a hidden `<input type="file" accept=".json,application/json">`. On change: take the file, clear `input.value`; size > 5 MB → toast `'File quá lớn (tối đa 5 MB).'`; `parseImport(await file.text())`; not ok → toast its `error`; ok → `confirm('File xuất ngày ' + (exportedAt ? formatDayVi(exportedAt) : 'không rõ') + ', có ' + wordCount + ' từ đã học.\nGộp vào tiến độ trên máy này? Tiến độ hiện có không mất: mỗi từ giữ lần học gần nhất.')`; yes → `const { changed } = mergeInto(progress, r.progress)`, `ctx.save()`, toast `` `Đã gộp xong: ${changed} từ được cập nhật.` ``, then `ctx.navigate('#/settings')` to re-render.
  - Small note: `'App cài trên màn hình chính lưu tiến độ riêng, tách khỏi tab Safari. Dùng Xuất/Nhập để chuyển tiến độ giữa hai nơi.'`
- Home: when `needsBackupReminder(progress, todayKey())`, show a link (`a.backup-reminder`, `href="#/settings"`) **"Đã hơn 7 ngày chưa sao lưu tiến độ. Chạm để xuất file."** directly under the "Học hôm nay" button: muted text, tap area ≥44px.

- [ ] **Step 1: Implement** the settings section and the home reminder.
- [ ] **Step 2: Run tests** — `npm test`, all pass (no new unit tests; logic lives in Task 2).
- [ ] **Step 3: Browser check** (375×812, light and dark):
  1. Answer 3 cards.
  2. Export: the desktop browser downloads a file; the note shows today's date.
  3. Reset progress, then import that file. The confirm text is shown, the toast says 3 words updated, and the home stats come back.
  4. Import the same file again: toast says 0 words updated.
  5. Import a non-JSON file: the toast shows the error and progress is unchanged.
  6. Set `lastExportAt` 8 days back in localStorage: the home reminder appears and links to Settings.
  Clean up afterwards.
- [ ] **Step 4: Commit** — `feat: xuất/nhập tiến độ trong Cài đặt, nhắc sao lưu ở trang chủ`

---

### Task 5: Words — 6 A2 sets (90 words)

**Files:**
- Modify: `data/words.json` (append after `a2-meeting`; do not touch existing sets)

**Interfaces:**
- Consumes: format and rules of §5.3; `validateDeck` warnings (tests require 0); level checker `node /private/tmp/claude-501/s/202166484748/scratchpad/check-levels.mjs data/words.json`.

Sets, in this order, `"level": "A2"`, exactly 15 words each:
`a2-shopping` "Mua sắm & tiền bạc" · `a2-travel` "Đi lại & du lịch" · `a2-food` "Ăn uống & nhà hàng" · `a2-home` "Nhà cửa & đời sống" · `a2-health` "Sức khỏe & thời gian" · `a2-general` "Tổng hợp".

Content rules (all words):
- Oxford 3000 lowest level must equal the set level (the checker prints `0 mismatches`). A1 words are too easy for this learner: never use them.
- Fits the topic and TOEIC contexts (offices, shops, travel, restaurants, housing, health appointments, schedules). "Tổng hợp" takes useful words that fit no other topic.
- Avoid violent, criminal, drug, sexual or otherwise unsuitable senses (e.g. gun, kill, drug, prison, sex, bomb, murder).
- Unique across the whole deck (case-insensitive), including GĐ1's 30 words.
- `id` = `<setId>-<word lowercased, spaces → ->`; `pos` one of `noun, verb, adjective, adverb, preposition, conjunction, pronoun, determiner, phrase`; `ipa` US pronunciation in slashes with stress marks (`/ˈ/`, `/ˌ/`).
- `meaning`: Vietnamese, the sense used in the example first, at most 3 senses separated by `; `.
- `example`: one natural sentence, 6–16 words, workplace/daily-life TOEIC style, containing the **exact headword form** as a whole word (verbs in base form: after *to / will / can / should / please*…).
- `exampleVi`: natural Vietnamese translation of the example.

- [ ] **Step 1: Write the 6 sets** into `data/words.json`.
- [ ] **Step 2: Check levels** — run the checker; Expected: `# total 120 words, 0 mismatches` (30 old + 90 new).
- [ ] **Step 3: Run tests** — `npm test`; Expected: all pass (the real-file test requires 0 validator warnings: whole-word example, unique words, ids).
- [ ] **Step 4: Commit** — `content: thêm 6 bộ A2 (90 từ)`

---

### Task 6: Words — 8 B1 sets (120 words) and the 16-set content test

**Files:**
- Modify: `data/words.json` (append after `a2-general`)
- Modify: `tests/data.test.js` (new real-file test)

**Interfaces:**
- Consumes: everything listed in Task 5 (same rules, `"level": "B1"`).

Sets, in this order, exactly 15 words each: `b1-office` "Văn phòng & công việc" · `b1-meeting` "Họp & giao tiếp" · `b1-shopping` "Mua sắm & tiền bạc" · `b1-travel` "Đi lại & du lịch" · `b1-food` "Ăn uống & nhà hàng" · `b1-home` "Nhà cửa & đời sống" · `b1-health` "Sức khỏe & thời gian" · `b1-general` "Tổng hợp".

- [ ] **Step 1: Write the failing tests** in `tests/data.test.js` (real file, via `validateDeck`):
  - `real words.json: round-1 A2 and B1 sets exist with 15 words each` — the 16 ids `a2-office, a2-meeting, a2-shopping, a2-travel, a2-food, a2-home, a2-health, a2-general` and the same with `b1-` are all present, each with 15 words and the level matching its prefix. Look sets up by id, not position: later rounds and other levels are added in later batches, and the user may append their own sets.
  - `real words.json: a set whose id starts with a1-/a2-/b1-/b2- has that level`.
- [ ] **Step 2: Run to verify it fails** — `npm test`; Expected: the first new test fails (no `b1-` sets yet).
- [ ] **Step 3: Write the 8 sets.**
- [ ] **Step 4: Check levels** — the checker; Expected: `# total 240 words, 0 mismatches`.
- [ ] **Step 5: Run tests** — `npm test`, all pass.
- [ ] **Step 6: Commit** — `content: thêm 8 bộ B1 (120 từ), đủ 240 từ`

---

### Task 7: "Trình độ bắt đầu" and sets ordered by level (§5.3, §5.5, §5.6)

**Files:**
- Modify: `js/data.js`, `js/srs.js`, `js/storage.js`, `js/transfer.js`, `js/screens/study.js`, `js/screens/home.js`, `js/screens/settings.js`
- Test: `tests/data.test.js`, `tests/srs.test.js`, `tests/storage.test.js`, `tests/transfer.test.js`

**Interfaces:**
- `js/data.js`:
  - `LEVELS = ['A1', 'A2', 'B1', 'B2']` (exported).
  - `levelRank(level) → 0..3` (unknown level → `LEVELS.length`).
  - `validateDeck` stable-sorts `sets` by `levelRank(set.level)` (file order kept within a level), assigns `number` after sorting, builds `wordIds` in the sorted order, and copies the set's level onto each word object (`level`).
  - A set level outside `LEVELS` warns `` `Bộ ${id}: mức "${level}" không hợp lệ (A1, A2, B1, B2).` ``
  - `newWordIds(deck, startLevel) → string[]`: `deck.wordIds` whose word level rank is ≥ `levelRank(startLevel)`. An unknown `startLevel` is treated as `'A1'` (every word).
- `js/srs.js`:
  - `buildQueue(wordIds, progress, today, newLimit, newIds = wordIds)`: reviews come from `wordIds` (every learned word, any level); fresh words come only from `newIds`.
  - `computeStats(wordIds, progress, today, newIds = wordIds)`: `fresh = min(newRemainingToday, unlearned words in newIds)`. Everything else is unchanged.
- `js/storage.js`: default `shared` becomes `{ newPerDay: 10, startLevel: 'A1', updatedAt: null }`. Old saved progress gets `startLevel: 'A1'` through the existing defaults fill.
- `js/transfer.js` `parseImport`: keep `shared.startLevel` when it is in `LEVELS`, else `'A1'`.
- `study.js` and `home.js` compute `newWordIds(deck, progress.shared.startLevel)` and pass it to `buildQueue` / `computeStats`. The "Học thêm 5 từ" condition uses it too.
- `settings.js`, section "Học tập": add `segmented('Trình độ bắt đầu', [['A1','A1'],['A2','A2'],['B1','B1'],['B2','B2']], progress.shared.startLevel, v => { setShared(progress, { startLevel: v }); ctx.save(); })`. Add the note `'Từ mới lấy từ trình độ này trở lên (A1 dành cho người mới bắt đầu). Từ đã học vẫn được ôn bình thường.'`

- [ ] **Step 1: Write the failing tests:**
  - **data:**
    - `sets are ordered by level, stable within a level, numbered after sorting`: raw sets `b1-x, a2-y, a1-z, a2-w` → ids `a1-z, a2-y, a2-w, b1-x`, numbers 1–4, and `wordIds` follow that order.
    - `words carry their set level`.
    - `unknown set level warns`.
    - `newWordIds filters by start level`: A1 → all; B1 → only B1/B2; unknown → as A1.
  - **srs:**
    - `buildQueue takes fresh words only from newIds, reviews from all`.
    - `computeStats counts fresh only from newIds`.
  - **storage:** update the `createEmptyProgress` shape test. Add `saved progress without startLevel loads with A1`.
  - **transfer:** `parseImport keeps a valid startLevel, defaults an invalid one to A1`.
- [ ] **Step 2: Run to verify they fail** — `npm test`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run tests** — `npm test`, all pass. The real-file tests still pass, with no warnings.
- [ ] **Step 5: Browser check** (`127.0.0.1`, any port except 8000), at 375×812:
  1. Settings shows "Trình độ bắt đầu" with A1 selected.
  2. Choose B1: Home "từ mới" still counts, and "Học hôm nay" shows only B1 words as new.
  3. Back to A1: A1 words come first.
  4. The practice list is ordered A1, A2, B1.
  Clean up storage.
- [ ] **Step 6: Commit** — `feat: cài đặt Trình độ bắt đầu, xếp bộ theo mức`

---

### Task 8: PWA — manifest, icons, service worker, update banner

**Files:**
- Create: `manifest.webmanifest`, `sw.js` (root), `js/pwa.js`, `icons/icon-180.png`, `icons/icon-192.png`, `icons/icon-512.png`, `icons/icon-maskable-512.png`
- Create: `scripts/make-icons.mjs` (Node built-ins: `node:zlib`, `node:fs`), `scripts/sw-assets.mjs`, `scripts/bump-sw.mjs`
- Modify: `index.html` (head), `js/app.js` (register + banner), `css/style.css` (banner), `package.json` (`"bump": "node scripts/bump-sw.mjs"`)
- Test: `tests/sw.test.js`

**Interfaces:**
- `manifest.webmanifest`: `name` "Từ vựng TOEIC", `short_name` "Từ vựng", `lang` "vi", `start_url` "./", `scope` "./", `display` "standalone", `background_color`/`theme_color` `#eef1f7`, icons 192 and 512 (`purpose: "any"`) plus `icon-maskable-512.png` (`purpose: "maskable"`).
- Icons: geometric only (no text): rounded square in `--accent` `#2c3fd1` with two offset white rounded "cards"; **opaque** (iOS paints transparent pixels black); maskable keeps the art within the central 80%. Generated by `node scripts/make-icons.mjs`, PNGs committed.
- `index.html` head adds: `<link rel="manifest" href="./manifest.webmanifest">`, `<link rel="apple-touch-icon" href="./icons/icon-180.png">`, `apple-mobile-web-app-capable` and `mobile-web-app-capable` `yes`, `apple-mobile-web-app-status-bar-style` `default`, `apple-mobile-web-app-title` "Từ vựng". The head theme script also sets both `meta[name="theme-color"]` to `#eef1f7` (light) / `#0e1320` (dark) when a theme is forced (same values as `THEME_COLORS` in settings.js).
- `sw.js` (classic script, no imports):
  - `const VERSION = '<12 hex>';` `const CACHE = 'tuvung-' + VERSION;` and `const ASSETS = [` … `];` — one `'./path',` per line: `'./'`, `'./index.html'`, `'./manifest.webmanifest'`, every file under `css/`, `js/` (recursive), `data/`, and the PNGs in `icons/`.
  - `install`: open `CACHE`, `addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))` — bypasses the HTTP cache so a new version never precaches stale files. No automatic `skipWaiting`.
  - `activate`: delete caches named `tuvung-*` other than `CACHE`; `clients.claim()`.
  - `fetch`: only `GET` requests whose origin equals `self.location.origin`; everything else is not intercepted (this keeps the GĐ4 sync server uncached). Navigations → cached `./index.html`; others → `caches.match(request, { ignoreSearch: true })`; cache miss → network.
  - `message` `{ type: 'SKIP_WAITING' }` → `self.skipWaiting()`.
- `scripts/sw-assets.mjs`: `readAssets(swText) → string[]` (parses the `ASSETS` block), `readVersion(swText) → string`, `assetHash(rootDir, assets) → string` (sha256 hex over each asset except `'./'`, sorted by path, of `path + '\n' + bytes`), `listAppFiles(rootDir) → string[]` (the files ASSETS must contain, as `./…` paths).
- `scripts/bump-sw.mjs`: rewrites the `VERSION` line with `assetHash(...).slice(0, 12)` and prints `VERSION old → new`. `npm run bump` must be run after any change to an app file.
- `js/pwa.js`: `registerServiceWorker({ onUpdateReady })` — only when `'serviceWorker' in navigator` and (`location.protocol === 'https:'` or hostname `localhost` / `127.0.0.1`). Registers `'./sw.js'`. Calls `onUpdateReady(apply)` when a waiting worker exists while the page already has a controller (at registration, and on `updatefound` → `installed`). `apply()` posts `{ type: 'SKIP_WAITING' }` to the waiting worker; on `controllerchange` reload once (guard flag). On `visibilitychange` → visible, call `registration.update()` (ignore errors) so a home-screen app resumed from background still finds new versions.
- `js/app.js`: after the first `route()`, call `registerServiceWorker({ onUpdateReady: showUpdateBanner })`. `showUpdateBanner(apply)` adds one fixed `button.update-banner` **"Có bản mới — chạm để tải lại"** above the bottom safe area (≥44px), calling `apply` on tap. Never shown twice.

- [ ] **Step 1: Write the failing tests** in `tests/sw.test.js`:
  - `every ASSETS entry exists on disk`
  - `every app file is listed in ASSETS` — `listAppFiles` ⊆ `readAssets`.
  - `VERSION matches the asset hash` — failure message: `'sw.js đã cũ: chạy npm run bump'`.
  - `manifest: required fields and icon files exist` — the values above; each icon `src` exists.
  - `index.html links the manifest and apple-touch-icon to existing files`
- [ ] **Step 2: Run to verify they fail** — `npm test`.
- [ ] **Step 3: Implement** icons (run `node scripts/make-icons.mjs`), manifest, sw.js, scripts, pwa.js, index.html, app.js, CSS; then `npm run bump`.
- [ ] **Step 4: Run tests** — `npm test`, all pass.
- [ ] **Step 5: Browser check** on `http://localhost:8000` (`--bind 127.0.0.1`):
  1. Load the app. The SW is active and the cache `tuvung-<VERSION>` holds every asset.
  2. Stop the server and reload: the app still opens and "Học hôm nay" works offline.
  3. Start the server again, change one CSS value, `npm run bump`, reload: the banner appears; tapping it reloads into the new version.
  4. Revert the CSS change and `npm run bump` again.
  5. At the end, unregister the SW and delete its caches (`navigator.serviceWorker.getRegistrations()` → `unregister()`, `caches.keys()` → `caches.delete`) so later checks are not served stale files. Stop the server.
- [ ] **Step 6: Commit** — `feat: PWA — học offline, cài lên màn hình chính, báo có bản mới`

---

### Task 9: README for giai đoạn 2

**Files:**
- Modify: `README.md`

Content (Vietnamese, "bạn"):
- **§4 Thêm bộ từ:**
  - After editing `words.json`, run `npm run bump` and then `npm test`. Explain that without the bump, the app installed on the iPhone keeps the old word list.
  - Each set's `level` must be one of A1/A2/B1/B2. The app orders sets by level, so a set appended at the end still lands in its level.
- **"Trình độ bắt đầu"** (Cài đặt → Học tập): new words come from that level upward. The default is A1 (start from the beginning); choose A2/B1/B2 to skip easier words. Words already learned keep their reviews.
- **New "Cài lên iPhone":** open `https://<tên>.github.io/tu-vung-toeic/` in Safari → nút Chia sẻ → "Thêm vào MH chính". Always open the app from the icon. It works offline after the first open with internet. When the banner "Có bản mới — chạm để tải lại" appears, tap it.
- **New "Xuất / Nhập tiến độ":**
  - Export: on iPhone the share sheet opens; choose "Lưu vào Tệp". On a computer the file downloads.
  - Import: pick the file, check the date and word count, confirm. It merges and never deletes newer progress.
  - The installed app keeps its own data, separate from the Safari tab.
  - To bring GĐ1 progress over (from `http://….local:8000` or `localhost`): export there first, then import in the installed app.
  - The reminder appears after 7 days without an export.
- **New "Đưa lên GitHub Pages":**
  - The user does this part: `brew install gh`, then `gh auth login`.
  - Claude asks before the first push.
  - Then Settings → Pages → Deploy from a branch → `main` / `(root)`.
  - The repo is public and holds only code and words, never progress.
- Replace "Giới hạn của giai đoạn 1" with **"Giới hạn hiện tại"**: the other exercise types come in GĐ3, sync via the Mac in GĐ4, and plain http over Wi-Fi has no offline support (that needs GitHub Pages or localhost).

- [ ] **Step 1: Edit README.md.**
- [ ] **Step 2: Run tests** — `npm test` passes; `npm run bump` reports no change (README is not an app asset).
- [ ] **Step 3: Commit** — `docs: hướng dẫn giai đoạn 2 (cài iPhone, xuất/nhập, GitHub Pages)`

---

### Task 10: Words — 8 A1 sets (120 words) — executed right after Task 6, before Task 7

**Files:**
- Modify: `data/words.json` (append after `b1-general`; do not touch existing sets)
- Modify: `tests/data.test.js`

**Interfaces:**
- Consumes: the same rules as Task 5, with `"level": "A1"`. The level checker's total becomes 360.

Sets, in this order, exactly 15 words each: `a1-office` "Văn phòng & công việc" · `a1-meeting` "Họp & giao tiếp" · `a1-shopping` "Mua sắm & tiền bạc" · `a1-travel` "Đi lại & du lịch" · `a1-food` "Ăn uống & nhà hàng" · `a1-home` "Nhà cửa & đời sống" · `a1-health` "Sức khỏe & thời gian" · `a1-general` "Tổng hợp".

A1-specific rules:
- Content words only (nouns, verbs, adjectives, a few adverbs): no articles, pronouns, numbers, days of the week, months or other function words.
- Prefer words that appear in TOEIC contexts.
- Examples stay simple (A1 learner) but natural, 5–12 words.
- IPA is required on every word, exactly as for the other levels.

- [ ] **Step 1: Write the failing test** `real words.json: round-1 A1 sets exist with 15 words each`. Look the 8 ids up by id; each has 15 words and level `A1`.
- [ ] **Step 2: Run to verify it fails** — `npm test`.
- [ ] **Step 3: Write the 8 sets.**
- [ ] **Step 4: Check levels** — run the checker; Expected: `# total 360 words, 0 mismatches`.
- [ ] **Step 5: Run tests** — `npm test`, all pass.
- [ ] **Step 6: Commit** — `content: thêm 8 bộ A1 (120 từ)`
