import test from 'node:test';
import assert from 'node:assert/strict';
import { autopilot, createRun, obstacleAt, step, tap } from '../games/shoo/public/engine.mjs';
import { THEMES, createThemes, idOfDay } from '../games/shoo/public/themes.mjs';
import { createRenderer } from '../games/shoo/public/render.mjs';

const themes = (saved, day = '2026-12-26') => createThemes({ read: () => saved, save() {}, day: () => day, onChange() {}, play() {}, events: false });

test('Endless is flown in the hawker centre until another place is chosen, and whatever was kept is safe', () => {
  assert.equal(THEMES.length, 11);
  for (const saved of [null, '', 'hawker', 'nowhere', '{"a":1}']) assert.equal(themes(saved).now().id, 'hawker');
  for (const { id } of THEMES) assert.equal(themes(id).now().id, id);
  assert.equal(themes('today').now().id, idOfDay('2026-12-26', false));
});

test('Today’s place is another one every day, all of them in turn', () => {
  const days = Array.from({ length: 44 }, (_, i) => idOfDay(new Date(Date.UTC(2026, 11, 26 + i)).toISOString().slice(0, 10), false));
  for (let i = 0; i < 33; i++) assert.equal(new Set(days.slice(i, i + 11)).size, 11);
  assert.equal(idOfDay('nonsense'), 'hawker');
});

test('In a chosen place only the obstacles are dressed: trays stay as they are, and a race wears its own', t => {
  const context = new Proxy({}, { get: (own, name) => own[name] ?? (name === 'measureText' ? () => ({ width: 10 }) :
    name === 'createPattern' ? () => ({ setTransform() {} }) : /^create/.test(name) ? () => ({ addColorStop() {} }) : () => {}), set: (own, name, value) => { own[name] = value; return true; } });
  const make = () => ({ width: 0, height: 0, clientWidth: 390, clientHeight: 664, getContext: () => context });
  const before = { document: globalThis.document, window: globalThis.window, DOMMatrix: globalThis.DOMMatrix };
  Object.assign(globalThis, { document: { createElement: make }, window: { devicePixelRatio: 2 }, DOMMatrix: class {} });
  t.after(() => Object.assign(globalThis, before));
  const renderer = createRenderer(make());
  renderer.resize();
  const mrt = THEMES.find(({ id }) => id === 'mrt');
  const seen = new Set();
  let painted = 0;
  renderer.setScene({ ...mrt.scene, paint: () => { painted++; } }, { ...mrt.dress, prop: (ctx, { kind }) => { seen.add(kind); return true; } });
  const run = createRun(3);
  const plain = createRun(3);
  for (const flight of [run, plain]) tap(flight);
  let trays = 0;
  for (let i = 0; run.gateIndex < 45; i++) {
    if (autopilot(run)) { tap(run); tap(plain); }
    step(run);
    step(plain);
    assert.equal(run.phase, 'playing');
    if (i % 12 === 0) renderer.draw(run, run.distance, run.y, run.time, {});
    trays += obstacleAt(3, run.gateIndex).bottom?.kind === 'tray' ? 1 : 0;
  }
  assert.deepEqual(run, plain);
  assert.equal(painted, 1, 'the backdrop is painted once for the whole flight');
  assert.ok(trays && seen.has('table') && !seen.has('tray'));
  seen.clear();
  renderer.draw(run, run.distance, run.y, run.time, {}, null, 0, run.time, null, 0, { gateAt: obstacleAt, finishX: 1e6, rivals: [], shown: 1 });
  assert.equal(seen.size, 0, 'a race without a place of its own looks like the hawker centre');
});
