import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateDeck } from '../js/data.js';
import {
  exerciseFor, pickDistractors, blankSentence, checkTyped, shuffle,
} from '../js/exercises/pick.js';

const mkWord = (id, word, pos = 'noun', meaning = `nghĩa ${word}`, extra = {}) => ({
  id, word, ipa: '/x/', pos, meaning,
  example: `Here is ${word} today.`, exampleVi: 'Câu dịch.', ...extra,
});

const buildDeck = (sets) => validateDeck({ version: 1, sets }).deck;

const fixedRng = () => 0;

test('exerciseFor chooses exercise kind by Leitner box and canListen', () => {
  assert.equal(exerciseFor(undefined, { canListen: true }), 'flip');
  assert.equal(exerciseFor({ box: 1 }, { canListen: true }), 'quiz-en');
  assert.equal(exerciseFor({ box: 2 }, { canListen: true }), 'quiz-en');
  assert.equal(exerciseFor({ box: 3 }, { canListen: true }), 'quiz-vi');
  assert.equal(exerciseFor({ box: 4 }, { canListen: true }), 'cloze');
  assert.equal(exerciseFor({ box: 5 }, { canListen: true }), 'listen');
  assert.equal(exerciseFor({ box: 6 }, { canListen: true }), 'listen');
  assert.equal(exerciseFor({ box: 5 }, { canListen: false }), 'cloze');
  assert.equal(exerciseFor({ box: 6 }, { canListen: false }), 'cloze');
});

test('pickDistractors prioritizes same set and same pos, excluding target word', () => {
  const deck = buildDeck([{
    id: 's1', name: 'Bộ 1', level: 'A1',
    words: [
      mkWord('s1-desk', 'desk', 'noun', 'bàn'),
      mkWord('s1-chair', 'chair', 'noun', 'ghế'),
      mkWord('s1-lamp', 'lamp', 'noun', 'đèn'),
      mkWord('s1-work', 'work', 'verb', 'làm việc'),
      mkWord('s1-call', 'call', 'verb', 'gọi'),
    ],
  }]);
  const target = deck.byId.get('s1-desk');
  const res = pickDistractors(target, deck, { count: 3, rng: fixedRng });
  assert.equal(res.length, 3);
  assert.ok(res.every((w) => w.id !== 's1-desk'));
  assert.equal(res[0].pos, 'noun');
  assert.equal(res[1].pos, 'noun');
  assert.deepEqual(new Set(res.slice(0, 2).map((w) => w.id)), new Set(['s1-chair', 's1-lamp']));
  assert.equal(res[2].pos, 'verb');
});

test('pickDistractors avoids duplicate displayed word (case-insensitive, trimmed)', () => {
  const deck = buildDeck([{
    id: 's1', name: 'Bộ 1', level: 'A1',
    words: [
      mkWord('s1-desk', 'desk', 'noun', 'bàn 1'),
      mkWord('s1-desk2', '  Desk ', 'noun', 'bàn 2'),
      mkWord('s1-chair', 'chair', 'noun', 'ghế 1'),
      mkWord('s1-chair2', 'CHAIR', 'noun', 'ghế 2'),
      mkWord('s1-lamp', 'lamp', 'noun', 'đèn'),
      mkWord('s1-pen', 'pen', 'noun', 'bút'),
    ],
  }]);
  const target = deck.byId.get('s1-desk');
  const res = pickDistractors(target, deck, { count: 3, by: 'word', rng: fixedRng });
  const words = res.map((w) => w.word.trim().toLowerCase());
  assert.equal(res.length, 3);
  assert.ok(!words.includes('desk'));
  assert.equal(new Set(words).size, words.length);
});

test('pickDistractors with by:meaning avoids matching target meaning or duplicate meanings', () => {
  const deck = buildDeck([{
    id: 's1', name: 'Bộ 1', level: 'A1',
    words: [
      mkWord('s1-shop', 'shop', 'noun', 'cửa hàng'),
      mkWord('s1-store', 'store', 'noun', '  CỬA HÀNG '),
      mkWord('s1-desk', 'desk', 'noun', 'cái bàn'),
      mkWord('s1-table', 'table', 'noun', 'Cái bàn'),
      mkWord('s1-pen', 'pen', 'noun', 'cây bút'),
      mkWord('s1-bag', 'bag', 'noun', 'cái túi'),
    ],
  }]);
  const target = deck.byId.get('s1-shop');
  const res = pickDistractors(target, deck, { count: 3, by: 'meaning', rng: fixedRng });
  const meanings = res.map((w) => w.meaning.trim().toLowerCase());
  assert.equal(res.length, 3);
  assert.ok(!meanings.includes('cửa hàng'));
  assert.equal(new Set(meanings).size, meanings.length);
});

test('pickDistractors falls back to other sets of same level, then any level, and handles tiny decks', () => {
  const sameLevelDeck = buildDeck([
    {
      id: 's1', name: 'Bộ 1', level: 'A1',
      words: [mkWord('s1-desk', 'desk', 'noun'), mkWord('s1-pen', 'pen', 'verb')],
    },
    {
      id: 's2', name: 'Bộ 2', level: 'A1',
      words: [mkWord('s2-chair', 'chair', 'noun'), mkWord('s2-lamp', 'lamp', 'noun')],
    },
    {
      id: 's3', name: 'Bộ 3', level: 'B1',
      words: [mkWord('s3-policy', 'policy', 'noun'), mkWord('s3-staff', 'staff', 'noun')],
    },
  ]);
  const r1 = pickDistractors(sameLevelDeck.byId.get('s1-desk'), sameLevelDeck, { count: 3, rng: fixedRng });
  assert.equal(r1.length, 3);
  assert.equal(r1[0].id, 's1-pen', 'same set other pos comes before other sets');
  assert.ok(r1.slice(1).every((w) => w.setId === 's2'), 'same level set comes before other level');

  const crossLevelDeck = buildDeck([
    {
      id: 's1', name: 'Bộ 1', level: 'A1',
      words: [mkWord('s1-desk', 'desk', 'noun'), mkWord('s1-pen', 'pen', 'noun')],
    },
    {
      id: 's3', name: 'Bộ 3', level: 'B1',
      words: [mkWord('s3-policy', 'policy', 'noun'), mkWord('s3-staff', 'staff', 'noun')],
    },
  ]);
  const r2 = pickDistractors(crossLevelDeck.byId.get('s1-desk'), crossLevelDeck, { count: 3, rng: fixedRng });
  assert.deepEqual(r2.map((w) => w.id).sort(), ['s1-pen', 's3-policy', 's3-staff']);

  const tinyDeck = buildDeck([{
    id: 's1', name: 'Bộ 1', level: 'A1',
    words: [mkWord('s1-desk', 'desk', 'noun'), mkWord('s1-pen', 'pen', 'noun')],
  }]);
  const r3 = pickDistractors(tinyDeck.byId.get('s1-desk'), tinyDeck, { count: 3, rng: fixedRng });
  assert.deepEqual(r3.map((w) => w.id), ['s1-pen']);
});

test('blankSentence finds whole word case-insensitively and preserves original casing', () => {
  assert.deepEqual(
    blankSentence('The Office is closed.', 'office'),
    { before: 'The ', answer: 'Office', after: ' is closed.' },
  );
  const atStart = blankSentence('Office hours end at five.', 'office');
  assert.equal(atStart.before, '');
  assert.equal(atStart.answer, 'Office');
  assert.equal(atStart.after, ' hours end at five.');

  const atEnd = blankSentence('Meet me at the office.', 'office');
  assert.equal(atEnd.before, 'Meet me at the ');
  assert.equal(atEnd.answer, 'office');
  assert.equal(atEnd.after, '.');

  assert.equal(blankSentence('Officers arrived.', 'office'), null);
  assert.equal(blankSentence('Boxoffice hit.', 'office'), null);
  assert.equal(blankSentence('', 'office'), null);
});

test('checkTyped trims, collapses whitespace, and compares case-insensitively', () => {
  assert.equal(checkTyped('  Office ', 'office'), true);
  assert.equal(checkTyped('post   office', 'post office'), true);
  assert.equal(checkTyped('ofice', 'office'), false);
  assert.equal(checkTyped('', 'office'), false);
});

test('shuffle returns a new array without mutating input and keeps all elements', () => {
  const input = ['a', 'b', 'c', 'd'];
  const copy = [...input];
  const out = shuffle(input, fixedRng);
  assert.deepEqual(input, copy);
  assert.notEqual(out, input);
  assert.deepEqual([...out].sort(), ['a', 'b', 'c', 'd']);
});
