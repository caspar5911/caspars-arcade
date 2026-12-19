import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CAPTURE_TICKS, FPS, PHOTO_COUNT, REEL_WIDTH, ROUND_TICKS, SHUTTER_SPEED, STRIP, WIDTH,
  captureTick, createPhoto, sampleColumn, sceneAt, scorePhoto,
} from '../games/wah-so-looooong/public/engine.mjs';
import {
  createCameraClock, createShutterInput, pointerPosition, THUMB_WIDTH,
} from '../games/wah-so-looooong/public/camera.mjs';

const seed = 20261220;

function shoot(round, input, photoSeed = seed, startingX = 0) {
  const config = createPhoto(photoSeed, round);
  const columns = [];
  const positions = [];
  let shutter = startingX;
  for (let tick = 0; tick < CAPTURE_TICKS; tick++) {
    const frame = captureTick(config, tick, shutter, input(tick, config));
    shutter = frame.shutter;
    positions.push(shutter);
    columns.push(...frame.columns);
    if (frame.finished) {
      return { columns, positions, score: scorePhoto(columns, frame), timedOut: frame.timedOut };
    }
  }
  throw new Error('The shutter never finished');
}

test('same seed and shutter input produce the same photo record and score', () => {
  const input = tick => tick * 0.47;
  assert.deepEqual(shoot(2, input), shoot(2, input));
  assert.notDeepEqual(shoot(2, input), shoot(2, input, seed + 1));
});

test('the turning otter crosses the slit in both directions and leaves two heads', () => {
  const heldSlit = shoot(2, tick => tick >= 640 ? WIDTH : 130, seed, 130);
  assert.equal(heldSlit.timedOut, false);
  assert.equal(heldSlit.score.otter, 1);
  assert.equal(heldSlit.score.heads, 2);
  assert.equal(heldSlit.score.tails, 2);
  assert.equal(heldSlit.score.bonus, false);
});

test('a tourist crossing the otter in the slit costs 3 m', () => {
  const bombed = shoot(2, tick => tick >= 640 ? WIDTH : 160);
  assert.equal(bombed.score.bombs, 1);
  assert.equal(bombed.score.points, bombed.score.length - 30);
  assert.ok(bombed.columns.some(column => column.part === 'tourist' && column.otter === 1));
  const bystander = shoot(2, tick => tick >= 640 ? WIDTH : 240);
  assert.ok(bystander.columns.some(column => column.part === 'tourist' && column.otter === null));
  assert.equal(bystander.score.bombs, 0);
});

test('tourist scoring follows silhouette overlap at the sampled column', () => {
  const otter = { id: 2, x: 100, y: 91, scale: 0.59, direction: 1 };
  const scene = { otters: [otter], tourist: { x: 100, y: 126 } };
  const body = { otter: 2, part: 'body' };
  const above = sampleColumn(scene, 100);
  assert.deepEqual(above, body);
  const run = scorePhoto([...Array(20).fill(body), above, ...Array(20).fill(body)]);
  assert.equal(run.length, 41);
  assert.equal(run.bombs, 0);
  assert.equal(run.points, 41);
  otter.y = 103;
  otter.scale = 1;
  assert.deepEqual(sampleColumn(scene, 100), { otter: 2, part: 'tourist' });
  // At the far edge of the tourist's hat brim the body misses the silhouette.
  otter.y = 100;
  scene.tourist.x = 86;
  assert.deepEqual(sampleColumn(scene, 94), body);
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
  assert.deepEqual(scorePhoto(columns, { timedOut: true }), {
    otter: 1, start: 18, length: 20, heads: 1, tails: 1, bombs: 0, bonus: false, points: 15,
  });
  const adjacent = scorePhoto([...part('body', 16, 2), ...part('body', 20)]);
  assert.deepEqual([adjacent.otter, adjacent.start, adjacent.length], [1, 16, 20]);
});

test('shutter cannot go backwards and times out with the photo intact after 12 s', () => {
  const stalled = shoot(0, tick => tick < 22 ? 65 : tick % 2 === 0 ? Number.NaN : -1);
  assert.ok(stalled.positions.slice(21).every(position => position === 65));
  assert.equal(stalled.positions.length, 12 * FPS);
  assert.equal(stalled.columns.length, REEL_WIDTH);
  assert.equal(stalled.timedOut, true);
  assert.ok(stalled.score.points > 0);
  const finished = shoot(0, () => WIDTH);
  assert.equal(finished.positions.at(-1), WIDTH);
  assert.equal(finished.timedOut, false);
  assert.equal(finished.positions.length, WIDTH / SHUTTER_SPEED);
  assert.ok(finished.positions.every((position, i) => position - (finished.positions[i - 1] ?? 0) === SHUTTER_SPEED));
  assert.equal(shoot(0, () => 0).score.points, 0);
  const config = createPhoto(seed, 0);
  const lastTick = CAPTURE_TICKS - 1;
  assert.equal(captureTick(config, lastTick, WIDTH - SHUTTER_SPEED, WIDTH).timedOut, false);
  assert.equal(captureTick(config, lastTick, WIDTH - SHUTTER_SPEED - 1, WIDTH).timedOut, true);
});

test('the outing caps at 66 s and adds speed, a warned dive, then a family, a U-turn and a tourist', () => {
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

function median(values) {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return (sorted[middle] + sorted[Math.ceil(sorted.length / 2) - 1]) / 2;
}

test('following scores at least three times a fast sweep across 320 seeds', t => {
  const tracked = [];
  const swept = [];
  let completeWins = 0;
  for (let seed = 1; seed <= 320; seed++) {
    for (let round = 0; round < PHOTO_COUNT; round++) {
      const follow = shoot(round, (tick, config) => {
        if (tick >= 10 * FPS) return WIDTH;
        return sceneAt(config, tick).otters.find(otter => otter.id === 1).x;
      }, seed);
      const fast = shoot(round, () => WIDTH, seed);
      assert.equal(follow.timedOut, false);
      assert.equal(fast.timedOut, false);
      if (round === 0) {
        const incomplete = shoot(round, (tick, config) => Math.min(WIDTH - 1, sceneAt(config, tick).otters[0].x), seed);
        assert.equal(incomplete.timedOut, true);
        completeWins += Number(follow.score.points > incomplete.score.points);
      }
      tracked.push(follow.score.points);
      swept.push(fast.score.points);
    }
  }
  const typicalTrack = median(tracked);
  const typicalSweep = median(swept);
  t.diagnostic(`Median over ${tracked.length} pairs: tracking ${typicalTrack / 10} m, sweep ${typicalSweep / 10} m, ratio ${(typicalTrack / typicalSweep).toFixed(2)}×`);
  assert.ok(typicalSweep > 0);
  assert.ok(typicalTrack >= 3 * typicalSweep);
  t.diagnostic(`Finishing the opening photo beats following until timeout on ${completeWins}/320 seeds`);
  assert.equal(completeWins, 320);
});

function novicePan(seed, round) {
  // Vary reaction, aim, gesture rate and finish timing independently of the river.
  function skill(channel) {
    const bits = Math.imul(seed + 713, 0x9e3779b1) ^ Math.imul(round * 5 + channel, 0x85ebca6b);
    return (Math.imul(bits ^ (bits >>> 16), 0x45d9f3b) >>> 0) / 0x100000000;
  }
  const delay = Math.floor(12 + 65 * skill(1));
  const gestureTicks = Math.floor(5 + 15 * skill(2));
  const offset = -28 + 56 * skill(3);
  const sweepTick = Math.floor((3.5 + 6.5 * skill(4)) * FPS);
  return (tick, config) => {
    if (tick < delay) return 0;
    if (tick >= sweepTick) return WIDTH;
    const observedTick = Math.floor((tick - delay) / gestureTicks) * gestureTicks;
    const otter = sceneAt(config, observedTick).otters.find(otter => otter.id === 1);
    return otter.x + offset;
  };
}

test('imperfect tracking usually yields a recognisable opener and rarely blanks the outing', t => {
  const seeds = 320;
  let recognisableOpeners = 0;
  let blankOutings = 0;
  for (let seed = 1; seed <= seeds; seed++) {
    const photos = Array.from({ length: PHOTO_COUNT }, (_, round) => shoot(round, novicePan(seed, round), seed));
    // Proxy for a readable animal: a continuous body at least 2.4 m long
    // with a head or tail of that same otter somewhere in the strip.
    const recognisable = photos.map(({ score }) => score.length >= 24 && score.heads + score.tails >= 1);
    recognisableOpeners += Number(recognisable[0]);
    blankOutings += Number(!recognisable.some(Boolean));
  }
  t.diagnostic(`Recognition proxy: ${recognisableOpeners}/${seeds} first photos, ${blankOutings}/${seeds} outings with no recognisable shot`);
  assert.ok(recognisableOpeners / seeds >= 0.8);
  assert.ok(blankOutings / seeds < 0.1);
});

function replayCamera(config, actions, intervals) {
  const clock = createCameraClock();
  const input = createShutterInput();
  let tick = 0;
  let shutter = 0;
  let finished = false;
  const positions = [];
  const columns = [];
  let last;
  clock.reset(0);
  let now = 0;
  let next = 0;
  for (let i = 0; !finished; i++) {
    now += intervals[i % intervals.length];
    while (next < actions.length && actions[next][0] <= now) {
      const [time, action] = actions[next++];
      clock.queue(time, action);
    }
    clock.advance(now, action => input.apply(action, shutter), () => {
      last = captureTick(config, tick++, shutter, input.next(shutter));
      shutter = last.shutter;
      positions.push(shutter);
      columns.push(...last.columns);
      finished = last.finished;
      return !finished;
    });
  }
  return { positions, columns, score: scorePhoto(columns, last), timedOut: last.timedOut };
}

test('pulling back shortens a pending sweep and stops at the current shutter', () => {
  const record = replayCamera(createPhoto(seed, 0), [
    [0, { type: 'position', x: 250 }],
    [20, { type: 'position', x: 5 }],
    [40, { type: 'position', x: 0 }],
    [90, { type: 'position', x: 14 }],
  ], [1000 / 60]);
  assert.deepEqual(record.positions.slice(0, 5), [3, 5, 5, 5, 5]);
  assert.equal(record.positions.at(-1), 14);
});

test('timestamped dragging and keys produce identical photos at 30/60/120 Hz and with dropped frames', () => {
  const actions = [
    [45, { type: 'position', x: 130 }],
    [208, { type: 'cancel' }],
    [930, { type: 'position', x: 95 }],
    [1521, { type: 'down', key: 'ArrowRight' }],
    [5300, { type: 'up', key: 'ArrowRight' }],
    [9850, { type: 'down', key: 'End' }],
  ];
  const config = createPhoto(seed, 2);
  const record = replayCamera(config, actions, [1000 / 60]);
  assert.deepEqual(replayCamera(config, actions, [1000 / 30]), record);
  assert.deepEqual(replayCamera(config, actions, [1000 / 120]), record);
  assert.deepEqual(replayCamera(config, actions, [8, 17, 262, 50, 9, 21]), record);
  assert.equal(record.timedOut, false);
  assert.ok(record.positions[12] < 130);
  assert.ok(record.positions.slice(12, 55).every(position => position === record.positions[12]));
  assert.ok(record.positions.slice(318, 500).every(position => position === record.positions[318]));
});

test('pause drops pending input and held motion, with a fresh tick after resume', () => {
  const clock = createCameraClock();
  const input = createShutterInput();
  const apply = action => input.apply(action, 100);
  const targets = [];
  const step = () => targets.push(input.next(100));
  clock.reset(0);
  clock.queue(1, { type: 'down', key: 'End' });
  clock.advance(17, apply, step);
  clock.queue(25, { type: 'position', x: 240 });
  input.clear(100);
  clock.reset(15_000);
  clock.advance(15_016, apply, step);
  assert.deepEqual(targets, [WIDTH]);
  clock.advance(15_017, apply, step);
  assert.deepEqual(targets, [WIDTH, 100]);
});

test('pointer coordinates map thumb centres at phone and desktop widths', () => {
  for (const width of [288, 332, 660]) {
    const bounds = { left: 12, width };
    assert.equal(pointerPosition(bounds.left + THUMB_WIDTH / 2, bounds), 0);
    assert.equal(pointerPosition(bounds.left + width / 2, bounds), WIDTH / 2);
    assert.equal(pointerPosition(bounds.left + width - THUMB_WIDTH / 2, bounds), WIDTH);
    assert.equal(pointerPosition(bounds.left - 80, bounds), 0);
    assert.equal(pointerPosition(bounds.left + width + 80, bounds), WIDTH);
  }
});
