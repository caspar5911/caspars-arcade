import assert from 'node:assert/strict';
import test from 'node:test';
import { DISH_COUNT, makeRun, platePose, portionValue, splitDish, step, swipe } from '../games/half-half-lah/public/engine.mjs';

function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

function inside([x, y], polygon) {
  let result = false;
  for (const [i, [ax, ay]] of polygon.entries()) {
    const [bx, by] = polygon[(i + 1) % polygon.length];
    if ((ay > y) !== (by > y) && x < ax + (y - ay) * (bx - ax) / (by - ay)) result = !result;
  }
  return result;
}

function edges(polygon) {
  return polygon.map((point, i) => [point, polygon[(i + 1) % polygon.length]]);
}

function side([ax, ay], [bx, by], [x, y]) {
  return (bx - ax) * (y - ay) - (by - ay) * (x - ax);
}

function cross([a, b], [c, d]) {
  return side(a, b, c) * side(a, b, d) <= 0 && side(c, d, a) * side(c, d, b) <= 0;
}

function distance([x, y], [[ax, ay], [bx, by]]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

test('every topping footprint fits its dish across 1,000 seeds', () => {
  const combinations = new Map();
  for (let seed = 1; seed <= 1000; seed++) {
    for (const dish of makeRun(seed * 104729).menu) {
      if (dish.topping) combinations.set(dish.name + dish.topping.name, dish);
    }
  }
  assert.equal(combinations.size, 17);
  for (const dish of combinations.values()) {
    const label = dish.name + ' / ' + dish.topping.name;
    const boundaries = [...edges(dish.outer), ...edges(dish.hole ?? [])];
    for (const shape of dish.topping.shapes) {
      for (const point of shape.outer ?? [shape.center]) {
        assert.ok(inside(point, dish.outer) && !inside(point, dish.hole ?? []), label);
      }
      if (shape.radius) {
        assert.ok(boundaries.every(edge => distance(shape.center, edge) > shape.radius), label);
      } else {
        assert.ok(edges(shape.outer).every(edge => boundaries.every(boundary => !cross(edge, boundary))), label);
        assert.ok(!(dish.hole ?? []).some(point => inside(point, shape.outer)), label);
      }
    }
  }
});

function line(angle, offset, length = 140) {
  return [-length, length].map(t => [
    Math.cos(angle) * offset - Math.sin(angle) * t,
    Math.sin(angle) * offset + Math.cos(angle) * t,
  ]);
}

test('10,000 seeded cuts conserve exact weighted area and agree when reversed', () => {
  const roll = random(8192);
  for (let i = 0; i < 10000; i++) {
    const dish = makeRun(i * 104729).menu[i % (DISH_COUNT + 1)];
    const [from, to] = line(roll() * Math.PI, (roll() - 0.5) * 80);
    const portions = splitDish(dish, [[]], from, to);
    const reverse = splitDish(dish, [[]], to, from);
    assert.ok(portions && reverse, dish.name);
    const areas = portions.map(planes => portionValue(dish, planes));
    assert.ok(Math.abs(areas[0] + areas[1] - portionValue(dish)) < 1e-8, dish.name);
    areas.forEach((area, j) => assert.ok(Math.abs(area - portionValue(dish, reverse[j])) < 1e-8));
  }
});

function advanceUntil(run, stage) {
  while (run.stage !== stage) run = step(run);
  return run;
}

// Estimate where the value balances by sampling the visible silhouette and topping marks.
function estimatedCenter(dish, nx, ny, practiced) {
  if (!practiced) return 0;
  const samples = [];
  let total = 0;
  for (let x = -97; x <= 97; x += 7) {
    for (let y = -79; y <= 79; y += 7) {
      if (!inside([x, y], dish.outer) || inside([x, y], dish.hole ?? [])) continue;
      let weight = 1;
      for (const shape of dish.topping?.shapes ?? []) {
        const topped = shape.radius ? Math.hypot(x - shape.center[0], y - shape.center[1]) < shape.radius
          : inside([x, y], shape.outer);
        if (topped) weight += shape.extra;
      }
      samples.push([x * nx + y * ny, weight]);
      total += weight;
    }
  }
  samples.sort(([a], [b]) => a - b);
  let cumulative = 0;
  return samples.find(([, weight]) => (cumulative += weight) >= total / 2)[0];
}

function simulate(practiced) {
  const roll = random(1749);
  const averages = [];
  let perfect = 0;
  let firstValid = 0;
  let crossings = 0;
  let rejected = 0;
  for (let seed = 1; seed <= 300; seed++) {
    let run = makeRun(seed * 104729);
    for (let i = 0; i < DISH_COUNT; i++) {
      run = advanceUntil(run, 'aim');
      for (let j = 0; j < 73; j++) run = step(run);
      const dish = run.menu[i];
      const pose = platePose(run);
      const angle = (roll() - 0.5) * 1.4 - pose.angle;
      const offset = estimatedCenter(dish, Math.cos(angle), Math.sin(angle), practiced)
        + (roll() - 0.5) * (practiced ? 12 : 26);
      const fromWorld = ([x, y]) => [
        pose.x + x * Math.cos(pose.angle) - y * Math.sin(pose.angle),
        pose.y + x * Math.sin(pose.angle) + y * Math.cos(pose.angle),
      ];
      const points = line(angle, offset, 128);
      // A short release models a player lifting their finger before crossing the food.
      const short = roll() < (practiced ? 0.025 : 0.09);
      const attempt = short ? [points[0], points[1].map((value, axis) => (value + points[0][axis]) / 2)] : points;
      const clearlyAcross = !attempt.some(point => inside(point, dish.outer))
        && Array.from({ length: 31 }, (_, j) => attempt[0].map((value, axis) =>
          value + (attempt[1][axis] - value) * j / 30)).some(point => inside(point, dish.outer));
      if (clearlyAcross && !short) crossings++;
      run = swipe(run, ...attempt.map(fromWorld));
      if (run.stage === 'aim') {
        if (clearlyAcross && !short) rejected++;
        const retry = line(angle, offset + (roll() - 0.5) * 3);
        run = swipe(run, ...retry.map(fromWorld));
      } else if (i === 0) firstValid++;
      perfect += Number(run.results.at(-1).perfect);
      if (i + 1 < DISH_COUNT) run = advanceUntil(run, 'serve');
    }
    averages.push(run.results.reduce((sum, result) => sum + result.error, 0) / DISH_COUNT);
  }
  averages.sort((a, b) => a - b);
  return {
    median: (averages[149] + averages[150]) / 2,
    perfect: perfect / (300 * DISH_COUNT),
    firstValid: firstValid / 300,
    crossings,
    rejected,
  };
}

test('seeded aiming bots meet the geometry and balance targets', t => {
  const novice = simulate(false);
  const practiced = simulate(true);
  t.diagnostic(JSON.stringify({ novice, practiced }));
  assert.ok(novice.firstValid >= 0.85);
  assert.ok(novice.median >= 3 && novice.median <= 6);
  assert.ok(practiced.median < 3);
  assert.ok(novice.perfect >= 0.05 && novice.perfect <= 0.15);
  assert.ok(novice.crossings > 1200);
  assert.ok(novice.rejected / novice.crossings < 0.05);
});
