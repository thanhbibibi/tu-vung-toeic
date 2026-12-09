import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { POS_VI, LEVELS, levelRank, newWordIds, validateDeck, setLabel, loadDeck } from '../js/data.js';

const word = (id, w, extra = {}) => ({
  id, word: w, ipa: '/x/', pos: 'noun', meaning: 'nghĩa',
  example: `This is a ${w} here.`, exampleVi: 'Câu dịch.', ...extra,
});

const smallDeck = () => ({
  version: 1,
  sets: [
    { id: 's1', name: 'Văn phòng & công việc', level: 'A2', words: [word('s1-desk', 'desk'), word('s1-pen', 'pen')] },
    { id: 's2', name: 'Họp & giao tiếp', level: 'A2', words: [word('s2-call', 'call')] },
  ],
});

const oneWordDeck = (w) => ({ sets: [{ id: 's', name: 'Bộ', level: 'A2', words: [w] }] });

test('POS_VI maps English codes to Vietnamese labels', () => {
  assert.deepEqual(POS_VI, {
    noun: 'danh từ', verb: 'động từ', adjective: 'tính từ', adverb: 'trạng từ',
    preposition: 'giới từ', conjunction: 'liên từ', pronoun: 'đại từ',
    determiner: 'từ hạn định', phrase: 'cụm từ',
  });
});

test('valid small deck: no warnings, numbered sets, ordered ids, byId with setId', () => {
  const { deck, warnings } = validateDeck(smallDeck());
  assert.deepEqual(warnings, []);
  assert.deepEqual(deck.sets.map((s) => s.number), [1, 2]);
  assert.deepEqual(deck.sets.map((s) => [s.id, s.name, s.level]), [
    ['s1', 'Văn phòng & công việc', 'A2'], ['s2', 'Họp & giao tiếp', 'A2'],
  ]);
  assert.deepEqual(deck.wordIds, ['s1-desk', 's1-pen', 's2-call']);
  assert.ok(deck.byId instanceof Map);
  assert.equal(deck.byId.size, 3);
  const pen = deck.byId.get('s1-pen');
  assert.equal(pen.setId, 's1');
  assert.equal(pen.word, 'pen');
  assert.equal(pen.meaning, 'nghĩa');
  assert.equal(deck.byId.get('s2-call').setId, 's2');
  assert.deepEqual(deck.sets[0].words.map((w) => w.id), ['s1-desk', 's1-pen']);
});

test('validateDeck does not mutate its input', () => {
  const raw = smallDeck();
  const before = structuredClone(raw);
  validateDeck(raw);
  assert.deepEqual(raw, before);
});

test('example must contain the word as a whole word', () => {
  const { deck, warnings } = validateDeck(oneWordDeck(word('s-meeting', 'meeting', { example: 'Two meetings today.' })));
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /s-meeting/);
  assert.deepEqual(deck.wordIds, ['s-meeting'], 'word with this warning is kept');
});

test('whole-word match is case-insensitive', () => {
  const { warnings } = validateDeck(oneWordDeck(word('s-meeting', 'meeting', { example: 'Meeting at noon.' })));
  assert.deepEqual(warnings, []);
});

test('special characters in word are escaped (a.m.)', () => {
  const ok = validateDeck(oneWordDeck(word('s-a.m.', 'a.m.', { example: 'at 10 a.m. sharp' })));
  assert.deepEqual(ok.warnings, []);
  const bad = validateDeck(oneWordDeck(word('s-a.m.', 'a.m.', { example: 'at 10 aXmX sharp' })));
  assert.equal(bad.warnings.length, 1);
});

test('word glued to a letter on either side is not a whole word', () => {
  for (const example of ['at 10 pa.m. sharp', 'A.m.x is not it.', 'remeeting soon', 'meeting2 soon']) {
    const w = example.includes('.m.') ? word('s-a.m.', 'a.m.', { example }) : word('s-meeting', 'meeting', { example });
    assert.equal(validateDeck(oneWordDeck(w)).warnings.length, 1, example);
  }
});

test('duplicate id: warning, first occurrence kept, later one dropped', () => {
  const raw = smallDeck();
  raw.sets[1].words.push(word('s1-desk', 'table'));
  const { deck, warnings } = validateDeck(raw);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /s1-desk/);
  assert.deepEqual(deck.wordIds, ['s1-desk', 's1-pen', 's2-call']);
  assert.equal(deck.byId.get('s1-desk').word, 'desk');
  assert.equal(deck.byId.get('s1-desk').setId, 's1');
  assert.deepEqual(deck.sets[1].words.map((w) => w.id), ['s2-call']);
});

test('missing required field: warning, word kept', () => {
  const w = word('s-desk', 'desk');
  delete w.exampleVi;
  const { deck, warnings } = validateDeck(oneWordDeck(w));
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /exampleVi/);
  assert.deepEqual(deck.wordIds, ['s-desk']);
});

test('empty string counts as missing', () => {
  const { warnings } = validateDeck(oneWordDeck(word('s-desk', 'desk', { meaning: '  ' })));
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /meaning/);
});

test('unknown pos: warning, word kept', () => {
  const { deck, warnings } = validateDeck(oneWordDeck(word('s-desk', 'desk', { pos: 'danh từ' })));
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /pos/);
  assert.deepEqual(deck.wordIds, ['s-desk']);
});

test('word without a usable id is dropped with a warning', () => {
  const w = word('x', 'desk');
  delete w.id;
  const raw = oneWordDeck(w);
  raw.sets[0].words.push(word('s-pen', 'pen'));
  const { deck, warnings } = validateDeck(raw);
  assert.equal(warnings.length, 1);
  assert.deepEqual(deck.wordIds, ['s-pen']);
});

test('malformed input does not throw', () => {
  for (const raw of [null, 42, {}, { sets: 'x' }, { sets: [null, { id: 's', name: 'B', level: 'A2' }] }]) {
    const { deck, warnings } = validateDeck(raw);
    assert.ok(warnings.length > 0, JSON.stringify(raw));
    assert.deepEqual(deck.wordIds, []);
  }
});

test('setLabel', () => {
  assert.equal(setLabel({ number: 1, name: 'Văn phòng & công việc', level: 'A2' }), 'Bộ 1 · Văn phòng & công việc (A2)');
});

test('loadDeck fetches, validates and warns once per warning', async (t) => {
  const raw = smallDeck();
  raw.sets[0].words[0].example = 'No match.';
  raw.sets[0].words[1].pos = 'xyz';
  const urls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(url);
    return new Response(JSON.stringify(raw), { status: 200 });
  });
  const warn = t.mock.method(console, 'warn', () => {});
  const deck = await loadDeck();
  assert.deepEqual(urls, ['./data/words.json']);
  assert.deepEqual(deck.wordIds, ['s1-desk', 's1-pen', 's2-call']);
  assert.equal(warn.mock.callCount(), 2);
});

test('loadDeck uses the given url', async (t) => {
  const urls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(url);
    return new Response(JSON.stringify(smallDeck()), { status: 200 });
  });
  await loadDeck('./other.json');
  assert.deepEqual(urls, ['./other.json']);
});

test('loadDeck rejects with a Vietnamese error when fetch fails', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch'); });
  await assert.rejects(loadDeck(), (err) => err instanceof Error && /dữ liệu từ vựng/i.test(err.message));
});

test('loadDeck rejects on non-OK status', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('Not found', { status: 404 }));
  await assert.rejects(loadDeck(), (err) => err instanceof Error && /dữ liệu từ vựng/i.test(err.message) && /404/.test(err.message));
});

test('loadDeck rejects when the file is not valid JSON', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{hỏng', { status: 200 }));
  await assert.rejects(loadDeck(), (err) => err instanceof Error && /dữ liệu từ vựng/i.test(err.message));
});

test('real data/words.json: 0 warnings, format ok, unique words, sets sorted by level, file order kept', () => {
  const raw = JSON.parse(readFileSync(new URL('../data/words.json', import.meta.url), 'utf8'));
  const { deck, warnings } = validateDeck(raw);
  assert.deepEqual(warnings, []);
  assert.ok(deck.sets.length >= 1, 'no sets');
  assert.deepEqual(deck.sets.slice(0, 8).map((s) => s.id),
    ['a1-office', 'a1-meeting', 'a1-shopping', 'a1-travel', 'a1-food', 'a1-home', 'a1-health', 'a1-general']);
  assert.deepEqual(deck.sets.filter((s) => s.level === 'A2').slice(0, 2).map((s) => s.id), ['a2-office', 'a2-meeting']);
  const all = deck.sets.flatMap((s) => s.words);
  const lower = all.map((w) => w.word.toLowerCase());
  assert.equal(new Set(lower).size, lower.length, 'duplicate word');
  for (const set of deck.sets) {
    for (const w of set.words) {
      assert.equal(w.id, `${set.id}-${w.word.toLowerCase().replace(/\s+/g, '-')}`);
    }
  }
});

const realDeck = () => validateDeck(JSON.parse(readFileSync(new URL('../data/words.json', import.meta.url), 'utf8'))).deck;

test('real words.json: round-1 A2 and B1 sets exist with 15 words each', () => {
  const byId = new Map(realDeck().sets.map((s) => [s.id, s]));
  const topics = ['office', 'meeting', 'shopping', 'travel', 'food', 'home', 'health', 'general'];
  for (const level of ['A2', 'B1']) {
    for (const topic of topics) {
      const id = `${level.toLowerCase()}-${topic}`;
      const set = byId.get(id);
      assert.ok(set, `missing set ${id}`);
      assert.equal(set.words.length, 15, `${id} word count`);
      assert.equal(set.level, level, `${id} level`);
    }
  }
});

test('real words.json: round-1 A1 sets exist with 15 words each', () => {
  const byId = new Map(realDeck().sets.map((s) => [s.id, s]));
  const expected = [
    ['a1-office', 'Văn phòng & công việc'], ['a1-meeting', 'Họp & giao tiếp'],
    ['a1-shopping', 'Mua sắm & tiền bạc'], ['a1-travel', 'Đi lại & du lịch'],
    ['a1-food', 'Ăn uống & nhà hàng'], ['a1-home', 'Nhà cửa & đời sống'],
    ['a1-health', 'Sức khỏe & thời gian'], ['a1-general', 'Tổng hợp'],
  ];
  for (const [id, name] of expected) {
    const set = byId.get(id);
    assert.ok(set, `missing set ${id}`);
    assert.equal(set.name, name, `${id} name`);
    assert.equal(set.words.length, 15, `${id} word count`);
    assert.equal(set.level, 'A1', `${id} level`);
  }
});

test('real words.json: round-2 A2 sets exist with 15 words each', () => {
  const byId = new Map(realDeck().sets.map((s) => [s.id, s]));
  const expected = [
    ['a2-office-2', 'Văn phòng & công việc 2'], ['a2-meeting-2', 'Họp & giao tiếp 2'],
    ['a2-shopping-2', 'Mua sắm & tiền bạc 2'], ['a2-travel-2', 'Đi lại & du lịch 2'],
    ['a2-food-2', 'Ăn uống & nhà hàng 2'], ['a2-home-2', 'Nhà cửa & đời sống 2'],
    ['a2-health-2', 'Sức khỏe & thời gian 2'], ['a2-general-2', 'Tổng hợp 2'],
  ];
  for (const [id, name] of expected) {
    const set = byId.get(id);
    assert.ok(set, `missing set ${id}`);
    assert.equal(set.name, name, `${id} name`);
    assert.equal(set.words.length, 15, `${id} word count`);
    assert.equal(set.level, 'A2', `${id} level`);
  }
});

test('real words.json: round-2 B1 sets exist with 15 words each', () => {
  const byId = new Map(realDeck().sets.map((s) => [s.id, s]));
  const expected = [
    ['b1-office-2', 'Văn phòng & công việc 2'], ['b1-meeting-2', 'Họp & giao tiếp 2'],
    ['b1-shopping-2', 'Mua sắm & tiền bạc 2'], ['b1-travel-2', 'Đi lại & du lịch 2'],
    ['b1-food-2', 'Ăn uống & nhà hàng 2'], ['b1-home-2', 'Nhà cửa & đời sống 2'],
    ['b1-health-2', 'Sức khỏe & thời gian 2'], ['b1-general-2', 'Tổng hợp 2'],
  ];
  for (const [id, name] of expected) {
    const set = byId.get(id);
    assert.ok(set, `missing set ${id}`);
    assert.equal(set.name, name, `${id} name`);
    assert.equal(set.words.length, 15, `${id} word count`);
    assert.equal(set.level, 'B1', `${id} level`);
  }
});

test('real words.json: round-3 B1 sets exist with 15 words each', () => {
  const byId = new Map(realDeck().sets.map((s) => [s.id, s]));
  const expected = [
    ['b1-office-3', 'Văn phòng & công việc 3'], ['b1-meeting-3', 'Họp & giao tiếp 3'],
    ['b1-shopping-3', 'Mua sắm & tiền bạc 3'], ['b1-travel-3', 'Đi lại & du lịch 3'],
    ['b1-food-3', 'Ăn uống & nhà hàng 3'], ['b1-home-3', 'Nhà cửa & đời sống 3'],
    ['b1-health-3', 'Sức khỏe & thời gian 3'], ['b1-general-3', 'Tổng hợp 3'],
  ];
  for (const [id, name] of expected) {
    const set = byId.get(id);
    assert.ok(set, `missing set ${id}`);
    assert.equal(set.name, name, `${id} name`);
    assert.equal(set.words.length, 15, `${id} word count`);
    assert.equal(set.level, 'B1', `${id} level`);
  }
});

test('real words.json: a set whose id starts with a1-/a2-/b1-/b2- has that level', () => {
  let checked = 0;
  for (const set of realDeck().sets) {
    const m = /^(a1|a2|b1|b2)-/.exec(set.id);
    if (!m) continue;
    assert.equal(set.level, m[1].toUpperCase(), set.id);
    checked++;
  }
  assert.ok(checked > 0, 'no level-prefixed sets');
});

const mkSet = (id, level, wordId) => ({
  id, name: id, level,
  words: [{ id: wordId, word: wordId, ipa: '/x/', pos: 'noun', meaning: 'm', example: `A ${wordId} here.`, exampleVi: 'v' }],
});

test('sets are ordered by level, stable within a level, numbered after sorting', () => {
  const { deck, warnings } = validateDeck({ sets: [
    mkSet('b1-x', 'B1', 'wx'), mkSet('a2-y', 'A2', 'wy'), mkSet('a1-z', 'A1', 'wz'), mkSet('a2-w', 'A2', 'ww'),
  ] });
  assert.deepEqual(warnings, []);
  assert.deepEqual(deck.sets.map((s) => s.id), ['a1-z', 'a2-y', 'a2-w', 'b1-x']);
  assert.deepEqual(deck.sets.map((s) => s.number), [1, 2, 3, 4]);
  assert.deepEqual(deck.wordIds, ['wz', 'wy', 'ww', 'wx']);
});

test('words carry their set level', () => {
  const { deck } = validateDeck({ sets: [mkSet('b1-x', 'B1', 'wx'), mkSet('a1-z', 'A1', 'wz')] });
  assert.equal(deck.byId.get('wx').level, 'B1');
  assert.equal(deck.byId.get('wz').level, 'A1');
});

test('unknown set level warns', () => {
  const { warnings } = validateDeck({ sets: [mkSet('q-x', 'C2', 'wx')] });
  assert.ok(warnings.includes('Bộ q-x: mức "C2" không hợp lệ (A1, A2, B1, B2).'), warnings.join('|'));
});

test('newWordIds filters by start level', () => {
  const { deck } = validateDeck({ sets: [
    mkSet('a1', 'A1', 'w1'), mkSet('a2', 'A2', 'w2'), mkSet('b1', 'B1', 'w3'), mkSet('b2', 'B2', 'w4'),
  ] });
  assert.deepEqual(LEVELS, ['A1', 'A2', 'B1', 'B2']);
  assert.equal(levelRank('B1'), 2);
  assert.equal(levelRank('zz'), 4);
  assert.deepEqual(newWordIds(deck, 'A1'), ['w1', 'w2', 'w3', 'w4']);
  assert.deepEqual(newWordIds(deck, 'B1'), ['w3', 'w4']);
  assert.deepEqual(newWordIds(deck, 'zz'), ['w1', 'w2', 'w3', 'w4']);
});
