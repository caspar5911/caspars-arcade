import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { HEIGHT, PHOTO_COUNT, REEL_WIDTH } from '../games/wah-so-looooong/public/engine.mjs';

test('camera clears interrupted input and keeps its canvas budget across ten restarts', async t => {
  let now = 0;
  let frameId = 0;
  const frames = new Map();
  const allocations = [];
  let stored = '{broken';
  const document = new EventTarget();
  const window = new EventTarget();
  const noop = () => {};

  function fire(target, type, properties = {}) {
    const event = new Event(type, { cancelable: true });
    Object.defineProperty(event, 'timeStamp', { value: now });
    Object.assign(event, properties);
    target.dispatchEvent(event);
  }

  class Element extends EventTarget {
    children = [];
    style = { setProperty: noop };
    classList = { add: noop, remove: noop, toggle: noop };
    textContent = '';
    setAttribute() {}
    append(...children) { this.children.push(...children); }
    replaceChildren() { this.children.length = 0; }
    getBoundingClientRect() { return { left: 12, width: 332 }; }
    focus() { document.activeElement = this; }
    blur() { document.activeElement = document.body; fire(this, 'blur'); }
    setPointerCapture(id) { this.capture = id; }
    hasPointerCapture(id) { return this.capture === id; }
    releasePointerCapture(id) { this.capture = null; fire(this, 'lostpointercapture', { pointerId: id }); }
  }

  class Canvas extends Element {
    constructor() {
      super();
      const size = {};
      Object.defineProperties(this, {
        width: { get: () => size.width, set: value => { size.width = value; } },
        height: { get: () => size.height, set: value => { size.height = value; } },
      });
      allocations.push(size);
    }
    getContext() {
      return new Proxy({
        canvas: this,
        createLinearGradient: () => ({ addColorStop: noop }),
      }, { get: (target, property) => target[property] ?? noop });
    }
    toBlob(callback) { callback(new Blob()); }
  }

  const html = readFileSync(new URL('../games/wah-so-looooong/public/index.html', import.meta.url), 'utf8');
  const elements = new Map();
  for (const [tag, type, id] of html.matchAll(/<(\w+)\b[^>]*\bid="([^"]+)"[^>]*>/g)) {
    const element = type === 'canvas' ? new Canvas() : new Element();
    element.hidden = /\shidden\b/.test(tag);
    if (type === 'canvas') {
      element.width = Number(tag.match(/width="(\d+)"/)[1]);
      element.height = Number(tag.match(/height="(\d+)"/)[1]);
    }
    elements.set(id, element);
  }
  const get = id => elements.get(id);
  document.body = new Element();
  document.documentElement = new Element();
  document.activeElement = document.body;
  document.getElementById = get;
  document.createElement = tag => tag === 'canvas' ? new Canvas() : new Element();
  const globals = {
    document, window,
    localStorage: {
      getItem: () => stored,
      setItem: (key, value) => {
        assert.equal(key, 'wah-so-looooong');
        stored = value;
      },
    },
    matchMedia: () => ({ matches: true }),
    performance: { now: () => now },
    requestAnimationFrame: callback => { frames.set(++frameId, callback); return frameId; },
    cancelAnimationFrame: id => frames.delete(id),
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else delete globalThis[key];
    });
  }
  await import('../games/wah-so-looooong/public/app.mjs');
  assert.equal(get('sound').textContent, 'Sound off');
  fire(get('sound'), 'click');
  fire(get('motion'), 'click');
  assert.equal(JSON.parse(stored).sound, true);
  assert.equal(JSON.parse(stored).reduced, false);

  function advance(ms) {
    now += ms;
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach(callback => callback(now));
  }

  for (let outing = 0; outing <= 10; outing++) {
    const before = allocations.length;
    fire(get(outing === 0 ? 'practice' : 'restart'), 'click');
    for (let photo = 0; photo < PHOTO_COUNT; photo++) {
      const drag = get('drag');
      advance(4100);
      assert.equal(drag.disabled, false);
      if (outing === 0 && photo === 0) {
        for (const cancellation of ['pointercancel', 'lostpointercapture']) {
          fire(drag, 'pointerdown', { pointerId: 1, button: 0, clientX: 275 });
          advance(20);
          const position = drag.value;
          assert.ok(position > 0 && position < 275);
          if (cancellation === 'pointercancel') fire(drag, cancellation, { pointerId: 1 });
          drag.releasePointerCapture(1);
          advance(220);
          assert.equal(drag.value, position);
        }
        fire(drag, 'keydown', { key: 'End' });
        advance(50);
        const position = drag.value;
        fire(window, 'blur');
        document.hidden = true;
        fire(document, 'visibilitychange');
        advance(30_000);
        assert.equal(frames.size, 0);
        assert.equal(get('pause').textContent, 'Resume');
        assert.equal(drag.disabled, true);
        document.hidden = false;
        fire(document, 'visibilitychange');
        assert.equal(frames.size, 0);
        fire(get('pause'), 'click');
        advance(100);
        assert.equal(drag.value, position);
        document.hidden = true;
        fire(document, 'visibilitychange');
        assert.equal(frames.size, 0);
        document.hidden = false;
        fire(get('pause'), 'click');
      }
      fire(drag, 'keydown', { key: 'End' });
      advance(2200);
      assert.equal(get('skip').hidden, false);
      fire(get('skip'), 'click');
    }
    assert.equal(get('results').hidden, false);
    assert.equal(get('photo-strip').children.length, PHOTO_COUNT);
    assert.equal(frames.size, 0);
    const prints = allocations.slice(before, before + PHOTO_COUNT);
    assert.ok(prints.every(({ width, height }) => width > 0 && width <= REEL_WIDTH && height === HEIGHT));
    assert.equal(allocations.length - before, PHOTO_COUNT * 2 + 1); // print, thumbnail, plus one export
    assert.deepEqual([get('reel').width, get('reel').height], [REEL_WIDTH, HEIGHT]);
  }
});
