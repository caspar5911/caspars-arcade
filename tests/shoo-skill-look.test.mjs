import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, HEIGHT, launch, PIGEON_X, WIDTH } from '../games/shoo/public/engine.mjs';
import { createParty } from '../games/shoo/public/party.mjs';
import { blackoutOpacity, createRenderer } from '../games/shoo/public/render.mjs';

test('normal and staging parties use their own version for entry and hello', async t => {
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (_url, { body }) => {
    requests.push(JSON.parse(body));
    return { ok: true, json: async () => ({ code: 'ABCDE', token: 'seat', you: 1 }) };
  });
  const wire = [];
  const sockets = [];
  class Socket {
    constructor() { sockets.push(this); }
    send(message) { wire.push(JSON.parse(message)); }
    close() {}
  }
  const kept = new Map();
  const storage = {
    getItem: key => kept.get(key),
    setItem: (key, value) => kept.set(key, value),
    removeItem: key => kept.delete(key),
  };
  for (const staging of [false, true]) {
    const party = createParty({ address: async () => 'https://arcade.test', on: {}, staging, WebSocket: Socket, storage });
    t.after(() => party.leave());
    await party.join('ABCDE', 'Bo');
    sockets.at(-1).onopen();
  }
  assert.deepEqual(requests.map(({ v }) => v), ['10.8', '10.9']);
  assert.deepEqual(wire.filter(({ t }) => t === 'hello').map(({ v }) => v), ['10.8', '10.9']);
  assert.equal(kept.size, 2);
});

test('blackout flickers only in the warning window and fades monotonically with reduced motion', () => {
  const dark = { from: 4, until: 6 };
  assert.equal(blackoutOpacity(dark, 3.35, false), 0);
  assert.equal(blackoutOpacity(dark, 4, false), .97);
  assert.equal(blackoutOpacity(dark, 6, false), 0);
  const warning = Array.from({ length: 6 }, (_, i) => 3.45 + .1 * i);
  const flicker = warning.map(time => blackoutOpacity(dark, time, false));
  assert.ok(flicker.some((value, i) => value < flicker[i - 1]));
  const fade = warning.map(time => blackoutOpacity(dark, time, true));
  assert.ok(fade.every((value, i) => !i || value > fade[i - 1]));
});

function drawing(t) {
  const labels = [];
  const rectangles = [];
  const ellipses = [];
  const strokes = [];
  const gradient = () => ({ addColorStop() {} });
  const context = new Proxy({
    globalAlpha: 1,
    createLinearGradient: gradient,
    createRadialGradient: gradient,
    createPattern: () => ({ setTransform() {} }),
    fillText: (label, x, y) => labels.push({ label, x, y }),
    measureText: label => ({ width: label.length * 7 }),
    rect: (...args) => rectangles.push(args),
    ellipse: (...args) => ellipses.push(args),
    strokeRect: (...args) => strokes.push(args),
  }, { get: (target, key) => target[key] ?? (() => {}) });
  const canvas = { clientWidth: WIDTH, clientHeight: HEIGHT, getContext: () => context };
  for (const [key, value] of Object.entries({
    document: { createElement: () => ({ getContext: () => context }) },
    window: { devicePixelRatio: 1 },
    DOMMatrix: class {},
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => original ? Object.defineProperty(globalThis, key, original) : delete globalThis[key]);
  }
  const renderer = createRenderer(canvas);
  renderer.resize();
  renderer.setReducedMotion(true);
  const run = createRun(87);
  launch(run);
  const paint = (chaos, wallTime = 10.1) => {
    labels.length = rectangles.length = ellipses.length = strokes.length = 0;
    renderer.draw(run, 0, 300, 10, { colour: 'gold' }, false, 0, wallTime, null, undefined, { rivals: [], chaos });
  };
  return { paint, labels, ellipses, rectangles, strokes, run };
}

test('each power box has a label and both surviving fakes carry identical YOU markers', t => {
  const { paint, labels, ellipses } = drawing(t);
  const kinds = {
    uncle: 'UNCLE', crow: 'CROW', ghost: 'GHOST', rice: 'RICE', mynah: 'MYNAH', blackout: 'BLACKOUT',
    chope: 'CHOPE!', buffet: 'BUFFET', monsoon: 'MONSOON', otter: 'OTTERS',
  };
  for (const [kind, label] of Object.entries(kinds)) {
    paint({ box: { x: 210, y: 280, kind } });
    assert.ok(labels.some(entry => entry.label === label));
    assert.ok(ellipses.some(([x, y, radius]) => x === 210 && y === 280 && radius === 25));
  }
  paint({ fakes: { from: 9.8, until: 12.8, offsets: [38, -38] } });
  const positions = () => labels.filter(({ label }) => label === 'YOU').map(({ y }) => y);
  assert.deepEqual(positions(), [224, 262, 300]);
  paint({ fakes: { from: 9.8, until: 12.8, offsets: [null, -38] } });
  assert.deepEqual(positions(), [224, 262]);
  assert.ok(ellipses.some(([, , rx, ry]) => rx === 6 && ry === 2.7), 'a vanished fake leaves feathers');
});

test('the tower has the exact blocked bounds and warns which way to fly', t => {
  const { paint, labels, rectangles } = drawing(t);
  for (const side of ['top', 'bottom']) {
    paint({ chope: { x: 400, side, edge: 250, width: 44 } });
    assert.ok(labels.some(({ label }) => label === (side === 'top' ? 'LOW' : 'HIGH')), 'the warning appears off screen');
    paint({ chope: { x: 220, side, edge: 250, width: 44 } });
    const expected = side === 'top' ? [198, 40, 44, 210] : [198, 250, 44, 350];
    assert.ok(rectangles.some(rect => expected.every((value, i) => rect[i] === value)));
    assert.ok(labels.some(({ label }) => label === 'RESERVED'));
  }
});

test('attack outcomes fit ahead of the pigeon and expire after 1.4 seconds', t => {
  const { paint, labels, ellipses } = drawing(t);
  const outcomes = ['hit', 'dodge', 'through', 'saved'].map((type, i) => ({
    type, name: `Friend ${i + 1}`, colour: 'blue', born: 10,
  }));
  const chaos = { say: 'YOU GOT ONE!', sayColour: '#7dff2a', outcomes };
  paint(chaos);
  const names = labels.filter(({ label }) => label.startsWith('Friend'));
  assert.equal(names.length, 3);
  assert.ok(names.every(({ x, y }) => x - 27 > PIGEON_X && y > 170 && y < HEIGHT - 120));
  assert.equal(ellipses.filter(([, , rx, ry]) => rx === 27 && ry === 27).length, 3);
  assert.ok(labels.some(({ label }) => label === '+1'));
  paint(chaos, 11.41);
  assert.ok(!labels.some(({ label }) => label.startsWith('Friend')));
});
