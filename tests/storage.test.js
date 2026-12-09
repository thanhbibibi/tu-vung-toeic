import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  KEY, STORAGE_BLOCKED_NOTICE, createMemoryStore, createEmptyProgress, loadProgress, saveProgress,
  recordAnswer, resetProgress, replaceContents, setShared, setLocal,
} from '../js/storage.js';
import { todayKey } from '../js/dates.js';

function fakeStore(initial = {}) {
  const m = new Map(Object.entries(initial));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
}
const keysOf = (s) => Array.from({ length: s.length }, (_, i) => s.key(i));

test('KEY', () => assert.equal(KEY, 'tuvung.v1'));

test('createEmptyProgress has the default shape', () => {
  const p = createEmptyProgress('d-abc123');
  assert.equal(createEmptyProgress().local.listenInStudy, true);
  assert.deepEqual(p, {
    schema: 1, deviceId: 'd-abc123', resetAt: null, words: {}, days: {},
    shared: { newPerDay: 10, startLevel: 'A1', updatedAt: null },
    local: {
      theme: 'auto', voice: 'en-US', rate: 0.9, autoSpeak: false, listenInStudy: true,
      syncUrl: null, lastSyncAt: null, lastExportAt: null,
      weekCheck: { lastDoneDay: null, since: null, answered: [] },
    },
  });
});

test('empty store yields fresh progress without notice', () => {
  const { progress, notice } = loadProgress(fakeStore());
  assert.match(progress.deviceId, /^d-[0-9a-f]{6}$/);
  assert.equal(notice, null);
  assert.deepEqual(progress.words, {});
});

test('corrupt JSON is backed up and replaced with notice', () => {
  const store = fakeStore({ [KEY]: '{hỏng' });
  const { progress, notice } = loadProgress(store);
  assert.ok(notice);
  const backup = keysOf(store).find((k) => k.startsWith('tuvung.v1.corrupt-'));
  assert.ok(backup);
  assert.match(backup, /^tuvung\.v1\.corrupt-\d+$/);
  assert.equal(store.getItem(backup), '{hỏng');
  assert.deepEqual(progress.words, {});
  assert.deepEqual(progress.days, {});
});

test('valid JSON that is not an object is treated as corrupt', () => {
  for (const raw of ['null', '42', '"x"', '[]']) {
    const store = fakeStore({ [KEY]: raw });
    const { progress, notice } = loadProgress(store);
    assert.ok(notice, raw);
    assert.equal(store.getItem(`${KEY}.corrupt-${keysOf(store).find((k) => k.includes('corrupt')).split('-').pop()}`), raw);
    assert.deepEqual(progress.words, {});
  }
});

test('getItem throwing yields fresh progress and a notice', () => {
  const store = { ...fakeStore(), getItem() { throw new Error('denied'); } };
  const { progress, notice } = loadProgress(store);
  assert.ok(notice);
  assert.deepEqual(progress.words, {});
});

test('getItem throwing gives the storage-blocked notice', () => {
  const store = { ...fakeStore(), getItem() { throw new Error('denied'); } };
  assert.equal(loadProgress(store).notice, STORAGE_BLOCKED_NOTICE);
});

test('corrupt value is backed up once even when loaded twice', () => {
  const store = fakeStore({ [KEY]: '{bad' });
  loadProgress(store);
  loadProgress(store);
  assert.equal(keysOf(store).filter((k) => k.startsWith('tuvung.v1.corrupt-')).length, 1);
});

test('a different corrupt value gets its own backup', () => {
  const store = fakeStore({ [KEY]: '{bad' });
  loadProgress(store);
  store.setItem(KEY, '{bad2');
  loadProgress(store);
  assert.equal(keysOf(store).filter((k) => k.startsWith('tuvung.v1.corrupt-')).length, 2);
});

test('createMemoryStore round-trips and supports key/length', () => {
  const s = createMemoryStore();
  assert.equal(s.length, 0);
  assert.equal(s.getItem('a'), null);
  s.setItem('a', 1);
  s.setItem('b', 'x');
  assert.equal(s.getItem('a'), '1');
  assert.equal(s.length, 2);
  assert.deepEqual([s.key(0), s.key(1), s.key(2)], ['a', 'b', null]);
  s.removeItem('a');
  assert.equal(s.getItem('a'), null);
  assert.equal(s.length, 1);
});

test('missing keys are filled without overwriting existing values', () => {
  const stored = createEmptyProgress('d-111111');
  delete stored.local.autoSpeak;
  delete stored.shared.updatedAt;
  stored.local.theme = 'dark';
  stored.shared.newPerDay = 25;
  delete stored.words;
  delete stored.days;
  delete stored.deviceId;
  const { progress, notice } = loadProgress(fakeStore({ [KEY]: JSON.stringify(stored) }));
  assert.equal(notice, null);
  assert.equal(progress.local.autoSpeak, false);
  assert.equal(progress.local.theme, 'dark');
  assert.equal(progress.shared.newPerDay, 25);
  assert.equal(progress.shared.updatedAt, null);
  assert.deepEqual(progress.words, {});
  assert.deepEqual(progress.days, {});
  assert.match(progress.deviceId, /^d-[0-9a-f]{6}$/);
});

test('save then load round-trips', () => {
  const store = fakeStore();
  const p = createEmptyProgress('d-aaaaaa');
  recordAnswer(p, 'w1', true, new Date(2026, 11, 8, 9, 0));
  assert.equal(saveProgress(p, store), true);
  assert.deepEqual(loadProgress(store).progress, p);
});

test('recordAnswer counts new then reviewed on the same day', () => {
  const p = createEmptyProgress('d-aaaaaa');
  const now = new Date(2026, 11, 8, 9, 0);
  recordAnswer(p, 'w1', true, now);
  recordAnswer(p, 'w1', false, now);
  assert.deepEqual(p.days[todayKey(now)]['d-aaaaaa'], { new: 1, reviewed: 1 });
  assert.ok(p.words.w1);
});

test('recordAnswer across midnight makes two days; due counts from the later day', () => {
  const p = createEmptyProgress('d-aaaaaa');
  recordAnswer(p, 'w1', true, new Date(2026, 11, 8, 23, 59));
  recordAnswer(p, 'w1', true, new Date(2026, 11, 9, 0, 1));
  assert.deepEqual(Object.keys(p.days).sort(), ['2026-12-08', '2026-12-09']);
  assert.equal(p.days['2026-12-09']['d-aaaaaa'].reviewed, 1);
  // box 2 -> 3 on 2026-12-09, interval 4 days => 2026-12-13 (from the later day, not 12-08)
  assert.equal(p.words.w1.due, '2026-12-13');
});

test('saveProgress returns false when setItem throws', () => {
  const store = { ...fakeStore(), setItem() { throw new Error('quota'); } };
  assert.equal(saveProgress(createEmptyProgress('d-aaaaaa'), store), false);
});

test('resetProgress clears words and days but keeps settings and deviceId', () => {
  const p = createEmptyProgress('d-aaaaaa');
  setLocal(p, { theme: 'dark' });
  recordAnswer(p, 'w1', true, new Date(2026, 11, 8, 9, 0));
  resetProgress(p, new Date(2026, 11, 8, 10, 0));
  assert.deepEqual(p.words, {});
  assert.deepEqual(p.days, {});
  assert.notEqual(p.resetAt, null);
  assert.equal(p.local.theme, 'dark');
  assert.equal(p.deviceId, 'd-aaaaaa');
});

test('setShared updates updatedAt; setLocal patches local only', () => {
  const p = createEmptyProgress('d-aaaaaa');
  setShared(p, { newPerDay: 5 }, new Date(2026, 11, 8, 9, 0));
  assert.equal(p.shared.newPerDay, 5);
  assert.match(p.shared.updatedAt, /^2026-12-08T09:00:00/);
  setLocal(p, { rate: 1.2 });
  assert.equal(p.local.rate, 1.2);
  assert.equal(p.local.voice, 'en-US');
});

test('replaceContents keeps object identity and drops stale keys', () => {
  const target = { a: 1, stale: true, words: { x: 1 } };
  const ref = target;
  const out = replaceContents(target, { a: 2, b: 3 });
  assert.equal(out, ref);
  assert.deepEqual(target, { a: 2, b: 3 });
  assert.ok(!('stale' in target));
});

test('saved progress without startLevel loads with A1', () => {
  const store = fakeStore({ [KEY]: JSON.stringify({
    schema: 1, deviceId: 'd-old', resetAt: null, words: {}, days: {},
    shared: { newPerDay: 12, updatedAt: '2026-12-01T10:00:00.000+07:00' }, local: {},
  }) });
  const { progress } = loadProgress(store);
  assert.equal(progress.shared.startLevel, 'A1');
  assert.equal(progress.shared.newPerDay, 12);
});

test('saved progress without listenInStudy fills local.listenInStudy as true', () => {
  const store = fakeStore({ [KEY]: JSON.stringify({
    schema: 1, deviceId: 'd-old', resetAt: null, words: {}, days: {},
    shared: { newPerDay: 10, startLevel: 'A1', updatedAt: null },
    local: { theme: 'dark' },
  }) });
  const { progress } = loadProgress(store);
  assert.equal(progress.local.listenInStudy, true);
  assert.equal(progress.local.theme, 'dark');
});

test('saved progress without weekCheck fills default weekCheck and keeps theme', () => {
  const store = fakeStore({ [KEY]: JSON.stringify({
    schema: 1, deviceId: 'd-old', resetAt: null, words: {}, days: {},
    shared: { newPerDay: 10, startLevel: 'A1', updatedAt: null },
    local: { theme: 'dark' },
  }) });
  const { progress } = loadProgress(store);
  assert.deepEqual(progress.local.weekCheck, { lastDoneDay: null, since: null, answered: [] });
  assert.equal(progress.local.theme, 'dark');
});

test('resetProgress resets local.weekCheck to default', () => {
  const p = createEmptyProgress('d-aaaaaa');
  p.local.weekCheck = { lastDoneDay: '2026-12-01', since: '2026-12-02', answered: [{ id: 'w1', ok: true }] };
  recordAnswer(p, 'w1', true, new Date(2026, 11, 8, 9, 0));
  resetProgress(p, new Date(2026, 11, 8, 10, 0));
  assert.deepEqual(p.local.weekCheck, { lastDoneDay: null, since: null, answered: [] });
});
