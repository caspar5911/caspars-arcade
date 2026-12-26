import test from 'node:test';
import assert from 'node:assert/strict';
import { EVENTS, eventOfDay } from '../games/shoo/public/events.mjs';
import { THEMES, createThemes, fetchEvent, idOfDay } from '../games/shoo/public/themes.mjs';
import { PLACES } from '../games/shoo/public/places.mjs';
import { SCENES } from '../games/shoo/public/scenes.mjs';
import { createPose, obstacleAt, obstaclePose } from '../games/shoo/public/engine.mjs';

const days = (from, many) => Array.from({ length: many }, (_, i) => new Date(Date.parse(from) + i * 864e5).toISOString().slice(0, 10));

test('The events of the year are Today’s place on their own days', () => {
  for (const [day, id] of [['2026-12-24', 'christmas'], ['2026-12-26', 'christmas'], ['2026-12-31', 'countdown'], ['2027-01-01', 'countdown'], ['2027-01-15', 'pongal'],
    ['2027-02-06', 'cny'], ['2027-02-08', 'cny'], ['2027-02-14', 'valentine'], ['2027-02-19', 'chingay'], ['2027-03-10', 'hariraya'], ['2027-03-28', 'easter'], ['2027-05-01', 'labour'],
    ['2027-05-17', 'hariraya'], ['2027-05-20', 'vesak'], ['2027-06-09', 'dragonboat'], ['2027-08-09', 'nationalday'], ['2027-08-16', 'getai'], ['2027-09-15', 'midautumn'],
    ['2027-10-01', 'children'], ['2027-10-09', 'nightrace'], ['2027-10-28', 'deepavali'], ['2027-10-31', 'halloween'], ['2028-01-26', 'cny'], ['2028-04-16', 'easter'], ['2028-10-06', 'children']]) {
    assert.equal(eventOfDay(day), id, day);
    assert.equal(idOfDay(day), id, day);
  }
  assert.equal(eventOfDay('2027-03-26'), null, 'Good Friday is a quiet day: no Easter eggs');
  const year = days('2027-01-01', 365);
  assert.deepEqual(new Set(year.map(eventOfDay).filter(Boolean)), new Set([...EVENTS.map(({ id }) => id), 'nationalday']), 'every event has its day in 2027');
  assert.ok(year.filter(eventOfDay).length < 60, 'and most days stay ordinary');
  for (const day of year.filter(day => !eventOfDay(day))) assert.equal(idOfDay(day), idOfDay(day, false));
});

test('Events are themes only: the stages, the race and the start know nothing about them', () => {
  assert.equal(EVENTS.length, 17);
  assert.equal(new Set(EVENTS.map(({ id }) => id)).size, 17);
  for (const { id, name, icon, when } of EVENTS) {
    assert.ok(name && icon && when);
    assert.ok(!SCENES[id] && !PLACES.some(place => place.id === id) && !THEMES.some(theme => theme.id === id), id);
  }
});

/** A canvas that counts, and refuses what a phone would refuse. */
function pretend() {
  const calls = { all: 0, depth: 0 };
  const number = (name, args) => { for (const value of args.flat()) if (typeof value === 'number') assert.ok(Number.isFinite(value), `${name}(${args})`); };
  const context = new Proxy({}, {
    get: (own, name) => own[name] ?? ((...args) => {
      calls.all++;
      number(String(name), args);
      if (name === 'save') calls.depth++;
      if (name === 'restore') assert.ok(--calls.depth >= 0);
      if (name === 'ellipse') assert.ok(args[2] >= 0 && args[3] >= 0, `ellipse ${args}`);
      if (name === 'arc') assert.ok(args[2] >= 0, `arc ${args}`);
      if (name === 'measureText') return { width: 10 };
      if (/^create/.test(name)) return { addColorStop(at) { assert.ok(at >= 0 && at <= 1); } };
    }),
    set: (own, name, value) => { own[name] = value; return true; },
  });
  return { calls, context };
}

test('Every event is drawn: a backdrop, and all that hangs and stands in the way, light enough for every frame', async () => {
  const objects = [];
  for (let i = 0; i < 260; i++) for (const object of [obstacleAt(3, i).top, obstacleAt(3, i).bottom]) if (object && object.kind !== 'tray') objects.push(object);
  for (const event of EVENTS) {
    const theme = await fetchEvent(event);
    assert.equal(await fetchEvent(event), theme);
    const { calls, context } = pretend();
    theme.scene.paint(context, 1920, 720, 40);
    assert.ok(calls.all > 500 && calls.depth === 0, event.id);
    const kinds = new Set();
    for (const object of objects) for (const time of [0, 3.7]) {
      calls.all = 0;
      assert.equal(theme.dress.prop(context, obstaclePose(object, time, createPose()), time), true, `${event.id}: ${object.kind}`);
      assert.equal(calls.depth, 0);
      kinds.add(object.kind);
      assert.ok(calls.all < 1000, `${event.id}: ${object.kind} ${calls.all}`);
    }
    assert.deepEqual([...kinds].sort(), ['aunty', 'fan', 'lamp', 'sign', 'table']);
  }
});

test('A chosen event is the hawker centre until it has arrived, and is kept', async () => {
  let changed = 0;
  const themes = (saved, events = true) => createThemes({ read: () => saved, save() {}, day: () => '2027-08-15', onChange: () => { changed++; }, play() {}, events });
  assert.equal(themes('easter', false).now().id, 'hawker');
  assert.equal(themes('today', false).now().id, idOfDay('2027-08-15', false));
  await fetchEvent(EVENTS.find(({ id }) => id === 'getai'));
  assert.equal(themes('today').now().id, 'getai');
  let there = false;
  const late = { id: 'late', icon: '⏰', name: 'Late', when: '', load: () => there ? Promise.resolve({ late: { paint() {}, props: {} } }) : Promise.reject(new Error('no internet')) };
  await assert.rejects(fetchEvent(late));
  there = true;
  assert.equal((await fetchEvent(late)).id, 'late', 'asked again it may be there');
  assert.equal(changed, 0);
});

test('The six places painted again: all of it on the canvas, and not too much', async () => {
  for (const id of ['kopitiam', 'market', 'voiddeck', 'eastcoast', 'chinatown', 'rooftops']) {
    const { paint } = await import(`../games/shoo/public/paint-${id}.mjs`);
    const { calls, context } = pretend();
    paint(context, 1920, 680, 20);
    assert.equal(calls.depth, 0, id);
    assert.ok(calls.all > 1000 && calls.all < 14000, `${id}: ${calls.all}`);
  }
});
