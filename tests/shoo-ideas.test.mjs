import assert from 'node:assert/strict';
import test from 'node:test';
import { readDraft, withStart } from '../games/shoo/public/ideas.mjs';

test('a ready-made start fills an empty box and never takes away what was written', () => {
  assert.equal(withStart('', 'It’s too hard for me.'), 'It’s too hard for me.');
  assert.equal(withStart('It’s too hard for me. ', 'It’s too easy for me.'), 'It’s too easy for me.');
  assert.equal(withStart('The broom!', 'It’s too hard for me.'), 'The broom! It’s too hard for me.');
  assert.equal(withStart('The broom! It’s too hard for me.', 'It’s too hard for me.'), 'The broom! It’s too hard for me.');
  const full = 'x'.repeat(495);
  assert.equal(withStart(full, 'It’s too hard for me.'), full);
});

test('a kept draft comes back, and nonsense in the storage is an empty one', () => {
  assert.deepEqual(readDraft('{"kind":"love","text":"Pigeons"}'), { kind: 'love', text: 'Pigeons' });
  for (const raw of [null, undefined, '', '{', 'null', '5', '{"kind":"toString","text":7}']) assert.deepEqual(readDraft(raw), { kind: 'idea', text: '' });
  assert.equal(readDraft(JSON.stringify({ text: 'x'.repeat(900) })).text.length, 500);
});
