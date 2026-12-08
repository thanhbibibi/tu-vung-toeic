# GĐ2 — deferred review items

Minor findings and parked items from the giai đoạn 2 reviews (branch gd2-pwa-xuat-nhap, final head 124a7d1). The final whole-branch review triaged them all as safe to ship; the GĐ3 plan should read this list and fold in what it touches.

Already fixed in 124a7d1 (final fix wave), listed below only for history: Blob URL revoke (now 60 s), mergeInto/previewMerge tests with an incoming reset, dotfiles skipped by listAppFiles, service worker registered before loadDeck, update banner overlap, unchecked exportedAt, README drag-and-drop quotes, `.nojekyll`, stale design.md line, share sheet only on touch devices.

## Deferred minors

- Ruling: GĐ1 deferred minors folded in — M-3 (blocked storage) and M-8 (render errors) into T3, re-review (a) corrupt backup once and (b) keep scroll into T3, M-9 (theme-color on load) into T7; re-review (c) stale queue after reset left as is (no data loss); M-2/M-7/M-10 stay deferred — cost if wrong: small extra diff in T3/T7.
- Task 1: minor (deferred): merge.js uses `in`/`??` on plain objects — ids like "constructor"/"__proto__" read the prototype chain (use Object.hasOwn / null-proto); matters for GĐ4 server + import
- Task 1: minor (deferred): unparseable resetAt still yields resetDay → drops every day entry (normalize to null)
- Task 1: minor (deferred): NaN day counts pass typeof check; tests lack reset-drop in commutativity/idempotence fixtures, resetAt tie, missing lastAt + reset
- Task 2: minor (deferred): parseImport/cleanDays write `__proto__` keys into plain objects (use null-proto or skip) — same family as Task 1 prototype minor
- Task 2: minor (deferred): format accepts 0/negative/fractional; seen/wrong/firstDay unvalidated; Blob URL revoked after 1 s (raise to ~10 s for slow iOS)
- Task 2: minor (deferred): tests lack mergeInto with incoming reset (removed words counted), cleanDays junk, words-array/progress-null rejection
- Task 3: minor (deferred): corrupt-key stamp loop uses `!== null` (spins if a store returns undefined; use != null)
- Task 3: minor (deferred): chooseStore probes getItem only — a store that reads but throws on setItem keeps toasting "bộ nhớ đầy" instead of switching to memory store
- Task 3: minor (deferred): notice de-dup hides a second same-kind corruption; memory-store refresh regenerates deviceId before first save (matters in GĐ4); redundant old getItem-throws test
- Task 4: minor (deferred): cancelled iOS picker leaves hidden inputs accumulating in body until reload (reuse one input)
- Task 4: minor (deferred): export/import catch blocks swallow errors without console.error; reminder margin-top -8px and --ink-soft contrast need a visual check
- Task 5: minor (deferred): a2-shopping credit meaning should mention "thẻ tín dụng"; a2-travel airline example slightly awkward ("flying with to Singapore"); a2-health headache "chứng đau đầu" → "cơn đau đầu"
- Parked content minors for the final fix wave: b1-home-heating example ("central heating" foreign to VN learner); b1-travel-access exampleVi "kết nối" → "truy cập"; plus earlier A2 minors (credit meaning, airline example, headache wording).
- Parked content minors (final fix wave): a1-shopping-bill add "(Mỹ)" to banknote sense; a1-health-minute lead with "một lát".
- Parked minors (final fix wave): normalise shared.startLevel on load/merge with LEVELS.includes (else 'A1'); B2 chosen while no B2 sets exist → 0 new words, consider a hint in Settings; unknown-level words pass every filter (warned at load).
- Task 8: minor (deferred): listAppFiles includes dotfiles (.DS_Store on Mac would fail npm test and tempt adding it to ASSETS → 404 → installs blocked) — skip names starting with "."
- Task 8: minor (deferred): ASSETS checked on disk not in git (git ls-files check would catch uncommitted files)
- Task 8: minor (deferred): bad words.json release → start() returns before SW registration → no in-app update path (register before loadDeck)
- Task 8: minor (deferred): reg.installing at registration not tracked → no banner that session
- Task 8: minor (deferred): caches.match searches all caches; prefer caches.open(CACHE).match
- Task 8: minor (deferred): icons full-bleed square (not rounded) on non-masking launchers; comment "66% giữa" inaccurate
- Task 8: minor (deferred): banner fixed 76px above safe area may cover content; no live region
- Task 8: minor (deferred): no automated tests for pwa.js / sw fetch runtime behaviour
- Task 8: minor (deferred): shift-reloaded tab starts with hadController=false → its first real update won't auto-reload (same as suggested fix; acceptable)
- Task 9: minor (deferred): "Trình độ bắt đầu" heading unnumbered between mục 4 and 5
- Task 9: minor (deferred): mục 1 tells reader to drag folder AND keep quotes — dragged path has backslash-escaped spaces that break inside quotes (likely real for a path with spaces; final review should weigh it)
- Task 9: minor (deferred): import steps don't name buttons "Xuất file tiến độ"/"Nhập file tiến độ"
- Task 9: minor (deferred): mục 5 "rồi bấm Enter, rồi chạy:" clumsy; mục 6 npm run bump doesn't repeat the cd step
- Final fix wave: fixer concerns logged as deferred minors — toasts last 3 s (long import messages); spec §5.12 doesn't mention the new second confirm; parseImport accepts odd resetAt like '2026' (date omitted in texts).

## Parked with rulings

- Final review: parked — Minor 9 CDN stale file during precache (Pages CDN max-age 600) — Ruling: low odds, cache:'reload' + content-hash VERSION; revisit if a mixed-version report ever appears — cost if wrong: one broken launch until the next deploy.
- Final review: parked — Minor 11 backup reminder right after first import into fresh installed app — Ruling: harmless, arguably correct — cost: one extra reminder.
- Final review: parked — content polish (credit, airline, headache, heating, access exampleVi, bill "(Mỹ)", minute "một lát") — Ruling: none wrong; goes into the next content batch — cost: none.
- Final review: parked — zero-count import toast says "Không có gì mới để gộp" even when only shared settings/day stats changed (or a newer reset dropped old day history with removed=0) — Ruling: no word or progress loss involved, wording-only; fix with "Không có từ nào mới…" in GĐ3 — cost if wrong: a misleading toast in a rare case.
- Final review: parked — toasts fixed at 3 s while new import toasts are 110–150 chars — Ruling: GĐ3 polish (longer duration for long toasts) — cost: a hard-to-read toast.
- Final review: parked — spec §5.12 doesn't mention the second confirm — Ruling: update spec with the next docs change — cost: none.
