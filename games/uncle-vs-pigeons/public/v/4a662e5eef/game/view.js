// Draws the state of sim.js with the models from art/. Knows nothing about rules.
import * as T from 'three';
import { makePlace, makeFood, makeNest, makeStool } from '../art/place/place.js'; import { makePigeon, makeSlipper, makeFeathers } from '../art/pigeon/pigeon.js'; import { makeUncle } from '../art/uncle/uncle.js'; import { makeFx } from '../art/fx/fx.js';
import { HALL, FLY, FOOD, LOOT, THROW, ahead, flies, haul, room } from './sim.js'; import { aimAt } from './aim.js'; import { goalOf } from './assist.js'; import { width, height } from './frame.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), lerp = T.MathUtils.lerp, KINDS = Object.keys(FOOD), HOLD = [[0, -.1, 0], [.13, -.24, .03], [-.12, -.37, -.02]], RELEASE = .54; // where the dishes hang under a bird, and when the slipper leaves the hand in art/uncle

export async function makeView(canvas, progress = () => {}) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); window.renderer = renderer;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 2, .05, 90); scene.background = new T.Color('#0f1e52');
  let done = 0; const part = p => p.then(v => { progress(++done / 4); return v; });
  const [place, uncle, foods, feathers] = await Promise.all([part(makePlace({ renderer, scene })), part(makeUncle()), part(Promise.all(HALL.tables.map(t => makeFood(t.kind)))), part(makeFeathers())]);
  if (!place.object.parent) scene.add(place.object); const fx = makeFx(); scene.add(uncle.object, feathers.object, fx.object);
  uncle.object.position.set(HALL.uncle.x, 0, HALL.uncle.z); uncle.object.rotation.y = Math.PI;
  const things = foods.map((f, i) => { const o = f.object ?? f, t = HALL.tables[i]; o.position.set(t.x, t.y, t.z); scene.add(o); return o; });
  const slip = await makeSlipper(), pool = Array.from({ length: 10 }, () => { const o = slip.clone(); o.visible = false; scene.add(o); return o; }), inHand = slip.clone(); uncle.hand.add(inHand); inHand.rotation.set(-Math.PI / 2, 0, 0);
  const stools = [makeStool(), makeStool()]; stools.forEach(o => { o.visible = false; scene.add(o); });
  // nests with a soft light, so carriers see where home is
  const nests = HALL.nests.map(n => { const g = new T.Group(); g.add(makeNest().object); const halo = new T.Mesh(new T.TorusGeometry(.62, .022, 8, 40), new T.MeshBasicMaterial({ color: '#ffd13b', transparent: true, opacity: .9 })); halo.position.y = .15; g.add(halo); g.position.set(n.x, n.y - .2, n.z + .12); g.userData.halo = halo; scene.add(g); return g; });
  const shade = new T.Mesh(new T.CircleGeometry(.17, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .4, depthWrite: false })); shade.position.y = .02; scene.add(shade);
  const target = new T.Mesh(new T.TorusGeometry(.42, .016, 8, 36).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffd13b', transparent: true, opacity: .85 })); target.visible = false; scene.add(target);

  // food knocked out of a bird: each piece may be any dish, with a ring so it is seen on the busy floor
  const ringOf = new T.TorusGeometry(.42, .03, 8, 36).rotateX(Math.PI / 2), ringMat = new T.MeshBasicMaterial({ color: '#35e8e0', transparent: true, opacity: .95 }), dishes = Object.fromEntries(await Promise.all(KINDS.map(async k => { const f = await makeFood(k); return [k, f.object ?? f]; })));
  const drops = Array.from({ length: LOOT.most }, () => { const g = new T.Group(), ring = new T.Mesh(ringOf, ringMat), kinds = {}; ring.position.y = .03; g.add(ring); for (const k of KINDS) { const o = dishes[k].clone(); o.visible = false; o.scale.multiplyScalar(1.5); g.add(o); kinds[k] = o; } g.visible = false; scene.add(g); return { g, ring, kinds }; });
  // what lies on the floor after a miss, how far each nest is in its bounce, and how grown each dish is
  const lying = Array.from({ length: 4 }, () => { const o = slip.clone(); o.visible = false; scene.add(o); return { o, t: 0, x: 0, z: 0, vx: 0 }; }), bounce = nests.map(() => 0), grown = things.map(() => 1), size0 = things.map(o => o.scale.x); let lies = 0;
  const nestAt = e => { const d = HALL.nests.map(n => (n.x - e.x) ** 2 + (n.z - e.z) ** 2); return d[0] <= d[1] ? 0 : 1; }, birdOf = (s, id) => { const p = s.pigeons.find(q => q.id === id); return p && birds.get(p.id + p.kind); };
  const birds = new Map(), tagBox = document.getElementById('tags'); let me = null, side = 'menu', time = 0, shake = 0, bare = 0, speed = 1, clock = 9, from = new Map(), jump = true, slow = 0, dpr = 0, level = 0; const eye = V(), look = V(), glide = V(), rush = V(), tmp = V();
  async function cast(list) { for (const p of list) if (!birds.has(p.id + p.kind)) { const b = await makePigeon(p.kind); b.carry = [0, 1, 2].map(i => { const slot = {}; for (const k of KINDS) { const o = dishes[k].clone(); o.scale.multiplyScalar(.72); o.position.set(...HOLD[i]); o.rotation.y = i * 2.1; o.visible = false; b.feet.add(o); slot[k] = o; } return slot; }); const tag = document.createElement('b'); tag.hidden = true; b.name = document.createElement('span'); b.dots = document.createElement('i'); tag.append(b.name, b.dots); tagBox.append(tag); b.tag = tag; birds.set(p.id + p.kind, b); } }
  function begin(state, id, as) { me = id; side = as; jump = true; from = new Map(); fx.clear(); lying.forEach(l => { l.o.visible = false; l.t = 0; }); bounce.fill(0); grown.fill(1); for (const [k, b] of birds) { b.pinch = 0; const on = state.pigeons.some(p => p.id + p.kind === k); b.on = on; if (on) { const p = state.pigeons.find(p => p.id + p.kind === k), own = p.id === id; b.name.textContent = own ? 'You' : p.name; b.dots.textContent = ''; b.shown = ''; b.tag.className = own ? 'own' : ''; } if (on && !b.object.parent) scene.add(b.object); if (!on) b.object.removeFromParent(); b.tag.hidden = true; } uncle.play('idle'); snap(state); snap(state); }
  let now = [], nowShots = new Map(), fromShots = new Map();
  const snap = s => { from = new Map(now); now = s.pigeons.map(p => [p.id, { x: p.x, y: p.y, z: p.z, yaw: p.yaw, vy: p.vy, bank: p.bank, roll: p.roll, side: p.side }]); fromShots = nowShots; nowShots = new Map(s.shots.map(o => [o.id, { x: o.x, y: o.y, z: o.z }])); };
  const size = () => { const w = width(), h = height(); const want = Math.min(devicePixelRatio, [1.75, 1.35, 1][level]); if (want !== dpr) renderer.setPixelRatio(dpr = want); renderer.setSize(w, h, false); camera.aspect = w / h; };
  addEventListener('fit', size); size();
  const on = {
    windup: e => { uncle.play('throw'); clock = 0; speed = RELEASE / ((e.stool ? THROW.stoolWindup : THROW.windup) / 60); }, throw: () => { bare = .32; }, score: (e, s) => { const n = nestAt(e), q = HALL.nests[n]; bounce[n] = 1; fx.home({ x: q.x, y: q.y + .05, z: q.z + .12 }, Math.min(e.points, 150)); if (!busy(s)) uncle.play('rage'); }, mad: (e, s) => { if (!busy(s)) uncle.play('rage'); if (side === 'uncle') shake = .5; },
    grab: (e, s) => { const b = birdOf(s, e.id); fx.grab({ x: e.x, y: e.y - .08, z: e.z }, e.food); if (b) b.pinch = 1; },
    land: e => { fx.land(e, e.stool); if (e.stool || e.y > .2) return; const l = lying[lies++ % lying.length]; Object.assign(l, { t: 1.5, x: e.x, z: e.z, vx: Math.random() - .5 }); l.o.rotation.y = Math.random() * 6; },
    nearly: (e, s) => { const b = birdOf(s, e.id); if (b) fx.near(b.object.position, s.pigeons.find(p => p.id === e.id).side); }, end: () => side !== 'menu' && fx.confetti({ x: .3, y: 3.1, z: side === 'uncle' ? 1 : 2.4 }),
    hit: e => { feathers.burst(V(e.x, e.y, e.z), V(e.vx, 1, e.vz)); if (side === 'uncle') shake = Math.max(shake, .35); laugh = .35; },
  }, busy = s => s.uncle.wind || clock < .95; let laugh = 0;
  // the one thing the stick points at (or the bird flies at): the same choice as in assist.js
  const aim = (s, p) => goalOf(s, p, stick && Math.hypot(stick.x, stick.y) > .18 ? Math.atan2(stick.x, -stick.y) : p.yaw);
  let stick = null;
  function draw(s, mix, dt, input) {
    stick = input ?? null;
    time += dt; const portrait = camera.aspect < 1; let goal = null, rich = 0;
    for (const p of s.pigeons) { const b = birds.get(p.id + p.kind), n = now.find(([id]) => id === p.id)?.[1], f = from.get(p.id) ?? n; if (!b || !n) continue; const o = b.object;
      o.position.set(lerp(f.x, n.x, mix), lerp(f.y, n.y, mix), lerp(f.z, n.z, mix)); const yaw = f.yaw + Math.atan2(Math.sin(n.yaw - f.yaw), Math.cos(n.yaw - f.yaw)) * mix;
      const down = p.state === 'down', roll = p.roll > 0 ? (1 - (p.roll - mix) / FLY.dodge) * Math.PI * 2 * p.side : 0, floor = down && p.y <= HALL.min.y + .01;
      o.rotation.set(down ? (floor ? .2 : time * 9) : T.MathUtils.clamp(-p.vy * .2, -.5, .62), yaw, down ? 0 : p.bank * .62 + roll, 'YXZ'); o.position.y -= .2; { b.pinch = Math.max(0, (b.pinch || 0) - dt * 3.2); const z = side === 'menu' ? 1 : side === 'uncle' ? 1.3 : 1.6, w = Math.sin(b.pinch * Math.PI * 2) * b.pinch * .3; o.scale.set(z * (1 + w), z * (1 - w), z * (1 + w)); } /* only its size: the camera follows its place */ b.play(down ? 'hit' : p.bag.length ? 'carry' : p.vy < -1.1 ? 'dive' : 'fly'); b.update(dt);
      b.carry.forEach((slot, i) => { for (const k of KINDS) slot[k].visible = p.bag[i] === k; }); o.visible = !(p.guard > 0 && !down && s.tick > 90 && Math.floor(time * 11) % 3 === 0 && p.id !== me);
      if (p.id === me) { shade.visible = !down; shade.position.x = o.position.x; shade.position.z = o.position.z; const t = room(p) && aim(s, p); target.visible = side === 'pigeon' && !down && !!t && !t.nest && !t.loot; if (t) target.position.set(t.x, t.y - .12, t.z); target.scale.setScalar(1 + Math.sin(time * 6) * .06); }
      if (side === 'uncle' && !down && (!goal || p.bag.length > rich)) { goal = o.position; rich = p.bag.length; }
      if (p.id === me) goal ??= o.position; }
    if (side !== 'pigeon') { shade.visible = target.visible = false; }
    nests.forEach(n => { const mine = side === 'pigeon' && s.pigeons.find(p => p.id === me)?.bag.length; n.userData.halo.visible = side === 'pigeon'; n.userData.halo.material.opacity = mine ? .95 : .25; n.userData.halo.scale.setScalar(mine ? 1 + Math.sin(time * 7) * .12 : 1); });
    nests.forEach((n, i) => { bounce[i] = Math.max(0, bounce[i] - dt * 2.2); const w = Math.sin((1 - bounce[i]) * 15) * bounce[i] * .24, m = n.children[0]; m.scale.set(1 + w, 1 - w, 1 + w); });
    s.foods.forEach((f, i) => { const o = things[i]; o.visible = !f.back; grown[i] = f.back ? 0 : Math.min(1, grown[i] + dt * 3.4); const k = grown[i], j = k - 1; o.scale.setScalar(size0[i] * Math.max(.001, 1 + 2.7 * j ** 3 + 1.7 * j * j)); });
    // (a piece flies from the bird to its place in half a second, turns over once, and blinks before it goes)
    drops.forEach((d, i) => { const l = s.loot[i], live = l && (l.age < LOOT.stay - 130 || Math.floor(l.age / 9) % 2); d.g.visible = !!live; if (!live) return; const k = Math.min(1, (l.age + mix) / LOOT.land), hop = 4 * k * (1 - k); d.g.position.set(lerp(l.fx, l.x, k), lerp(l.fy - .2, .02, k * k) + hop * .7, lerp(l.fz, l.z, k)); for (const q of KINDS) { const o = d.kinds[q]; o.visible = q === l.kind; if (o.visible) { o.rotation.x = k < 1 ? k * Math.PI * 2 : 0; o.rotation.y = l.id * 2; } } d.ring.visible = k === 1; d.ring.scale.setScalar(1 + Math.sin(time * 6 + l.id) * .08); });
    for (const l of lying) if (l.t > 0) { l.t -= dt; const u = 1.5 - l.t, hop = Math.max(0, .9 * u - 3.1 * u * u); l.o.visible = l.t > 0; l.o.position.set(l.x + l.vx * Math.min(u, .29), .05 + hop, l.z); l.o.rotation.x = hop ? u * 21 : 0; l.o.scale.setScalar(slip.scale.x * Math.min(1, l.t * 4)); }
    // slippers leave from the real palm and join their true path within a few frames
    let a = 0, c = 0; for (const o of pool) o.visible = false; for (const o of stools) o.visible = false; uncle.hand.getWorldPosition(tmp);
    for (const q of s.shots) { const m = q.stool ? stools[c++ % stools.length] : pool[a++ % pool.length], n = nowShots.get(q.id) ?? q, f = fromShots.get(q.id) ?? n; m.visible = true; m.position.set(lerp(f.x, n.x, mix), lerp(f.y, n.y, mix), lerp(f.z, n.z, mix)); const k = Math.max(0, 1 - (q.age + mix) / 8); if (k) m.position.lerp(tmp, k * .6); const r = (q.age + mix) / 60; m.rotation.set(r * 13, r * 7, r * 3); fx.trail(q.id, m.position, q.stool); }
    { const d = dt * (clock < RELEASE ? speed : 1); uncle.update(d); clock += d; } bare = Math.max(0, bare - dt); inHand.visible = bare <= 0; if (laugh > 0 && (laugh -= dt) <= 0 && !busy(s)) uncle.play('happy');
    const facing = goal && !s.over ? T.MathUtils.clamp(Math.atan2(goal.x - HALL.uncle.x, goal.z - HALL.uncle.z) - Math.PI, -7, 7) : 0, turn = Math.atan2(Math.sin(facing), Math.cos(facing)); uncle.object.rotation.y = Math.PI + lerp(uncle.object.rotation.y - Math.PI, T.MathUtils.clamp(turn, -.75, .75), Math.min(1, dt * 5)); if (goal) uncle.lookAt(goal);
    feathers.update(dt); fx.update(dt, camera); place.update(dt, camera);
    // cameras
    const mePigeon = s.pigeons.find(p => p.id === me), k = jump ? 1 : 1 - Math.exp(-dt * 9); let e, l, fov;
    // The pigeon's camera never turns, tilts or bobs, and only glides after the bird: anything else makes people sick.
    if (side === 'pigeon' && mePigeon) { const o = birds.get(me + mePigeon.kind).object.position, x = portrait ? o.x * .72 : .45 + (o.x - .45) * .16, z = portrait ? 6.4 + .3 * o.z : 6.9 + .06 * o.z; if (jump) glide.set(x, 0, z), rush.set(0, 0, 0); for (const c of ['x', 'z']) { const far = (c === 'x' ? x : z) - glide[c], w = 2.4; rush[c] += (far * w * w - 2 * w * rush[c]) * Math.min(dt, .05); glide[c] += rush[c] * Math.min(dt, .05); } e = V(glide.x, 2.75, glide.z); l = V(glide.x, 1.95, glide.z - 5); fov = portrait ? 70 : 44; }
    else if (side === 'uncle') { e = V(-.28, 2.2, portrait ? 7 : 6); l = V(.55, 1.42, -2.2); fov = portrait ? 74 : 47; }
    else { const w = Math.sin(time * .13); e = V(w * 1.5, 1.75, 6.5); l = V(.5, 1.3, -2); fov = portrait ? 70 : 42; }
    if (side === 'pigeon') { eye.copy(e); look.copy(l); } else { eye.lerp(e, k); look.lerp(l, k); } jump = false; shake = Math.max(0, shake - dt * 1.9); const q = shake * shake * .14; camera.position.set(eye.x + Math.sin(time * 71) * q, eye.y + Math.sin(time * 83 + 1) * q, eye.z); camera.lookAt(look); if (Math.abs(camera.fov - fov) > .01 || camera.userData.a !== camera.aspect) { camera.fov = fov; camera.userData.a = camera.aspect; camera.updateProjectionMatrix(); }
    for (const p of s.pigeons) { const b = birds.get(p.id + p.kind); if (!b) continue; const at = side !== 'menu' && p.state !== 'down' && screen(tmp.copy(b.object.position).setY(b.object.position.y + .55)); b.tag.hidden = !at; if (at) { const n = p.bag.length, text = '●'.repeat(n) + (n && p.id === me ? ' ' + haul(s, p) : ''); if (text !== b.shown) { b.dots.textContent = b.shown = text; b.tag.classList.toggle('full', n === 3); } b.tag.style.setProperty('--tag-x', at.x + 'px'); b.tag.style.setProperty('--tag-y', at.y + 'px'); } }
    renderer.render(scene, camera);
    // too slow for this phone: fewer pixels first, then the cheaper floor
    if (side !== 'menu' && dt > 0) { slow = slow * .985 + (dt > .0215 ? .015 : 0); if (slow > .55 && level < 2 && time > 6) { level++; slow = 0; size(); fx.quality(level); place.quality(level > 1 ? 'low' : 'high'); } }
  }
  function screen(v) { const p = v.clone().project(camera); return p.z < 1 && Math.abs(p.x) < 1.02 && Math.abs(p.y) < 1.02 ? { x: (p.x + 1) / 2 * width(), y: (1 - p.y) / 2 * height() } : null; }
  const pick = (x, y, s) => aimAt(camera, width(), height(), x, y, s);
  return { cast, begin, snap, draw, screen, pick, mood: place.mood, event: (e, s) => on[e.type]?.(e, s), scene, camera, renderer, level: () => level };
}
