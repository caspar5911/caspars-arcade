import test from 'node:test';
import assert from 'node:assert/strict';
import { placementMotion } from '../games/will-it-fit/public/motion.mjs';

test('placement settles within a bounded interval and never moves its logical position', () => {
  const identity = { scaleX: 1, scaleY: 1, lift: 0 };
  assert.notDeepEqual(placementMotion(0), identity);
  for (let age = 0; age < 240; age++) {
    const value = placementMotion(age);
    assert.ok(value.scaleX >= .96 && value.scaleX <= 1.04);
    assert.ok(value.scaleY >= .96 && value.scaleY <= 1.04);
    assert.ok(value.lift >= -4 && value.lift <= 0);
    assert.deepEqual(Object.keys(value).sort(), ['lift', 'scaleX', 'scaleY']);
  }
  for (const age of [240, 241, 1000]) assert.deepEqual(placementMotion(age), identity);
});

test('reduced motion and invalid timing always render the exact static placement', () => {
  const identity = { scaleX: 1, scaleY: 1, lift: 0 };
  for (const age of [0, 80, 160, 240]) assert.deepEqual(placementMotion(age, true), identity);
  for (const age of [-1, NaN, Infinity, undefined, null, '20']) assert.deepEqual(placementMotion(age), identity);
});
