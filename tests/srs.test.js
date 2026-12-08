import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  INTERVALS, MASTERED_BOX, applyAnswer, isDue, newDoneToday,
  newRemainingToday, buildQueue, computeStats,
} from '../js/srs.js';

const T = '2026-12-08';
const S = '2026-12-08T09:00:00';
const rec = (box, due, extra = {}) => ({ box, due, seen: 1, wrong: 0, firstDay: '2026-11-01', lastAt: S, ...extra });
const progress = (words = {}, days = {}, newPerDay = 10) => ({
  schema: 1, deviceId: 'd-a', resetAt: null, words, days,
  shared: { newPerDay, updatedAt: null }, local: {},
});

test('constants', () => {
  assert.deepEqual(INTERVALS, [1, 2, 4, 7, 14, 30]);
  assert.equal(MASTERED_BOX, 6);
});

test('new word remembered goes to box 2', () => {
  assert.deepEqual(applyAnswer(undefined, true, T, S),
    { box: 2, due: '2026-12-10', seen: 1, wrong: 0, firstDay: T, lastAt: S });
});

test('new word forgotten goes to box 1', () => {
  assert.deepEqual(applyAnswer(undefined, false, T, S),
    { box: 1, due: '2026-12-09', seen: 1, wrong: 1, firstDay: T, lastAt: S });
});

test('box 3 remembered moves to box 4', () => {
  const r = applyAnswer(rec(3, T), true, T, S);
  assert.equal(r.box, 4);
  assert.equal(r.due, '2026-12-15');
  assert.equal(r.seen, 2);
});

test('box 6 remembered stays in box 6', () => {
  const r = applyAnswer(rec(6, T), true, T, S);
  assert.equal(r.box, 6);
  assert.equal(r.due, '2027-01-07');
});

test('box 5 forgotten returns to box 1 and keeps firstDay', () => {
  const r = applyAnswer(rec(5, T), false, T, S);
  assert.equal(r.box, 1);
  assert.equal(r.due, '2026-12-09');
  assert.equal(r.firstDay, '2026-11-01');
  assert.equal(r.wrong, 1);
});

test('applyAnswer does not mutate the old record', () => {
  const old = rec(3, T);
  const copy = { ...old };
  applyAnswer(old, false, T, S);
  assert.deepEqual(old, copy);
});

test('isDue compares due to today', () => {
  assert.equal(isDue(rec(1, T), T), true);
  assert.equal(isDue(rec(1, '2026-12-07'), T), true);
  assert.equal(isDue(rec(1, '2026-12-09'), T), false);
});

test('buildQueue orders reviews by due then box, skips not-due, fresh by file order', () => {
  const p = progress({
    a: rec(3, '2026-12-07'),
    b: rec(1, '2026-12-08'),
    c: rec(2, '2026-12-07'),
    d: rec(1, '2026-12-20'),
  });
  const q = buildQueue(['a', 'b', 'c', 'd', 'n1', 'n2', 'n3'], p, T, 2);
  assert.deepEqual(q.reviews, ['c', 'a', 'b']);
  assert.deepEqual(q.fresh, ['n1', 'n2']);
});

test('buildQueue is empty when everything is learned and nothing is due', () => {
  const p = progress({ a: rec(2, '2026-12-20'), b: rec(3, '2026-12-25') });
  assert.deepEqual(buildQueue(['a', 'b'], p, T, 10), { reviews: [], fresh: [] });
});

test('newRemainingToday sums across devices', () => {
  const p = progress({}, { [T]: { 'd-a': { reviewed: 0, new: 6 }, 'd-b': { reviewed: 0, new: 3 } } });
  assert.equal(newDoneToday(p, T), 9);
  assert.equal(newRemainingToday(p, T), 1);
});

test('newRemainingToday is 0 when over the limit', () => {
  const p = progress({}, { [T]: { 'd-a': { reviewed: 0, new: 8 }, 'd-b': { reviewed: 0, new: 5 } } });
  assert.equal(newRemainingToday(p, T), 0);
});

test('computeStats ignores orphan ids and counts streak, due, mastered, fresh', () => {
  const p = progress({
    a: rec(6, '2026-12-01'),
    b: rec(2, '2026-12-08'),
    orphan: rec(6, '2026-12-01'),
  }, {
    [T]: { 'd-a': { reviewed: 2, new: 1 } },
    '2026-12-07': { 'd-a': { reviewed: 1, new: 0 } },
    '2026-12-05': {},
  });
  const s = computeStats(['a', 'b', 'x', 'y'], p, T);
  assert.deepEqual(s, { due: 2, fresh: 2, streak: 2, mastered: 1 });
});

test('computeStats fresh is capped by unlearned words', () => {
  const p = progress({ a: rec(2, '2026-12-20') });
  assert.equal(computeStats(['a', 'b'], p, T).fresh, 1);
});

test('buildQueue takes fresh words only from newIds, reviews from all', () => {
  const p = progress({ a: rec(1, '2026-12-08') });
  const q = buildQueue(['a', 'n1', 'n2', 'n3'], p, T, 5, ['n2', 'n3']);
  assert.deepEqual(q.reviews, ['a']);
  assert.deepEqual(q.fresh, ['n2', 'n3']);
});

test('computeStats counts fresh only from newIds', () => {
  const p = progress({ a: rec(2, '2026-12-20') });
  assert.equal(computeStats(['a', 'n1', 'n2', 'n3'], p, T, ['n3']).fresh, 1);
  assert.equal(computeStats(['a', 'n1', 'n2', 'n3'], p, T, []).fresh, 0);
});
