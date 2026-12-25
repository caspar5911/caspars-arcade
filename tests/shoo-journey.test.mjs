import test from 'node:test';
import assert from 'node:assert/strict';
import { WIDTH, autopilot, createRun, obstacleAt, step, tap } from '../games/shoo/public/engine.mjs';
import { STOP_GATES, journeyOf, placeAt, signAt, stopOfGate, whereabouts } from '../games/shoo/public/journey.mjs';
import { createRenderer } from '../games/shoo/public/render.mjs';

test('Every map has its own order: the hawker centre first, then all ten places once, and the same for everyone', () => {
  const orders = new Set();
  for (let seed = 1; seed <= 60; seed++) {
    const ids = journeyOf(seed).map(({ id }) => id);
    assert.equal(ids[0], 'hawker');
    assert.equal(new Set(ids).size, 11);
    assert.ok(!['kopitiam'].includes(ids[1]) && ids.at(-1) !== 'kopitiam', 'the kopitiam looks too much like the hawker centre');
    orders.add(ids.join());
    journeyOf(seed + 1);
    assert.deepEqual(journeyOf(seed).map(({ id }) => id), ids);
  }
  assert.ok(orders.size > 55);
  assert.equal(placeAt(7, 11), placeAt(7, 0), 'after the last place it starts again');
  assert.equal(placeAt(7, 12), placeAt(7, 1));
});

test('A new place comes every 25 gates, blending in from its first gate coming into view until about when that is passed', () => {
  const seed = 5;
  assert.deepEqual([0, 24, 25, 49, 50].map(stopOfGate), [0, 0, 1, 1, 2]);
  assert.deepEqual(whereabouts({ seed, gateIndex: 0 }, 0), { stop: 0, into: Infinity, blend: 1 });
  for (const n of [1, 2, 11]) {
    const { x } = obstacleAt(seed, n * STOP_GATES);
    let last = -1;
    let signs = 0;
    for (let distance = x - WIDTH - 300; distance < x + 1200; distance += 5) {
      let gateIndex = n * STOP_GATES - 6;
      while (obstacleAt(seed, gateIndex).x < distance + 60) gateIndex++;
      const at = whereabouts({ seed, gateIndex }, distance);
      if (distance + WIDTH <= x) assert.deepEqual([at.stop, at.blend], [n - 1, 1]);
      else {
        assert.equal(at.stop, n);
        assert.ok(at.blend >= last && at.blend <= 1);
        last = at.blend;
      }
      const sign = signAt({ seed, gateIndex }, distance);
      if (sign) { signs++; assert.equal(sign, placeAt(seed, n).sign); }
    }
    assert.equal(last, 1);
    assert.equal(signs, 120, 'about two seconds');
  }
});

/** A canvas that knows nothing but how it is used. */
function pretend(t) {
  const canvases = [];
  const context = () => new Proxy({}, { get: (own, name) => own[name] ?? (name === 'measureText' ? () => ({ width: 10 }) :
    name === 'createPattern' ? () => ({ setTransform() {} }) : /^create/.test(name) ? () => ({ addColorStop() {} }) : () => {}), set: (own, name, value) => { own[name] = value; return true; } });
  const make = () => {
    const mine = context();
    const canvas = { width: 0, height: 0, clientWidth: 390, clientHeight: 664, getContext: () => mine };
    canvases.push(canvas);
    return canvas;
  };
  const before = { document: globalThis.document, window: globalThis.window, DOMMatrix: globalThis.DOMMatrix };
  Object.assign(globalThis, { document: { createElement: make }, window: { devicePixelRatio: 2 }, DOMMatrix: class {} });
  t.after(() => Object.assign(globalThis, before));
  return { make, canvases };
}

test('Flying through the places paints each one once and ahead of time, on two canvases, and changes nothing in the flight', t => {
  const { make, canvases } = pretend(t);
  const painted = [];
  const watched = (seed, stop) => {
    const place = placeAt(seed, stop);
    return copies.get(place) ?? copies.set(place, place.paint ? { ...place, paint: (...args) => { painted.push([place.id, run.gateIndex]); place.paint(...args); } } : place).get(place);
  };
  const copies = new Map();
  const board = make();
  const renderer = createRenderer(board);
  renderer.setJourney({ placeAt: watched, stopOfGate, whereabouts });
  renderer.resize();
  const made = canvases.length;
  const run = createRun(3);
  const plain = createRun(3);
  for (const flight of [run, plain]) tap(flight);
  for (let i = 0; run.gateIndex < 80 && i < 20000; i++) {
    const up = autopilot(run);
    if (up) { tap(run); tap(plain); }
    step(run);
    step(plain);
    assert.equal(run.phase, 'playing');
    if (i % 4 === 0) renderer.draw(run, run.distance, run.y, run.time, {});
  }
  assert.ok(run.gateIndex >= 80);
  assert.deepEqual(run, plain);
  assert.deepEqual(painted.map(([id]) => id), [1, 2, 3, 4].map(stop => placeAt(3, stop).id));
  painted.forEach(([, gate], i) => assert.ok(gate < 25 * i + 5, 'long before it is needed'));
  assert.equal(canvases.length, made);
  for (let i = 0; i < 6; i++) { // (turning the phone, also halfway into a new place)
    board.clientWidth = 390 + i * 20;
    renderer.resize();
    renderer.draw(run, obstacleAt(3, 75).x - WIDTH + 100, run.y, run.time, {});
  }
  assert.equal(canvases.length, made);
});
