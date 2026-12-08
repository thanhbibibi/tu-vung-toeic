import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  exportFileName, buildExport, parseImport, mergeInto, needsBackupReminder, formatDayVi,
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
