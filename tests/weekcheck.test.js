import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyProgress } from '../js/storage.js';
import {
  defaultWeekCheck,
  weekCheckState,
  earliestFirstDay,
  checkSince,
  checkWordIds,
  checkResult,
  recordCheck,
  finishCheck,
  isCheckDue,
  checkKind,
} from '../js/weekcheck.js';

const rec = (firstDay, box = 3) => ({
  box,
  due: '2026-12-30',
  seen: 2,
  wrong: 0,
  firstDay,
  lastAt: '2026-12-01T08:00:00.000+07:00',
});

test('defaultWeekCheck returns fresh default object', () => {
  assert.deepEqual(defaultWeekCheck(), { lastDoneDay: null, since: null, answered: [] });
});

test('checkSince: chưa kiểm tra lần nào thì là firstDay sớm nhất, chưa học gì thì là hôm nay', () => {
  const p = createEmptyProgress('d-test');
  assert.equal(earliestFirstDay(p), null);
  assert.equal(checkSince(p, '2026-12-20'), '2026-12-20');
  p.words = { a: rec('2026-12-10'), b: rec('2026-12-03'), e: { ...rec('x'), firstDay: undefined } };
  assert.equal(earliestFirstDay(p), '2026-12-03');
  assert.equal(checkSince(p, '2026-12-20'), '2026-12-03');
});

test('checkSince: dùng lastDoneDay, và since đang có thì ưu tiên since', () => {
  const p = createEmptyProgress('d-test');
  p.local.weekCheck.lastDoneDay = '2026-12-10';
  assert.equal(checkSince(p, '2026-12-20'), '2026-12-10');
  p.local.weekCheck.since = '2026-12-05';
  assert.equal(checkSince(p, '2026-12-20'), '2026-12-05');
});

test('checkWordIds lọc theo firstDay >= since, bỏ từ chưa học, thiếu firstDay, đã trả lời', () => {
  const p = createEmptyProgress('d-test');
  p.words = { a: rec('2026-12-13'), b: rec('2026-12-14'), c: rec('2026-12-20'), e: { ...rec('x'), firstDay: undefined } };
  p.local.weekCheck.lastDoneDay = '2026-12-14';
  assert.deepEqual(checkWordIds(p, ['a', 'b', 'c', 'd', 'e'], '2026-12-20'), ['b', 'c']);
  p.local.weekCheck.answered = [{ id: 'b', ok: true }];
  assert.deepEqual(checkWordIds(p, ['a', 'b', 'c', 'd', 'e'], '2026-12-20'), ['c']);
});

test('lần đầu: từ làm nút sáng lên cũng có trong bài', () => {
  const p = createEmptyProgress('d-test');
  p.words = { a: rec('2026-12-01'), b: rec('2026-12-03') };
  assert.equal(isCheckDue(p, ['a', 'b'], '2026-12-08'), true);
  assert.deepEqual(checkWordIds(p, ['a', 'b'], '2026-12-08'), ['a', 'b']);
});

test('recordCheck sai: về hộp 1, hạn ngày mai, ghi answered và cố định since', () => {
  const p = createEmptyProgress('d-test');
  p.words = { b: rec('2026-12-14', 4) };
  recordCheck(p, 'b', false, new Date('2026-12-20T10:00:00+07:00'));
  assert.equal(p.words.b.box, 1);
  assert.equal(p.words.b.due, '2026-12-21');
  assert.deepEqual(p.local.weekCheck.answered, [{ id: 'b', ok: false }]);
  assert.equal(p.local.weekCheck.since, '2026-12-14');
});

test('recordCheck đúng: không đổi bản ghi từ', () => {
  const p = createEmptyProgress('d-test');
  p.words = { b: rec('2026-12-14', 4) };
  const before = structuredClone(p.words.b);
  recordCheck(p, 'b', true, new Date('2026-12-20T10:00:00+07:00'));
  assert.deepEqual(p.words.b, before);
  assert.deepEqual(p.local.weekCheck.answered, [{ id: 'b', ok: true }]);
});

test('recordCheck không ghi trùng một từ', () => {
  const p = createEmptyProgress('d-test');
  p.words = { b: rec('2026-12-14', 4) };
  const now = new Date('2026-12-20T10:00:00+07:00');
  recordCheck(p, 'b', false, now);
  const after = structuredClone(p.words.b);
  recordCheck(p, 'b', false, now);
  assert.equal(p.local.weekCheck.answered.length, 1);
  assert.deepEqual(p.words.b, after);
});

test('checkResult và finishCheck', () => {
  const p = createEmptyProgress('d-test');
  p.local.weekCheck.answered = [{ id: 'a', ok: true }, { id: 'b', ok: false }, { id: 'c', ok: true }];
  assert.deepEqual(checkResult(p), { total: 3, remembered: 2, forgotIds: ['b'] });
  finishCheck(p, '2026-12-20');
  assert.deepEqual(p.local.weekCheck, { lastDoneDay: '2026-12-20', since: null, answered: [] });
});

test('trả lời hết nhưng chưa finish: checkWordIds rỗng, checkResult vẫn còn kết quả', () => {
  const p = createEmptyProgress('d-test');
  p.words = { b: rec('2026-12-14') };
  p.local.weekCheck = { lastDoneDay: null, since: '2026-12-14', answered: [{ id: 'b', ok: true }] };
  assert.deepEqual(checkWordIds(p, ['b'], '2026-12-20'), []);
  assert.equal(checkResult(p).total, 1);
});

test('isCheckDue', () => {
  const p = createEmptyProgress('d-test');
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
  const p = createEmptyProgress('d-test');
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
