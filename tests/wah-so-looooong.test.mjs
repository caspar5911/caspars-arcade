import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CAPTURE_TICKS, FPS, PHOTO_COUNT, ROUND_TICKS, STRIP, WIDTH,
  captureTick, createPhoto, sceneAt, scorePhoto,
} from '../games/wah-so-looooong/public/engine.mjs';

const seed = 20261220;

function shoot(round, input, photoSeed = seed) {
  const config = createPhoto(photoSeed, round);
  const columns = [];
  const positions = [];
  let shutter = 0;
  for (let tick = 0; tick < CAPTURE_TICKS; tick++) {
    const frame = captureTick(config, tick, shutter, input(tick, config));
    shutter = frame.shutter;
    positions.push(shutter);
    columns.push(...frame.columns);
    if (frame.finished) return { columns, positions, score: scorePhoto(columns), timedOut: frame.timedOut };
  }
  throw new Error('The shutter never finished');
}

test('same seed and shutter input produce the same photo record and score', () => {
  const input = tick => tick * 0.47;
  assert.deepEqual(shoot(2, input), shoot(2, input));
  assert.notDeepEqual(shoot(2, input), shoot(2, input, seed + 1));
});

test('scripted tracking stretches an otter much more than sweeping through', () => {
  const tracked = shoot(0, (tick, config) => {
    if (tick === 690) return WIDTH;
    return sceneAt(config, tick).otters[0].x;
  });
  const swept = shoot(0, tick => tick * 3);
  assert.equal(tracked.timedOut, false);
  assert.ok(tracked.score.points > 0);
  assert.ok(tracked.score.length > swept.score.length * 5);
  assert.equal(swept.score.heads, 1);
});

test('the turning otter crosses the slit in both directions and leaves two heads', () => {
  const heldSlit = shoot(2, tick => tick === 690 ? WIDTH : 130);
  assert.equal(heldSlit.score.otter, 1);
  assert.equal(heldSlit.score.heads, 2);
  assert.equal(heldSlit.score.tails, 2);
  assert.equal(heldSlit.score.bonus, false);
});

test('a tourist crossing the otter in the slit costs 3 m', () => {
  const bombed = shoot(2, tick => tick === 690 ? WIDTH : 160);
  assert.equal(bombed.score.bombs, 1);
  assert.equal(bombed.score.points, bombed.score.length - 30);
  assert.ok(bombed.columns.some(column => column.part === 'tourist' && column.otter === 1));
  const bystander = shoot(2, tick => tick === 690 ? WIDTH : 240);
  assert.ok(bystander.columns.some(column => column.part === 'tourist' && column.otter === null));
  assert.equal(bystander.score.bombs, 0);
});

test('scoring uses the longest single body run and rewards one head and tail', () => {
  const part = (part, length, otter = 1) => Array.from({ length }, () => ({ part, otter }));
  const columns = [
    ...part('body', 16, 2), ...part('tail', 2), ...part('body', 20),
    ...part('head', 5), ...part('background', 1, null), ...part('body', 10),
  ];
  assert.deepEqual(scorePhoto(columns), {
    otter: 1, start: 18, length: 20, heads: 1, tails: 1, bombs: 0, bonus: true, points: 25,
  });
  assert.equal(scorePhoto([...columns, ...part('tourist', 4)]).points, 0);
  assert.equal(scorePhoto([...columns, ...part('tourist', 4, 2)]).points, 25);
  assert.equal(scorePhoto(part('background', 4, null)).points, 0);
});

test('shutter cannot go backwards and times out with the photo intact after 12 s', () => {
  const stalled = shoot(0, tick => tick === 0 ? 65 : 0);
  assert.ok(stalled.positions.every(position => position === 65));
  assert.equal(stalled.positions.length, 12 * FPS);
  assert.equal(stalled.columns.length, CAPTURE_TICKS * STRIP);
  assert.equal(stalled.timedOut, true);
  assert.ok(stalled.score.points > 0);
  const finished = shoot(0, tick => tick * 10);
  assert.equal(finished.positions.at(-1), WIDTH);
  assert.equal(finished.timedOut, false);
  assert.ok(finished.positions.length < CAPTURE_TICKS);
  assert.equal(shoot(0, () => 0).score.points, 0);
});

test('the 66 s outing adds speed, a warned dive, then a family, a U-turn and a tourist', () => {
  assert.equal(PHOTO_COUNT * ROUND_TICKS / FPS, 66);
  const [easy, middle, late] = Array.from({ length: PHOTO_COUNT }, (_, index) => createPhoto(seed, index));
  const mainAt = (config, seconds) => sceneAt(config, seconds * FPS).otters.find(otter => otter.id === 1);
  assert.equal(easy.otters.length, 1);
  assert.equal(easy.dive, null);
  assert.equal(easy.turn, null);
  assert.ok(mainAt(middle, 5).x - mainAt(middle, 4).x > mainAt(easy, 5).x - mainAt(easy, 4).x);
  assert.match(sceneAt(middle, (middle.dive.start - 0.4) * FPS).warning, /Bubbles/);
  assert.equal(mainAt(middle, middle.dive.start + 0.2).submerged, true);
  assert.equal(mainAt(middle, middle.dive.start + 1).submerged, false);
  assert.ok(late.otters.length >= 2 && late.otters.length <= 3);
  assert.equal(mainAt(late, late.turn - 0.5).direction, 1);
  assert.match(sceneAt(late, (late.turn - 0.5) * FPS).warning, /U-turn/);
  assert.equal(mainAt(late, late.turn + 0.5).direction, -1);
  assert.ok(sceneAt(late, (late.touristStart + 1) * FPS).tourist);
});
