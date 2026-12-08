import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  exportFileName, buildExport, parseImport, mergeInto, needsBackupReminder, formatDayVi,
  previewMerge, importConfirmText, importResetWarning, importResultText,
} from '../js/transfer.js';
import { createEmptyProgress } from '../js/storage.js';
import { todayKey, addDays } from '../js/dates.js';

const rec = (lastAt, box = 2) => ({
  box, due: '2026-12-10', seen: 1, wrong: 0, firstDay: '2026-12-06', lastAt,
});
const NOW = new Date(2026, 11, 9, 6, 30);

function sample(deviceId = 'd-a') {
  const p = createEmptyProgress(deviceId);
  p.words = {
    w1: rec('2026-12-08T10:00:00.000+07:00', 3),
    w2: rec('2026-12-07T10:00:00.000+07:00', 1),
  };
  p.days = { '2026-12-08': { [deviceId]: { newCount: 2, reviewCount: 3 } } };
  return p;
}

test('exportFileName uses the local day', () => {
  assert.equal(exportFileName(NOW), 'tien-do-tuvung-2026-12-09.json');
});

test('buildExport omits local and round-trips through parseImport', () => {
  const p = sample();
  const { filename, text } = buildExport(p, NOW);
  assert.equal(filename, 'tien-do-tuvung-2026-12-09.json');
  assert.equal('local' in JSON.parse(text).progress, false);
  const r = parseImport(text);
  assert.equal(r.ok, true);
  assert.equal(r.wordCount, 2);
  assert.equal(r.skipped, 0);
  assert.deepEqual(r.progress.words, p.words);
  assert.deepEqual(r.progress.days, p.days);
  assert.equal(r.exportedAt, '2026-12-09T06:30:00.000+07:00');
});

const BAD_FILE = 'File này không phải bản xuất tiến độ của app Từ vựng TOEIC.';
const NOT_JSON = 'File không đọc được: không phải dữ liệu JSON.';
for (const [name, input, error] of [
  ['empty string', '', NOT_JSON],
  ['not json', 'not json', NOT_JSON],
  ['png-like binary', '\x89PNG\r\n\x1a\n\0\0\0', NOT_JSON],
  ['wrong shape', '{"foo":1}', BAD_FILE],
  ['newer format', JSON.stringify({ app: 'tuvung', format: 2, progress: { words: {} } }),
    'File được tạo bởi phiên bản app mới hơn. Hãy tải lại app rồi thử lại.'],
]) {
  test(`parseImport rejects ${name}`, () => {
    assert.deepEqual(parseImport(input), { ok: false, error });
  });
}

test('parseImport drops broken word records and counts them', () => {
  const text = JSON.stringify({
    app: 'tuvung', format: 1,
    progress: { words: {
      a: rec('2026-12-08T10:00:00.000+07:00'),
      b: rec('2026-12-08T11:00:00.000+07:00', 6),
      c: { box: 9 },
      d: 'x',
    } },
  });
  const r = parseImport(text);
  assert.equal(r.ok, true);
  assert.equal(r.wordCount, 2);
  assert.equal(r.skipped, 2);
  assert.deepEqual(Object.keys(r.progress.words).sort(), ['a', 'b']);
  assert.equal(r.exportedAt, null);
  assert.equal(r.progress.deviceId, 'import');
  assert.deepEqual(r.progress.shared, { newPerDay: 10, startLevel: 'A1', updatedAt: null });
  assert.equal(r.progress.resetAt, null);
});

test('mergeInto twice: second call reports 0 changes and days unchanged', () => {
  const target = createEmptyProgress('d-a');
  const other = sample('d-b');
  const parsed = parseImport(buildExport(other, NOW).text);
  const first = mergeInto(target, parsed.progress);
  assert.equal(first.changed, 2);
  const daysAfter = structuredClone(target.days);
  const second = mergeInto(target, parsed.progress);
  assert.equal(second.changed, 0);
  assert.deepEqual(target.days, daysAfter);
});

test('mergeInto keeps the target object identity', () => {
  const target = createEmptyProgress('d-a');
  const ref = target;
  mergeInto(target, parseImport(buildExport(sample('d-b'), NOW).text).progress);
  assert.equal(target, ref);
  assert.equal(target.deviceId, 'd-a');
  assert.equal(Object.keys(target.words).length, 2);
});

test('needsBackupReminder', () => {
  const today = todayKey(new Date(2026, 11, 9));
  const withWords = (day) => {
    const p = createEmptyProgress('d');
    p.words = { w1: rec('2026-12-08T10:00:00.000+07:00') };
    if (day) p.days = { [day]: { d: { newCount: 1 } } };
    return p;
  };
  assert.equal(needsBackupReminder(createEmptyProgress('d'), today), false);
  const synced = withWords(addDays(today, -30));
  synced.local.syncUrl = 'https://example.com/x';
  assert.equal(needsBackupReminder(synced, today), false);
  assert.equal(needsBackupReminder(withWords(addDays(today, -7)), today), true);
  assert.equal(needsBackupReminder(withWords(addDays(today, -6)), today), false);
  assert.equal(needsBackupReminder(withWords(null), today), false);
  const exported = withWords(addDays(today, -1));
  exported.local.lastExportAt = addDays(today, -8) + 'T08:00:00.000+07:00';
  assert.equal(needsBackupReminder(exported, today), true);
});

test('formatDayVi', () => {
  assert.equal(formatDayVi('2026-12-09T08:00:00.000+07:00'), '09/12/2026');
  assert.equal(formatDayVi('2026-12-09'), '09/12/2026');
});

test('parseImport keeps a valid startLevel, defaults an invalid one to A1', () => {
  const mk = (shared) => JSON.stringify({ app: 'tuvung', format: 1, progress: { words: {}, shared } });
  const ok = parseImport(mk({ newPerDay: 8, startLevel: 'B1', updatedAt: '2026-12-08T10:00:00.000+07:00' }));
  assert.equal(ok.progress.shared.startLevel, 'B1');
  assert.equal(ok.progress.shared.newPerDay, 8);
  assert.equal(parseImport(mk({ newPerDay: 8, startLevel: 'C9', updatedAt: null })).progress.shared.startLevel, 'A1');
  assert.equal(parseImport(mk({ newPerDay: 8, updatedAt: null })).progress.shared.startLevel, 'A1');
  assert.equal(parseImport(mk(null)).progress.shared.startLevel, 'A1');
});

// --- Nhập file: xem trước, cảnh báo khi file có lần xóa tiến độ, báo kết quả đúng ---

const at = (day, time = '10:00') => `2026-12-${day}T${time}:00.000+07:00`;
const counts = ({ added, updated, removed, blockedByLocalReset }) => ({ added, updated, removed, blockedByLocalReset });
const ZERO = { added: 0, updated: 0, removed: 0, blockedByLocalReset: 0 };
const fileOf = (p) => parseImport(buildExport(p, NOW).text).progress;

test('previewMerge plain case: counts new and updated words, changes nothing', () => {
  const mine = createEmptyProgress('d-a');
  mine.words = { a: rec(at('07'), 2), b: rec(at('08'), 3) };
  const other = createEmptyProgress('d-b');
  other.words = { a: rec(at('08'), 3), b: rec(at('07'), 1), c: rec(at('08'), 1) };
  const before = structuredClone(mine);
  const p = previewMerge(mine, fileOf(other));
  assert.deepEqual(mine, before, 'previewMerge must not touch this device');
  assert.deepEqual(counts(p), { added: 1, updated: 1, removed: 0, blockedByLocalReset: 0 });
  assert.deepEqual(Object.keys(p.merged.words).sort(), ['a', 'b', 'c']);
  assert.equal(p.merged.words.a.box, 3);
  assert.equal(p.merged.words.b.box, 3);
  assert.equal(p.resetAt, null);
});

test('Case A: a file with a later reset removes older words here; mergeInto applies the preview', () => {
  const phone = createEmptyProgress('d-phone');
  phone.words = { a: rec(at('06')), b: rec(at('07')), c: rec(at('07', '20:00')) };
  phone.days = {
    '2026-12-06': { 'd-phone': { reviewed: 0, new: 1 } },
    '2026-12-07': { 'd-phone': { reviewed: 1, new: 2 } },
  };
  const mac = createEmptyProgress('d-mac');
  mac.resetAt = at('08', '09:00');
  mac.words = { a: rec(at('08'), 2), d: rec(at('08', '11:00'), 2) };
  mac.days = { '2026-12-08': { 'd-mac': { reviewed: 0, new: 2 } } };
  const file = fileOf(mac);

  const p = previewMerge(phone, file);
  assert.deepEqual(counts(p), { added: 1, updated: 1, removed: 2, blockedByLocalReset: 0 });
  assert.equal(p.resetAt, mac.resetAt);
  assert.deepEqual(Object.keys(p.merged.words).sort(), ['a', 'd']);
  assert.deepEqual(Object.keys(p.merged.days), ['2026-12-08']);
  assert.equal(Object.keys(phone.words).length, 3, 'nothing applied by the preview');

  const r = mergeInto(phone, file);
  assert.deepEqual(counts(r), counts(p));
  assert.equal(r.changed, 4);
  assert.equal(r.resetAt, mac.resetAt);
  assert.deepEqual(phone, p.merged);
  assert.deepEqual(counts(mergeInto(phone, file)), ZERO, 're-import after the reset changes nothing');
});

test('Case B: this device reset after the file was made, so the file words are blocked', () => {
  const file = fileOf(sample('d-a')); // w1 08/12, w2 07/12
  const mine = createEmptyProgress('d-a');
  mine.resetAt = at('09', '08:00');
  mine.words = { x: rec(at('09', '09:00')) };
  const p = previewMerge(mine, file);
  assert.deepEqual(counts(p), { added: 0, updated: 0, removed: 0, blockedByLocalReset: 2 });
  assert.equal(p.resetAt, mine.resetAt);
  assert.deepEqual(Object.keys(p.merged.words), ['x']);
  const r = mergeInto(mine, file);
  assert.deepEqual(counts(r), counts(p));
  assert.equal(r.changed, 0);

  // Một từ trong file được học sau lần xóa (ở máy khác) vẫn được gộp.
  const other = sample('d-b');
  other.words.w3 = rec(at('09', '10:00'), 2);
  assert.deepEqual(counts(previewMerge(mine, fileOf(other))), { added: 1, updated: 0, removed: 0, blockedByLocalReset: 2 });
});

test('re-importing the same file, or this device\'s own export, reports all zero', () => {
  const target = createEmptyProgress('d-a');
  const file = fileOf(sample('d-b'));
  assert.deepEqual(counts(mergeInto(target, file)), { added: 2, updated: 0, removed: 0, blockedByLocalReset: 0 });
  assert.deepEqual(counts(previewMerge(target, file)), ZERO);
  assert.deepEqual(counts(mergeInto(target, file)), ZERO);
  assert.deepEqual(counts(mergeInto(target, fileOf(target))), ZERO);
});

test('importConfirmText names the file date and word count, and promises no "không mất"', () => {
  const t = importConfirmText(parseImport(buildExport(sample(), NOW).text));
  assert.match(t, /^File xuất ngày 09\/12\/2026, có 2 từ đã học\./);
  assert.match(t, /Gộp/);
  assert.doesNotMatch(t, /không mất/);
});

test('parseImport ignores an unusable exportedAt and the confirm text omits the date', () => {
  for (const bad of ['yesterday', '2026', '2026-13-45T10:00:00.000+07:00', 42, '', null, { y: 2026 }]) {
    const r = parseImport(JSON.stringify({ app: 'tuvung', format: 1, exportedAt: bad, progress: { words: {} } }));
    assert.equal(r.ok, true);
    assert.equal(r.exportedAt, null, `exportedAt ${JSON.stringify(bad)}`);
    const t = importConfirmText(r);
    assert.match(t, /^File có 0 từ đã học\./);
    assert.doesNotMatch(t, /undefined|NaN|xuất ngày/);
  }
  const ok = parseImport(JSON.stringify({ app: 'tuvung', format: 1, exportedAt: '2026-12-09', progress: { words: {} } }));
  assert.equal(ok.exportedAt, '2026-12-09');
});

test('importResetWarning: none without removals; otherwise names the reset day and the count', () => {
  assert.equal(importResetWarning({ removed: 0, resetAt: at('08', '09:00') }), null);
  const t = importResetWarning({ removed: 2, resetAt: at('08', '09:00') });
  assert.match(t, /^File này có lần "Xóa toàn bộ tiến độ" ngày 08\/12\/2026\./);
  assert.match(t, /xóa 2 từ/);
  assert.match(t, /Vẫn gộp\?$/);
});

test('importResultText reports counts truthfully and explains a local reset', () => {
  const reset = at('09', '08:00');
  assert.equal(importResultText({ added: 1, updated: 1, removed: 2, blockedByLocalReset: 0, resetAt: at('08', '09:00') }),
    'Đã gộp: 1 từ mới, 1 từ cập nhật, 2 từ bị xóa theo lần xóa tiến độ.');
  assert.equal(importResultText({ added: 3, updated: 0, removed: 0, blockedByLocalReset: 0, resetAt: null }),
    'Đã gộp: 3 từ mới.');
  assert.equal(importResultText({ ...ZERO, resetAt: null }),
    'Không có gì mới để gộp: mọi từ trong file đã có trên máy này.');
  assert.equal(importResultText({ ...ZERO, blockedByLocalReset: 2, resetAt: reset }),
    'Không có gì để gộp: 2 từ trong file đều được học trước lần bạn xóa toàn bộ tiến độ ngày 09/12/2026 trên máy này.');
  assert.equal(importResultText({ added: 1, updated: 0, removed: 0, blockedByLocalReset: 2, resetAt: reset }),
    'Đã gộp: 1 từ mới. 2 từ khác trong file được học trước lần bạn xóa toàn bộ tiến độ ngày 09/12/2026 trên máy này nên không được gộp.');
});
