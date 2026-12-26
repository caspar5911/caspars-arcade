// Simple stand-ins for the art, with the same interface as art/*/brief.txt. Used when an art part is missing or broken,
// so the game always runs. Rounded shapes with painted (vertex) colours; everything that comes in crowds is instanced.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FIELD } from './field.js';

const { sin, cos, min, max, PI, floor, abs, exp, random } = Math, TAU = PI * 2, UP = new THREE.Vector3(0, 1, 0);

// ---- shapes: every piece gets one colour, a little darker below, and pieces are merged into one geometry
function paint(g, colour, shade = 0.28) {
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.computeBoundingBox();
  const c = new THREE.Color(colour), p = g.attributes.position, a = new Float32Array(p.count * 3), lo = g.boundingBox.min.y, high = g.boundingBox.max.y - lo || 1;
  for (let i = 0; i < p.count; i++) { const k = 1 - shade * (1 - (p.getY(i) - lo) / high); a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
const turn = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
const ball = (c, x, y, z, w, h = w, d = w, n = 12) => paint(new THREE.SphereGeometry(1, n, max(5, floor(n * 0.7))).scale(w, h, d).translate(x, y, z), c);
const cone = (c, x, y, z, r, h, rx = 0, rz = 0, n = 10) => paint(turn(new THREE.ConeGeometry(r, h, n), x, y, z, rx, 0, rz), c);
const tube = (c, x, y, z, a, b, h, rx = 0, rz = 0, n = 10) => paint(turn(new THREE.CylinderGeometry(a, b, h, n), x, y, z, rx, 0, rz), c);
const ring = (c, x, y, z, r, t, n = 16) => paint(turn(new THREE.TorusGeometry(r, t, 6, n), x, y, z, PI / 2), c);
const join = list => { const g = mergeGeometries(list); for (const p of list) p.dispose(); return g; };
const lit = more => new THREE.MeshLambertMaterial({ vertexColors: true, ...more });
const once = {}, keep = (key, make) => once[key] ??= make();

// ---- hamster: 4 draw calls (body with hat, feet, coat, weapon)
const FUR = { golden: 0xf0a94c, white: 0xfbf6ee, grey: 0x9c99a6, cream: 0xffdca0, patch: 0xb8763e };
const CLOTH = { warrior: 0xd42a3a, mage: 0x7d38c4, tank: 0x2b5fd8, healer: 0xfff3dc };
const COAT = { seed: 0x9a5b2c, shell: 0x2f6fd6, wobble: 0x53e6ad, king: 0xffc32e };
function bodyShape(cls, fur) {
  const f = FUR[fur] ?? FUR.golden, c = CLOTH[cls] ?? CLOTH.warrior, belly = 0xfff3dd, list = [
    ball(f, 0, 0.32, 0, 0.33, 0.28, 0.29, 14), ball(belly, 0, 0.3, 0.09, 0.25, 0.22, 0.23, 10), ball(f, 0, 0.67, 0.02, 0.42, 0.32, 0.36, 16),
    ball(belly, -0.15, 0.59, 0.22, 0.2, 0.14, 0.16, 10), ball(belly, 0.15, 0.59, 0.22, 0.2, 0.14, 0.16, 10), ball(0xf2707c, 0, 0.66, 0.39, 0.045, 0.034, 0.03, 8),
    ball(0x24141a, -0.17, 0.72, 0.32, 0.062, 0.078, 0.05, 8), ball(0x24141a, 0.17, 0.72, 0.32, 0.062, 0.078, 0.05, 8), ball(0xffffff, -0.15, 0.75, 0.362, 0.022, 0.024, 0.016, 6), ball(0xffffff, 0.19, 0.75, 0.362, 0.022, 0.024, 0.016, 6),
    ball(0xff9d95, -0.3, 0.6, 0.23, 0.07, 0.045, 0.05, 6), ball(0xff9d95, 0.3, 0.6, 0.23, 0.07, 0.045, 0.05, 6),
    ball(f, -0.33, 0.93, 0, 0.12, 0.12, 0.06, 8), ball(f, 0.33, 0.93, 0, 0.12, 0.12, 0.06, 8), ball(0xf59a94, -0.33, 0.93, 0.035, 0.07, 0.07, 0.04, 6), ball(0xf59a94, 0.33, 0.93, 0.035, 0.07, 0.07, 0.04, 6),
    ball(c, 0, 0.34, -0.25, 0.31, 0.27, 0.1, 10), ball(f, -0.32, 0.4, 0.14, 0.1, 0.09, 0.12, 8)];
  if (cls === 'mage') list.push(tube(c, 0, 0.88, -0.02, 0.36, 0.56, 0.07, 0, 0, 16), ring(0xffc93c, 0, 0.93, -0.02, 0.32, 0.035), cone(c, 0, 1.12, -0.04, 0.33, 0.5, -0.15, 0, 12), ball(c, 0.06, 1.34, -0.12, 0.09, 0.08, 0.13, 8), ball(0xffd84a, 0.1, 1.3, -0.24, 0.075, 0.075, 0.075, 6));
  else if (cls === 'healer') list.push(ball(c, 0, 0.78, -0.06, 0.45, 0.32, 0.36, 14), ring(0xffc93c, 0, 0.86, 0.02, 0.37, 0.035), ball(0xffc93c, 0, 1.08, 0, 0.08, 0.08, 0.08, 6));
  else { list.push(ball(c, 0, 0.86, -0.02, 0.41, 0.24, 0.36, 14), ring(0xffc93c, 0, 0.86, -0.01, 0.38, 0.04));
    if (cls === 'tank') list.push(ball(0xffc93c, 0, 1.06, -0.02, 0.05, 0.1, 0.24, 8), ball(0xffc93c, -0.46, 0.4, 0.26, 0.34, 0.42, 0.06, 12), ball(c, -0.46, 0.4, 0.3, 0.27, 0.35, 0.06, 12), ball(0xfff3dd, -0.46, 0.4, 0.35, 0.1, 0.1, 0.03, 8));
    else list.push(cone(0xfff0cc, -0.44, 1.02, 0, 0.09, 0.34, 0, 0.55, 8), cone(0xfff0cc, 0.44, 1.02, 0, 0.09, 0.34, 0, -0.55, 8)); }
  return join(list);
}
const BLADE = { leaf: [0xc88a4a, 0x6fc24a], seed: [0xa8622e, 0xf2cf6a], shell: [0x3f86ee, 0xbfe0ff], wobble: [0x59f0b8, 0xd8fff0], king: [0xffcb35, 0x2fd46c] };
function weaponShape(staff, look) {
  const [a, b] = BLADE[look] ?? BLADE.leaf, big = look === 'king' ? 1.25 : 1;
  return join(staff ? [tube(0x8a5a30, 0, 0.3, 0, 0.04, 0.05, 1.05, 0, 0, 7), ball(a, 0, 0.88, 0, 0.17 * big, 0.17 * big, 0.17 * big, 10), ball(b, 0, 1.0, 0.02, 0.09 * big, 0.12 * big, 0.09 * big, 8), ring(0xffc93c, 0, 0.76, 0, 0.1, 0.035, 10)]
    : [tube(0x6b4226, 0, -0.03, 0, 0.045, 0.045, 0.24, 0, 0, 7), ball(0xffc93c, 0, 0.1, 0, 0.2, 0.055, 0.07, 8), ball(a, 0, 0.55, 0, 0.13 * big, 0.5 * big, 0.05, 10), ball(b, 0, 0.55, 0.012, 0.05, 0.4 * big, 0.055, 8)]);
}
const LENGTH = { attack1: 0.3, attack2: 0.3, attack3: 0.3, spin: 0.5, leap: 0.58, land: 0.35, cry: 0.65, cast: 0.35, bigcast: 0.7, hit: 0.2, squash: 1e9, getup: 0.5, win: 1.1, sit: 1e9 };
export async function makeHamster({ cls = 'warrior', fur = 'golden' } = {}) {
  const staff = cls === 'mage' || cls === 'healer', object = new THREE.Group(), all = new THREE.Group(), hand = new THREE.Group(), tip = new THREE.Object3D(), mat = lit(), glowing = new THREE.Color(0);
  const mesh = (g, at) => { const m = new THREE.Mesh(g, mat); m.castShadow = true; at.add(m); return m; };
  mesh(keep(`body ${cls} ${fur}`, () => bodyShape(cls, fur)), all);
  const feet = mesh(keep('feet', () => join([ball(0xf0a08a, -0.16, 0.07, 0.07, 0.11, 0.07, 0.15, 8), ball(0xf0a08a, 0.16, 0.07, 0.07, 0.11, 0.07, 0.15, 8)])), object);
  const coatShape = look => keep(`coat ${cls} ${COAT[look] ? look : 'cloth'}`, () => { const c = COAT[look] ?? CLOTH[cls]; return join([ball(c, 0, 0.36, 0, 0.36, 0.17, 0.32, 14), ball(c, -0.3, 0.45, 0, 0.13, 0.1, 0.14, 8), ball(c, 0.3, 0.45, 0, 0.13, 0.1, 0.14, 8), ball(0xffc93c, 0, 0.36, 0.31, 0.06, 0.06, 0.03, 8)]); });
  const weaponOf = look => keep(`weapon ${staff} ${BLADE[look] ? look : 'leaf'}`, () => weaponShape(staff, look));
  const coat = mesh(coatShape('cloth'), all), weapon = mesh(weaponOf('leaf'), hand);
  hand.position.set(0.4, 0.4, 0.16); all.add(hand); object.add(all); tip.position.y = 0.95; hand.add(tip);
  let speed = 0, state = '', t = 0, rate = 1, clock = random() * 9, white = 0;
  return {
    object, tip,
    play(name, { speed: s = 1 } = {}) { if (LENGTH[name]) { state = name; t = 0; rate = s; } else state = ''; },
    move(v) { speed = min(1, v / 5); },
    update(dt) {
      clock += dt; t += dt * rate; if (state && t >= LENGTH[state]) state = '';
      const u = state ? min(1, t / LENGTH[state]) : 0, p = sin(u * PI), step = sin(clock * 21) * speed; let sy = 1 + 0.02 * sin(clock * 4) + 0.05 * abs(step), y = 0.06 * abs(step), spin = 0, lean = 0.16 * speed, hx = 0.35, hy = 0, hz = -0.35;
      if (state === 'attack1') { hx = 1.4; hy = 1.5 - 3 * min(1, u * 2.2); spin = 0.5 - 1.1 * min(1, u * 2); } else if (state === 'attack2') { hx = 1.4; hy = -1.5 + 3 * min(1, u * 2.2); spin = -0.5 + 1.1 * min(1, u * 2); }
      else if (state === 'attack3') { hx = -0.9 + 2.9 * min(1, u * 2.4); lean = 0.4 * p; y += 0.2 * p; } else if (state === 'spin') { spin = u * TAU * 2; hx = 1.5; hz = -0.9; } else if (state === 'leap') { hx = -0.8; lean = 0.4; sy = 1.12; }
      else if (state === 'land') { sy = 1 - 0.45 * p; hx = 1.8; } else if (state === 'cry' || state === 'win') { hx = -0.2; hz = 0.1; y += 0.3 * abs(sin(u * PI * 2)); sy = 1 + 0.12 * p; } else if (state === 'cast') { hx = 0.3 + 1.2 * p; lean = 0.25 * p; }
      else if (state === 'bigcast') { hx = u < 0.6 ? -0.5 : 1.5; sy = 1 + 0.15 * p; } else if (state === 'hit') { lean = -0.45 * p; sy = 1 - 0.12 * p; } else if (state === 'squash') { sy = 0.2 + 0.05 * exp(-t * 6) * cos(t * 30); y = 0; } else if (state === 'getup') sy = 0.2 + 0.8 * u + 0.35 * p; else if (state === 'sit') sy = 0.75;
      all.scale.set(1 / Math.sqrt(max(0.3, sy)), sy, 1 / Math.sqrt(max(0.3, sy))); all.position.y = y; all.rotation.set(lean, spin, 0.07 * step); hand.rotation.set(hx, hy, hz); feet.rotation.y = 0.7 * step; feet.position.y = state === 'leap' ? 0.1 : 0;
      white = max(0, white - dt * 6); mat.emissive.copy(glowing).addScalar(white * 0.8);
    },
    setWeapon(look) { weapon.geometry = weaponOf(look); }, setArmour(look) { coat.geometry = coatShape(look); }, flash(s = 1) { white = s; }, glow(c) { glowing.set(c ?? 0).multiplyScalar(0.09); },
  };
}

// ---- crowds
const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
function crowd(geometry, material, most) {
  const mesh = new THREE.InstancedMesh(geometry, material, most); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(most * 3).fill(1), 3); mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false; mesh.count = 0; for (let i = 0; i < most; i++) mesh.setMatrixAt(i, hidden); const on = new Uint8Array(most);
  return {
    mesh, hide(i) { if (on[i]) { on[i] = 0; mesh.setMatrixAt(i, hidden); } },
    // turned by ry, rolled sideways about its middle at height mid
    put(i, x, y, z, ry, w, h, roll, mid, r, g, b) {
      const a = mesh.instanceMatrix.array, o = i * 16, c = cos(ry), s = sin(ry), u = cos(roll), v = sin(roll), lift = mid * h; on[i] = 1;
      a[o] = c * u * w; a[o + 1] = v * w; a[o + 2] = -s * u * w; a[o + 4] = -c * v * h; a[o + 5] = u * h; a[o + 6] = s * v * h; a[o + 8] = s * w; a[o + 9] = 0; a[o + 10] = c * w;
      a[o + 12] = x + c * v * lift; a[o + 13] = y + lift - u * lift; a[o + 14] = z - s * v * lift; a[o + 15] = 1;
      const k = mesh.instanceColor.array; k[i * 3] = r; k[i * 3 + 1] = g; k[i * 3 + 2] = b;
    },
    commit() { let n = on.length; while (n > 0 && !on[n - 1]) n--; mesh.count = n; mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; },
  };
}
const eyes = (y, z, x, r) => [ball(0x1d1418, -x, y, z, r, r * 1.3, r * 0.7, 8), ball(0x1d1418, x, y, z, r, r * 1.3, r * 0.7, 8), ball(0xffffff, -x + r * 0.3, y + r * 0.5, z + r * 0.55, r * 0.35, r * 0.35, r * 0.3, 5), ball(0xffffff, x + r * 0.3, y + r * 0.5, z + r * 0.55, r * 0.35, r * 0.35, r * 0.3, 5)];
const cheeks = (y, z, x, r) => [ball(0xff8f9c, -x, y, z, r, r * 0.6, r * 0.5, 6), ball(0xff8f9c, x, y, z, r, r * 0.6, r * 0.5, 6)];
const jelly = (c, foot) => [ball(c, 0, 0.3, 0, 0.42, 0.34, 0.4, 16), ball(foot, 0, 0.1, 0, 0.5, 0.1, 0.48, 16), ball(0xffffff, -0.17, 0.52, 0.13, 0.09, 0.05, 0.06, 6), ...eyes(0.34, 0.37, 0.14, 0.05), ...cheeks(0.26, 0.37, 0.25, 0.06), ball(0x7a2438, 0, 0.25, 0.4, 0.06, 0.045, 0.03, 8)];
const MONSTER = {
  slime: () => join([...jelly(0x5df2ac, 0x35cf8b), ball(0x55b83a, 0.1, 0.7, 0, 0.13, 0.04, 0.07, 8)]),
  golden: () => join([...jelly(0xffcf2e, 0xf5a818), cone(0xffcf2e, 0, 0.68, 0, 0.1, 0.18), ball(0xffffff, 0.3, 0.62, 0.1, 0.045, 0.07, 0.045, 5), ball(0xffffff, -0.36, 0.6, 0, 0.035, 0.055, 0.035, 5)]),
  seedling: () => join([ball(0xa8683a, 0, 0.36, 0, 0.37, 0.33, 0.35, 14), ball(0xe0a566, 0, 0.3, 0.12, 0.27, 0.22, 0.26, 10), tube(0x4e9a2f, 0, 0.76, 0, 0.035, 0.045, 0.22), ball(0x78d63e, -0.17, 0.9, 0, 0.19, 0.055, 0.11, 8), ball(0x78d63e, 0.17, 0.9, 0, 0.19, 0.055, 0.11, 8), ...eyes(0.4, 0.33, 0.13, 0.045),
    paint(turn(new THREE.BoxGeometry(0.13, 0.035, 0.04), -0.13, 0.49, 0.35, 0, 0, -0.4), 0x3a1d10), paint(turn(new THREE.BoxGeometry(0.13, 0.035, 0.04), 0.13, 0.49, 0.35, 0, 0, 0.4), 0x3a1d10), ball(0x6b3a1c, -0.15, 0.05, 0.05, 0.1, 0.06, 0.13, 6), ball(0x6b3a1c, 0.15, 0.05, 0.05, 0.1, 0.06, 0.13, 6)]),
  beetle: () => join([ball(0x2f5fe0, 0, 0.62, -0.08, 0.68, 0.56, 0.66, 16), ball(0x1c3fae, 0, 0.45, 0.3, 0.5, 0.4, 0.42, 12), ball(0xf1d9a4, 0, 0.3, 0.2, 0.44, 0.24, 0.46, 10), ring(0xffc93c, 0, 0.45, -0.06, 0.64, 0.05, 18), cone(0xffe9b0, 0, 0.86, 0.72, 0.12, 0.5, 0.55), ...eyes(0.6, 0.66, 0.2, 0.065),
    ...[-0.5, 0.5].flatMap(x => [ball(0x1c3fae, x, 0.1, 0.35, 0.15, 0.1, 0.19, 7), ball(0x1c3fae, x * 1.1, 0.1, -0.25, 0.15, 0.1, 0.19, 7)])]),
};
const MIDDLE = { slime: 0.33, golden: 0.33, seedling: 0.42, beetle: 0.55 };
export async function makeHerd(kind, most) {
  const c = crowd(keep('mob ' + kind, () => (MONSTER[kind] ?? MONSTER.slime)()), lit(), most), mid = MIDDLE[kind] ?? 0.33, tint = new THREE.Color(); let time = 0;
  return {
    object: c.mesh, hide: c.hide, commit: c.commit, update(dt) { time += dt; },
    set(i, m) {
      const pop = m.pop || 0, move = m.move || 0, hop = sin((m.hop || 0) * PI) * move, sq = max(0.25, 1 + 0.45 * (m.squash || 0) + 0.18 * hop + 0.05 * sin(time * 5 + i * 1.7)), size = (m.size ?? 1) * (pop < 0.35 ? 1 + pop : max(0, 1.35 * (1 - (pop - 0.35) / 0.65)));
      if (pop >= 1) return c.hide(i);
      tint.set(m.tint ?? 0xffffff); const f = 1 + 2.6 * (m.flash || 0), add = 0.5 * (m.flash || 0);
      c.put(i, m.x, (m.y || 0) + hop * 0.12, m.z, m.ry || 0, size / Math.sqrt(sq), size * sq, (m.flip || 0) * PI + (kind === 'slime' ? 0 : 0.12 * move * sin(time * 24 + i)), mid, tint.r * f + add, tint.g * f + add, tint.b * f + add);
    },
  };
}
const RIM = [0xffffff, 0x4aa8ff, 0xc36bff, 0xff9226], THING = {
  jelly: () => ball(0x4df0a4, 0, 0.16, 0, 0.2, 0.17, 0.2, 10), seed: () => join([ball(0xc07a3c, 0, 0.17, 0, 0.15, 0.19, 0.13, 8), ball(0xffe2a0, 0.03, 0.2, 0.1, 0.05, 0.08, 0.04, 5)]), shell: () => join([ball(0x3a74f0, 0, 0.13, 0, 0.23, 0.15, 0.2, 10), ball(0xbfe0ff, -0.06, 0.23, 0.06, 0.06, 0.03, 0.05, 5)]),
  goldjelly: () => join([ball(0xffcc22, 0, 0.18, 0, 0.21, 0.19, 0.21, 10), ball(0xffffff, -0.07, 0.31, 0.08, 0.06, 0.04, 0.05, 5)]), shard: () => join([paint(new THREE.OctahedronGeometry(0.24).scale(0.8, 1.2, 0.8).translate(0, 0.28, 0), 0xffd23a), ball(0x2fd46c, 0, 0.28, 0.13, 0.08, 0.1, 0.08, 6)]),
  sword: () => weaponShape(false, 'shell').translate(0, 0.2, 0).scale(0.8, 0.8, 1.6), staff: () => weaponShape(true, 'king').translate(0, 0.25, 0).scale(0.8, 0.8, 0.8), armour: () => join([ball(0xe9eef8, 0, 0.3, 0, 0.27, 0.27, 0.17, 10), ball(0xffc93c, -0.27, 0.45, 0, 0.12, 0.09, 0.12, 7), ball(0xffc93c, 0.27, 0.45, 0, 0.12, 0.09, 0.12, 7)]),
};
export async function makeLoot(most = 80) {
  const object = new THREE.Group(), names = Object.keys(THING), was = new Int8Array(most).fill(-1), mat = lit({ emissive: 0x222222 }), rims = RIM.map(c => new THREE.Color(c)), all = names.map(k => { const c = crowd(keep('loot ' + k, THING[k]), mat, most); object.add(c.mesh); return c; });
  const hide = i => { if (was[i] >= 0) all[was[i]].hide(i); was[i] = -1; }; let time = 0;
  return { object, hide, commit() { for (const c of all) c.commit(); }, update(dt) { time += dt; }, set(i, m) { const k = names.indexOf(m.kind); if (was[i] !== k) hide(i); if (k < 0) return; was[i] = k; const c = rims[m.rarity] ?? rims[0], s = m.size ?? 1; all[k].put(i, m.x, (m.y || 0) + 0.05 * sin(time * 4 + i), m.z, m.ry || 0, s, s, 0, 0, c.r, c.g, c.b); } };
}

// ---- King Wobble, 6 high
export async function makeKing() {
  const object = new THREE.Group(), all = new THREE.Group(), belly = new THREE.Group(), skin = new THREE.MeshLambertMaterial({ color: 0x4deaa0, transparent: true, opacity: 0.62 }), solid = lit(), calm = new THREE.Color(0x4deaa0), mad = new THREE.Color(0xff7a5c);
  const body = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [2.7, 0.02], [2.85, 0.35], [2.5, 1.2], [2.25, 2.6], [1.75, 3.9], [0.95, 4.75], [0, 5]].map(p => new THREE.Vector2(...p)), 32), skin), arms = new THREE.Mesh(mergeGeometries([new THREE.SphereGeometry(0.85, 14, 10).translate(-2.5, 3, 0.7), new THREE.SphereGeometry(0.85, 14, 10).translate(2.5, 3, 0.7)]), skin);
  const face = new THREE.Mesh(join([...eyes(3.3, 1.85, 0.75, 0.24), ...cheeks(2.75, 1.95, 1.3, 0.32), ball(0x7a1f38, 0, 2.65, 2.12, 0.42, 0.34, 0.14, 10), paint(turn(new THREE.BoxGeometry(0.7, 0.14, 0.14), -0.8, 3.75, 1.75, 0, 0, -0.35), 0x173b2c), paint(turn(new THREE.BoxGeometry(0.7, 0.14, 0.14), 0.8, 3.75, 1.75, 0, 0, 0.35), 0x173b2c)]), solid);
  const crown = new THREE.Mesh(join([tube(0xffc52e, 0, 0.2, 0, 0.85, 0.75, 0.4, 0, 0, 16), ...[0, 1, 2, 3, 4].map(i => cone(0xffd85a, sin(i * TAU / 5) * 0.72, 0.65, cos(i * TAU / 5) * 0.72, 0.24, 0.7)), ball(0x22c566, 0, 0.25, 0.82, 0.18, 0.18, 0.08, 6)]), solid);
  body.castShadow = arms.castShadow = crown.castShadow = true; all.add(body, arms, face, belly); object.add(all, crown); belly.position.set(0, 1.2, 0.9); face.renderOrder = 3; body.renderOrder = arms.renderOrder = 2; let act = 'idle', t = 0, clock = 0, white = 0;
  return {
    object, belly, play(name) { act = name; t = 0; }, flash(s = 1) { white = s; }, setAnger(a) { skin.color.copy(calm).lerp(mad, a * 0.7); },
    update(dt) {
      t += dt; clock += dt; let s = 1 + 0.03 * sin(clock * 3), up = 0, tilt = 0, arm = 0.1 * sin(clock * 2.4); const rise = min(1, t / 0.9), wob = exp(-t * 5) * cos(t * 15);
      if (act === 'walk') { s += 0.07 * sin(clock * 8); tilt = 0.07 * sin(clock * 4); } else if (act === 'slamup') { s = 1 + 0.35 * rise; arm = 1.6 * rise; } else if (act === 'slam' || act === 'land') { s = 1 - 0.5 * wob; arm = -1.2 * wob; } else if (act === 'jumpup') s = t < 0.25 ? 1 - t * 1.2 : 1.25; else if (act === 'spit') s = 1 - 0.15 * sin(min(1, t / 0.6) * PI);
      else if (act === 'split') { s = 1 + 0.1 * sin(t * 40); tilt = 0.08 * sin(t * 47); } else if (act === 'gulp') s = 1 - 0.25 * sin(min(1, t / 0.7) * PI); else if (act === 'hurt') tilt = 0.2 * sin(t * 20) * exp(-t * 6); else if (act === 'win') { up = 0.5 * abs(sin(t * 5)); arm = 1; } else if (act === 'die') s = max(0.06, 1 - t * 0.9);
      const w = act === 'die' ? 1 + 0.4 * (1 - s) : 1 / Math.sqrt(s); all.scale.set(w, s, w); all.rotation.z = tilt; all.position.y = up; arms.position.y = arm; crown.position.set(act === 'die' ? 2 * min(1, t) : -4.7 * s * sin(tilt), up + 4.75 * s, act === 'die' ? 2 * min(1, t) : 0); crown.rotation.set(0.1, act === 'die' ? t * 5 * exp(-t) : 0, 0.15 + tilt);
      belly.rotation.z = 0.2 * sin(clock * 2); white = max(0, white - dt * 6); skin.emissive.setScalar(0.1 + white * 0.6); solid.emissive.setScalar(white * 0.4);
    },
  };
}

// ---- the garden: one painted ground, rocks, simple tall plants behind, a gate of thorns
export async function makePlace() {
  const object = new THREE.Group(), canvas = document.createElement('canvas'), W = canvas.width = 1024, H = canvas.height = 512, X0 = -45, Z0 = -29, S = W / 98, g = canvas.getContext('2d'), X = x => (x - X0) * S, Z = z => (z - Z0) * S; let n = 7; const rnd = () => (n = n * 16807 % 2147483647) / 2147483647;
  const spot = (x, z, r, c, a = 1) => { const f = g.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), r * S); f.addColorStop(0, c); f.addColorStop(0.65, c); f.addColorStop(1, 'transparent'); g.globalAlpha = a; g.fillStyle = f; g.fillRect(X(x - r), Z(z - r), 2 * r * S, 2 * r * S); g.globalAlpha = 1; };
  g.fillStyle = '#7fae4c'; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) spot(X0 + rnd() * 98, Z0 + rnd() * 49, 0.5 + rnd() * 2, ['#8dbd55', '#74a346', '#6c9c48'][i % 3], 0.35);
  for (const p of FIELD.packs) spot(p.x, p.z, 5, { slime: '#93c866', seedling: '#a98a56', beetle: '#8f9f86' }[p.kind], 0.7); spot(FIELD.camp.x, FIELD.camp.z, 6, '#cdb27a', 0.9);
  g.lineCap = g.lineJoin = 'round'; for (const [w, c] of [[2.7, '#a98f58'], [2.2, '#d3b67c']]) { g.lineWidth = w * S; g.strokeStyle = c; g.beginPath(); FIELD.path.forEach(([x, z], i) => i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))); g.stroke(); }
  const R = FIELD.ring; g.fillStyle = '#8fa39a'; g.beginPath(); g.arc(X(R.x), Z(R.z), (R.r + 0.6) * S, 0, TAU); g.fill(); g.strokeStyle = '#71877f'; g.lineWidth = 2; for (let r = 2; r < 9; r += 2) { g.beginPath(); g.arc(X(R.x), Z(R.z), r * S, 0, TAU); g.stroke(); }
  g.fillStyle = '#6cc3dc'; g.fillRect(0, Z(-20), W, 3 * S);  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const ground = new THREE.Mesh(new THREE.PlaneGeometry(98, 49).rotateX(-PI / 2).translate(X0 + 49, 0, Z0 + 24.5), new THREE.MeshLambertMaterial({ map })); ground.receiveShadow = true; object.add(ground);
  const mat = lit(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), at = new THREE.Vector3(), sc = new THREE.Vector3(), scatter = (geo, list, shadow) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([x, z, s, r = 0], i) => m.setMatrixAt(i, m4.compose(at.set(x, 0, z), q.setFromAxisAngle(UP, r), sc.set(s, s, s)))); m.castShadow = !!shadow; m.receiveShadow = true; m.computeBoundingSphere(); object.add(m); return m; };
  const spread = (count, z0, z1, s0, s1) => Array.from({ length: count }, (_, i) => [-42 + (i + rnd()) * 88 / count, z0 + rnd() * (z1 - z0), s0 + rnd() * (s1 - s0), rnd() * TAU]);
  scatter(join([ball(0x8f9a94, 0, 0.35, 0, 1, 0.75, 0.95, 9), ball(0x7cae52, -0.15, 0.8, -0.1, 0.65, 0.33, 0.6, 8)]), FIELD.rocks.map(r => [r.x, r.z, r.r, r.x]), true);
  scatter(join([tube(0x5d9c3c, 0, 2, 0, 0.09, 0.13, 4), ball(0xffc62e, 0, 4.1, 0.15, 0.42, 0.36, 0.3, 8), ...Array.from({ length: 8 }, (_, i) => ball(0xfffaf0, sin(i * TAU / 8) * 0.8, 4.1 + cos(i * TAU / 8) * 0.8, 0.05, 0.36, 0.36, 0.1, 7))]), spread(22, -19, -16.6, 0.6, 1.3).map(p => [p[0], p[1], p[2], 0]));
  scatter(join([tube(0xf6e6c6, 0, 0.9, 0, 0.75, 0.95, 1.8, 0, 0, 12), ball(0xe05a54, 0, 1.9, 0, 1.6, 1.1, 1.6, 14), ball(0xfff6e4, -0.6, 2.7, 0.9, 0.3, 0.2, 0.2, 6), ball(0xfff6e4, 0.7, 2.4, 1.1, 0.26, 0.24, 0.2, 6), ball(0xffd765, 0.35, 1.0, 0.82, 0.25, 0.25, 0.12, 8), ball(0x7a4a28, -0.3, 0.6, 0.86, 0.3, 0.55, 0.12, 8)]), [[-29, -17.5, 1.1], [-21.5, -18, 0.9], [-26, -23, 1.3], [-3, -23.5, 1.2], [12, -24, 1.3], [24, -23, 1.1]]);
  scatter(join([ball(0x79b554, 0, 2.6, 0, 2.6, 2.4, 2, 9), ball(0x8cc764, 1.4, 4, -0.4, 1.8, 1.6, 1.5, 8), ball(0x6aa54c, -1.5, 3.6, -0.5, 1.7, 1.6, 1.5, 8)]), spread(26, -28, -24, 0.7, 1.4));
  scatter(join([0, 1, 2, 3].map(i => cone([0x6fae45, 0x86c354][i % 2], (i - 1.5) * 0.12, 0.3, (i % 2) * 0.1, 0.07, 0.7, 0, (1.5 - i) * 0.25, 4))), [...spread(60, -16.4, -15.3, 0.9, 1.8), ...spread(40, 15.8, 18, 0.5, 0.9)]);
  const petal = (c, x, z, r, y) => paint(new THREE.CircleGeometry(r, 7).rotateX(-PI / 2).translate(x, y, z), c, 0), daisy = c => join([...[0, 1, 2, 3, 4].map(i => petal(c, sin(i * TAU / 5) * 0.09, cos(i * TAU / 5) * 0.09, 0.07, 0.03)), petal(0xffc62e, 0, 0, 0.06, 0.04)]);
  for (const c of [0xfffaf0, 0xf7c6dd]) scatter(daisy(c), Array.from({ length: 160 }, () => [-31 + rnd() * 70, -15 + rnd() * 31, 0.8 + rnd() * 0.7, rnd() * TAU]));
  const thorn = join([cone(0x7a4f78, 0, 0.9, 0, 0.35, 1.9, 0, 0.2, 7), cone(0x5f3d63, 0.3, 0.6, 0.2, 0.25, 1.3, 0, -0.4, 6), ball(0x6fae45, 0, 0.15, 0, 0.5, 0.2, 0.5, 7)]), gate = scatter(thorn, Array.from({ length: 6 }, (_, i) => [R.gate, R.z - 2.8 + i * 1.1, 1, i]), true), around = []; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, x = R.x + cos(a) * (R.r + 1.5), z = R.z + sin(a) * (R.r + 1.5); if (x > R.gate + 1.2 && z < 6) around.push([x, z, 1, i]); } scatter(thorn, around, true);
  const sun = new THREE.DirectionalLight(0xffebbf, 2.6), sky = new THREE.HemisphereLight(0xfff8e9, 0x90bfca, 1.7); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 9, bottom: -9, near: 0.5, far: 42 }); sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = 0.02; sun.shadow.bias = -0.0003; object.add(sun, sun.target, sky);
  const update = (dt, x, z) => { sun.target.position.set(x, 0, z); sun.position.set(x - 8, 15, z + 6); }; update(0, FIELD.camp.x, FIELD.camp.z);
  return { object, sun, update, ringFade: 0, gate(open) { gate.position.y = -2.4 * open; gate.visible = open < 1; }, light(scene, renderer) { scene.background = new THREE.Color(0xd9f0d8); scene.fog = new THREE.Fog(0xd9f0d8, 15, 40); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; } };
}

// ---- effects: 9 draw calls. All flat pieces are quads in pools written anew each frame: no objects are made while playing
const cell = { star: 0, dot: 1, petal: 2, puff: 3, ring: 4, slash: 5, plus: 6, leaf: 7, coin: 8, spark: 9, shadow: 10, bang: 11, wave: 12, beam: 13, rays: 14 };
function pictures() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.lineJoin = 'round';
  const at = (i, f) => { g.save(); g.translate(i % 4 * 128 + 64, floor(i / 4) * 128 + 64); f(); g.restore(); }, shape = (points, inner, r = 54) => { g.beginPath(); for (let i = 0; i < points * 2; i++) { const a = i * PI / points - PI / 2, q = i % 2 ? r * inner : r; g.lineTo(cos(a) * q, sin(a) * q); } g.closePath(); }, edge = (w = 9) => { g.lineWidth = w; g.strokeStyle = '#8a8a8a'; g.stroke(); g.fillStyle = '#fff'; g.fill(); }, soft = (stops, r = 62) => { const f = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [k, a] of stops) f.addColorStop(k, `rgba(255,255,255,${a})`); g.fillStyle = f; g.fillRect(-64, -64, 128, 128); };
  at(0, () => { shape(5, 0.5, 50); edge(); }); at(1, () => { g.beginPath(); g.arc(0, 0, 50, 0, TAU); edge(8); }); at(2, () => { g.beginPath(); g.ellipse(0, 0, 26, 50, 0, 0, TAU); edge(7); }); at(3, () => { g.fillStyle = '#fff'; for (const [x, y, r] of [[0, 8, 34], [-24, 14, 24], [24, 14, 24], [-10, -14, 26], [16, -12, 22]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } });
  at(4, () => { g.lineWidth = 9; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, 54, 0, TAU); g.stroke(); }); at(5, () => { g.beginPath(); g.arc(0, 0, 60, PI * 1.03, PI * 1.97); g.quadraticCurveTo(0, -56, -60 * cos(PI * 0.03), -5); g.closePath(); const f = g.createRadialGradient(0, 0, 25, 0, 0, 60); f.addColorStop(0, 'rgba(255,255,255,.1)'); f.addColorStop(1, '#fff'); g.fillStyle = f; g.fill(); });
  at(6, () => { g.beginPath(); for (const [x, y] of [[-16, -46], [16, -46], [16, -16], [46, -16], [46, 16], [16, 16], [16, 46], [-16, 46], [-16, 16], [-46, 16], [-46, -16], [-16, -16]]) g.lineTo(x, y); g.closePath(); edge(); }); at(7, () => { g.beginPath(); g.moveTo(0, -52); g.quadraticCurveTo(44, -8, 0, 52); g.quadraticCurveTo(-44, -8, 0, -52); edge(7); }); at(8, () => { g.beginPath(); g.arc(0, 0, 48, 0, TAU); edge(12); g.lineWidth = 6; g.strokeStyle = '#c4c4c4'; g.beginPath(); g.arc(0, 0, 28, 0, TAU); g.stroke(); });
  at(9, () => { shape(4, 0.24, 58); g.fillStyle = '#fff'; g.fill(); }); at(10, () => soft([[0, 1], [0.45, 0.8], [1, 0]])); at(11, () => { shape(9, 0.6, 56); edge(6); }); at(12, () => soft([[0, 0], [0.6, 0], [0.88, 0.95], [0.94, 0.95], [1, 0]]));
  at(13, () => { for (let y = -64; y < 64; y++) { const f = g.createLinearGradient(-56, 0, 56, 0), a = ((y + 64) / 128) ** 0.7; f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(0.35, `rgba(255,255,255,${a * 0.6})`); f.addColorStop(0.5, `rgba(255,255,255,${a})`); f.addColorStop(0.65, `rgba(255,255,255,${a * 0.6})`); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(-64, y, 128, 1); } });
  at(14, () => { g.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 60, i * TAU / 8, i * TAU / 8 + 0.36); g.closePath(); g.globalAlpha = 0.6; g.fill(); } }); return texture(c);
}
function digits() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = '900 104px "Baloo 2", "Arial Rounded MT Bold", Nunito, "Arial Black", system-ui, sans-serif';
  [...'0123456789+!'].forEach((t, i) => { const x = i % 4 * 128 + 64, y = floor(i / 4) * 128 + 68; g.lineWidth = 24; g.strokeStyle = '#2b1420'; g.strokeText(t, x, y); g.lineWidth = 5; g.strokeStyle = g.fillStyle = '#fff'; g.strokeText(t, x, y); g.fillText(t, x, y); }); return texture(c);
}
function texture(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const STAND = `vec4 m = viewMatrix * vec4(aPos.xyz, 1.); m.xy += r + aSize.zw; m.z += .25;`, LIE = `float c = cos(aPos.w), s = sin(aPos.w); vec4 m = viewMatrix * vec4(aPos.xyz + vec3(q.x*c + q.y*s, 0., q.y*c - q.x*s), 1.);`, TALL = `vec4 m = viewMatrix * vec4(aPos.xyz + vec3(q.x, q.y + .5*aSize.y, 0.), 1.);`;
/** A pool of quads that share one picture. */
function quads(root, most, map, place, order, more = {}) {
  const g = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 1), F = 13, a = new Float32Array(most * F), buf = new THREE.InstancedInterleavedBuffer(a, F), range = { start: 0, count: 0 }; g.index = base.index; g.setAttribute('position', base.attributes.position); buf.setUsage(THREE.DynamicDrawUsage);
  for (const [k, size, o] of [['aPos', 4, 0], ['aSize', 4, 4], ['aCol', 4, 8], ['aCell', 1, 12]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(buf, size, o));
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { map: { value: map } }, ...more,
    vertexShader: `attribute vec4 aPos, aSize, aCol; attribute float aCell; varying vec2 vUv, vP; varying vec4 vCol; varying vec3 vMore;
      void main() { vec2 q = position.xy * aSize.xy, r = vec2(q.x*cos(aPos.w) - q.y*sin(aPos.w), q.x*sin(aPos.w) + q.y*cos(aPos.w)); vP = q; vCol = aCol; vMore = vec3(aSize.zw, aCell);
      vUv = (vec2(mod(aCell, 4.), 3. - floor(aCell / 4.)) + position.xy * .98 + .5) / 4.; ${place} gl_Position = projectionMatrix * m; }`,
    fragmentShader: more.fragmentShader ?? `uniform sampler2D map; varying vec2 vUv; varying vec4 vCol; void main() { gl_FragColor = texture2D(map, vUv) * vCol; if (gl_FragColor.a < .01) discard; \n#include <colorspace_fragment>\n }` }));
  mesh.frustumCulled = false; mesh.renderOrder = order; root.add(mesh); let n = 0;
  return { add(c, x, y, z, rot, w, h, col, alpha, ox = 0, oy = 0) { if (n >= most) return; const o = n++ * F; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = rot; a[o + 4] = w; a[o + 5] = h; a[o + 6] = ox; a[o + 7] = oy; a[o + 8] = col[0]; a[o + 9] = col[1]; a[o + 10] = col[2]; a[o + 11] = alpha; a[o + 12] = c; },
    flush() { mesh.visible = n > 0; g.instanceCount = n; if (n) { range.count = n * F; buf.updateRanges.length = 0; buf.updateRanges.push(range); buf.needsUpdate = true; } n = 0; } };
}
// Warnings are drawn by formula: vP = place in units on the ground, vMore = (part done, half angle, kind 0 circle 1 lane 2 cone)
const WARN = `varying vec2 vP; varying vec4 vCol; varying vec3 vMore; uniform float clock;
  void main() { float d, k; vec2 p = vP; float R = vCol.a;
    if (vMore.z < .5) { d = length(p) - R; k = length(p) / R; }
    else if (vMore.z < 1.5) { vec2 h = vec2(vMore.y, R * .5); vec2 e = abs(p) - h + .2; d = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - .2; k = p.y / R + .5; }
    else { float l = length(p), a = abs(atan(p.x, p.y)); d = max(l - R, (a - vMore.y) * l); k = l / R; }
    float w = fwidth(d) + .01, inside = 1. - smoothstep(-w, w, d), line = inside * smoothstep(-.17 - w, -.17, d), full = 1. - smoothstep(vMore.x - .03, vMore.x, k);
    float arrow = vMore.z > .5 && vMore.z < 1.5 ? .22 * step(.5, fract((p.y - abs(p.x)) * .8 - clock * 1.5)) : 0.;
    gl_FragColor = vec4(mix(vCol.rgb, vec3(1.), line * .45), inside * (.2 + .34 * full + arrow) + line * .7); if (gl_FragColor.a < .01) discard; gl_FragColor.a = min(gl_FragColor.a, .95);
    #include <colorspace_fragment>
  }`;
const rgb = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const C = { white: rgb(0xffffff), gold: rgb(0xffd23a), pale: rgb(0xfff2b0), orange: rgb(0xff8a1f), red: rgb(0xff4a3a), mint: rgb(0x55f0a6), deep: rgb(0x2fc787), brown: rgb(0xb06c36), leaf: rgb(0x86dc48), pink: rgb(0xff9cc0), blue: rgb(0x3f7df5), ice: rgb(0x9fe4ff), sky: rgb(0x55b8ff), purple: rgb(0xc26bff), dust: rgb(0xe9d6ac), stone: rgb(0x9a8f88), black: rgb(0x10241a), heal: rgb(0x6cf27a) };
const TILE = { normal: [C.white, 0.5], crit: [C.gold, 0.82], mine: [C.red, 0.62], heal: [C.heal, 0.52], exp: [C.purple, 0.4] }, BEAM = [C.white, C.sky, C.purple, C.orange], POP = { slime: [C.mint, C.deep], seedling: [C.brown, C.leaf], beetle: [C.blue, C.sky], golden: [C.gold, C.orange] };
const AIR = 0, FLAT = 1, LUMP = 2, ICE = 3, LIMIT = 800, NUMBERS = 60, GONE = 0.2;

/** Things called again every frame by id; they end by themselves when not called for 0.2 s. */
class Held {
  constructor(draw, end) { this.map = new Map(); this.free = []; this.draw = draw; this.end = end; this.clock = 0; this.dt = 0; this.each = (o, id) => { if (this.clock - o.last > GONE) this.stop(id); else this.draw(o, this.dt); }; }
  get(id) { let o = this.map.get(id); if (!o) { o = this.free.pop() ?? {}; o.age = 0; o.due = 0; this.map.set(id, o); } o.last = this.clock; return o; }
  stop(id) { const o = this.map.get(id); if (o) { this.map.delete(id); this.free.push(o); this.end?.(o); } }
  run(dt) { this.dt = dt; this.map.forEach(this.each); this.clock += dt; }
}
export async function makeFx() {
  const object = new THREE.Group(), map = pictures(), air = quads(object, 900, map, STAND, 30), flat = quads(object, 160, map, LIE, 12), dark = quads(object, 96, map, LIE, 5), tall = quads(object, 40, map, TALL, 28), numbers = quads(object, 420, digits(), STAND, 60, { depthTest: false }), clock = { value: 0 };
  const warn = quads(object, 40, null, LIE, 14, { fragmentShader: WARN, uniforms: { clock }, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  const lumps = crowd(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshLambertMaterial({ emissive: 0x1a1a1a }), 260), spikes = crowd(new THREE.ConeGeometry(0.5, 1, 5).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ emissive: 0x3388bb }), 160); object.add(lumps.mesh, spikes.mesh);
  const N = LIMIT, F = () => new Float32Array(N), px = F(), py = F(), pz = F(), vx = F(), vy = F(), vz = F(), age = F(), life = F(), s0 = F(), s1 = F(), rot = F(), spin = F(), fall = F(), kind = new Uint8Array(N), pic = new Uint8Array(N), col = new Array(N).fill(C.white); let next = 0, share = 1, nl = 0, ni = 0, wl = 0, wi = 0;
  const add = (k, c, colour, x, y, z, ax, ay, az, time, a, b, r = 0, sp = 0, g = 0, wait = 0) => { const i = next; next = (next + 1) % N; kind[i] = k; pic[i] = c; col[i] = colour; px[i] = x; py[i] = y; pz[i] = z; vx[i] = ax; vy[i] = ay; vz[i] = az; age[i] = -wait; life[i] = time; s0[i] = a; s1[i] = b; rot[i] = r; spin[i] = sp; fall[i] = g; };
  const some = n => max(1, Math.round(n * share)), spray = (k, c, colour, n, x, y, z, out, up, time, a, b, g = 14) => { n = some(n); const o = random() * TAU; for (let i = 0; i < n; i++) { const w = o + (i + random() * 0.6) * TAU / n, v = out * (0.6 + random() * 0.6); add(k, c, colour, x, y, z, sin(w) * v, up * (0.6 + random() * 0.6), cos(w) * v, time * (0.8 + random() * 0.4), a * (0.7 + random() * 0.6), b, random() * TAU, (random() - 0.5) * 12, g); } };
  const wave = (c, colour, x, z, r, time, from = 0.3, y = 0.07) => add(FLAT, c, colour, x, y, z, 0, 0, 0, time, r * 2 * from, r * 2);
  const boom = (x, z, r, big) => { const w = min(2.9, r), y = w * 0.62; add(AIR, cell.bang, C.orange, x, y, z, 0, 0, 0, 0.26, w * 0.6, w * 1.4, random() * 3); add(AIR, cell.bang, C.pale, x, y, z, 0, 0, 0, 0.2, w * 0.35, w * 0.95, random() * 3); wave(cell.wave, C.orange, x, z, r * 1.1, big ? 0.6 : 0.4); spray(AIR, cell.puff, C.dust, big ? 12 : 6, x, 0.4, z, r * 1.5, 2, 0.55, 0.7, 0.2, 2); spray(LUMP, 0, big ? C.stone : C.orange, big ? 14 : 7, x, 0.4, z, r * 1.6, 7, 0.7, big ? 0.35 : 0.22, 0.08); spray(AIR, cell.star, C.gold, big ? 9 : 5, x, 0.7, z, r * 2, 5, 0.5, 0.45, 0.1, 9); };
  // falling rocks
  const rocks = Array.from({ length: 8 }, () => ({ on: false, x: 0, z: 0, r: 1, t: 0, time: 1 }));
  // numbers
  const list = Array.from({ length: NUMBERS }, () => ({ t: 9, x: 0, y: 0, z: 0, n: 0, style: TILE.normal, side: 0, plus: false, crit: false })); let nn = 0;
  const glyph = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const shots = new Held((o, dt) => {
    if (o.kind === 'jelly') { lump(o.x, o.y, o.z, 0.55, C.mint); return; } const fire = o.kind === 'fireball'; o.age += dt; air.add(fire ? cell.bang : cell.star, o.x, o.y, o.z, o.age * (fire ? 9 : 14), fire ? 1.1 : 0.62, fire ? 1.1 : 0.62, fire ? C.orange : C.gold, 1); if (fire) air.add(cell.dot, o.x, o.y, o.z, 0, 0.6, 0.6, C.pale, 1);
    const d = Math.hypot(o.vx, o.vz) || 1; for (let i = 1; i < 5; i++) air.add(cell.dot, o.x - o.vx / d * i * 0.2, o.y, o.z - o.vz / d * i * 0.2, 0, (fire ? 0.7 : 0.36) * (1 - i * 0.18), (fire ? 0.7 : 0.36) * (1 - i * 0.18), fire ? C.orange : C.pale, 0.75 - i * 0.14); });
  const sparks = new Held((o, dt) => { o.due += dt * 11 * share; while (o.due > 1) { o.due--; const a = random() * TAU; add(AIR, cell.spark, random() < 0.5 ? C.gold : C.orange, o.x + sin(a) * 0.45, 0.15, o.z + cos(a) * 0.45, 0, 1.9, 0, 0.55, 0.34, 0.05); } flat.add(cell.ring, o.x, 0.05, o.z, 0, 1.3, 1.3, C.gold, 0.55); });
  const cold = new Held(o => { for (let i = 0; i < 5; i++) spike(o.x + sin(i * TAU / 5 + 0.4) * 0.5 * o.size, o.z + cos(i * TAU / 5 + 0.4) * 0.5 * o.size, 0.26 * o.size, 0.5 * o.size * (0.7 + 0.3 * (i % 2)), i, C.ice); });
  const beams = new Held((o, dt) => { o.age += dt; const k = min(1, o.age * 5), h = [0, 2.4, 4, 8][o.rarity] ?? 0, w = [0, 0.7, 1, 1.7][o.rarity] ?? 0, c = BEAM[o.rarity]; if (!h) return; tall.add(cell.beam, o.x, 0, o.z, 0, w, h * k, c, 0.75 + 0.15 * sin(o.age * 6)); tall.add(cell.beam, o.x, 0, o.z, 0, w * 0.4, h * k, C.white, 0.75); flat.add(cell.ring, o.x, 0.06, o.z, 0, w * 1.5, w * 1.5, c, 0.8);
    if (o.rarity === 3) { flat.add(cell.rays, o.x, 0.05, o.z, o.age, 4, 4, c, 0.6); o.due += dt * 9; while (o.due > 1) { o.due--; add(AIR, cell.spark, C.gold, o.x + (random() - 0.5) * 1.4, 3 + random() * 2, o.z, 0, -2, 0, 0.9, 0.3, 0.1); } } });
  const marks = new Held(o => { const c = o.bad ? C.red : C.sky, k = o.k; if (o.kind === 'lane') warnAdd(1, o.x + sin(o.ry) * o.length / 2, o.z + cos(o.ry) * o.length / 2, o.ry, o.width + 0.2, o.length + 0.2, c, o.length, k, o.width / 2); else if (o.kind === 'cone') { const r = o.r || o.length; warnAdd(2, o.x, o.z, o.ry, r * 2.1, r * 2.1, c, r, k, o.width / 2 || 0.6); } else warnAdd(0, o.x, o.z, 0, o.r * 2.1, o.r * 2.1, c, o.r, k, 0); });
  const warnAdd = (k, x, z, ry, w, h, c, size, done, half) => warn.add(k, x, 0.06, z, ry, w, h, c, size, done, half);
  const lump = (x, y, z, size, c) => { if (nl < 260) lumps.put(nl++, x, y, z, 0, size, size, 0, 0, c[0], c[1], c[2]); }, spike = (x, z, w, h, a, c) => { if (ni < 160) spikes.put(ni++, x, 0, z, a, w, h, 0.25 * sin(a * 3), 0, c[0], c[1], c[2]); };
  const pop = (x, z, k, big) => { const [a, b] = POP[k] ?? POP.slime, s = big ? 1.7 : 1, n = big ? 14 : 8; spray(k === 'golden' ? AIR : LUMP, cell.coin, a, n, x, 0.4 * s, z, 3 * s, 6 + s, 0.62, (k === 'golden' ? 0.42 : 0.3) * s, 0.06, 20); spray(k === 'seedling' ? AIR : LUMP, cell.leaf, b, n / 2, x, 0.5 * s, z, 2 * s, 7, 0.6, (k === 'seedling' ? 0.4 : 0.18) * s, 0.05, 16); add(AIR, cell.bang, C.white, x, 0.45 * s, z, 0, 0, 0, 0.14, 0.5 * s, 1.35 * s, random() * 3); wave(cell.wave, a, x, z, 1.1 * s, 0.3); };
  return {
    object, setCalm(on) { share = on ? 0.5 : 1; },
    swing(x, z, ry, n) { const s = n === 3 ? 5.4 : 4.8; add(FLAT, cell.slash, n === 3 ? C.gold : C.white, x, 0.5, z, 0, 0, 0, 0.18, s * 0.8, s, ry + (n === 1 ? 0.7 : n === 2 ? -0.7 : 0), n === 1 ? -8 : n === 2 ? 8 : 0); add(FLAT, cell.slash, C.orange, x, 0.44, z, 0, 0, 0, 0.22, s * 0.6, s * 0.82, ry + (n === 1 ? 0.9 : n === 2 ? -0.9 : 0), n === 1 ? -8 : n === 2 ? 8 : 0); },
    spin(x, z, r) { for (let i = 0; i < 4; i++) add(FLAT, cell.slash, i % 2 ? C.gold : C.white, x, 0.4 + i * 0.08, z, 0, 0, 0, 0.45, r * 1.3, r * 2, i * PI / 2, -17); wave(cell.wave, C.pale, x, z, r, 0.4); },
    leapLand(x, z, r) { wave(cell.wave, C.gold, x, z, r, 0.4); wave(cell.ring, C.white, x, z, r * 0.8, 0.3); spray(AIR, cell.puff, C.dust, 11, x, 0.2, z, r * 1.8, 1.5, 0.45, 0.65, 0.15, 1); spray(LUMP, 0, C.stone, 10, x, 0.2, z, r * 1.3, 7, 0.6, 0.24, 0.1, 20); },
    cry(x, z, r) { wave(cell.wave, C.gold, x, z, r * 0.75, 0.55, 0.1); wave(cell.ring, C.orange, x, z, r * 0.6, 0.45, 0.1); spray(AIR, cell.star, C.gold, 9, x, 1, z, 4, 5, 0.6, 0.4, 0.1, 6); },
    aura(id, x, z, on) { if (!on) return sparks.stop(id); const o = sparks.get(id); o.x = x; o.z = z; }, ice(id, x, z, size, on) { if (!on) return cold.stop(id); const o = cold.get(id); o.x = x; o.z = z; o.size = size; },
    shot(id, k, x, y, z, ax, az) { const o = shots.get(id); o.kind = k; o.x = x; o.y = y; o.z = z; o.vx = ax; o.vz = az; }, shotEnd(id) { shots.stop(id); }, burst(x, z, r) { boom(x, z, r, false); },
    frost(x, z, r) { wave(cell.wave, C.ice, x, z, r, 0.4); wave(cell.ring, C.white, x, z, r * 0.95, 0.5); spray(AIR, cell.spark, C.white, 10, x, 0.5, z, r * 1.6, 3, 0.5, 0.45, 0.1, 5); const n = some(18); for (let i = 0; i < n; i++) { const a = i * TAU / n; add(ICE, 0, C.ice, x + sin(a) * r * (0.86 + 0.1 * (i % 2)), 0, z + cos(a) * r * (0.86 + 0.1 * (i % 2)), 0, 0, 0, 2, 0.5 + 0.35 * (i % 3), 0, a); } },
    meteorFall(x, z, r, time) { for (const o of rocks) if (!o.on) { o.on = true; o.x = x; o.z = z; o.r = r; o.t = 0; o.time = max(0.05, time); return; } },
    hit(x, y, z, crit) { add(AIR, crit ? cell.bang : cell.spark, crit ? C.gold : C.white, x, y, z, 0, 0, 0, crit ? 0.2 : 0.15, 0.4, crit ? 1.7 : 1.15, random() * 3); if (crit) spray(AIR, cell.star, C.orange, 4, x, y, z, 4, 4, 0.35, 0.34, 0.1); }, pop,
    number(x, y, z, n, style) { const o = list[nn]; nn = (nn + 1) % NUMBERS; o.t = 0; o.side = ((nn * 0.618) % 1 - 0.5) * 0.9; o.x = x; o.y = y + (nn % 3) * 0.16; o.z = z; o.n = min(9999999, Math.round(abs(n))); o.style = TILE[style] ?? TILE.normal; o.plus = style === 'heal' || style === 'exp'; o.crit = style === 'crit'; },
    beam(id, x, z, rarity, on) { if (!on) return beams.stop(id); const o = beams.get(id); o.x = x; o.z = z; o.rarity = rarity; },
    levelUp(x, z) { add(4, cell.beam, C.gold, x, 0, z, 0, 0, 0, 0.8, 1.6, 4.5); add(4, cell.beam, C.white, x, 0, z, 0, 0, 0, 0.7, 0.7, 4); wave(cell.wave, C.gold, x, z, 2.4, 0.6); spray(AIR, cell.leaf, C.leaf, 12, x, 0.4, z, 3.2, 6, 0.8, 0.4, 0.2, 9); spray(AIR, cell.star, C.gold, 8, x, 0.8, z, 2, 7, 0.8, 0.45, 0.1, 9); },
    heal(x, z, r) { wave(cell.wave, C.heal, x, z, r, 0.6); const n = some(12); for (let i = 0; i < n; i++) { const a = random() * TAU, d = Math.sqrt(random()) * r * 0.7; add(AIR, cell.plus, C.heal, x + sin(a) * d, 0.2, z + cos(a) * d, 0, 2.2, 0, 0.7, 0.36, 0.12, 0, 0, 0, random() * 0.2); } },
    wake(x, z) { wave(cell.wave, C.heal, x, z, 1.4, 0.45); spray(AIR, cell.star, C.pale, 8, x, 0.5, z, 2.4, 5, 0.6, 0.38, 0.1, 8); },
    mark(id, m) { const o = marks.get(id); o.kind = m.kind; o.bad = m.bad; o.x = m.x; o.z = m.z; o.r = m.r; o.ry = m.ry; o.length = m.length; o.width = m.width; o.k = min(1, m.t / m.time); }, markEnd(id) { marks.stop(id); },
    crown(x, z) { for (let i = 0; i < 40; i++) { const a = random() * TAU, v = 1.5 + random() * 3; add(i % 3 ? AIR : LUMP, cell.coin, i % 3 ? C.gold : C.mint, x, 1.5, z, sin(a) * v, 8 + random() * 5, cos(a) * v, 1.3, 0.45, 0.12, random() * 3, 5, 14, i * 0.045); } wave(cell.wave, C.mint, x, z, 5, 0.8); },
    shadow(i, x, z, size, strength) { dark.add(cell.shadow, x, 0.025, z, 0, size * 2.3, size * 2.3, C.black, 0.42 * strength); }, shadowsCommit() { },
    update(dt, camera) {
      clock.value += dt; sparks.run(dt); shots.run(dt); cold.run(dt); beams.run(dt); marks.run(dt);
      for (let i = 0; i < N; i++) {
        if (!life[i]) continue; const t = age[i] += dt; if (t < 0) continue; if (t >= life[i]) { life[i] = 0; continue; }
        vy[i] -= fall[i] * dt; px[i] += vx[i] * dt; py[i] += vy[i] * dt; pz[i] += vz[i] * dt; rot[i] += spin[i] * dt; if (fall[i] && py[i] < 0.12 && vy[i] < 0) { py[i] = 0.12; vy[i] *= -0.45; vx[i] *= 0.6; vz[i] *= 0.6; }
        const k = t / life[i], e = 1 - (1 - k) * (1 - k), s = s0[i] + (s1[i] - s0[i]) * (fall[i] ? k * k : e), a = k < 0.55 ? 1 : (1 - k) / 0.45, c = col[i];
        if (kind[i] === AIR) air.add(pic[i], px[i], py[i], pz[i], rot[i], s, s, c, a); else if (kind[i] === FLAT) flat.add(pic[i], px[i], py[i], pz[i], rot[i], s, s, c, a); else if (kind[i] === LUMP) lump(px[i], py[i], pz[i], s, c); else if (kind[i] === ICE) { const h = s0[i] * min(1, t * 9) * min(1, (life[i] - t) * 4); spike(px[i], pz[i], h * 0.42, h, rot[i], c); } else tall.add(pic[i], px[i], 0, pz[i], 0, s0[i] * (1 - k * 0.6), s1[i] * min(1, k * 5), c, a);
      }
      for (const o of rocks) { if (!o.on) continue; o.t += dt; const k = o.t / o.time; if (k >= 1) { o.on = false; boom(o.x, o.z, o.r, true); continue; } const h = 11 * (1 - k), x = o.x - h * 0.45, s = o.r * 0.55; lump(x, h, o.z, s, C.stone); for (let i = 1; i < 7; i++) air.add(cell.dot, x - i * 0.32, h + i * 0.7, o.z - 0.1, 0, s * (0.95 - i * 0.12), s * (0.95 - i * 0.12), i < 3 ? C.pale : C.orange, 0.85 - i * 0.1); }
      for (const o of list) {
        if (o.t >= 0.7) continue; o.t += dt; const u = min(1, o.t / 0.7), [c, big] = o.style, s = big * (u < 0.16 ? 0.5 + u / 0.16 * 0.9 : u < 0.3 ? 1.4 - (u - 0.16) / 0.14 * 0.4 : u > 0.75 ? (1 - u) * 4 : 1), rise = 0.85 * (1 - (1 - min(1, u * 1.6)) ** 2); if (s <= 0.01) continue; let v = o.n, m = 0; do { glyph[m++] = v % 10; v = floor(v / 10); } while (v > 0); if (o.crit) { for (let i = m; i > 0; i--) glyph[i] = glyph[i - 1]; glyph[0] = 11; m++; } if (o.plus) glyph[m++] = 10;
        const w = s * 0.56; for (let i = 0; i < m; i++) numbers.add(glyph[m - 1 - i], o.x, o.y, o.z, 0, s, s, c, 1, o.side + (i - (m - 1) / 2) * w, rise);
      }
      for (let i = nl; i < wl; i++) lumps.hide(i); for (let i = ni; i < wi; i++) spikes.hide(i); wl = nl; wi = ni; nl = ni = 0; lumps.commit(); spikes.commit(); air.flush(); flat.flush(); dark.flush(); tall.flush(); numbers.flush(); warn.flush();
    },
  };
}
