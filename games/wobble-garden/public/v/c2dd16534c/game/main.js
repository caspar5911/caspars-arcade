// The page: choose a hamster, then play. Steps the rules 30 times a second, draws in between, tells sound and hud what happened, saves.
// For tests: ?seed=7 the same world again; ?level=8 (&cls=mage) starts at once with an unsaved hamster of that level; ?fast=1 the world
// runs four times as fast; ?auto=1 the computer plays; window.game = { s, me, view } for scripts.
import { DT, CLASSES, FURS, MAX_LEVEL } from './data.js';
import { newWorld, addHero, step, order, keep } from './sim.js';
import * as bag from './bag.js';
import { load, save, clean } from './save.js';
import { sound } from './sound.js';
import { startFrame, width, height, canFill, filled, fill, unfill } from './frame.js';
import { controls, taps } from './controls.js';
import { makeHud, fighting, el } from './hud.js';
import { think } from './bots.js';

const $ = id => document.getElementById(id), body = document.body, ask = new URLSearchParams(location.search), FAST = ask.get('fast') === '1' ? 4 : 1, CATCH_UP = 4 * FAST, AUTO = ask.has('auto'), SAVE_EVERY = 10;
const memo = { get(k) { try { return localStorage.getItem('hamsters.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('hamsters.' + k, v); } catch { /* private window */ } } };
const viewFile = import('./view.js'); viewFile.catch(() => {}); // comes while the player is choosing; a mistake is told at the start
const saved = load();
let s = null, me = null, view = null, slot = -1, minutes = 0;

// ---- choosing
const NAMES = ['Mochi', 'Peanut', 'Hazel', 'Pudding', 'Acorn', 'Toffee', 'Bean', 'Sesame', 'Clover', 'Dumpling', 'Maple', 'Crumb'], any = list => list[Math.floor(Math.random() * list.length)];
let making = false, picked = -1, sure = -1; const fresh = { cls: 'warrior', fur: any(FURS), name: any(NAMES) };
const FUR_NAMES = { golden: 'Golden', white: 'White', grey: 'Grey', cream: 'Cream', patch: 'Patches' };
function choose() {
  const free = saved.slots.indexOf(null), some = saved.slots.some(Boolean); if (!some) making = true; if (!saved.slots[picked]) picked = saved.slots[saved.last] ? saved.last : saved.slots.findIndex(Boolean);
  $('slots').hidden = making; $('make').hidden = !making; $('back').hidden = !making || !some; $('newone').hidden = free < 0;
  $('slotlist').replaceChildren(...saved.slots.flatMap((h, i) => {
    if (!h) return []; const b = el('button.slot', { do: 'slot:' + i, cls: h.cls, fur: h.fur }, el('span.pic'), el('b', null, h.name), el('small', null, `${CLASSES[h.cls].name}, level ${h.level}`)), x = el(sure === i ? 'button.remove.sure' : 'button.remove', { do: 'remove:' + i, aria: `Let ${h.name} go` }, sure === i ? 'Let go for ever?' : '×');
    b.classList.toggle('on', i === picked); return [el('div.place', null, b, x)];
  }));
  for (const c of document.querySelectorAll('.card')) { c.classList.toggle('on', c.dataset.cls === fresh.cls); c.dataset.fur = fresh.fur; }
  $('furs').replaceChildren(...FURS.map(f => { const b = el('button.fur', { do: 'fur:' + f, fur: f, aria: `${FUR_NAMES[f] ?? f} fur` }); b.classList.toggle('on', f === fresh.fur); return b; }));
}
function chosen(what, v) {
  if (what !== 'remove') sure = -1;
  if (what === 'cls') fresh.cls = v; else if (what === 'fur') fresh.fur = v; else if (what === 'new') making = true; else if (what === 'back') making = false; else if (what === 'slot') picked = +v;
  else if (what === 'dice') $('name').value = fresh.name = any(NAMES.filter(n => n !== $('name').value));
  else if (what === 'remove') { if (sure === +v) { saved.slots[+v] = null; save(saved); sure = -1; } else sure = +v; }
  else if (what === 'play') { if (making) { const at = saved.slots.indexOf(null); if (at >= 0) start(at, { name: $('name').value.trim() || fresh.name, cls: fresh.cls, fur: fresh.fur }); } else start(picked, saved.slots[picked]); return; }
  choose();
}

// ---- starting
function trouble(e) { console.error(e); body.dataset.screen = 'load'; $('loadtext').textContent = 'The garden did not open on this phone. Please try again.'; $('retry').hidden = false; }
$('retry').onclick = () => location.reload();
let pad = null, hud = null, starting = false;
async function start(at, hero) {
  if (starting) return; starting = true; sound.unlock(); $('name').blur(); if (at >= 0 && matchMedia('(pointer:coarse)').matches && memo.get('full') !== 'no') fill();
  body.dataset.screen = 'load'; $('loadtext').textContent = 'Walking to the garden…';
  try {
    const { makeView } = await viewFile; view = await makeView($('c'), { cls: hero.cls, fur: hero.fur }); await view.ready;
    slot = at; minutes = hero.minutes ?? 0; s = newWorld({ seed: ask.has('seed') ? Number(ask.get('seed')) || 0 : Math.floor(Math.random() * 2 ** 32) }); me = addHero(s, hero);
    showSettings(); hud = makeHud({ bag, on: { order: give } }); pad = controls({ canvas: $('c'), stick: $('stick'), attack: $('attack'), skills: [1, 2, 3].map(n => $('skill' + n)) }, { skill: n => hud.skill(n), key });
    taps($('hud'), press); taps($('panels'), press); let began = null; $('panels').addEventListener('pointerdown', e => { began = e.target; }); $('panels').addEventListener('click', e => { if (e.target === began && e.target.classList.contains('panel')) panel(''); began = null; }); // only a tap that also began beside the sheet: the tap that opened it ends here too
    body.dataset.cls = me.cls; body.dataset.screen = 'play'; window.game = { s, me, view, skip: async at => { while (s.t < at - 1) { for (let i = 0; i < 15 && s.t < at - 1; i++) once(); view.sync(s, me, 1, DT); hud.update(s, me, DT * 15); } while (s.t < at) { once(); view.sync(s, me, 1, DT); } } }; pad.use(true); hud.update(s, me, 0); size(); store(); awake(); requestAnimationFrame(t => { last = t; frame(t); });
  } catch (e) { trouble(e); }
}

// ---- what the player does
const ORDER_SOUND = { wear: 'item', craft: 'craft', plus: 'craft', salvage: 'pop', point: 'level' };
function give(o) { const ok = order(s, me.id, o); sound.play(ok ? ORDER_SOUND[o.do] ?? 'tap' : 'tap'); if (ok) { store(); redraw = true; } return ok; }
function panel(name) { if (body.dataset.screen !== 'play' || name === hud.panel) return; hud.show(name); pad.use(!name); if (name) { store(); showSettings(); } }
function press(what, v) {
  if (what === 'bag' || what === 'skills' || what === 'pause') { sound.play('tap'); panel(what); } else if (what === 'close') { sound.play('tap'); panel(''); }
  else if (what === 'mute') { sound.mute(!sound.muted); memo.set('mute', sound.muted ? 'yes' : 'no'); showSettings(); } else if (what === 'full') fullscreen(); else if (what === 'shake') { memo.set('shake', memo.get('shake') === 'no' ? 'yes' : 'no'); showSettings(); }
  else if (what === 'leave') { store(); location.reload(); } else hud.act(what, v);
}
function key(code) { if (code === 'Escape') panel(hud.panel ? '' : 'pause'); else if (code === 'KeyB' && hud.panel !== 'pause') panel(hud.panel === 'bag' ? '' : 'bag'); else if (code === 'KeyN' && hud.panel !== 'pause') panel(hud.panel === 'skills' ? '' : 'skills'); }
function showSettings() { const shakes = memo.get('shake') !== 'no'; $('shake').textContent = `Shaking: ${shakes ? 'on' : 'off'}`; if (view) view.shake.on = shakes; $('mute').textContent = `Sound: ${sound.muted ? 'off' : 'on'}`; for (const b of document.querySelectorAll('.full')) { b.hidden = !canFill(); b.textContent = filled() ? 'Leave full screen' : 'Full screen'; } }
function fullscreen() { memo.set('full', filled() ? 'no' : 'yes'); if (filled()) unfill(); else fill(); }

// ---- sound
const LOOTED = ['item', 'blue', 'purple', 'legend'], BURST = { fireball: 'burst', meteor: 'boom', leap: 'slam' }, SKILL = { spin: 'spin', leap: 'leap', cry: 'cry', taunt: 'cry', fireball: 'fireball', frost: 'frost', meteor: 'meteor', heal: 'up' };
function hear(e) {
  const mine = (e.by ?? e.hero) === me.id, from = e.x == null ? null : e.x - me.x, far = from == null ? 0 : Math.hypot(from, e.z - me.z); if (far > 16 && e.e !== 'golden') return;
  const play = (name, volume = 1, pitch = 1) => { if (name) sound.play(name, { pan: from == null ? 0 : Math.max(-0.8, Math.min(0.8, from / 12)), volume: volume * (1 - Math.min(0.7, far / 22)), pitch }); }, part = mine ? 1 : 0.25;
  switch (e.e) {
    case 'hit': play(e.crit || e.triple ? 'crit' : 'hit', part); break; case 'swing': { const h = s.heroes.find(a => a.id === e.hero); play(h && !CLASSES[h.cls].arc ? 'bolt' : 'swing' + e.n, part * 0.8); break; }
    case 'skill': play(SKILL[e.name], part); break; case 'burst': play(BURST[e.kind], 0.9); break; case 'pop': play(e.big || e.kind === 'golden' ? 'bigpop' : 'pop', mine ? 1 : 0.35); break;
    case 'hurt': if (mine) play('hurt'); break; case 'loot': if (mine) play('loot'); break; case 'item': if (mine || e.item.rarity === 3) play(LOOTED[e.item.rarity], part); break; case 'level': if (mine) play('level'); break;
    case 'down': play('squash', e.hero === me.id ? 1 : 0.4); break; case 'up': case 'wake': if (e.hero === me.id) play('up'); break; case 'flip': play('crit', 0.6, 0.7); break;
    case 'golden': play('golden'); break; case 'gate': case 'big': play('warn'); break; case 'king': case 'angry': play('king'); break; case 'kingmove': play(e.name === 'land' || (e.name === 'slam' && s.king?.act === 'slam') ? 'kingland' : 'warn', 0.8); break;
    case 'gulp': play('gulp'); break; case 'free': play('up'); break; case 'kingdown': play('win'); break; case 'kinglost': play('lose'); break;
  }
}
let tune = ''; const music = name => { if (name !== tune) sound.music(tune = name); };

// ---- saving
let sinceSave = 0, wantSave = false;
function store() { wantSave = false; sinceSave = 0; if (slot < 0 || !me) return; const h = { ...keep(me), minutes: minutes + s.t / 60 }; saved.slots[slot] = clean(h) ?? h; saved.last = slot; save(saved); }

// ---- the loop
let last = 0, acc = 0, redraw = true, stood = false; const happened = [];
function size() { if (view) { view.size(width(), height(), devicePixelRatio || 1); redraw = true; } }
/** Paused: always in the pause panel; bag and skills stop the world too, but not in the fight with the king. */
const still = () => document.hidden || hud.panel === 'pause' || (!!hud.panel && !fighting(s));
function once() { step(s, { [me.id]: AUTO ? think(s, me) : pad.read() }); for (const e of s.events) { happened.push(e); hud.event(e, s, me); hear(e); if ((e.e === 'level' || e.e === 'item') && e.hero === me.id) wantSave = true; } }
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(0.25, Math.max(0, (t - last) / 1000)); last = t; if (document.hidden) return;
  const stop = still(); music(stop ? 'none' : fighting(s) ? 'king' : 'field'); happened.length = 0;
  if (stop) { hud.update(s, me, 0); if (stood && !redraw) return; } // the last picture stays; no need to draw it again and again
  else {
    acc += dt * FAST; let n = 0;
    while (acc >= DT && n++ < CATCH_UP) { acc -= DT; once(); }
    if (acc >= DT) acc %= DT; // too slow to catch up: the world runs slower instead of jumping
    hud.update(s, me, dt); if (wantSave || (sinceSave += dt) >= SAVE_EVERY) store();
  }
  // The picture must see each event exactly once, whether this frame had no step or three.
  const own = s.events; s.events = happened; try { view.sync(s, me, Math.min(1, acc / DT), stop ? 0 : dt); } finally { s.events = own; } tags(); stood = stop; redraw = false;
}

// ---- names over the others
const names = new Map(), spot = {};
function tags() {
  for (const [id, t] of names) if (!s.heroes.some(h => h.id === id)) { t.remove(); names.delete(id); }
  for (const h of s.heroes) { const own = h === me; let t = names.get(id(h)); if (!t) { t = el(own ? 'span.tag.own' : 'span.tag', { cls: h.cls }, own ? '▼' : h.name); $('tags').append(t); names.set(h.id, t); } const d = view.drawn(h.id); let show = !!d && !h.inside; if (show) { view.screenOf(d.dx, 1.75, d.dz, spot); show = spot.seen && (!own || !!s.fight); } t.style.transform = show ? `translate(${spot.x.toFixed(1)}px,${spot.y.toFixed(1)}px) translate(-50%,-100%)` : 'translate(-999px,0)'; }
}
const id = h => h.id;

// ---- around the game
let lock = null; async function awake() { try { if (body.dataset.screen === 'play' && !document.hidden && (!lock || lock.released)) lock = await navigator.wakeLock?.request('screen'); } catch { /* low battery or not allowed */ } }
document.addEventListener('visibilitychange', () => { if (body.dataset.screen !== 'play') return; if (document.hidden) { store(); pad.use(false); if (!hud.panel) panel('pause'); music('none'); } else awake(); });
addEventListener('pagehide', () => { if (body.dataset.screen === 'play') store(); }); addEventListener('fit', size);
for (const n of ['pointerup', 'keydown']) addEventListener(n, () => sound.unlock()); for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, showSettings);

startFrame(); if (memo.get('mute') === 'yes') sound.mute(true); showSettings(); $('name').value = fresh.name;
taps($('choose'), (what, v) => { sound.play('tap'); if (what === 'full') fullscreen(); else chosen(what, v); }); $('name').addEventListener('keydown', e => { if (e.key === 'Enter') $('name').blur(); });
if (ask.has('level')) { const level = Math.max(1, Math.min(MAX_LEVEL, Math.floor(Number(ask.get('level'))) || 1)); start(-1, { name: 'Tester', cls: ask.get('cls') === 'mage' ? 'mage' : 'warrior', fur: FURS[0], level, points: level - 1 }); }
else { choose(); body.dataset.screen = 'choose'; }
