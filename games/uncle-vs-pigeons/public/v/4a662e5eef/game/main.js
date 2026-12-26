import { BAG, newRound, step, left, mad, danger, ranking, flies, FLY, TICKS, HALL } from './sim.js'; import { pigeonBot, uncleBot, PEOPLE } from './bots.js'; import { makeView } from './view.js'; import { controls } from './controls.js'; import { assist, goalOf, tap } from './assist.js'; import { party } from './net.js'; import { closeCall } from './close.js'; import { width, height, canFill, filled, fill, unfill } from './frame.js'; import * as sound from './sound.js';
const $ = id => document.getElementById(id), body = document.body, store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('uvp.' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('uvp.' + k, JSON.stringify(v)); } catch { /* private window */ } } };
const canvas = $('c'), view = await makeView(canvas, p => { $('loading').textContent = `Setting the tables… ${Math.round(p * 90)}%`; }).catch(e => { console.error(e); $('loading').textContent = 'This phone could not start the 3D picture. Try another browser.'; throw e; });
const pad = controls(canvas, { stick: $('stick'), dodge: $('dodge'), mark: $('mark') }), YOU = { id: 'you', name: 'You', kind: 'plain' }, buzz = n => { try { navigator.vibrate?.(n); } catch { /* not allowed */ } };
await view.cast([YOU, ...PEOPLE]); $('loading').hidden = true; $('choose').hidden = false; body.dataset.screen = 'menu';
let meId = 'you', net = null, startAt = 0, wound = 0, second = 0, dark = false, want = null, frames = 0, spent = 0, side = 'menu', s, bots = [], boss = null, acc = 0, last = 0, wait = 0, freeze = 0, ended = 0, shownScore = -1, shownBoard = '', shownTime = '';
const mine = () => s.pigeons.find(p => p.id === meId);
function setup(as) {
  side = as; meId = 'you'; want = null; frames = spent = 0; const people = as === 'pigeon' ? [YOU, PEOPLE[0], PEOPLE[1]] : PEOPLE; s = newRound({ seed: Math.random() * 1e9, pigeons: people });
  bots = people.filter(p => p.id !== 'you').map(p => [p.id, pigeonBot(p.id, Math.random, as === 'uncle' ? store.get('sharp', .15) : 0)]); boss = as === 'uncle' ? null : uncleBot(as === 'menu' ? .4 : store.get('skill2', .45)); view.begin(s, as === 'pigeon' ? 'you' : null, as); acc = 0; ended = 0; $('pops').textContent = ''; $('way').hidden = $('banner').hidden = $('warn').hidden = $('mark').hidden = true; shownScore = -1;
}
function start(as) { sound.wake(); setup(as); wait = 3; enterPlay(as); }
function enterPlay(as) {
  release(); body.dataset.counting = '';
  pad.reset(as); mark = { run: 0, best: 0, meals: 0, haul: 0, dodged: 0, whole: s.tick < 60 }; sound.hall(1); hintAt = 0; second = 0; dark = false; $('party').hidden = true; body.dataset.side = as; body.dataset.screen = 'play'; $('result').hidden = true; $('who').textContent = as === 'uncle' ? 'Uncle' : 'You'; view.mood('evening', 0); $('count').textContent = wait > 0 ? Math.ceil(wait) : ''; sound.play('count');
  $('hint').textContent = as === 'uncle' ? 'Tap a pigeon!' : 'Push the stick to fly. Carry up to 3 foods!'; filling();
}
const pop = (text, p, cls = '') => { const at = view.screen(view.camera.position.clone().set(p.x, p.y, p.z)); const e = document.createElement('i'); e.textContent = text; e.className = cls; e.style.left = Math.max(60, Math.min(width() - 60, at?.x ?? width() / 2)) + 'px'; e.style.top = Math.max(90, Math.min(height() - 60, at?.y ?? height() * .4)) + 'px'; $('pops').append(e); setTimeout(() => e.remove(), 1000); };
const say = (text, ms = 1700) => { $('banner').textContent = text; $('banner').hidden = false; clearTimeout(say.t); say.t = setTimeout(() => { $('banner').hidden = true; }, ms); };
function happen(e) {
  if (net && e.type === 'windup' && side === 'uncle' && performance.now() - wound < 900) { wound = 0; return; } // already shown when tapped
  view.event(e, s); if (side === 'menu') return; const own = e.id === meId && side !== 'uncle', vol = own || side === 'uncle' ? 1 : .35;
  if (e.type === 'hit') { sound.play('hit', side === 'uncle' || own ? 1 : .5); if (e.foods) { sound.play('spill', side === 'uncle' || own ? 1 : .6); if (!own && side !== 'uncle' && !happen.saw) { happen.saw = 1; $('hint').textContent = 'Dropped food! Anyone can take it'; hintAt = 4; } } pop(own ? 'OUCH!' : 'SHOO!', e, own || side === 'uncle' ? 'big' : ''); if (side === 'uncle') { setTimeout(() => pop('+' + e.points, { x: e.x, y: e.y - .5, z: e.z }, e.foods > 1 ? 'big' : ''), 180); freeze = .06; buzz(25); more(e); } else if (own) { mark.run = 0; freeze = .1; buzz([40, 30, 60]); if (e.foods) { say(e.foods > 1 ? `You dropped ${e.foods} foods!` : 'You dropped the food!'); $('hint').textContent = 'Grab it back before they do!'; hintAt = 4; } } }
  else if (e.type === 'score') { if (own) { mark.meals += e.foods; mark.haul = Math.max(mark.haul, e.points); more(e); } sound.play('score', vol * (own ? 1 : .5), own ? mark.run - 1 : 0); pop('+' + e.points, { x: e.x, y: e.y - .85, z: e.z }, side === 'uncle' ? 'bad' : own ? 'big' : ''); if (own) buzz(20); }
  else if (e.type === 'grab') { sound.play('grab', vol * (side === 'uncle' ? .5 : 1), own ? (e.foods - 1) * 2 : 0); if (own) { buzz(12); if (e.foods > 1) pop(e.foods === BAG.most ? `×${BAG.times[3]} Full!` : `×${BAG.times[e.foods]}`, { x: e.x, y: e.y + .5, z: e.z }, 'big'); if (!happen.told) { happen.told = 1; $('hint').textContent = 'Fly to a glowing nest, or grab more: 2 count double!'; hintAt = 5; } } }
  else if (e.type === 'nearly') { sound.play('nearly', own ? 1 : .3); if (own) { mark.dodged++; pop('Phew!', mine(), 'big'); buzz(15); } }
  else if (e.type === 'mad') { say('Uncle goes mad! Double points!', 2600); sound.play('mad'); sound.hall(2); }
  else if (e.type === 'throw') sound.play(e.stool ? 'stool' : 'throw', side === 'uncle' ? 1 : .7); else if (e.type === 'windup') sound.play('windup', .7); else if (e.type === 'dodge' && own) sound.play('dodge'); else if (e.type === 'back' && own) sound.play('back'); else if (e.type === 'land') { sound.play('land', .5); if (side === 'uncle' && !e.stool) mark.run = 0; }
  else if (e.type === 'end') { sound.play('end'); ended = 1.3; say('Time’s up!'); }
}
// What this player did this round, only to tell them: nothing here counts. `whole`: seen from the start (not after coming back to a party).
let mark = { run: 0, best: 0, meals: 0, haul: 0, dodged: 0, whole: true }, wing = 0; const LOUD = [3, 5, 8, 12, 16, 20];
function more(at) { mark.best = Math.max(mark.best, ++mark.run); if (mark.run > 1) sound.play('run', .8, mark.run - 2); if (LOUD.includes(mark.run)) { const n = mark.run; setTimeout(() => pop(`${n} in a row!`, { x: at.x, y: at.y + .35, z: at.z }, 'streak'), 320); } }
function receipt(r, me) {
  $('nearly').textContent = closeCall(r, me); const run = mark.best > 1 ? `${mark.best} in a row` : '';
  const lines = me === 'uncle' ? [['Slippers thrown', s.uncle.thrown], ['Pigeons hit', s.uncle.hits], ['Best run', run]] : [['Meals stolen', mark.meals], ['Best trip', mark.haul || ''], ['Slippers dodged', mark.dodged]];
  $('receipt').lastElementChild.replaceChildren(...lines.filter(([name, n]) => n !== '' && (mark.whole || /thrown|hit/.test(name))).map(([name, n]) => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = name; b.textContent = n; li.append(a, b); return li; }));
}
let hintAt = 7, ring = { until: 0 };
function tick() {
  if (net && side !== 'menu') { s = net.tick(side === 'pigeon' ? pad.read() : {}); }
  else {
    const i = {}; for (const [id, b] of bots) i[id] = b(s); if (boss) i.uncle = boss(s);
    if (side === 'pigeon') i.you = assist(s, 'you', pad.read()); if (side === 'uncle') [i.uncle, want] = tap(s, want);
    step(s, i);
  }
  view.snap(s); s.events.forEach(happen);
  if (side !== 'menu') { if (!dark && s.tick >= 45 * TICKS) { dark = true; view.mood('night', 9); } const l = Math.ceil(left(s)); if (side === 'pigeon' && ++wing >= 21 && flies(mine())) { wing = 0; sound.play('flap', mine().vy > .3 ? .8 : .45); } if (l !== second) { second = l; sound.clink(); if (l <= 10 && l > 0) sound.play('tick'); } }
}
// Full screen: by itself when a round starts on a phone, unless the player has switched it off.
const filling = () => { if (matchMedia('(pointer:coarse)').matches && store.get('full', true)) fill(); }, showFull = () => { $('full').className = filled() ? 'on' : ''; $('full').ariaLabel = filled() ? 'Leave full screen' : 'Full screen'; };
$('full').hidden = !canFill; $('full').onclick = () => { store.set('full', !filled()); if (filled()) unfill(); else fill(); }; for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, showFull);
// Stopping in the middle. Alone the round waits; in a party it goes on for the others, so there it only asks.
let held = false;
function hold() { if (held || body.dataset.screen !== 'play' || ended > 0) return; held = true; pad.reset(side); want = null; if (!net) sound.hall(0);
  $('pausehead').textContent = net ? 'Leave the party?' : 'Paused'; $('pausenote').textContent = net ? 'The round goes on without you.' : ''; $('stopnow').textContent = net ? 'Leave' : 'Quit to menu'; $('restart').hidden = !!net; $('pause').hidden = false; $('resume').focus({ preventScroll: true }); }
function release(on) { if (!held) return; held = false; $('pause').hidden = true; $('resume').blur(); if (on && !net) { sound.hall(mad(s) ? 2 : 1); wait = Math.max(wait, 2); $('count').textContent = Math.ceil(wait); sound.play('count'); } } // (two seconds to find the stick again)
$('stop').onclick = hold; $('resume').onclick = () => release(true); $('restart').onclick = () => { release(); start(side); }; $('stopnow').onclick = () => { release(); if (net) quit(); else menu(); };
addEventListener('keydown', e => { if (e.code !== 'Escape' || e.repeat || body.dataset.screen !== 'play') return; if (held) release(true); else hold(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !net) hold(); });
function finish() {
  release();
  sound.hall(0);
  const r = ranking(s), me = side === 'uncle' ? 'uncle' : meId, place = r.findIndex(x => x.id === me), won = place === 0; if (!net && side === 'uncle') store.set('sharp', Math.max(0, Math.min(1, store.get('sharp', .15) + (won ? .2 : -.15)))); if (!net && side === 'pigeon') store.set('skill2', Math.max(.1, Math.min(.9, store.get('skill2', .45) + (won ? .12 : -.08))));
  $('headline').textContent = won ? (side === 'uncle' ? 'Lunch is safe!' : 'You ate the most!') : side === 'uncle' ? 'They stole your lunch!' : r[0].id === 'uncle' ? `${r[0].name} wins this one!` : `${r[0].name} ate the most!`;
  receipt(r, me); $('result').dataset.winner = r[0].id === 'uncle' ? 'uncle' : 'pigeon'; $('ranking').replaceChildren(...r.map(x => { const li = document.createElement('li'); if (x.id === me) li.className = 'me'; const a = document.createElement('span'), b = document.createElement('b'); a.textContent = x.name; b.textContent = x.score; li.append(a, b); return li; })); $('swap').textContent = side === 'uncle' ? 'Swap: be a pigeon' : 'Swap: be Uncle'; $('swap').dataset.to = side === 'uncle' ? 'pigeon' : 'uncle'; $('again').dataset.to = side; $('again').hidden = !!net; if (net) $('swap').textContent = 'Back to the party'; $('home').textContent = net ? 'Leave' : 'Menu'; $('fps').textContent = `Test version · ${Math.round(frames / (spent || 1))} pictures a second`; $('result').hidden = false; $('menu').hidden = true; body.dataset.screen = 'result';
}
function hud(dt) {
  if (dt > 0) { frames++; spent += dt; }
  const points = side === 'uncle' ? s.uncle.score : mine().score; if (points !== shownScore) $('score').textContent = shownScore = points;
  const l = Math.ceil(left(s)), t = Math.floor(l / 60) + ':' + String(l % 60).padStart(2, '0'); if (t !== shownTime) { $('clock').textContent = shownTime = t; $('clock').className = mad(s) ? 'hot' : ''; }
  const b = ranking(s).map(x => x.name + '|' + x.score).join(); if (b !== shownBoard) { shownBoard = b; $('board').replaceChildren(...ranking(s).map(x => { const li = document.createElement('li'); if (x.id === (side === 'uncle' ? 'uncle' : meId)) li.className = 'me'; const a = document.createElement('span'), c = document.createElement('span'); a.textContent = x.name; c.textContent = x.score; li.append(a, c); return li; })); }
  if (side === 'pigeon') { const p = mine(), open = flies(p) && p.guard <= 0 && p.roll <= 0, d = open && (danger(s, p) ?? (s.uncle.wind?.lock === meId && { from: HALL.uncle.x - p.x })); $('warn').hidden = !d; if (d) $('warn').dataset.side = d.from < 0 ? 'left' : 'right'; $('dodge').className = p.cool ? 'wait' : ''; $('ready').style.strokeDashoffset = 270 * p.cool / FLY.again; }
  else { const id = want?.id ?? (ring.until > performance.now() ? ring.id : null) ?? s.uncle.wind?.lock ?? s.shots.findLast(o => o.lock)?.lock, p = s.pigeons.find(q => q.id === id && flies(q)), a = p && view.screen(view.camera.position.clone().set(p.x, p.y - .1, p.z)), m = $('mark'); m.hidden = !a; if (a) { m.style.left = a.x + 'px'; m.style.top = a.y + 'px'; } }
  if (side === 'pigeon') { const p = mine(), q = pad.way(), g = flies(p) && goalOf(s, p, Math.hypot(q.x, q.y) > .18 ? Math.atan2(q.x, -q.y) : p.yaw), w = $('way'), off = g && !view.screen(view.camera.position.clone().set(g.x, g.y, g.z)); w.hidden = !off; if (off) { w.dataset.side = g.z > view.camera.position.z - 1.5 ? 'down' : g.x < view.camera.position.x ? 'left' : 'right'; w.lastElementChild.textContent = g.nest ? 'Nest' : 'Food'; } }
  if (hintAt > 0 && (hintAt -= dt) <= 0) $('hint').textContent = '';
}
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (t - last) / 1000 || 0); last = t; if (document.hidden) return;
  if (held && !net) { view.draw(s, 1, 0); return; }
  if (body.dataset.screen === 'play' && wait > 0) { const n = Math.ceil(wait); wait = net ? (startAt - performance.now()) / 1000 : wait - dt; const m = Math.ceil(wait); if (m !== n) { $('count').textContent = m > 0 ? m : 'GO!'; sound.play(m > 0 ? 'count' : 'go'); if (m <= 0) { delete body.dataset.counting; setTimeout(() => { $('count').textContent = ''; }, 600); hintAt = 7; } } view.draw(s, 1, dt); hud(0); return; }
  if (freeze > 0) freeze -= dt; if (freeze <= 0 || net) { acc += dt; let n = 0; while (acc >= 1 / TICKS && n++ < 6) { acc -= 1 / TICKS; if (!s.over) tick(); } if (n > 6) acc = 0; }
  view.draw(s, s.over ? 1 : Math.min(1, acc * TICKS), freeze > 0 ? 0 : dt, side === 'pigeon' ? pad.way() : null); if (side === 'menu') { if (s.over) setup('menu'); return; } if (body.dataset.screen === 'play') { hud(dt); if (ended > 0 && (ended -= dt) <= 0) finish(); }
}
document.querySelectorAll('#choose button').forEach(b => { b.onclick = () => start(b.dataset.side); }); $('swap').onclick = $('again').onclick = e => net ? lobby() : start(e.currentTarget.dataset.to); $('home').onclick = () => { if (net) quit(); else menu(); }; $('sound').onclick = () => { sound.wake(); $('sound').className = sound.toggle() ? '' : 'off'; };
pad.onthrow = p => { if (side === 'uncle' && wait <= 0 && !s.over) {
  want = { ...view.pick(p.x, p.y, s), age: 0 }; if (!net) return; net.tap(want); ring = { id: want.id, until: performance.now() + 900 }; want = null;
  if (!s.uncle.wait && !s.uncle.wind && performance.now() - wound > 900) { wound = performance.now(); view.event({ type: 'windup' }, s); sound.play('windup', .7); } // his arm moves at once, the server decides the throw
} };
// ---- playing with friends ----
const WHY = { gone: 'That party has ended or the code is wrong.', packed: 'That party is full (8 people).', full: 'Too many parties right now. Please try again soon.', slow: 'Too many tries. Please wait a minute.', old: 'The game was updated. Please reload the page.', away: 'Can’t reach the game server. Please try again.', elsewhere: 'You opened this party somewhere else.' };
const note = (text, ms = 4500) => { $('note').textContent = text; $('note').hidden = !text; clearTimeout(note.t); if (ms) note.t = setTimeout(() => { $('note').hidden = true; }, ms); };
function menu() { net = null; sound.hall(0); $('result').hidden = $('party').hidden = true; $('menu').hidden = false; body.dataset.screen = 'menu'; view.mood('night', 0); setup('menu'); }
function entry(code = '') { $('menu').hidden = $('result').hidden = $('room').hidden = true; $('party').hidden = $('entry').hidden = false; body.dataset.screen = 'party'; $('name').value ||= store.get('name', ''); if (code) $('code').value = code; }
function lobby() { $('menu').hidden = $('result').hidden = $('entry').hidden = true; sound.hall(0); $('party').hidden = $('room').hidden = false; body.dataset.screen = 'party'; if (side !== 'menu') { view.mood('night', 0); const keep = net; setup('menu'); net = keep; } if (net?.room) room(net.room); }
function quit(say) { net?.leave(); live = null; store.set('party', null); try { history.replaceState(null, '', location.pathname + location.search); } catch { /* framed */ } menu(); if (say) { entry(); note(say, 7000); } }
let live = null, home = '';
// The party server: beside the page, or the arcade's server (its address comes with the site).
async function findHome() {
  const ok = async at => { const r = await fetch(at + '/health', { cache: 'no-store' }); return r.ok && (await r.json()).ok === true && at; };
  if (!/\/games\/[^/]+\//.test(location.pathname)) return ok(new URL('uvp', location.href).href);
  const r = await fetch('../../arcade-config.json', { cache: 'no-store' }); return r.ok && ok(new URL((await r.json()).server).href.replace(/\/$/, '') + '/ai/arcade/uncle-vs-pigeons');
}
function connect(how) {
  const name = $('name').value.trim(); store.set('name', name); sound.wake(); if (!how.quiet) filling(); live?.leave(); note('Connecting…', 0);
  const n = live = party({ url: home.replace(/^http/, 'ws') + '/ws', on: {
    in: m => { if (n !== live) return; note(''); store.set('party', { code: m.code, token: m.token, at: Date.now() }); try { history.replaceState(null, '', '#' + m.code); } catch { /* framed */ } if (body.dataset.screen !== 'play') { net = n; lobby(); } },
    room: m => { if (n === live) { store.set('party', { code: m.code, token: n.token, at: Date.now() }); room(m); } },
    go: async m => { if (n !== live) return; startAt = performance.now() + m.wait; await view.cast(n.s.pigeons); if (n !== live || n.round !== m.r) return; net = n; side = m.side; meId = m.id; s = n.s; want = null; wound = 0; ring.until = 0; frames = spent = acc = ended = freeze = 0; shownScore = -1; $('pops').textContent = ''; $('way').hidden = $('banner').hidden = $('warn').hidden = $('mark').hidden = true; view.begin(s, side === 'pigeon' ? meId : null, side); wait = Math.max(.01, (startAt - performance.now()) / 1000); $('menu').hidden = true; enterPlay(side); },
    lost: () => { if (n === live) note('Connection lost. Trying again…', 0); }, no: why => { if (n !== live) return; if (why === 'gone' && how.quiet) { quit(); return; } quit(WHY[why] ?? 'Something went wrong. Please try again.'); },
  } });
  net = null; if (how.create) n.create(name); else n.join(how.code, name, how.token);
}
function room(m) {
  const lead = m.leader === m.you, who = id => m.people.find(p => p.id === id)?.name ?? 'the leader', flyers = m.people.length - (m.uncle ? 1 : 0), birds = Math.max(m.seats, flyers); $('roomcode').textContent = m.code;
  $('crew').replaceChildren(...m.people.map(p => { const li = document.createElement('li'), b = document.createElement('button'), a = document.createElement('span'), c = document.createElement('small'); a.textContent = p.name; c.textContent = (p.id === m.you ? 'You, ' : '') + (!p.on ? 'away' : p.id === m.uncle ? 'Uncle' : 'pigeon'); b.className = (p.id === m.uncle ? 'uncle' : '') + (p.on ? '' : ' off'); b.disabled = !lead || m.playing; b.onclick = () => net.set({ uncle: p.id }); b.append(a, c); li.append(b); return li; }));
  $('settings').hidden = $('go').hidden = !lead || m.playing; $('robot').className = m.uncle ? 'quiet' : 'on'; $('robot').onclick = () => net.set({ uncle: null }); $('less').onclick = () => net.set({ seats: m.seats - 1 }); $('more').onclick = () => net.set({ seats: Math.max(m.seats, flyers) + 1 }); $('less').disabled = m.seats <= Math.max(3, flyers); $('more').disabled = birds >= 7;
  $('flock').textContent = `${birds} pigeons` + (birds > flyers ? `, ${birds - flyers} by computer` : ''); $('waiting').textContent = m.playing ? 'A round is on. You join the next one.' : lead ? 'Tap a name to choose who is Uncle.' : `Waiting for ${who(m.leader)} to start.`;
}
$('friends').onclick = () => entry(); $('back').onclick = () => { live?.leave(); live = null; note(''); menu(); }; $('create').onclick = () => connect({ create: true }); $('entry').onsubmit = e => { e.preventDefault(); const code = $('code').value.trim().toUpperCase(); if (/^[A-Z]{4}$/.test(code)) connect({ code }); else note('Type the 4 letters of the party code.'); };
$('leave').onclick = () => quit(); $('go').onclick = () => { sound.wake(); filling(); net.start(); };
$('invite').onclick = async () => { const url = location.href.split('#')[0] + '#' + net.code; try { if (navigator.share) await navigator.share({ title: 'Uncle vs Pigeons', text: `Join my party, code ${net.code}`, url }); else { await navigator.clipboard.writeText(url); note('Link copied. Send it to your friends.'); } } catch (e) { if (e?.name !== 'AbortError') note(`Tell your friends the code ${net.code}`, 8000); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) live?.back(); });
view.mood('night', 0); setup('menu'); requestAnimationFrame(frame);
// friends can only play where the page comes from the party server
findHome().then(at => { if (!at) return; home = at; $('friends').hidden = false; const code = /^#([A-Za-z]{4})$/.exec(location.hash)?.[1]?.toUpperCase(), old = store.get('party', null); $('name').value = store.get('name', ''); if (body.dataset.screen !== 'menu') return; if (old && Date.now() - old.at < 6e5 && (!code || code === old.code)) connect({ code: old.code, token: old.token, quiet: true }); else if (code) entry(code); }).catch(() => {});
window.uvp = { start, net: () => net, state: () => s, skip: n => { wait = 0; $('count').textContent = ''; for (let i = 0; i < n && !s.over; i++) tick(); }, view, pad };
