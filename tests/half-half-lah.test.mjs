import assert from 'node:assert/strict';
import test from 'node:test';
import { DISH_COUNT, dailySeed, grade, makeRun, platePose, polygonArea, portionValue, previewSwipe, resultSquare,
  splitDish, step, summarize, swipe } from '../games/half-half-lah/public/engine.mjs';
import { boardPoint, boardScale, keyboardLine } from '../games/half-half-lah/public/controls.mjs';

const square = { outer: [[-10,-10],[10,-10],[10,10],[-10,10]] };
const cut = (dish, from, to, portions = [[]]) => splitDish(dish, portions, from, to);
const values = (dish, portions) => portions.map(planes => portionValue(dish, planes));
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} ≈ ${expected}`);

test('centre swipe divides a square exactly, independent of swipe direction', () => {
  assert.equal(polygonArea(square.outer), 400);
  const forward = cut(square, [0,-12], [0,12]);
  const reverse = cut(square, [0,12], [0,-12]);
  assert.deepEqual(values(square, forward), [200, 200]);
  assert.deepEqual(values(square, reverse), [200, 200]);
  assert.deepEqual(values(square, cut(square, [-12,-12], [12,12])), [200, 200]);
});

test('misses include a tangent, off-plate line, short swipe, and one ending inside', () => {
  for (const [a, b] of [
    [[-12,11],[12,11]], [[-12,10],[12,10]], [[0,0],[0,0]],
    [[-12,0],[0,0]], [[-4,0],[4,0]], [[17,0],[23,0]],
  ]) assert.equal(cut(square, a, b), null);
});

test('concave cuts conserve area and a hole subtracts from the correct portion', () => {
  const fork = { outer: [[-10,-10],[10,-10],[10,10],[5,10],[5,-5],[-5,-5],[-5,10],[-10,10]] };
  assert.deepEqual(values(fork, cut(fork, [-12,0], [12,0])), [150, 100]);
  assert.equal(cut(fork, [-12,0], [0,0]), null);
  const ring = { ...square, hole: [[2,-2],[6,-2],[6,2],[2,2]] };
  assert.deepEqual(values(ring, cut(ring, [0,-12], [0,12])), [200, 184]);
  const tangentLobe = { outer: [[-10,-10],[10,-10],[10,10],[-10,10],[-10,8],[-18,4],[-24,0],[-18,2],[-10,4]] };
  assert.ok(cut(tangentLobe, [-12,0], [12,0]));
});

test('polygon toppings add weighted area and circular toppings use analytic sectors', () => {
  const topped = { ...square, topping: { shapes: [{ center: [2,0], radius: 2, extra: 3 },
    { outer: [[-6,-2],[-4,-2],[-4,2],[-6,2]], extra: 2 }] } };
  close(portionValue(topped), 416 + 12 * Math.PI);
  const [left, right] = values(topped, cut(topped, [2,-12], [2,12]));
  close(left, 256 + 6 * Math.PI);
  close(right, 160 + 6 * Math.PI);
  const [sliverSide] = values(topped, cut(topped, [1,-12], [1,12]));
  close(sliverSide, 236 + 3 * (4 * Math.PI / 3 - Math.sqrt(3)));
});

test('bonus allows one piece per swipe, with a forgiving landing at the seam', () => {
  const halves = cut(square, [0,-30], [0,30]);
  assert.equal(cut(square, [-30,0], [30,0], halves), null);
  const portions = cut(square, [-30,0], [-1,0], halves);
  assert.deepEqual(values(square, portions), [100, 100, 200]);
  assert.deepEqual(values(square, cut(square, [-30,0], [1,0], halves)), [100, 100, 200]);
  const thirds = cut(square, [10 / 3,-30], [10 / 3,30],
    cut(square, [-10 / 3,-30], [-10 / 3,30]));
  for (const share of values(square, thirds)) close(share, 400 / 3);
});

test('scoring rewards accuracy and respects strict grade thresholds', () => {
  assert.deepEqual(grade([50,50]), { shares: [50,50], error: 0, perfect: true, score: 100 });
  assert.equal(grade([49.6,50.4]).perfect, true);
  assert.equal(grade([49.5,50.5]).perfect, false);
  assert.equal(grade([44,56]).score, 40);
  assert.equal(grade([100,0]).score, 0);
  assert.deepEqual([0.9,1,3,6].map(resultSquare), ['🟩','🟨','🟧','🟥']);
});

function advance(run, ticks) {
  for (let i = 0; i < ticks; i++) run = step(run);
  return run;
}

test('one retry, then a 100/0 failure, and a timeout also fails the dish', () => {
  const serve = makeRun(1);
  assert.equal(swipe(serve, [0,0], [360,0]), serve);
  const aim = advance(serve, 66);
  const retry = swipe(aim, [0,0], [360,0]);
  assert.equal(retry.stage, 'aim');
  assert.equal(retry.misses, 1);
  const fail = swipe(retry, [0,0], [360,0]);
  assert.equal(fail.stage, 'reveal');
  assert.deepEqual(fail.results[0], { ...grade([100,0]), missed: true });
  assert.deepEqual(advance(aim, 660).results, fail.results);
  assert.equal(advance(fail, 162).misses, 0);
  assert.equal(advance(serve, 5387).stage, "reveal");
  assert.equal(advance(serve, 5388).stage, "done");
});

test('seeded five-dish menu adds tilt, drift, weighted toppings and a two-cut bonus', () => {
  const { menu } = makeRun(dailySeed(2026, 12, 20));
  assert.equal(new Set(menu.map(dish => dish.name)).size, DISH_COUNT + 1);
  assert.equal(menu[0].angle, 0);
  assert.notEqual(menu[1].angle, 0);
  assert.equal(menu[1].drift, 0);
  assert.ok(menu[2].drift > 0);
  assert.ok(menu[4].drift > menu[2].drift && menu[4].topping);
  assert.equal(menu[3].topping.shapes[0].extra > 0, true);
  assert.equal(menu[DISH_COUNT].bonus, true);
});

test('pointer coordinates invert the drawing scale on phone, tablet and letterboxed canvases', () => {
  for (const [width, height] of [[334,262.4],[500,335],[280,360]]) {
    const rect = { left: 13, top: 97, width, height };
    const scale = boardScale(rect);
    const [x, y] = boardPoint(rect, 13 + width / 2 - 121 * scale, 97 + height / 2 + 32 * scale);
    close(x, 59);
    close(y, 175);
  }
});

test('a held plate keeps the preview aligned with the release while the timer counts down', () => {
  const serve = makeRun(11);
  const aim = advance({ ...serve, index: 3 }, 166);
  const pose = platePose(aim);
  const endpoints = keyboardLine({ angle: 0, offset: 12 }, pose);
  const preview = previewSwipe(aim, ...endpoints);
  assert.ok(preview);
  let held = aim;
  for (let i = 0; i < 150; i++) held = step(held, true);
  assert.deepEqual(platePose(held), pose);
  assert.equal(held.aimTicks - aim.aimTicks, 150);
  assert.deepEqual(previewSwipe(held, ...endpoints), preview);
  assert.deepEqual(swipe(held, ...endpoints).portions, preview);
  assert.notDeepEqual(platePose(step(held)), pose);
  while (held.stage === 'aim') held = step(held, true);
  assert.equal(held.results.at(-1).missed, true);
});

function play(seed) {
  let run = makeRun(seed);
  while (run.stage !== 'done') {
    run = advance(run, 66 + 300);
    const { x, y } = platePose(run);
    if (run.index < DISH_COUNT) {
      run = swipe(run, [x, y - 130], [x, y + 130]);
    } else {
      run = swipe(run, [x - 23, y - 130], [x - 23, y + 130]);
      assert.equal(run.stage, 'aim');
      run = swipe(run, [x + 23, y - 130], [x + 23, y + 130]);
    }
    assert.equal(run.stage, 'reveal');
    run = advance(run, 162);
  }
  return run;
}

test('scripted run is deterministic and earns points including the bonus', () => {
  const seed = dailySeed(2026, 12, 20);
  const run = play(seed);
  assert.deepEqual(run, play(seed));
  assert.notDeepEqual(run.menu, makeRun(seed + 1).menu);
  assert.equal(run.results.length, 6);
  assert.equal(run.results.every(result => !result.missed), true);
  const summary = summarize(run);
  assert.equal([...summary.squares].length, 5);
  assert.ok(summary.total > 0 && summary.bonus > 0);
});
