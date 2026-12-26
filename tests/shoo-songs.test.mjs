import test from 'node:test';
import assert from 'node:assert/strict';
import { SONGS } from '../games/shoo/public/songs.mjs';
import { BANDS, LEADS, STEPS, compose } from '../games/shoo/public/band.mjs';
import { THEMES } from '../games/shoo/public/themes.mjs';
import { EVENTS } from '../games/shoo/public/events.mjs';

test('Every theme but the hawker centre has a tune of its own', () => {
  const themes = [...THEMES, ...EVENTS].map(({ id }) => id).filter(id => id !== 'hawker');
  assert.deepEqual(Object.keys(SONGS).sort(), themes.sort());
  assert.equal(new Set(Object.values(SONGS).map(({ melody }) => melody)).size, themes.length);
});

test('Every tune can be played: sixteen bars, notes a phone can sound, and home at the end', () => {
  for (const [id, song] of Object.entries(SONGS)) {
    assert.ok(song.bpm >= 76 && song.bpm <= 124, id);
    assert.ok(LEADS.includes(song.lead) && BANDS[song.band], id);
    const { eighth, melody, rings, roots, chords } = compose(song);
    assert.ok(eighth > .2 && eighth < .4, id);
    assert.equal(melody.length, 16 * STEPS, id);
    assert.equal(roots.length, 16, id);
    for (const note of melody) assert.ok(note === 0 || Number.isInteger(note) && note >= 55 && note <= 90, `${id}: ${note}`);
    for (const note of roots) assert.ok(note >= 40 && note < 52, id);
    for (const chord of chords) assert.ok(chord.length === 3 && new Set(chord).size === 3 && chord.every(note => note >= 55 && note < 67), id);
    assert.ok(melody.slice(-4).every(note => note === 0), `${id}: a breath before it starts again`);
    assert.ok(rings.every(steps => steps >= 1 && steps <= 16));
  }
});

test('Letters and numbers are the right notes', () => {
  const rest = '........|'.repeat(14);
  const { melody, roots, chords, rings } = compose({ bpm: 100, root: 60, scale: 'major', lead: 'sine', band: 'swing', melody: `c.g1.7AC|${rest}1.......`, chords: '1'.repeat(15) + '5' });
  assert.deepEqual(melody.slice(0, 8), [52, 0, 59, 60, 0, 71, 72, 76]);
  assert.equal(rings[0], 2);
  assert.deepEqual([roots[0], roots[15]], [48, 43]);
  assert.deepEqual(chords[0], [55, 60, 64]);
});
