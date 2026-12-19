import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canStart, coverAt, createRun, difficulty, JOBS, OFFER_TICKS, RUN_TICKS, shareText, step,
} from '../games/sorry-ah-renovating/public/engine.mjs';

function advance(run, target) {
  while (run.tick < target && !run.reason) step(run);
}

function offer(run, kind, neighbour = 0) {
  run.offers[0] = { kind, neighbour };
}

function hiddenSlot(run) {
  const slots = [0, 1].filter((slot) => {
    if (!canStart(run, slot)) return false;
    const job = JOBS[run.offers[slot].kind];
    const hits = job.continuous ? Array.from({ length: job.duration }, (_, i) => i) : job.hits;
    return hits.every((hit) => coverAt(run, run.tick + hit));
  });
  return slots.sort((a, b) => JOBS[run.offers[b].kind].points - JOBS[run.offers[a].kind].points)[0];
}

test('a seeded run reproduces its events and state, and a timing bot can finish with points', () => {
  const first = createRun(17);
  const second = createRun(17);
  assert.notDeepEqual(first.covers, createRun(18).covers);
  while (!first.reason) {
    const slot = hiddenSlot(first);
    assert.deepEqual(step(first, slot), step(second, slot));
  }
  assert.deepEqual(first, second);
  assert.equal(first.reason, 'time');
  assert.equal(first.tick, RUN_TICKS);
  assert.equal(first.complaints, 0);
  assert.ok(first.points > 0);
  assert.match(shareText(first), new RegExp(`Score ${first.points}\\. Complaints: 0`));
});

test('hammer and triple jobs award their base values, and hidden streaks add a bonus', () => {
  const run = createRun(17);
  run.covers = [{ kind: 'train', start: 0, end: 200 }];
  offer(run, 'hammer');
  const version = run.offerVersion;
  assert.deepEqual(step(run, 0).at(-1), { type: 'finish', hidden: true, points: 1, bonus: 0 });
  assert.equal(run.offerVersion, version + 1);
  assert.equal(run.offers.length, 2);
  assert.equal(canStart(run, 0), false);
  advance(run, run.readyAt);
  const start = run.tick;
  offer(run, 'triple');
  assert.ok(step(run, 0).some(({ type }) => type === 'impact'));
  advance(run, start + 25);
  assert.ok(step(run, 1).some(({ type }) => type === 'impact'));
  assert.equal(run.active.kind, 'triple');
  advance(run, start + 90);
  assert.deepEqual(step(run).slice(-2).map(({ type }) => type), ['impact', 'finish']);
  assert.equal(run.points, 7);
  assert.equal(run.progress, 6);
  assert.equal(run.combo, 2);
  assert.equal(run.usedCovers.size, 1);
  assert.match(shareText(run), /6% .*1 MRT train\./);

  advance(run, 200);
  offer(run, 'hammer', 2);
  const exposed = step(run, 0);
  assert.deepEqual(exposed.at(-1), { type: 'finish', hidden: false, points: 1, bonus: 0 });
  assert.equal(run.combo, 0);
  assert.deepEqual(run.suspicion, [0, 0, 36]);
  step(run);
  assert.ok(run.suspicion[2] < 36);
});

test('drill checks every step and tile hacking hits at four fixed offsets', () => {
  const drill = createRun(4);
  drill.covers = [{ kind: 'train', start: 0, end: 139 }];
  offer(drill, 'drill', 1);
  step(drill, 0);
  advance(drill, 139);
  assert.equal(drill.suspicion[1], 0);
  step(drill);
  assert.equal(drill.suspicion[1], 0.7);
  assert.deepEqual(step(drill).at(-1), { type: 'finish', hidden: false, points: 8, bonus: 0 });

  const tiles = createRun(4);
  tiles.covers = [{ kind: 'train', start: 0, end: 201 }];
  offer(tiles, 'tiles');
  const hits = [];
  for (let tick = 0; tick <= 200; tick++) {
    if (step(tiles, 0).some(({ type }) => type === 'impact')) hits.push(tick);
  }
  assert.deepEqual(hits, [0, 65, 130, 200]);
  assert.equal(tiles.points, 12);
});

test('the third complaint stops the simulation and interrupts the job', () => {
  const run = createRun(7);
  run.covers = [];
  let complaintEvents = 0;
  while (!run.reason) {
    if (canStart(run, 0)) offer(run, 'hammer', 1);
    complaintEvents += step(run, 0).filter(({ type }) => type === 'complaint').length;
  }
  assert.equal(run.reason, 'complaints');
  assert.equal(run.complaints, 3);
  assert.equal(complaintEvents, 3);
  assert.equal(run.points, 8);
  assert.ok(run.tick < RUN_TICKS);
  assert.deepEqual(step(run, 0), []);
});

test('idle offers expire after six seconds and later play has shorter cover, longer gaps and more heavy jobs', () => {
  const run = createRun(7);
  const version = run.offerVersion;
  advance(run, OFFER_TICKS - 1);
  assert.equal(run.offerVersion, version);
  assert.ok(step(run).some(({ type }) => type === 'expired'));
  assert.equal(run.offerVersion, version + 1);
  assert.equal(run.offers.length, 2);

  const early = difficulty(0);
  const late = difficulty(RUN_TICKS);
  assert.ok(late.durationScale < early.durationScale);
  assert.ok(late.minGap > early.minGap);
  assert.ok(late.gapSpread > early.gapSpread);
  assert.ok(late.heavyChance > early.heavyChance);
  const bands = run.covers.filter(({ kind }) => kind === 'train');
  assert.ok(bands.at(-1).end - bands.at(-1).start < bands[0].end - bands[0].start);

  let earlyHeavy = 0;
  let lateHeavy = 0;
  for (let seed = 0; seed < 32; seed++) {
    const idle = createRun(seed);
    if (JOBS[idle.offers[1].kind].points >= 8) earlyHeavy++;
    advance(idle, 8400);
    if (JOBS[idle.offers[1].kind].points >= 8) lateHeavy++;
  }
  assert.ok(lateHeavy > earlyHeavy);
});
