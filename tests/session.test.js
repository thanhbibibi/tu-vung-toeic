import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Session } from '../js/session.js';

test('forgotten card returns after requeueGap other cards', () => {
  const s = new Session(['a', 'b', 'c', 'd', 'e']);
  assert.deepEqual(s.answer(false), { id: 'a', first: true });
  assert.equal(s.current(), 'b');
  s.answer(true); s.answer(true); s.answer(true);
  assert.equal(s.current(), 'a');
  assert.deepEqual(s.answer(true), { id: 'a', first: false });
});

test('forgetting near the end puts the card at the end of the queue', () => {
  const s = new Session(['a', 'b', 'c']);
  s.answer(true); s.answer(true);
  s.answer(false); // c, last card
  assert.equal(s.current(), 'c');
  assert.equal(s.done, false);
  s.answer(true);
  assert.equal(s.done, true);
});

test('answer after completion returns null and done stays true', () => {
  const s = new Session(['a']);
  assert.equal(s.done, false);
  assert.deepEqual(s.answer(true), { id: 'a', first: true });
  assert.equal(s.done, true);
  assert.equal(s.current(), null);
  assert.equal(s.answer(true), null);
  assert.equal(s.done, true);
});

test('summary counts first answers only', () => {
  const s = new Session(['a', 'b', 'c', 'd', 'e']);
  s.answer(false);
  s.answer(true); s.answer(true); s.answer(true);
  s.answer(true); // a again
  s.answer(true); // e
  assert.equal(s.done, true);
  assert.deepEqual(s.summary(), { answered: 5, forgot: 1 });
});

test('position is 1-based, total is distinct ids, position caps at total', () => {
  const s = new Session(['a', 'b']);
  assert.equal(s.total, 2);
  assert.equal(s.position, 1);
  s.answer(false);
  assert.equal(s.position, 2);
  s.answer(true);
  s.answer(true);
  assert.equal(s.done, true);
  assert.equal(s.position, 2);
  assert.equal(s.total, 2);
});

test('empty session is done', () => {
  const s = new Session([]);
  assert.equal(s.done, true);
  assert.equal(s.current(), null);
  assert.equal(s.position, 0);
});
