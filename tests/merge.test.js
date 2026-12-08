import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeProgress } from '../js/merge.js';

const rec = (lastAt, box = 1) => ({
  box, due: '2026-12-10', seen: 1, wrong: 0, firstDay: '2026-12-06', lastAt,
});
const prog = (over = {}) => ({
  schema: 1,
  deviceId: 'd-a',
  resetAt: null,
  words: {},
  days: {},
  shared: { newPerDay: 10, updatedAt: null },
  local: { theme: 'auto' },
  ...over,
});

test('newer lastAt wins per word, from either side', () => {
  const mine = prog({ words: {
    w1: rec('2026-12-08T10:00:00.000+07:00', 3),
    w2: rec('2026-12-07T10:00:00.000+07:00', 1),
  } });
  const other = prog({ deviceId: 'd-b', words: {
    w1: rec('2026-12-07T10:00:00.000+07:00', 1),
    w2: rec('2026-12-08T10:00:00.000+07:00', 4),
  } });
  const r = mergeProgress(mine, other);
  assert.equal(r.words.w1.box, 3);
  assert.equal(r.words.w2.box, 4);
});

test('word present on one side only is kept', () => {
  const mine = prog({ words: { a: rec('2026-12-08T10:00:00.000+07:00', 2) } });
  const other = prog({ words: { b: rec('2026-12-08T11:00:00.000+07:00', 3) } });
  const r = mergeProgress(mine, other);
  assert.deepEqual(Object.keys(r.words).sort(), ['a', 'b']);
  assert.equal(r.words.a.box, 2);
  assert.equal(r.words.b.box, 3);
});

test('instants, not strings: +07:00 vs +00:00', () => {
  // string order says mine is later; as instants mine is 03:00Z, other 05:00Z
  const mine = prog({ words: { w: rec('2026-12-08T10:00:00.000+07:00', 2) } });
  const other = prog({ words: { w: rec('2026-12-08T05:00:00.000+00:00', 4) } });
  assert.equal(mergeProgress(mine, other).words.w.box, 4);
});

test('resetAt: later reset wins, drops older words and day entries before the reset day', () => {
  const mine = prog({
    words: {
      A: rec('2026-12-07T10:00:00.000+07:00', 2),
      B: rec('2026-12-08T10:00:00.000+07:00', 3),
    },
    days: {
      '2026-12-07': { 'd-a': { reviewed: 5, new: 5 } },
      '2026-12-08': { 'd-a': { reviewed: 2, new: 1 } },
    },
  });
  const other = prog({ deviceId: 'd-b', resetAt: '2026-12-08T09:00:00.000+07:00' });
  const r = mergeProgress(mine, other);
  assert.equal(r.resetAt, '2026-12-08T09:00:00.000+07:00');
  assert.deepEqual(Object.keys(r.words), ['B']);
  assert.deepEqual(Object.keys(r.days), ['2026-12-08']);
});

test('days: union of days and devices, max per field', () => {
  const mine = prog({ days: { '2026-12-08': { 'd-a': { reviewed: 3, new: 2 } } } });
  const other = prog({ days: { '2026-12-08': {
    'd-a': { reviewed: 5, new: 1 },
    'd-b': { reviewed: 1, new: 4 },
  } } });
  const r = mergeProgress(mine, other);
  assert.deepEqual(r.days, { '2026-12-08': {
    'd-a': { reviewed: 5, new: 2 },
    'd-b': { reviewed: 1, new: 4 },
  } });
});

test('shared: later updatedAt wins; null loses', () => {
  const older = { newPerDay: 5, updatedAt: '2026-12-01T09:00:00.000+07:00' };
  const newer = { newPerDay: 20, updatedAt: '2026-12-02T09:00:00.000+07:00' };
  const never = { newPerDay: 10, updatedAt: null };
  assert.equal(mergeProgress(prog({ shared: older }), prog({ shared: newer })).shared.newPerDay, 20);
  assert.equal(mergeProgress(prog({ shared: newer }), prog({ shared: older })).shared.newPerDay, 20);
  assert.equal(mergeProgress(prog({ shared: never }), prog({ shared: older })).shared.newPerDay, 5);
  assert.equal(mergeProgress(prog({ shared: older }), prog({ shared: never })).shared.newPerDay, 5);
});

test('local and deviceId always come from the first argument', () => {
  const mine = prog({ deviceId: 'd-a', local: { theme: 'dark' } });
  const other = prog({ deviceId: 'd-b', local: { theme: 'light' } });
  const r = mergeProgress(mine, other);
  assert.equal(r.deviceId, 'd-a');
  assert.deepEqual(r.local, { theme: 'dark' });
  const noLocal = prog({ deviceId: 'd-b' });
  delete noLocal.local;
  assert.deepEqual(mergeProgress(mine, noLocal).local, { theme: 'dark' });
});

const fixtureA = () => prog({
  schema: 1, resetAt: '2026-12-05T00:00:00.000+07:00',
  words: { w1: rec('2026-12-08T10:00:00.000+07:00', 3), w2: rec('2026-12-07T10:00:00.000+07:00', 1) },
  days: { '2026-12-08': { 'd-a': { reviewed: 3, new: 2 } } },
  shared: { newPerDay: 5, updatedAt: '2026-12-01T09:00:00.000+07:00' },
});
const fixtureB = () => prog({
  deviceId: 'd-b', schema: 2, resetAt: '2026-12-06T00:00:00.000+07:00',
  words: { w1: rec('2026-12-08T04:00:00.000+00:00', 4), w3: rec('2026-12-08T12:00:00.000+07:00', 2) },
  days: { '2026-12-08': { 'd-a': { reviewed: 1, new: 9 }, 'd-b': { reviewed: 4, new: 4 } } },
  shared: { newPerDay: 15, updatedAt: '2026-12-02T09:00:00.000+07:00' },
});

test('idempotent: merge(merge(a,b), b) deep-equals merge(a,b)', () => {
  const once = mergeProgress(fixtureA(), fixtureB());
  const twice = mergeProgress(once, fixtureB());
  assert.deepEqual(twice, once);
});

test('commutative except local/deviceId', () => {
  const ab = mergeProgress(fixtureA(), fixtureB());
  const ba = mergeProgress(fixtureB(), fixtureA());
  for (const r of [ab, ba]) { delete r.local; delete r.deviceId; }
  assert.deepEqual(ab, ba);
  assert.equal(ab.schema, 2);
});

test('equal lastAt, different records: same winner in both orders', () => {
  const at = '2026-12-08T10:00:00.000+07:00';
  const a = prog({ words: { w: rec(at, 2) }, shared: { newPerDay: 5, updatedAt: at } });
  const b = prog({ words: { w: rec(at, 4) }, shared: { newPerDay: 9, updatedAt: at } });
  const ab = mergeProgress(a, b);
  const ba = mergeProgress(b, a);
  assert.deepEqual(ab.words.w, ba.words.w);
  assert.deepEqual(ab.shared, ba.shared);
});

test('does not mutate inputs and shares no references', () => {
  const mine = fixtureA();
  const other = fixtureB();
  const mineClone = structuredClone(mine);
  const otherClone = structuredClone(other);
  const r = mergeProgress(mine, other);
  assert.deepEqual(mine, mineClone);
  assert.deepEqual(other, otherClone);
  r.words.w1.box = 99;
  r.words.w2.box = 99;
  r.words.w3.box = 99;
  r.days['2026-12-08']['d-a'].reviewed = 99;
  r.days['2026-12-08']['d-b'].reviewed = 99;
  r.shared.newPerDay = 99;
  r.local.theme = 'x';
  assert.deepEqual(mine, mineClone);
  assert.deepEqual(other, otherClone);
});
