import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { HEIGHT, PHOTO_COUNT, REEL_WIDTH } from '../games/wah-so-looooong/public/engine.mjs';

test('the camera plays with corrupt storage across ten restarts, and with unavailable storage', async t => {
  for (const storageMode of ['corrupt', 'unavailable']) {
    await t.test(storageMode, testCamera);
  }
});

async function testCamera(t) {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: new Date(2026, 11, 20, 23, 59, 59) });
  const withStorage = t.name === 'corrupt';
  let now = 0;
  let frameId = 0;
  const frames = new Map();
  const allocations = [];
  const saved = new Map([['wah-so-looooong', '{broken']]);
  const links = [];
  const exports = [];
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jNwAAAABJRU5ErkJggg==';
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
    click() { links.push(this); }
    select() { this.focus(); }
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
    toDataURL(type) {
      assert.equal(type, 'image/png');
      assert.deepEqual([this.width, this.height], [480, 100]);
      return png;
    }
    toBlob(callback, type) {
      exports.push([this.width, this.height, type]);
      callback(new Blob(['PNG bytes'], { type }));
    }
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
  document.baseURI = 'https://arcade.example/games/wah-so-looooong/?river=v1-2026-12-20';
  document.body = new Element();
  document.querySelector = () => ({ content: '42' });
  document.documentElement = new Element();
  document.activeElement = document.body;
  document.getElementById = get;
  document.createElement = tag => tag === 'canvas' ? new Canvas() : new Element();
  const storage = {
    getItem: key => saved.get(key),
    setItem: (key, value) => saved.set(key, value),
  };
  if (withStorage) window.localStorage = storage;
  let registrations = 0;
  let shared;
  const navigator = {
    serviceWorker: { register(path) {
      assert.equal(path, './sw.js');
      registrations++;
      return Promise.reject(new Error('Worker registration failed'));
    } },
  };
  const globals = {
    document, window, navigator,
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
  await import('../games/wah-so-looooong/public/app.mjs?' + t.name);
  assert.equal(registrations, 1);
  assert.equal(get('daily').textContent, 'Daily River · 2026-12-20 (local date)');
  t.mock.timers.tick(1000);
  assert.equal(get('daily').textContent, 'Daily River · 2026-12-21 (local date)');
  t.mock.timers.setTime(new Date(2026, 11, 22, 14).getTime());
  fire(document, 'visibilitychange');
  assert.equal(get('daily').textContent, 'Daily River · 2026-12-22 (local date)');
  assert.equal(get('sound').textContent, 'Sound off');
  fire(get('sound'), 'click');
  fire(get('motion'), 'click');
  if (withStorage) {
    const progress = JSON.parse(saved.get('wah-so-looooong'));
    assert.equal(progress.version, 1);
    assert.equal(progress.sound, true);
    assert.equal(progress.reduced, false);
  }

  function advance(ms) {
    now += ms;
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach(callback => callback(now));
  }

  for (let outing = 0; outing <= (withStorage ? 10 : 0); outing++) {
    const before = allocations.length;
    fire(get(outing === 0 ? (withStorage ? 'practice' : 'shared-river') : 'restart'), 'click');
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
    assert.deepEqual(exports.at(-1), [960, 350, 'image/png']);
  }

  fire(get('favorite'), 'click');
  if (withStorage) {
    assert.equal(JSON.parse(saved.get('wah-so-looooong-gallery')).photos.length, 1);
    assert.equal(get('gallery-photos').children.length, 1);
    fire(get('gallery-photos').children[0].children[2], 'click');
    assert.equal(JSON.parse(saved.get('wah-so-looooong-gallery')).photos.length, 0);
  } else {
    assert.match(get('result-mode').textContent, /Daily River · 2026-12-20/);
    assert.match(get('share-status').textContent, /Could not save/);
  }

  navigator.canShare = () => true;
  navigator.share = async data => { shared = data; throw new DOMException('Dismissed', 'AbortError'); };
  fire(get('share-photo'), 'click');
  await Promise.resolve();
  assert.equal(shared.files[0].type, 'image/png');
  assert.equal(links.length, 0);
  navigator.share = undefined;
  fire(get('share-photo'), 'click');
  assert.equal(links[0].download, 'wah-so-looooong.png');
  fire(get('share-text'), 'click');
  await Promise.resolve();
  assert.equal(get('share-copy').hidden, false);
  assert.match(get('share-copy').value, /total score/);

  let finishCopy;
  navigator.clipboard = { writeText(text) {
    assert.equal(text, get('share-copy').value);
    return new Promise(resolve => { finishCopy = resolve; });
  } };
  let failShare;
  navigator.share = data => {
    assert.equal(data.text, get('share-copy').value);
    return new Promise((resolve, reject) => { failShare = reject; });
  };
  fire(get('share-photo'), 'click');
  navigator.share = undefined;
  fire(get('share-text'), 'click');
  fire(get('restart'), 'click');
  failShare(new Error('Sharing failed'));
  finishCopy();
  await Promise.resolve();
  assert.equal(links.length, 1);
  assert.equal(get('share-status').textContent, 'Copy the selected text.');
}
