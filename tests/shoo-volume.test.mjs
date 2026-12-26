import assert from 'node:assert/strict';
import test from 'node:test';
import { loudness, USUAL, volumesOf } from '../games/shoo/public/volume.mjs';

test('What the phone kept is used only when it can be a loudness', () => {
  assert.deepEqual(volumesOf('{"music":35,"effects":0}'), { music: 35, effects: 0 });
  assert.deepEqual(volumesOf('{"music":0}'), { ...USUAL, music: 0 });
  for (const bad of [null, '', 'x', 'null', '7', '{"music":"50","effects":101}', '{"music":-5,"effects":2.5}']) assert.deepEqual(volumesOf(bad), { ...USUAL });
});

test('The sliders get louder all the way, from silence through the usual', () => {
  for (const name in USUAL) {
    assert.equal(loudness(name, 0), 0);
    assert.equal(loudness(name, USUAL[name]), 1);
    for (let at = 5; at <= 100; at += 5) assert.ok(loudness(name, at) > loudness(name, at - 5));
  }
});
