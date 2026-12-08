import { test } from 'node:test';
import assert from 'node:assert/strict';
import { todayKey, addDays, nowStamp, computeStreak } from '../js/dates.js';

test('todayKey uses local calendar day, not UTC', () => {
  // 23:30 UTC on 07/12 is 06:30 on 08/12 in Vietnam
  assert.equal(todayKey(new Date('2026-12-07T23:30:00Z')), '2026-12-08');
});

test('todayKey on local midnight', () => {
  assert.equal(todayKey(new Date(2026, 11, 8, 0, 5)), '2026-12-08');
});

test('addDays crosses month and year boundaries', () => {
  assert.equal(addDays('2026-12-30', 3), '2027-01-02');
});

test('addDays goes backwards across month boundary', () => {
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
});

test('nowStamp formats local time with +07:00 offset', () => {
  assert.equal(nowStamp(new Date('2026-12-08T07:32:05.120Z')), '2026-12-08T14:32:05.120+07:00');
});

test('computeStreak counts consecutive days ending today', () => {
  assert.equal(computeStreak(new Set(['2026-12-06', '2026-12-07', '2026-12-08']), '2026-12-08'), 3);
});

test('computeStreak keeps streak alive when today not yet studied', () => {
  assert.equal(computeStreak(new Set(['2026-12-06', '2026-12-07']), '2026-12-08'), 2);
});

test('computeStreak is 0 when streak broken', () => {
  assert.equal(computeStreak(new Set(['2026-12-05', '2026-12-06']), '2026-12-08'), 0);
});

test('computeStreak is 0 for empty set', () => {
  assert.equal(computeStreak(new Set(), '2026-12-08'), 0);
});
