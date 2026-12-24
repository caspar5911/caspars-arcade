import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createRun, launch, step, tap } from '../games/shoo/public/engine.mjs';
import {
  aimOf, createFlight, hardAimOf, hardness, HOOP_REACH, BUILT, isBoss, PLACES, readCourse, READY, stageCourse, STAGES_A_PLACE, startFlight, stepFlight, strayRush,
} from '../games/shoo/public/stages.mjs';
import { createProgress } from '../games/shoo/public/stageprogress.mjs';
import { friendLook, friendName } from '../games/shoo/public/stageart.mjs';
import { itemOf } from '../games/shoo/public/wardrobe.mjs';
import { SCENES } from '../games/shoo/public/scenes.mjs';
import { GAPS } from '../games/shoo/public/gaps.mjs';
import { HARD_TUNING } from '../games/shoo/public/hardtuning.mjs';
import { careful, PLAYERS, rate, tryStage } from '../scripts/shoo-stage-pilot.mjs';

const every = Array.from({ length: BUILT }, (_, i) => i + 1);

test('every place is whole: twenty stages, twenty friends, a scene, two bosses', () => {
  assert.equal(GAPS.length, BUILT);
  for (const place of PLACES) {
    assert.equal(place.stages.length, STAGES_A_PLACE, place.name);
    assert.equal(place.friends.length, STAGES_A_PLACE, place.name);
    assert.ok(SCENES[place.id], place.name);
    place.stages.forEach(([name, about, , extra], i) => {
      assert.ok(name.length <= 22 && about.length <= 48, `${name}: ${about}`);
      assert.equal(Boolean(extra?.boss), (i + 1) % 10 === 0, name);
      if (extra?.boss) assert.ok(SCENES[place.id].villains[extra.boss.who], name);
    });
  }
  const names = PLACES.flatMap(({ stages }) => stages.map(([name]) => name));
  assert.equal(new Set(names).size, BUILT);
  assert.equal(new Set(every.map(friendName)).size, BUILT);
});

test('no two stages are alike', () => {
  // (what stands where, in order: how much of the longer one is also in the other)
  const shape = every.map(n => PLACES[Math.floor((n - 1) / STAGES_A_PLACE)].stages[(n - 1) % STAGES_A_PLACE][2].split(/\s+/)
    .filter(word => !/^o/i.test(word)).map(word => word.replace(/\.5|[+mhc-]/g, '')));
  const common = (a, b) => {
    let row = Array(b.length + 1).fill(0);
    for (const word of a) {
      const next = [0];
      b.forEach((other, j) => next.push(word === other ? row[j] + 1 : Math.max(row[j + 1], next[j])));
      row = next;
    }
    return row[b.length] / Math.max(a.length, b.length);
  };
  for (let a = 0; a < BUILT; a++) for (let b = 0; b < a; b++) {
    const same = common(shape[a], shape[b]);
    assert.ok(same <= (a - b < 3 ? .6 : .7), `stage ${a + 1} is ${Math.round(same * 100)}% stage ${b + 1}`);
  }
});

test('a stage is fair: long enough to be one, no Rush by accident, nothing thrown at once', () => {
  for (const hard of [false, true]) for (const n of every) {
    const course = stageCourse(n, { hard });
    const seconds = (course.endTick - course.startTick) / 120;
    assert.ok(seconds >= 4 && seconds <= 22, `${n}: ${seconds}s`);
    assert.ok(!strayRush(course), `${n} meets a Rush`);
    assert.ok(course.hoop && course.hoop.x < course.finishX, `${n} has no hoop`);
    const attacks = [...course.slippers.map(({ arrives }) => arrives), ...course.crows.map(({ lands }) => lands)].sort((a, b) => a - b);
    assert.ok(!attacks.length || attacks[0] - course.startTick >= 200, `${n}: too soon`);
    for (let i = 1; i < attacks.length; i++) assert.ok(attacks[i] - attacks[i - 1] >= 90, `${n}: two at once`);
    for (const { top, bottom } of course.gates) if (top && bottom) assert.ok(bottom.edge - top.edge >= 150, `${n}: too narrow`);
  }
});

test('everybody can make it, and as often as was meant', () => {
  for (const n of every) {
    const course = stageCourse(n);
    const careful = rate(course, 3, 24).share;
    assert.ok(careful >= .85, `${n}: a careful player makes it ${careful}`);
    const typical = rate(course, PLAYERS.typical, 120).share;
    assert.ok(typical > aimOf(n) / 100 - .16, `${n}: a typical player makes it ${typical}, meant ${aimOf(n)}%`);
    let golden = false;
    for (let seed = 1; seed <= 40 && !golden; seed++) { const got = tryStage(course, 5, seed, { golden: true }); golden = got.done && got.hoop; }
    assert.ok(golden, `${n}: nobody gets the golden hoop`);
  }
});

test('the harder flying: somebody who flies with care still makes it, it is harder than before, and its hoop can be had', () => {
  assert.equal(HARD_TUNING.length, BUILT);
  let before = 0, now = 0;
  for (const n of every) {
    const course = stageCourse(n, { hard: true });
    assert.ok(careful(course, 40) >= .5, `${n}: a careful player makes it ${careful(course, 40)}`);
    const regular = rate(course, PLAYERS.regular, 80).share;
    assert.ok(regular >= hardAimOf(n) / 100 - .2 && regular > 0, `${n}: a regular player makes it ${regular}, meant ${hardAimOf(n)}%`);
    now += regular;
    before += rate(stageCourse(n), PLAYERS.regular, 80).share;
    assert.ok([3, 8, 5].some(sloppy => rate(course, sloppy, 60, { golden: true }).golden > 0), `${n}: nobody gets the golden hoop`);
    assert.ok(course.gates.length >= stageCourse(n).gates.length, String(n));
  }
  assert.ok(now < before * .75, `${now} of ${before}`);
  assert.ok(hardness(200) > hardness(20));
});

test('the same taps fly the same stage, and the hoop is only for who goes through it', () => {
  const course = stageCourse(5);
  const fly = seed => tryStage(course, 5, seed, { golden: true });
  assert.deepEqual(fly(3), fly(3));
  for (const off of [0, HOOP_REACH - 1, HOOP_REACH + 2]) {
    const flight = createFlight(course);
    startFlight(flight);
    flight.run.distance = course.hoop.x - 145;
    while (flight.hoop === null) { Object.assign(flight.run, { y: course.hoop.y + off, vy: 0, phase: 'playing' }); stepFlight(flight); }
    assert.equal(flight.hoop, off < HOOP_REACH, String(off));
  }
});

test('a borrowed helmet saves one crash, and a stage never changes Endless', () => {
  const course = stageCourse(1);
  const flight = createFlight(course, createRun(5), { helmet: true });
  assert.equal(flight.run.shield, 1);
  const plain = createRun(42), after = createRun(42);
  createFlight(course, after);
  Object.assign(after, createRun(42));
  for (const run of [plain, after]) { launch(run); tap(run); for (let i = 0; i < 200; i++) step(run); }
  assert.deepEqual(after, plain);
});

test('the course language says no to what it doesn’t know', () => {
  assert.throws(() => readCourse('lt5 x7'));
  assert.throws(() => readCourse('5'));
  assert.equal(readCourse('lt5 o3 @^ _5').gates.length, 2);
});

test('progress: what is done stays, golden is never lost, and nonsense is ignored', () => {
  const kept = {};
  const storage = { read: key => kept[key] ?? null, save: (key, value) => { kept[key] = value; } };
  let progress = createProgress(storage, 20);
  assert.equal(progress.next(), 1);
  assert.ok(!progress.open(2));
  assert.deepEqual(progress.clear(1, true), { first: true, gold: true });
  assert.deepEqual(progress.clear(1, false), { first: false, gold: false });
  progress.skip(2);
  progress = createProgress(storage, 20);
  assert.equal(progress.how(1), 2);
  assert.ok(progress.skipped(2) && progress.open(3));
  assert.equal(progress.next(), 3);
  for (let n = 3; n <= 20; n++) progress.clear(n, false);
  assert.equal(progress.next(), 2);
  progress.clear(2, false);
  assert.equal(progress.next(), 0);
  assert.equal(progress.flock(), 20);
  assert.equal(createProgress(storage, 40).next(), 21); // (a new place opens)
  for (const bad of ['{', 'null', '[]', '{"done":{"0":1,"3":9,"x":1,"201":1},"skipped":"no","at":"b"}']) {
    kept['shoo-stages'] = bad;
    const fresh = createProgress(storage, 20);
    assert.equal(fresh.flock(), 0);
    assert.equal(fresh.next(), 1);
  }
});

test('every friend wears things that exist', () => {
  for (const n of every) {
    for (const [slot, id] of Object.entries(friendLook(n, false))) assert.ok(id === 'default' || itemOf(id)?.slot === slot, `${n}: ${slot} ${id}`);
  }
  assert.ok(isBoss(10) && !isBoss(11));
});

test('everyone gets whole places, and a place that isn’t out yet stays on the test link', async () => {
  assert.ok(READY > 0 && READY % STAGES_A_PLACE === 0 && READY <= BUILT);
  const page = await readFile(new URL('../games/shoo/public/index.html', import.meta.url), 'utf8');
  for (const id of ['tabStages', 'stageIntro', 'stageHelp', 'stageHelmet', 'stageSkip']) assert.ok(page.includes(`id="${id}"`), id);
});
