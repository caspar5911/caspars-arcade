// The picture side of the game: draws the state of game/sim.js (docs/STATE.md) and never changes it.
//   const view = makeView(canvas, { cls, fur }); await view.ready;
//   each picture: view.sync(s, me, alpha, dt)      alpha 0..1 = how far between the last two steps, dt = seconds since the last picture
// After several steps before one picture, s.events must hold the events of all of them (game/main.js does that); or call view.step(s, me) after each step.
import * as THREE from 'three';
import { DT, MOBS, KING, SKILLS, LOOKS, FURS } from './data.js';
import { FIELD } from './field.js';
import * as standin from './standin.js';

const { min, max, abs, exp, sin, cos, hypot, PI } = Math, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k;
const between = (a, b) => { const d = (b - a) % TAU; return d > PI ? d - TAU : d < -PI ? d + TAU : d; };

const NEEDS = {   // what each art part must offer; if anything is missing the stand-in is used
  makeHamster: ['object', 'play', 'move', 'update', 'setWeapon', 'setArmour', 'flash', 'glow'], makeHerd: ['object', 'set', 'hide', 'commit', 'update'], makeLoot: ['object', 'set', 'hide', 'commit', 'update'],
  makeKing: ['object', 'play', 'update', 'flash', 'setAnger', 'belly'], makePlace: ['object', 'update', 'light', 'gate'],
  makeFx: ['object', 'update', 'swing', 'spin', 'leapLand', 'cry', 'aura', 'shot', 'shotEnd', 'burst', 'frost', 'ice', 'meteorFall', 'hit', 'pop', 'number', 'beam', 'levelUp', 'heal', 'wake', 'mark', 'markEnd', 'crown', 'shadow', 'shadowsCommit'],
};
const FILES = { makeHamster: '../art/hamster/hamster.js', makeHerd: '../art/monsters/monsters.js', makeLoot: '../art/monsters/monsters.js', makeKing: '../art/monsters/monsters.js', makePlace: '../art/place/place.js', makeFx: '../art/fx/fx.js' };
const HERDS = { slime: 56, seedling: 32, beetle: 20, golden: 4 }, LOOT = 80, HEROES = 8, SHADOWS = 90;
// Seconds the art's movements take at speed 1 (art/hamster/brief.txt), to fit them to the time the rules give
const TAKES = { spin: 0.5, leap: 0.58, cast: 0.35, bigcast: 0.7, cry: 0.65 };
const RATIOS = [2, 1.5, 1.2, 1], SLOW = 22;                 // ms for one picture, mean over 2 s, before the picture gets coarser
const LAG = 0.12, AHEAD = 0.8, FASTEST = 9, CUT = 10;       // camera: seconds behind, look-ahead, units a second, cut instead of a glide from this far
const FROST = 0x8fd4ff, BOOST = 0xffb52e, EYE = new THREE.Vector3(0, 7.4, 8), AIM = new THREE.Vector3(0, 0.5, -0.6), TAN = Math.tan(20 * PI / 180);

/** A thing that moves in steps: where it was, where it is, and where it is drawn. */
class Mover {
  constructor(o) { this.id = o.id; this.seen = 0; this.fresh = true; this.px = this.pz = this.py = this.pr = this.x = this.z = this.y = this.r = this.dx = this.dz = this.dy = this.dr = 0; }
  take(o, seen) {
    this.seen = seen; const y = o.y || 0, r = o.ry || 0;
    if (this.fresh || abs(o.x - this.x) > 4 || abs(o.z - this.z) > 4) { this.fresh = false; this.px = o.x; this.pz = o.z; this.py = y; this.pr = r; } else { this.px = this.x; this.pz = this.z; this.py = this.y; this.pr = this.r; }
    this.x = o.x; this.z = o.z; this.y = y; this.r = r;
  }
  draw(k) { this.dx = mix(this.px, this.x, k); this.dz = mix(this.pz, this.z, k); this.dy = mix(this.py, this.y, k); this.dr = this.pr + between(this.pr, this.r) * k; }
}

export function makeView(canvas, { cls = 'warrior', fur = 'golden', standins = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 844 / 390, 0.5, 90); camera.position.copy(EYE); camera.lookAt(AIM); scene.add(camera);
  const info = { calls: 0, triangles: 0, frame: 0, ratio: 1, standins: [] };
  // big blows shake the picture for a moment; it never turns. `far` = a little further away in the king's ring, so that all of him is seen
  const shake = { on: true, force: 0, t: 0, add(v) { if (this.on) this.force = min(1, max(this.force, v)); } }; let far = 1;

  // ---- art, or stand-ins
  async function part(name, ...args) {
    if (!standins) try {
      const make = (await import(FILES[name]))[name]; if (!make) throw new Error('not there yet'); const made = await make(...args), gap = NEEDS[name].find(k => made[k] === undefined); if (gap) throw new Error('has no ' + gap); return made;
    } catch (e) { if (!info.standins.includes(name)) { info.standins.push(name); console.info(`stand-in for ${name}: ${e.message}`); } }
    else if (!info.standins.includes(name)) info.standins.push(name);
    return standin[name](...args);
  }
  let place, fx, kingArt, lootArt, isReady = false; const herds = {}, lootFree = Array.from({ length: LOOT }, (_, i) => LOOT - 1 - i);

  // ---- heroes: art is made when first seen and kept for the next one of the same class and fur
  const heroes = new Map(), spare = new Map(), waiting = new Map(); let inUse = 0;
  const keyOf = (c, f) => c + ' ' + f, stow = (key, art) => { art.object.removeFromParent(); art.object.visible = false; if (!spare.has(key)) spare.set(key, []); spare.get(key).push(art); };
  class Hero extends Mover {
    constructor(o) { super(o); this.key = keyOf(o.cls, o.fur); this.art = null; this.asked = this.gone = false; this.weapon = this.armour = this.act = ''; this.t = 0; this.down = this.boost = this.inside = false; this.turn = o.ry || 0; }
    /** Gets its art; the first time that takes a moment, so nothing is shown until the shaders are there. */
    async ask(o) {
      this.asked = true; inUse++; let art = spare.get(this.key)?.pop();
      if (!art) try { art = await part('makeHamster', { cls: o.cls, fur: o.fur }); await renderer.compileAsync(art.object, camera, scene); } catch (e) { console.warn('no picture for a hero:', e.message); return; }
      if (this.gone) return stow(this.key, art);
      this.art = art; this.weapon = this.armour = this.act = ''; this.t = 0; this.down = this.boost = this.inside = false; art.play('idle'); art.glow(null); art.object.scale.setScalar(1); art.object.visible = false; scene.add(art.object);
    }
    leave() { this.gone = true; if (this.asked) inUse--; if (this.boost) fx.aura(this.id, this.dx, this.dz, false); if (this.art) stow(this.key, this.art); this.art = null; }
  }
  const weaponLook = l => l || 'leaf', armourLook = l => !l || l === 'leaf' ? 'cloth' : l;

  /** What changed for a hero in this step: looks, movements, down, boost, swallowed. */
  function heroStep(h, o) {
    const art = h.art; if (!art) return; const w = weaponLook(o.look?.weapon), r = armourLook(o.look?.armour); if (w !== h.weapon) art.setWeapon(h.weapon = w); if (r !== h.armour) art.setArmour(h.armour = r);
    const down = o.down > 0, a = o.act; if (down !== h.down) { h.down = down; art.play(down ? 'squash' : 'getup'); h.act = ''; }
    if (!down) {
      const name = a ? a.name : ''; if (a && (name !== h.act || a.t < h.t)) art.play(name, { speed: TAKES[name] ? clamp(TAKES[name] / (a.time || TAKES[name]), 0.8, 1.6) : name.startsWith('attack') ? clamp(0.36 / (a.time || 0.36), 1, 1.6) : 1 });
      else if (!a && h.act === 'leap') art.play('land'); h.act = name; h.t = a ? a.t : 0;
    }
    const boost = o.boost > 0; if (boost !== h.boost) { h.boost = boost; art.glow(boost ? BOOST : null); if (!boost) fx.aura(h.id, h.dx, h.dz, false); }
    const inside = !!(o.inside && king); if (inside !== h.inside) { h.inside = inside; const at = art.object; if (inside) { kingArt.belly.add(at); at.position.set(0, -0.45, 0); at.rotation.set(0, 0, 0); art.play('idle'); } else { scene.add(at); at.scale.setScalar(1); } }
  }

  // ---- monsters and loot keep one place in their crowd as long as they live
  const mobs = new Map(), loot = new Map(), shots = new Map(), marks = new Map(); let king = null, kingAct = '', kingM = 0, anger = -1, gate = -1, seen = 0, steps = 1, lastT = NaN, world = null, myId = 0, mine = null;
  class Mob extends Mover { constructor(o) { super(o); this.herd = herds[o.kind] ?? herds.slime; this.slot = this.herd.free.pop() ?? -1; this.pHop = this.hop = o.hop || 0; this.pDead = this.dead = this.pFlip = this.flip = 0; this.ice = this.shown = false; this.hops = o.kind === 'slime' || o.kind === 'golden'; } }
  class Loot extends Mover { constructor(o) { super(o); this.slot = lootFree.pop() ?? -1; this.beam = false; } }
  class Shot extends Mover { constructor(o) { super(o); this.vx = o.vx; this.vz = o.vz; } take(o, n) { const first = this.fresh; super.take(o, n); this.vx = o.vx; this.vz = o.vz; if (first) { this.px -= o.vx * DT; this.pz -= o.vz * DT; } } }
  const sweepHero = h => { if (h.seen !== seen) { h.leave(); heroes.delete(h.id); } }, sweepMob = m => { if (m.seen !== seen) { dropMob(m); mobs.delete(m.id); } }, sweepLoot = l => { if (l.seen !== seen) { dropLoot(l); loot.delete(l.id); } };
  const sweepShot = o => { if (o.seen !== seen) { fx.shotEnd(o.id); shots.delete(o.id); } }, sweepMark = o => { if (o.seen !== seen) { fx.markEnd(o.id); marks.delete(o.id); } };
  function dropMob(m) { if (m.slot >= 0) { m.herd.art.hide(m.slot); m.herd.free.push(m.slot); m.slot = -1; } if (m.ice) fx.ice(m.id, m.dx, m.dz, 1, false); }
  function dropLoot(l) { if (l.slot >= 0) { lootArt.hide(l.slot); lootFree.push(l.slot); l.slot = -1; } if (l.beam) fx.beam(l.id, l.dx, l.dz, 0, false); }
  const follow = (map, o, Kind) => { let r = map.get(o.id); if (!r) map.set(o.id, r = new Kind(o)); r.take(o, seen); return r; };

  /** Takes in one step of the rules. */
  function step(s, me) {
    if (!isReady || (s === world && s.t === lastT)) return; const newWorld = s !== world; steps = newWorld ? 1 : clamp(Math.round((s.t - lastT) / DT), 1, 9); world = s; lastT = s.t; myId = me ? me.id : 0; seen++;
    if (newWorld) { seen++; heroes.forEach(sweepHero); mobs.forEach(sweepMob); loot.forEach(sweepLoot); shots.forEach(sweepShot); marks.forEach(sweepMark); king = null; kingAct = ''; anger = gate = -1; cam.set = false; }
    if (s.king) { if (!king || king.id !== s.king.id) { king = new Mover(s.king); kingAct = ''; anger = -1; } king.take(s.king, seen); const k = s.king; if (k.act !== kingAct || (k.m < kingM && k.act !== 'idle' && k.act !== 'walk')) kingArt.play(kingAct = k.act); kingM = k.m; if (abs((k.anger || 0) - anger) > 0.01) kingArt.setAnger(anger = k.anger || 0); }
    const noKing = !s.king && king; if (noKing) king = null;
    mine = null; for (const o of s.heroes) { const h = follow(heroes, o, Hero); if (o.id === myId) mine = h; }
    if (mine && !mine.asked) mine.ask(me); for (const o of s.heroes) { const h = heroes.get(o.id); if (!h.asked && inUse < HEROES) h.ask(o); heroStep(h, o); }
    if (noKing) kingArt.object.visible = false;
    for (const o of s.mobs) { const m = follow(mobs, o, Mob); m.pHop = m.hop; m.hop = o.hop || 0; m.pDead = m.dead; m.dead = o.dead || 0; m.pFlip = m.flip; m.flip = o.flip || 0; }
    for (const o of s.loot) if (o.for === myId) follow(loot, o, Loot);
    for (const o of s.shots) follow(shots, o, Shot); for (const o of s.marks) follow(marks, o, Mover);
    heroes.forEach(sweepHero); mobs.forEach(sweepMob); loot.forEach(sweepLoot); shots.forEach(sweepShot); marks.forEach(sweepMark);
    if (s.gate !== gate) place.gate(gate = s.gate || 0);
    for (const e of s.events) event(s, e);
  }

  // ---- events to effects
  let gained = 0, gainT = 0;
  const near = (x, z) => visible(x, z, 3);
  function event(s, e) {
    const h = e.hero ? heroes.get(e.hero) : null, my = e.hero === myId;
    switch (e.e) {
      case 'hit': { const own = e.by === myId; if (!near(e.x, e.z)) return; let x = e.x, z = e.z, y = e.y || 0.6;
        if (e.king) { kingArt.flash(own ? 0.55 : 0.25); const o = heroes.get(e.by), dx = o ? o.x - x : 0, dz = o ? o.z - z : 1, d = hypot(dx, dz) || 1, r = KING.r; x += dx / d * r; z += dz / d * r; y = 1.5; }    // on his skin, towards who hit him: his middle is out of the picture
        fx.hit(x, y, z, own && !!(e.crit || e.triple)); if (own) { if (mine) mine.hold = e.crit || e.triple ? 0.075 : 0.04; if (e.crit || e.triple) shake.add(0.3); } if (own) fx.number(x, y + 0.5, z, e.n, e.crit || e.triple ? 'crit' : 'normal'); return; }
      case 'hurt': if (!h) return; h.art?.flash(1); if (my) shake.add(0.4); if (my) fx.number(h.x, h.y + 1.5, h.z, e.n, 'mine'); return;
      case 'heal': if (h && my) fx.number(h.x, h.y + 1.5, h.z, e.n, 'heal'); return;
      case 'exp': if (my) { if (!gained) gainT = 0.35; gained += e.n; } return;
      case 'pop': if (e.big && near(e.x, e.z)) shake.add(0.5); if (near(e.x, e.z)) fx.pop(e.x, e.z, e.kind, !!e.big); return;
      case 'swing': { const o = s.heroes.find(a => a.id === e.hero); if (o && near(e.x, e.z) && (o.cls === 'warrior' || o.cls === 'tank')) fx.swing(e.x, e.z, e.ry, e.n); return; }
      case 'skill':
        if (e.name === 'meteor') { let m = null; for (const k of s.marks) if (!k.bad && k.t < 0.3 && (k.by === undefined || k.by === e.hero)) m = k; if (m) { if (near(m.x, m.z)) fx.meteorFall(m.x, m.z, m.r, m.time - m.t); } else if (near(e.x, e.z)) fx.meteorFall(e.x + sin(e.ry) * 5, e.z + cos(e.ry) * 5, e.r, SKILLS.meteor.delay); }
        else if (!near(e.x, e.z)) return; else if (e.name === 'spin') fx.spin(e.x, e.z, e.r); else if (e.name === 'cry' || e.name === 'taunt') fx.cry(e.x, e.z, e.r); else if (e.name === 'heal') fx.heal(e.x, e.z, e.r); return;
      case 'burst': if (!near(e.x, e.z)) return; shake.add({ meteor: 0.85, leap: 0.6, fireball: 0.38, frost: 0.35 }[e.kind] ?? 0.3); if (e.kind === 'fireball') fx.burst(e.x, e.z, e.r); else if (e.kind === 'leap') fx.leapLand(e.x, e.z, e.r); else if (e.kind === 'frost') fx.frost(e.x, e.z, e.r); return;    // the meteor booms by itself
      case 'kingmove': if (e.name === 'land' || (e.name === 'slam' && s.king?.act === 'slam')) shake.add(1); return;
      case 'level': if (h && near(h.x, h.z)) fx.levelUp(h.x, h.z); return;
      case 'up': case 'wake': if (h && near(h.x, h.z)) fx.wake(h.x, h.z); return;
      case 'flip': if (near(e.x, e.z)) fx.hit(e.x, 0.9, e.z, true); return;
      case 'free': if (king) fx.pop(king.x, king.z + 1.5, 'slime', true); return;
      case 'angry': if (king) { fx.cry(king.x, king.z, 5); kingArt.flash(0.8); } return;
      case 'kingdown': if (king) fx.crown(king.x, king.z); heroes.forEach(cheer); return;
    }
  }
  const cheer = h => { if (h.art && !h.down) h.art.play('win'); };

  // ---- the camera follows the place on the ground: a spring without overshoot that trails a steady run by LAG seconds
  const cam = { set: false, x: 0, z: 0, vx: 0, vz: 0, tx: 0, tz: 0, lx: 0, lz: 0, lvx: 0, lvz: 0 }, W = 2 / LAG, SOFT = 5; let sideRoom = 7;
  function glide(dt, me) {
    // look ahead: builds up while running, and stays where it is when standing, so the picture never drifts back
    const mx = mine.x - mine.px, mz = mine.z - mine.pz, m = hypot(mx, mz), run = me.speed > 0.5 && m > 0.01 * steps && m < 0.6 * steps && !me.down && !me.inside, d = exp(-SOFT * dt);
    if (run) { const k = AHEAD * min(1, me.speed / 5) / m, gx = mx * k, gz = mz * k, ex = cam.lx - gx, ez = cam.lz - gz, bx = cam.lvx + SOFT * ex, bz = cam.lvz + SOFT * ez; cam.lx = gx + (ex + bx * dt) * d; cam.lz = gz + (ez + bz * dt) * d; cam.lvx = (cam.lvx - SOFT * bx * dt) * d; cam.lvz = (cam.lvz - SOFT * bz * dt) * d; }
    else { cam.lvx *= d * d; cam.lvz *= d * d; cam.lx += cam.lvx * dt; cam.lz += cam.lvz * dt; }
    const l = hypot(cam.lx, cam.lz); if (l > AHEAD) { cam.lx *= AHEAD / l; cam.lz *= AHEAD / l; }
    const tx = clamp(mine.dx + cam.lx, FIELD.minX + sideRoom, FIELD.maxX - sideRoom), tz = clamp(mine.dz + cam.lz, FIELD.minZ + 3, FIELD.maxZ - 2);
    if (!cam.set || hypot(tx - cam.x, tz - cam.z) > CUT) { cam.set = true; cam.x = tx; cam.z = tz; cam.vx = cam.vz = cam.lx = cam.lz = cam.lvx = cam.lvz = 0; }
    else if (dt > 0) {
      const ux = (tx - cam.tx) / dt, uz = (tz - cam.tz) / dt, k = exp(-W * dt), ox = cam.x, oz = cam.z;               // exact answer for a goal that moves evenly during this picture
      const ax = cam.x - cam.tx + 2 * ux / W, az = cam.z - cam.tz + 2 * uz / W, bx = cam.vx - ux + W * ax, bz = cam.vz - uz + W * az;
      cam.x = tx - 2 * ux / W + (ax + bx * dt) * k; cam.z = tz - 2 * uz / W + (az + bz * dt) * k; cam.vx = ux + (bx - W * (ax + bx * dt)) * k; cam.vz = uz + (bz - W * (az + bz * dt)) * k;
      const gone = hypot(cam.x - ox, cam.z - oz), most = FASTEST * dt; if (gone > most) { cam.x = ox + (cam.x - ox) * most / gone; cam.z = oz + (cam.z - oz) * most / gone; } const v = hypot(cam.vx, cam.vz); if (v > FASTEST) { cam.vx *= FASTEST / v; cam.vz *= FASTEST / v; }
    }
    cam.tx = tx; cam.tz = tz; far += ((world?.fight ? 1.62 : 1) - far) * (1 - exp(-1.6 * dt)); shake.force = max(0, shake.force - dt * 3.2); shake.t += dt; const v = shake.force * shake.force * 0.34;
    camera.position.set(cam.x + EYE.x * far + v * sin(shake.t * 71), AIM.y + (EYE.y - AIM.y) * far + v * sin(shake.t * 83 + 1), cam.z + AIM.z + (EYE.z - AIM.z) * far);
  }
  /** Is this place on the ground, with some room around it, in the picture? */
  function visible(x, z, room) { const rz = z - cam.z; if (rz < -15 * far - room || rz > 3.6 * far + room) return false; return abs(x - cam.x) < (4.63 + 0.78 * (8 - rz)) * far * TAN * camera.aspect + room; }

  // ---- one picture
  const m = { x: 0, z: 0, y: 0, ry: 0, size: 1, move: 0, hop: 0, squash: 0, face: 'calm', flash: 0, tint: null, flip: 0, pop: 0 }, thing = { kind: '', x: 0, y: 0, z: 0, ry: 0, size: 1, rarity: 0 }, sign = { kind: '', bad: true, x: 0, z: 0, r: 0, ry: 0, length: 0, width: 0, t: 0, time: 1 };
  let shades = 0; const shade = (x, z, size, y) => { if (shades < SHADOWS) fx.shadow(shades++, x, z, size * (1 - min(0.35, y * 0.12)), clamp(1 - y * 0.3, 0.25, 1)); };
  function drawHero(h, o, k, dt) {
    h.draw(k); const art = h.art; if (!art) return; const at = art.object, seenNow = h.inside || visible(h.dx, h.dz, 1.6); at.visible = seenNow; if (!seenNow) return;
    if (!h.inside) { h.turn += between(h.turn, h.dr) * (1 - exp(-28 * dt)); at.position.set(h.dx, h.dy, h.dz); at.rotation.y = h.turn; shade(h.dx, h.dz, 0.5, h.dy); if (h.boost) fx.aura(h.id, h.dx, h.dz, true); }
    art.move(h.down || h.inside ? 0 : o.speed || 0); if (h.hold > 0) { h.hold -= dt; dt *= 0.12; } art.update(dt);
  }
  function drawMob(r, o, k, late) {
    if (r.slot < 0) return; r.draw(k); const M = MOBS[o.kind] ?? MOBS.slime, size = o.size || 1;
    if (!visible(r.dx, r.dz, 1 + size)) { if (r.shown) { r.herd.art.hide(r.slot); r.shown = false; } return; } r.shown = true;
    const t = max(0, o.m - late), hurt = o.hurt || 0, mode = o.mode; let hop = mix(r.pHop, r.hop < r.pHop - 0.3 ? r.hop + 1 : r.hop, k); if (hop >= 1) hop -= 1; if (r.hops) hop = hop < 0.6 ? hop / 0.6 : 0;   // slimes fly for 0.6 of a hop, then sit
    let squash = -0.35 * hurt * cos(hurt * 9), grown = 1, tint = null;
    if (mode === 'rise') { const u = min(1, t / 0.45); grown = max(0.05, u * (1 + 1.4 * (1 - u) * u)); squash += 0.7 * sin(u * PI) * (1 - u); } else if (mode === 'windup') { const u = min(1, t / (M.windup || 0.5)); squash -= 0.5 * u - 0.05 * sin(t * 60) * u; } else if (mode === 'strike') squash += 0.6 * exp(-t * 8); else if (mode === 'dash') squash -= 0.12;
    if (o.frozen > 0) { tint = FROST; squash *= 0.3; fx.ice(r.id, r.dx, r.dz, size * (M.r + 0.35), true); r.ice = true; } else if (r.ice) { fx.ice(r.id, r.dx, r.dz, 1, false); r.ice = false; }
    m.x = r.dx; m.z = r.dz; m.y = r.dy; m.ry = r.dr; m.size = size * grown; m.move = o.frozen > 0 ? 0 : o.move || 0; m.hop = hop; m.squash = clamp(squash, -1, 1); m.flash = hurt * 0.8; m.tint = tint; m.flip = mix(r.pFlip, r.flip, k); m.pop = min(0.999, mix(r.pDead, r.dead, k));
    m.face = r.dead || hurt > 0.4 ? 'hurt' : o.face || (r.flip > 0.3 ? 'dizzy' : mode === 'idle' || mode === 'home' || mode === 'rise' ? 'calm' : 'angry'); r.herd.art.set(r.slot, m); if (!r.dead) shade(r.dx, r.dz, M.r * size * grown * 1.1, r.dy);
  }
  function drawLoot(r, o, k, t) {
    if (r.slot < 0) return; r.draw(k); const item = o.kind === 'sword' || o.kind === 'staff' || o.kind === 'armour'; if (!visible(r.dx, r.dz, 1.5)) { lootArt.hide(r.slot); return; }
    thing.kind = o.kind; thing.x = r.dx; thing.z = r.dz; thing.y = r.dy + (item && !o.fly ? 0.1 + 0.07 * sin(t * 3 + r.id) : 0); thing.ry = (o.ry || 0) + t * (item ? 1.6 : 0.8); thing.size = (item ? 1.25 : 1) * (o.fly ? 0.8 : 1); thing.rarity = o.rarity || 0; lootArt.set(r.slot, thing);
    const beam = o.rarity > 0 && !o.fly; if (beam) fx.beam(r.id, r.dx, r.dz, o.rarity, true); else if (r.beam) fx.beam(r.id, r.dx, r.dz, 0, false); r.beam = beam;
  }
  function drawMark(o, k, late) {
    const r = marks.get(o.id); if (!r) return; r.draw(k); if (!visible(r.dx, r.dz, max(o.r || 0, o.length || 0) + 1)) return; sign.kind = o.kind; sign.bad = o.bad; sign.x = r.dx; sign.z = r.dz; sign.r = o.r; sign.ry = r.dr; sign.length = o.length; sign.width = o.width; sign.time = o.time; sign.t = clamp(o.t - late, 0, o.time); fx.mark(o.id, sign);
  }
  function sync(s, me, alpha = 1, dt = 1 / 60) {
    if (!isReady) return; watch(); step(s, me); const late = DT * (1 - clamp(alpha, 0, 1)), k = 1 - late / DT / steps; dt = clamp(dt, 0, 0.1);   // k also fits when several steps were done since the last picture
    shades = 0;
    if (mine) { mine.draw(k); glide(dt, me); } place.update(dt, cam.x, cam.z);
    for (const o of s.heroes) { const h = heroes.get(o.id); if (h) drawHero(h, o, k, dt); }
    for (const o of s.mobs) { const r = mobs.get(o.id); if (r) drawMob(r, o, k, late); }
    for (const o of s.loot) { const r = loot.get(o.id); if (r) drawLoot(r, o, k, s.t); }
    for (const o of s.shots) { const r = shots.get(o.id); if (r) { r.draw(k); if (visible(r.dx, r.dz, 1)) fx.shot(r.id, o.kind, r.dx, r.dy, r.dz, r.vx, r.vz); } }
    for (const o of s.marks) drawMark(o, k, late);
    if (king) { king.draw(k); const at = kingArt.object, on = visible(king.dx, king.dz, 6); at.visible = on; if (on) { at.position.set(king.dx, king.dy, king.dz); at.rotation.y = king.dr; if (!s.king.dead) shade(king.dx, king.dz, 2.7, king.dy); kingArt.update(dt); } }
    if (gained && (gainT -= dt) <= 0) { if (mine) fx.number(mine.dx, mine.dy + 1.2, mine.dz, gained, 'exp'); gained = 0; }
    for (const h in herds) { herds[h].art.commit(); herds[h].art.update(dt); } lootArt.commit(); lootArt.update(dt); fx.shadowsCommit(shades); fx.update(dt, camera);
    renderer.render(scene, camera); info.calls = renderer.info.render.calls; info.triangles = renderer.info.render.triangles;
  }

  // ---- size, and a coarser picture on slow phones
  let wide = 0, high = 0, device = 1, level = 0, before = 0, sum = 0, count = 0;
  function resize() { info.ratio = min(device, RATIOS[level]); renderer.setPixelRatio(info.ratio); if (wide && high) renderer.setSize(wide, high, false); }
  function size(w, h, ratio = globalThis.devicePixelRatio || 1) { wide = max(1, w); high = max(1, h); device = max(0.5, ratio); camera.aspect = wide / high; camera.updateProjectionMatrix(); sideRoom = clamp(11 * TAN * camera.aspect - 1.5, 0.5, 7); resize(); }
  function watch() {
    const now = performance.now(), ms = now - before; before = now; if (ms > 250) return;                             // the page was hidden or stopped
    sum += ms; count++; if (sum < 2000) return; info.frame = sum / count; sum = count = 0;
    if (info.frame > SLOW) { while (level < RATIOS.length - 1) { level++; if (RATIOS[level] < info.ratio) { resize(); break; } } }
  }

  // ---- everything is loaded and drawn once before the game starts, so nothing stutters at its first use
  async function load() {
    const first = keyOf(cls, fur), cast = [[cls, fur], ...['warrior', 'mage', 'tank', 'healer'].filter(c => c !== cls).map((c, i) => [c, FURS[i % FURS.length]])], kinds = Object.keys(HERDS); let hams, flocks;
    [place, fx, kingArt, lootArt, flocks, hams] = await Promise.all([part('makePlace'), part('makeFx'), part('makeKing'), part('makeLoot', LOOT), Promise.all(kinds.map(k => part('makeHerd', k, HERDS[k]))), Promise.all(cast.map(([c, f]) => part('makeHamster', { cls: c, fur: f })))]);
    kinds.forEach((k, i) => { herds[k] = { art: flocks[i], free: Array.from({ length: HERDS[k] }, (_, n) => HERDS[k] - 1 - n) }; scene.add(flocks[i].object); });
    scene.add(place.object, fx.object, kingArt.object, lootArt.object); place.light(scene, renderer); const { x, z } = FIELD.camp; camera.position.set(x, EYE.y, z + EYE.z); place.update(0, x, z);
    hams.forEach((h, i) => { h.object.position.set(x - 3 + i * 2, 0, z + 1); scene.add(h.object); h.update(0.01); }); kingArt.object.position.set(x + 4, 0, z - 6); kingArt.update(0.01);
    kinds.forEach((k, i) => { Object.assign(m, { x: x - 4 + i * 2, z: z - 1, y: 0, size: 1, tint: k === 'slime' ? FROST : null }); flocks[i].set(0, m); flocks[i].commit(); flocks[i].update(0.01); });
    ['jelly', 'seed', 'shell', 'goldjelly', 'shard', 'sword', 'staff', 'armour'].forEach((k, i) => { Object.assign(thing, { kind: k, x: x - 4 + i, y: 0, z: z + 2, rarity: i % 4 }); lootArt.set(i, thing); }); lootArt.commit(); lootArt.update(0.01);
    fx.swing(x, z, 0, 1); fx.spin(x, z, 3); fx.leapLand(x, z, 3); fx.cry(x, z, 4); fx.burst(x, z, 2); fx.frost(x, z, 3); fx.meteorFall(x, z, 3, 0.2); fx.hit(x, 1, z, true); kinds.forEach(k => fx.pop(x, z, k, true)); for (const n of ['normal', 'crit', 'mine', 'heal', 'exp']) fx.number(x, 1, z, 1234567890, n);
    fx.levelUp(x, z); fx.heal(x, z, 3); fx.wake(x, z); fx.crown(x, z); fx.aura(-1, x, z, true); fx.ice(-1, x, z, 1, true); for (const r of [1, 2, 3]) fx.beam(-r, x + r, z, r, true); ['bolt', 'fireball', 'jelly'].forEach((k, i) => fx.shot(-1 - i, k, x + i, 1, z, 5, 0)); ['circle', 'lane', 'cone'].forEach((k, i) => fx.mark(-1 - i, { kind: k, bad: i !== 1, x, z, r: 2, ry: 0, length: 4, width: 1, t: 0.2, time: 1 }));
    fx.shadow(0, x, z, 1, 1); fx.shadowsCommit(1); fx.update(0.02, camera);
    const compile = o => Promise.race([renderer.compileAsync(o, camera, scene), new Promise(ok => setTimeout(ok, 15000))]); await compile(scene);
    for (const [look, item] of Object.entries(LOOKS)) { for (const h of hams) { h.setWeapon(look); if (item.armour) h.setArmour(armourLook(look)); h.object.traverse(o => { for (const p of [o.material].flat()) if (p) for (const v of Object.values(p)) if (v?.isTexture && v.image) renderer.initTexture(v); }); } await Promise.all(hams.map(h => compile(h.object))); }
    // one picture with nothing left out sends all shapes and textures to the graphics chip
    const was = []; scene.traverse(o => { was.push(o, o.visible, o.frustumCulled); if (!o.isLight) o.visible = true; o.frustumCulled = false; }); renderer.render(scene, camera); for (let i = 0; i < was.length; i += 3) { was[i].visible = was[i + 1]; was[i].frustumCulled = was[i + 2]; }
    for (const id of [-1, -2, -3]) { fx.shotEnd(id); fx.markEnd(id); fx.beam(id, x, z, 0, false); } fx.aura(-1, x, z, false); fx.ice(-1, x, z, 1, false); for (let i = 0; i < 30; i++) fx.update(0.2, camera);
    flocks.forEach(f => { f.hide(0); f.commit(); }); for (let i = 0; i < 8; i++) lootArt.hide(i); lootArt.commit(); kingArt.object.visible = false; kingArt.play('idle'); hams.forEach((h, i) => { h.object.rotation.y = 0; stow(keyOf(...cast[i]), h); });
    isReady = true; before = performance.now(); return first;
  }
  size(canvas.clientWidth || 844, canvas.clientHeight || 390); const ready = load();

  const spot = new THREE.Vector3();
  return {
    ready, sync, step, size, info, renderer, shake,
    /** Where a point of the garden is in the picture, in CSS pixels. Give `out` to make no new object. */
    screenOf(x, y, z, out = {}) { camera.updateMatrixWorld(); spot.set(x, y, z).project(camera); out.x = (spot.x + 1) / 2 * wide; out.y = (1 - spot.y) / 2 * high; out.seen = abs(spot.x) < 1 && abs(spot.y) < 1 && spot.z < 1; return out; },
    /** Where a hero is drawn right now (smooth, for name tags): { dx, dy, dz }, or undefined. */
    drawn: id => heroes.get(id),
  };
}
