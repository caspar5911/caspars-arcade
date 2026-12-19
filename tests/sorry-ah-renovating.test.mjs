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
  assert.match(shareText(run), /5% .*Covers used: 1 MRT train\./);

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
    advance(idle, OFFER_TICKS);
    if (JOBS[idle.offers[1].kind].points >= 8) earlyHeavy++;
    advance(idle, 8400);
    if (JOBS[idle.offers[1].kind].points >= 8) lateHeavy++;
  }
  assert.ok(lateHeavy > earlyHeavy);
});

test('cover starts inclusive and ends exclusive, with exact decay on every exposed drill tick', () => {
  const run = createRun(22);
  run.covers = [{ kind: 'bike', start: 1, end: 2 }];
  offer(run, 'drill', 1);
  assert.equal(coverAt(run, 0), undefined);
  assert.equal(coverAt(run, 1), run.covers[0]);
  assert.equal(coverAt(run, 2), undefined);
  let expected = 0;
  for (let tick = 0; tick < JOBS.drill.duration; tick++) {
    step(run, tick === 0 ? 0 : undefined);
    expected = Math.max(0, expected - 0.048) + (tick === 1 ? 0 : JOBS.drill.suspicion);
    assert.equal(run.suspicion[1], expected, `drill tick ${tick}`);
  }
  assert.equal(run.progress, 0);
  step(run);
  assert.equal(run.progress, JOBS.drill.points);
  assert.equal(run.suspicion[1], expected - 0.048);
});

test('a job started on the final offer tick keeps its identity through expiry', () => {
  const run = createRun(4);
  run.covers = [];
  advance(run, OFFER_TICKS - 1);
  offer(run, 'tiles', 2);
  const version = run.offerVersion;
  assert.ok(step(run, 0).some(({ type }) => type === 'start'));
  assert.equal(run.offerVersion, version);
  assert.equal(run.active.kind, 'tiles');
  assert.equal(run.active.neighbour, 2);
  advance(run, OFFER_TICKS + JOBS.tiles.duration);
  assert.equal(run.progress, JOBS.tiles.points);
  assert.equal(run.offerVersion, version + 1);
});

test('a complaint on the final impact prevents finish credit and freezes the run', () => {
  const run = createRun(4);
  run.covers = [{ kind: 'dog', start: 0, end: 90 }];
  run.complaints = 2;
  run.suspicion[0] = 90;
  offer(run, 'triple');
  step(run, 0);
  advance(run, 90);
  assert.deepEqual(step(run).map(({ type }) => type), ['impact', 'complaint']);
  assert.equal(run.reason, 'complaints');
  assert.equal(run.progress, 0);
  assert.equal(run.points, 0);
  assert.deepEqual(step(run, 0), []);
  assert.equal(run.tick, 91);
});

test('browser wiring drops canceled, expired and backgrounded releases and shows muted feedback', async (t) => {
  class Element extends EventTarget {
    children = new Map();
    captured = new Set();
    dataset = {};
    style = {};
    classList = { toggle() {} };
    clientWidth = 312;
    clientHeight = 85;

    querySelector(selector) {
      if (!this.children.has(selector)) this.children.set(selector, new Element());
      return this.children.get(selector);
    }

    setAttribute() {}
    append() {}
    focus() {}
    select() {}
    setPointerCapture(id) { this.captured.add(id); }
    hasPointerCapture(id) { return this.captured.has(id); }
    releasePointerCapture(id) { this.captured.delete(id); }
    getContext() {
      return new Proxy({ measureText: () => ({ width: 14 }) }, {
        get: (context, key) => context[key] ?? (() => {}),
      });
    }
  }

  const window = new EventTarget();
  const document = new EventTarget();
  const keys = new Map([['sorry-ah-effects', 'off']]);
  const ids = new Element();
  const jobs = [new Element(), new Element()];
  document.getElementById = (id) => ids.querySelector(id);
  document.createElement = () => new Element();
  document.querySelectorAll = (selector) => selector === '.job' ? jobs : [];
  document.hidden = false;
  const frames = new Map();
  const timers = new Map();
  let nextFrame = 0;
  let nextTimer = 0;
  let clock = 0;
  let localTime = new Date(2026, 11, 31, 23, 59, 59, 900).getTime();
  const motion = new EventTarget();
  window.localStorage = {
    getItem: (key) => keys.get(key) ?? null,
    setItem: (key, value) => keys.set(key, value),
  };
  const browser = {
    window, document,
    navigator: {},
    location: new URL('https://example.test/games/sorry-ah-renovating/'),
    matchMedia: () => motion,
    requestAnimationFrame: (fn) => { frames.set(++nextFrame, fn); return nextFrame; },
    cancelAnimationFrame: (id) => frames.delete(id),
    Date: class extends Date {
      constructor(...args) { super(...(args.length ? args : [localTime])); }
    },
    setTimeout: (fn, delay) => { timers.set(++nextTimer, { fn, delay }); return nextTimer; },
    clearTimeout: (id) => timers.delete(id),
  };
  for (const [key, value] of Object.entries(browser)) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    });
  }
  t.mock.method(performance, 'now', () => clock);

  function fire(target, type, data = {}) {
    target.dispatchEvent(Object.assign(new Event(type), data));
  }
  function advanceTo(target) {
    while (clock < target) {
      assert.equal(frames.size, 1);
      const [[id, fn]] = frames;
      frames.delete(id);
      clock = Math.min(target, clock + 50);
      fn(clock);
    }
  }
  function finishRun() {
    while (frames.size) {
      const [[id, fn]] = frames;
      frames.delete(id);
      clock += 100;
      fn(clock);
    }
  }
  const $ = document.getElementById;
  const pointer = { button: 0, pointerId: 1 };
  const space = { code: 'Space' };

  await import('../games/sorry-ah-renovating/public/app.mjs');
  await t.test('daily menu refreshes at local midnight and when the tab becomes visible', () => {
    $('mode').value = 'daily';
    fire($('mode'), 'change');
    assert.equal($('today').textContent, 'Daily Flat 2026-12-31 (local date)');
    assert.match($('mode-brief').textContent, /local date/);
    const [[id, { fn, delay }]] = timers;
    assert.equal(delay, 100);
    timers.delete(id);
    localTime += delay;
    fn();
    assert.equal($('today').textContent, 'Daily Flat 2027-01-01 (local date)');
    assert.equal(timers.size, 1);
    document.hidden = true;
    fire(document, 'visibilitychange');
    localTime = new Date(2027, 0, 2, 12).getTime();
    document.hidden = false;
    fire(document, 'visibilitychange');
    assert.equal($('today').textContent, 'Daily Flat 2027-01-02 (local date)');
    assert.equal(timers.size, 1);
    $('mode').value = 'practice';
  });
  fire($('start'), 'click');
  assert.equal($('sound').textContent, 'Sound off');
  assert.equal($('motion').textContent, 'Motion reduced');
  advanceTo(2190);
  fire(jobs[0], 'pointerdown', pointer);
  assert.match($('preview').textContent, /will be heard/);
  advanceTo(2200);
  assert.match($('preview').textContent, /Release now/);
  for (const cancellation of ['pointercancel', 'lostpointercapture']) {
    fire(jobs[0], cancellation, pointer);
    fire(jobs[0], 'pointerup', pointer);
    advanceTo(clock + 10);
    assert.equal($('points').textContent, 0);
    fire(jobs[0], 'pointerdown', pointer);
  }

  advanceTo(6000);
  assert.match($('preview').textContent, /Offer expired/);
  fire(jobs[0], 'pointerup', pointer);
  advanceTo(6010);
  assert.equal($('points').textContent, 0);

  fire(jobs[0], 'keydown', space);
  fire(jobs[0], 'keyup', space);
  fire(window, 'blur');
  assert.equal(frames.size, 0);
  assert.equal($('resume').hidden, false);
  fire(window, 'focus');
  assert.equal(frames.size, 0);
  clock += 10000;
  fire($('resume'), 'click');
  assert.equal($('time').textContent, '84s');
  advanceTo(clock + 10);
  assert.equal($('points').textContent, 0);

  fire(jobs[0], 'keydown', space);
  document.hidden = true;
  fire(document, 'visibilitychange');
  fire(jobs[0], 'keyup', space);
  assert.equal(frames.size, 0);
  document.hidden = false;
  fire(document, 'visibilitychange');
  fire($('resume'), 'click');
  while (!$('cover').textContent.endsWith(' now') || $('cover').textContent === 'Quiet now') {
    assert.ok(clock < 25000);
    advanceTo(clock + 10);
  }
  fire(jobs[0], 'keydown', space);
  assert.match($('preview').textContent, /All hits under cover/);
  fire(jobs[0], 'keyup', space);
  advanceTo(clock + 10);
  assert.equal($('points').textContent, 1);
  assert.equal($('impact').textContent, '✓ Masked hit');
  assert.equal($('impact').hidden, false);
  assert.match($('pop').textContent, /Hidden/);
  fire($('motion'), 'click');
  assert.equal(JSON.parse(keys.get('sorry-ah-renovating')).effects, true);
  fire($('sound'), 'click');
  assert.equal(JSON.parse(keys.get('sorry-ah-renovating')).sound, true);
  finishRun();
  assert.equal($('result-title').textContent, 'Time’s up!');
  assert.match($('best').textContent, /New personal best/);
  fire($('share'), 'click');
  assert.equal($('share-fallback').hidden, false);
  assert.match($('share-text').value, /Score 1.*Covers used: 1 /);
  assert.ok($('share-text').value.endsWith('\n' + browser.location.href));
  fire($('restart'), 'click');
  assert.equal($('time').textContent, '90s');
  assert.equal($('points').textContent, 0);

  await t.test('a stale share cannot update a later result with identical text', async () => {
    finishRun();
    let resolveCopy;
    let copied;
    browser.navigator.clipboard = {
      writeText(text) {
        copied = text;
        return new Promise((resolve) => { resolveCopy = resolve; });
      },
    };
    fire($('share'), 'click');
    assert.match(copied, /Score 0/);
    fire($('restart'), 'click');
    finishRun();
    resolveCopy();
    await Promise.resolve();
    assert.equal($('share-status').textContent, '');
    fire($('share'), 'click');
    const sameResultText = copied;
    resolveCopy();
    await Promise.resolve();
    assert.equal($('share-status').textContent, 'Copied!');

    let rejectShare;
    browser.navigator.share = ({ text }) => {
      assert.equal(text, sameResultText);
      return new Promise((resolve, reject) => { rejectShare = reject; });
    };
    let clipboardCalls = 0;
    browser.navigator.clipboard.writeText = () => { clipboardCalls++; };
    fire($('share'), 'click');
    fire($('restart'), 'click');
    finishRun();
    rejectShare(new Error('native sharing failed'));
    await Promise.resolve();
    assert.equal(clipboardCalls, 0);
    assert.equal($('share-status').textContent, '');
  });
});
