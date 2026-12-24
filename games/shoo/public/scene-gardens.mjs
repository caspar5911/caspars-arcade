// 🌺 Big gardens on a misty morning: towers that look like trees, glass domes, a lotus pond, orchids and dragonflies,
// mangoes through the air, a family of otters and a tree-tower that should be in bed.
import { block, box, dice, eye, fade, oval, pile, PROP, round, shape, stander, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

const PINK = '#e0408f', ROSE = '#ff8fc0', TEAL = '#1f9f98', LEAF = '#3f9f57', FRESH = '#7cc65a', DEEP = '#2a7550', SUN = '#ffd45e', OTTER = '#9c6b4a', CREAM = '#f3d9b5';

/** A tower like a tree: plants all the way up its trunk, and branches full of little lights. */
function treeTower(ctx, x, top, size, color, roll) {
  const low = 486, wide = 118 * size, neck = top + 92 * size;
  shape(ctx, [[x - 15 * size, neck], [x - 20 * size, top + 40 * size, x - wide, top + 6 * size], [x + wide, top + 6 * size], [x + 20 * size, top + 40 * size, x + 15 * size, neck]], `${color}38`, false);
  shape(ctx, [[x - 34 * size, low], [x - 13 * size, (neck + low) / 2, x - 14 * size, neck], [x + 14 * size, neck], [x + 13 * size, (neck + low) / 2, x + 34 * size, low]], '#4d8f6b', false);
  for (let n = 0; n < 46; n++) {
    const t = roll(), half = (12 + 19 * t * t) * size;
    oval(ctx, x + roll(-half, half), neck + t * (low - neck), roll(4, 9) * size, roll(4, 8) * size, [color, '#7cbf6e', '#2f7a58', '#a5d67f', '#f3a6cb'][Math.floor(roll(0, 5))]);
  }
  for (let n = -7; n <= 7; n++) {
    const to = x + n / 7 * wide, lift = Math.abs(n) * 1.6 * size;
    stroke(ctx, [[x + n * 1.9 * size, neck + 34 * size], [x + n * 3.4 * size, top + 34 * size, to, top + lift]], color, 4.4 * size);
  }
  for (const [y, share] of [[8, .8], [22, .5], [40, .26]]) stroke(ctx, [[x - wide * share, top + y * size], [x, top + (y + 13) * size, x + wide * share, top + y * size]], color, 2.6 * size);
  for (let n = -7; n <= 7; n++) {
    const lift = Math.abs(n) * 1.6 * size;
    oval(ctx, x + n / 7 * wide, top + lift, 7 * size, 7 * size, '#fff6b8aa'); oval(ctx, x + n / 7 * wide, top + lift, 3.6 * size, 3.6 * size, '#fffbe0');
  }
}
/** A glass house as big as a hill, with a jungle inside. */
function dome(ctx, x, w, top, lean, roll) {
  const low = 484, peak = x + w * lean, outline = [[x, low], [x + w * .02, top, peak, top], [x + w * .98, top, x + w, low]];
  ctx.save();
  shape(ctx, outline, '#c8ecec', false);
  ctx.clip();
  for (let n = 0; n < 34; n++) { const at = roll(0, 1); oval(ctx, x + at * w, low - roll(0, 1) * 120 * Math.sin(at * Math.PI), roll(18, 40), roll(14, 34), ['#6fb27a', '#8ccb84', '#4f9a74', '#b4dd92'][n % 4]); }
  shape(ctx, [[peak - 96, low], [peak - 62, top + 84, peak, top + 84], [peak + 62, top + 84, peak + 96, low]], '#55a06c', false); // (a waterfall, indoors)
  for (let n = 0; n < 26; n++) { const a = roll(-1, 1); oval(ctx, peak + a * 84, top + 100 + a * a * 100 + roll(0, 60), 13, 10, n % 3 ? '#7cc27c' : '#3f8a60'); }
  shape(ctx, [[peak - 13, top + 96], [peak, top + 88, peak + 13, top + 96], [peak + 24, low], [peak - 24, low]], '#f2ffff', false);
  for (const a of [-8, 1, 9]) stroke(ctx, [[peak + a * .7, top + 112], [peak + a * 1.7, low]], '#a9dfe8', 2.4);
  for (let n = 0; n < 12; n++) oval(ctx, x + roll(.1, .9) * w, low - roll(4, 50), 6, 6, n % 2 ? ROSE : SUN);
  box(ctx, x, top, w, low - top, '#dcf6f480');
  for (let n = 1; n < 10; n++) { const foot = x + w * n / 10; stroke(ctx, [[foot, low], [foot + (foot - peak) * .16, top + 60, peak, top]], '#ffffffd0', 4); }
  for (let y = top + 46; y < low; y += 46) stroke(ctx, [[x, y + 26], [peak, y - 26, x + w, y + 26]], '#ffffff90', 2.4);
  ctx.restore();
  stroke(ctx, outline, '#6fb0b2', 6);
}
function lotus(ctx, x, y, size, color) {
  for (const a of [-1, 1]) {
    shape(ctx, [[x, y], [x + a * 20 * size, y - size, x + a * 21 * size, y - 12 * size], [x + a * 8 * size, y - 13 * size, x, y]], color, false);
    shape(ctx, [[x, y], [x + a * 16 * size, y - 10 * size, x + a * 12 * size, y - 23 * size], [x, y - 16 * size, x, y]], '#ffc2dc', false);
  }
  shape(ctx, [[x, y], [x - 11 * size, y - 14 * size, x, y - 28 * size], [x + 11 * size, y - 14 * size, x, y]], color, false);
}
function paint(ctx, width, height, bleed) {
  const roll = dice(121);
  fade(ctx, 0, -bleed, width, bleed + 420, '#a4dcd6', '#cfeedd', '#fdf3e2', '#fbdce6');
  oval(ctx, 1010, 178, 96, 96, '#fffbe066'); oval(ctx, 1010, 178, 62, 62, '#fffce8');
  for (let n = 0; n < 7; n++) { const x = 110 + n * 265 + roll(-20, 20), y = roll(20, 150); oval(ctx, x, y, 66, 13, '#ffffff90'); oval(ctx, x + 26, y - 10, 34, 15, '#ffffff90'); }
  for (const [y, tall, color] of [[404, 28, '#b7dfcb'], [432, 22, '#98cfb3']]) { // (hills of trees, in the mist)
    for (let x = -48; x <= width; x += 48) oval(ctx, x + 24, y + Math.sin(x / width * Math.PI * 6 + tall) * tall, 44, 40, color);
    box(ctx, 0, y + 14, width, 490 - y, color);
  }
  dome(ctx, 640, 360, 214, .62, roll); dome(ctx, 1370, 300, 262, .36, roll);
  treeTower(ctx, 128, 214, .78, '#c04f9e', roll); treeTower(ctx, 508, 246, .66, '#2f9f9a', roll);
  stroke(ctx, [[134, 332], [310, 352, 506, 332]], '#e9b64a', 7); // (a bridge in the air)
  stroke(ctx, [[134, 316], [310, 336, 506, 316]], '#c99535', 2.4);
  for (let n = 0; n <= 12; n++) { const t = n / 12, x = 134 + 372 * t, y = 332 + 40 * t * (1 - t); stroke(ctx, [[x, y], [x, y - 16]], '#c99535', 2); }
  treeTower(ctx, 314, 146, 1, PINK, roll);
  treeTower(ctx, 1254, 176, .92, TEAL, roll); treeTower(ctx, 1100, 262, .58, '#c04f9e', roll);
  treeTower(ctx, 1776, 192, .86, '#8b62c4', roll);
  for (let n = 0; n < 3; n++) for (let k = 0; k < 6; k++) oval(ctx, 160 + k * 320, 372 + n * 34 + k % 2 * 12, 150, 9, '#ffffff66'); // (morning mist)
  // ---- flower beds, a path, and the pond
  for (let x = 0; x < width; x += 40) oval(ctx, x + 20, 482, 27, 20 + x / 40 % 3 * 5, x / 40 % 2 ? '#58a867' : '#6fbb6c');
  for (let n = 0; n < 110; n++) oval(ctx, roll(8, width - 8), roll(464, 490), 4.4, 4.4, [PINK, ROSE, '#fff', SUN, '#b98be0'][n % 5]);
  box(ctx, 0, 490, width, 14, '#f3e6c8'); box(ctx, 0, 502, width, 5, '#cbb98f');
  fade(ctx, 0, 507, width, 101, '#6cc7c0', '#3f9fa3');
  for (let n = 0; n < 60; n++) box(ctx, roll(0, width - 60), roll(514, 600), roll(18, 56), 2, '#d2f5ee99');
  for (let n = 0; n < 34; n++) {
    const x = 34 + n * 55 + roll(-10, 10), y = 526 + n * 37 % 74, r = 17 + (y - 520) * .16;
    oval(ctx, x, y + 3, r, r * .36, '#2b7f7c'); oval(ctx, x, y, r, r * .36, n % 3 ? '#79c66c' : '#5cae68');
    shape(ctx, [[x, y], [x + r, y - r * .2], [x + r, y + r * .14]], '#58b5b2', false);
    if (n % 3 === 1) lotus(ctx, x - 3, y, .8 + (y - 520) * .005, n % 2 ? ROSE : '#fff0f6');
  }
  for (let n = 0; n < 9; n++) { // (dragonflies over the water)
    ctx.save(); ctx.translate(120 + n * 208 + roll(-40, 40), 452 + n * 29 % 90); ctx.rotate(roll(-.5, .2)); ctx.scale(n % 2 ? 1 : -1, 1);
    for (const a of [-1.15, -.7, .7, 1.15]) oval(ctx, Math.sin(a) * 4 + 4, -Math.abs(Math.cos(a)) * 12 * Math.sign(a), 4, 13, '#ffffffd8', false, a > 0 ? a - .9 : a + .9);
    stroke(ctx, [[-22, 2], [8, 0]], n % 3 ? '#d23f7f' : '#1b7f96', 4); oval(ctx, 11, 0, 5, 5, n % 3 ? '#a82660' : '#125a70');
    ctx.restore();
  }
  wash(ctx, width, height, bleed, { veil: 'rgba(240,250,244,.4)', floor: '#7fb98a', edge: '#3f7a5b' });
}

/** A ripe mango, with its leaf. */
const missile = (ctx, x, y, angle, lingering, size = 9) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle * .6); ctx.scale(size / 11, size / 11);
  if (lingering) oval(ctx, 0, 0, 18, 16, '#ffffffcc');
  ctx.lineWidth = 2; ctx.strokeStyle = lingering ? '#be1431' : PROP;
  shape(ctx, [[-12, -1], [-12, -11, 0, -10], [13, -10, 13, 1], [12, 11, 1, 10], [-10, 10, -12, -1]], '#ffb52e');
  shape(ctx, [[2, -8.5], [11.5, -8, 11.5, 1], [11, 6, 6, 8], [9, -1, 2, -8.5]], '#f2703f', false);
  oval(ctx, -5, -4, 3.4, 2.2, '#fff0b0');
  shape(ctx, [[-10, -6], [-13, -16, -3, -15], [-3, -9, -10, -6]], FRESH);
  ctx.restore();
};
/** An otter's head, about `r` big all round. */
function otter(ctx, x, y, r, mood = 'chase') {
  ctx.save(); ctx.translate(x, y); ctx.scale(r / 16, r / 16);
  ctx.lineWidth = 2.4 * Math.max(1, 14 / r); ctx.strokeStyle = PROP;
  for (const s of [-1, 1]) oval(ctx, s * 12.5, -9, 4.4, 4.4, OTTER, true);
  oval(ctx, 0, 0, 17, 14.5, OTTER, true);
  oval(ctx, -4.5, 5, 8, 6.5, CREAM); oval(ctx, 4.5, 5, 8, 6.5, CREAM);
  for (const s of [-1, 1]) {
    if (mood === 'lost') { stroke(ctx, [[s * 7 - 3, -3], [s * 7, 0, s * 7 + 3, -3]], PROP, 2); continue; }
    eye(ctx, s * 7, -3, 2.5); oval(ctx, s * 7 + .9, -4.2, .9, .9, '#fff');
  }
  if (mood === 'chase' || mood === 'throw') { oval(ctx, 0, 8.6, 4, 3.4, '#7a2734'); box(ctx, -1.8, 6, 3.6, 2.4, '#fff'); }
  else stroke(ctx, [[-4, 7], [0, 11, 4, 7]], PROP, 1.6);
  oval(ctx, 0, 2, 3.6, 2.6, PROP);
  for (const s of [-1, 1]) for (const a of [4, 8]) stroke(ctx, [[s * 9, a], [s * 16, a - 1]], '#5e4030', 1);
  ctx.restore();
}
/** An orchid looking at you. */
function orchid(ctx, x, y, r, color, turn = 0) {
  for (let n = 0; n < 5; n++) { const a = turn + n * Math.PI * .4 - Math.PI / 2; oval(ctx, x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .46, r * .34, color, false, a); }
  oval(ctx, x, y + r * .12, r * .3, r * .34, '#fff'); oval(ctx, x, y + r * .16, r * .16, r * .2, '#b3246b');
}

const props = {
  mount: '#5cae68',
  missile,
  thrower(ctx, x, y) { otter(ctx, x, y - 2, 15, 'throw'); },
  fan(ctx, w, y, h, time) { // (a big flower that turns, on its leaves)
    const cx = w / 2, cy = y + h / 2, r = h / 2 - 1.5;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const tx = cx + a * (cx - 1.5), ty = cy + b * r;
      shape(ctx, [[cx, cy], [cx + a * cx * .35, ty, tx, ty], [tx, cy + b * r * .1, cx, cy]], b < 0 ? LEAF : FRESH);
      stroke(ctx, [[cx + a * cx * .4, cy + b * r * .4], [tx - a * 6, ty - b * 5]], '#d5f2b0', 1.6);
    }
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 2.4);
    for (let n = 0; n < 8; n++) { oval(ctx, r * .6, 0, r * .38, r * .3, n % 2 ? ROSE : PINK, true); ctx.rotate(Math.PI / 4); }
    ctx.restore();
    oval(ctx, cx, cy, r * .36, r * .36, SUN, true);
    eye(ctx, cx - 3, cy - 1, 1.3); eye(ctx, cx + 3, cy - 1, 1.3); stroke(ctx, [[cx - 3, cy + 2.6], [cx, cy + 5, cx + 3, cy + 2.6]], PROP, 1.3);
  },
  lamp(ctx, w, y, h, time) { // (a hanging basket full of orchids)
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    round(ctx, 1.2, y + 1.2, w - 2.4, 17, [9, 9, 3, 3], LEAF);
    shape(ctx, [[2, y + 13], [w - 2, y + 13], [w - 7, y + h - 1.2], [7, y + h - 1.2]], '#b9774a');
    for (let n = 0; n < 6; n++) stroke(ctx, [[8 + n * (w - 16) / 5, y + 18], [11 + n * (w - 22) / 5, y + h - 4]], '#e0a673', 1.8);
    box(ctx, 3, y + 14, w - 6, 3, '#e8b786');
    const many = Math.round(w / 15);
    for (let n = 0; n < many; n++) orchid(ctx, 9.5 + n * (w - 19) / (many - 1), y + 8.5, 8.4, ['#ff9ccb', '#c86be0', '#fff0f7'][n % 3], Math.sin(time * 2 + n) * .15);
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, '#2f7d57', 5);
    ctx.lineWidth = 1.4; ctx.strokeStyle = '#bfe8b0'; round(ctx, 4.5, y + 4.5, w - 9, h - 9, 3, '#2f7d57');
    words(ctx, 'DO NOT', w / 2, y + 14.5, 9.5, '#fff', { most: w - 16, weight: 900 });
    words(ctx, 'FEED', w / 2, y + 25, 12, SUN, { most: w - 16, weight: 950 });
    words(ctx, 'THE BIRDS', w / 2, y + 34, 9.5, '#fff', { most: w - 14, weight: 900 });
  },
  table(ctx, w, top, pole, base) { // (a lily pad, growing much too well)
    trestle(ctx, pole, base, '#58a85a');
    block(ctx, 0, top.y, w, top.h, LEAF, 9);
    round(ctx, 4, top.y + 3, w - 8, 6, 3, '#a4dc7c', false);
    for (let n = 1; n < 6; n++) box(ctx, n * w / 6 - 1, top.y + 9, 2, 5, DEEP);
    if (pole.h > 40) for (const [s, a] of [[-1, 16], [1, 30]]) oval(ctx, pole.x + 6 + s * 2, pole.y + a, 2, 4, '#b9e592');
  },
  tray(ctx, w, y, h) { // (a clipped hedge, or somebody's flower pots)
    if (Math.round(w) % 2 === 0) {
      pile(y, h, 36, (at, tall, n) => {
        block(ctx, 0, at, w, tall, n % 2 ? '#cf6f45' : '#df8452', 5);
        block(ctx, 0, at, w, Math.min(13, tall / 2), '#f0a06a', 4);
        const cy = at + tall * .66;
        if (n % 3 === 0) for (const a of [.25, .5, .75]) oval(ctx, w * a, cy, 4, 4, '#ffe3b8');
        else if (n % 3 === 1) stroke(ctx, [[8, cy + 2], [w * .28, cy - 8, w * .5, cy], [w * .72, cy + 8, w - 8, cy - 2]], TEAL, 3.4);
        else for (const a of [.2, .4, .6, .8]) shape(ctx, [[w * a - 5, cy + 5], [w * a, cy - 5], [w * a + 5, cy + 5]], '#8c3f2c', false);
        if (n === 0) for (let k = 0; k < 4; k++) orchid(ctx, 10 + k * (w - 20) / 3, at + 7, 6, k % 2 ? PINK : '#fff0f7');
      });
      return;
    }
    const pot = Math.min(26, h / 3);
    pile(y, h - pot, 42, (at, tall, n) => {
      block(ctx, 0, at, w, tall, n % 2 ? '#4aa858' : '#5cb95f', 10);
      for (let k = 0; k < 9; k++) {
        const a = 7 + k * 37 % (w - 21), b = at + 8 + k * 13 %Math.max(1, tall - 18);
        stroke(ctx, [[a, b], [a + 3, b + 4, a + 7, b]], k % 2 ? '#a7e08a' : DEEP, 2);
      }
      orchid(ctx, w * (n % 2 ? .28 : .7), at + tall * .5, 7.5, n % 3 ? ROSE : '#fff0f7');
    });
    block(ctx, 0, y + h - pot, w, pot, '#f4ead8', 3); box(ctx, 5, y + h - pot + 6, w - 10, 3, '#cdb994');
  },
  aunty: stander({ // (the gardener: everything here gets a drink, you too)
    shirt: '#f2b134', pants: '#3e6f8e', apron: '#3f9f57', hair: '#5b4636', skin: '#d99a68', handle: '#1f8f8a', stool: '#b9774a',
    chest(ctx, cx, y, w, unit) { orchid(ctx, cx, y + 23 * unit, 7, ROSE); },
    hat(ctx, cx, y, w, unit) {
      round(ctx, cx - w / 2 + 1, y + 6 * unit, w - 2, 5 * unit, 2, '#e8c878', false);
      round(ctx, cx - w * .3, y + 1, w * .6, 7 * unit, 4, '#f6dd98', false); box(ctx, cx - w * .3, y + 5 * unit, w * .6, 2, PINK);
    },
    tool(ctx, { x, y, w, h }) { // (a watering can)
      block(ctx, x, y, w, h, '#2fb5ae', 3); box(ctx, x + 3, y + 3, w - 6, 2.4, '#b6f0e8');
      for (let n = 0; n < 3; n++) oval(ctx, x + 4 + n * (w - 8) / 2, y + h - 5, 1.3, 1.3, PROP);
    },
  }),
  /** Vines from above, a tree-tower full of lights from below. */
  tower(ctx, x, y, w, h, side) {
    const left = x - w / 2;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    if (side === 'top') {
      const low = y + h;
      round(ctx, left + 6, y - 8, w - 12, h - 6, [0, 0, 14, 14], DEEP);
      for (let at = low - 24, n = 0; at > y - 6; at -= 17, n++) for (const s of [-1, 1]) {
        shape(ctx, [[x + s * 3, at], [x + s * 8, at - 12, x + s * (w / 2 - 1), at - 4], [x + s * (w / 2 - 3), at + 11, x + s * 3, at]], (n + (s > 0 ? 1 : 0)) % 2 ? LEAF : FRESH);
      }
      shape(ctx, [[x - 15, low - 25], [x - 13, low - 4, x, low - 1], [x + 13, low - 4, x + 15, low - 25]], FRESH);
      for (let at = low - 18, n = 0; at > y; at -= 52, n++) orchid(ctx, x + (n % 2 ? 7 : 0), at, 11, n % 2 ? '#fff0f7' : ROSE);
      return;
    }
    block(ctx, left + 6, y + 20, w - 12, h, '#4d9f63', 2);
    for (let at = y + 50, n = 0; at < y + h; at += 15, n++) for (const a of [-1, 0, 1]) oval(ctx, x + a * 9 + (n % 2 ? 2 : -2), at, 5, 5, [PINK, '#a5de7c', DEEP, ROSE][(n + a + 4) % 4]);
    shape(ctx, [[left + 6, y + 48], [left + 4, y + 18, left + 1, y + 12], [left + 1, y + 1.2], [left + w - 1, y + 1.2], [left + w - 1, y + 12], [left + w - 4, y + 18, left + w - 6, y + 48]], PINK);
    for (const a of [-2, -1, 0, 1, 2]) {
      stroke(ctx, [[x + a * 5, y + 45], [x + a * 6, y + 20, x + a * 8.5, y + 9]], '#ffc0dd', 2.2);
      oval(ctx, x + a * 8.5, y + 7, 4.4, 4.4, '#fff3a0aa'); oval(ctx, x + a * 8.5, y + 7, 2.6, 2.6, '#fffbd0');
    }
  },
};

const villains = {
  otters(ctx, x, y, t, mood) { // (Papa slides, Mama steers, Baby is in charge)
    const chase = mood === 'chase', lost = mood === 'lost';
    ctx.save(); ctx.translate(x, y); ctx.lineWidth = 2.6; ctx.strokeStyle = PROP;
    for (let n = 0; n < 5; n++) { const go = chase ? (t * 1.8 + n * .2) % 1 : n * .2; oval(ctx, -20 - go * 46, -5 - Math.sin(go * Math.PI) * (10 + n * 4), 4 - go * 2, 5 - go * 2, '#8fdcee', true); }
    oval(ctx, -2, -3, 50, 5, '#8fdcee'); oval(ctx, 4, -4, 34, 2.4, '#e8fbff');
    ctx.translate(0, chase ? Math.sin(t * 9) * 2 : 0);
    shape(ctx, [[-34, -26], [-54, -24, -60, -44], [-46, -14, -28, -8]], OTTER);
    oval(ctx, -4, -21, 40, 16, OTTER, true); oval(ctx, 4, -14, 30, 8, CREAM);
    for (const a of [-26, 14]) oval(ctx, a, -7, 9, 5, '#7d5238', true);
    otter(ctx, 31, -30, 17, mood);
    const sway = lost ? .22 : Math.sin(t * 5) * .06;
    const arm = (points, thick) => { stroke(ctx, points, PROP, thick + 4); stroke(ctx, points, OTTER, thick); };
    ctx.translate(-10, -34); ctx.rotate(sway);
    oval(ctx, 0, -20, 16, 23, OTTER, true); oval(ctx, 3, -17, 9.5, 16, CREAM);
    arm([[10, -26], [23, -22, 29, -12]], 5);
    otter(ctx, 2, -49, 14.5, mood);
    orchid(ctx, -10, -60, 8, ROSE);
    ctx.translate(2, -62); ctx.rotate(sway * 1.6);
    oval(ctx, 0, -9, 8.5, 11, OTTER, true); oval(ctx, 1, -8, 5, 8, CREAM);
    if (lost) for (const s of [-1, 1]) arm([[s * 7, -12], [s * 14, -4]], 4);
    otter(ctx, 1, -25, 10.5, mood);
    if (!lost) { // (that mango is for you)
      const up = Math.sin(t * 9) * 3;
      arm([[7, -13], [16, -18, 18, -27 + up]], 4);
      missile(ctx, 21, -35 + up, .3, false, 8);
    }
    ctx.restore();
  },
  lighttree(ctx, x, y, t, mood) { // (a tree-tower out for a walk, lights on, lights off)
    const lost = mood === 'lost', chase = mood === 'chase', glad = mood === 'glad';
    const step = chase ? t * 7 : 0;
    ctx.save(); ctx.translate(x, y); ctx.lineWidth = 2.8; ctx.strokeStyle = PROP;
    for (const s of [-1, 1]) { // (two roots to walk on)
      const turn = step + (s > 0 ? Math.PI : 0), lift = chase ? Math.max(0, Math.sin(turn)) * 9 : 0, go = chase ? Math.cos(turn) * 6 : 0;
      shape(ctx, [[s * 17 - 11, -34], [s * 17 + 11, -34], [s * 19 + 9 + go, -12 - lift], [s * 20 + 17 + go, -2 - lift], [s * 20 - 15 + go, -2 - lift]], '#3d7f58');
      for (const a of [-8, 1, 10]) oval(ctx, s * 20 + a + go, -5 - lift, 3, 2, '#a5de7c');
    }
    ctx.translate(0, chase ? -Math.abs(Math.sin(step)) * 3 : 0); ctx.rotate(lost ? -.1 : Math.sin(step) * .045);
    const wave = Math.sin(t * 4) * 6;
    for (const s of [-1, 1]) {
      const hand = lost ? -34 : -74 + s * wave, arm = [[s * 24, -58], [s * 42, -58, s * 43, hand]];
      stroke(ctx, arm, PROP, 11); stroke(ctx, arm, '#4d9f63', 6); oval(ctx, s * 43, hand, 7, 6, FRESH, true);
    }
    shape(ctx, [[-32, -26], [-23, -60, -22, -102], [22, -102], [23, -60, 32, -26], [0, -20, -32, -26]], '#4d9f63');
    for (const [a, b, c] of [[-23, -33, 0], [-12, -29, 1], [1, -28, 2], [13, -30, 0], [24, -34, 1], [-17, -94, 2], [16, -95, 0], [-1, -97, 1]]) oval(ctx, a, b, 5, 4.6, [PINK, '#a5de7c', ROSE][c]);
    shape(ctx, [[-20, -98], [-24, -118, -52, -132], [-49, -141], [0, -152, 49, -141], [52, -132], [24, -118, 20, -98]], PINK);
    for (let n = -4; n <= 4; n++) stroke(ctx, [[n * 4, -101], [n * 5, -122, n * 11, -137]], '#ff9fcb', 2.6);
    for (let n = -4; n <= 4; n++) { // (its lights take turns)
      const on = !lost && (Math.floor(t * 3) + n + 4) % 3 !== 2, cy = -141 + Math.abs(n) * 1.3;
      if (on) oval(ctx, n * 11.4, cy, 9, 9, '#fff09a88');
      oval(ctx, n * 11.4, cy, 4.8, 4.8, on ? '#fff6b0' : '#8a5b7c', true);
    }
    for (const s of [-1, 1]) { // (so sleepy)
      oval(ctx, s * 18, -60, 4, 2.6, ROSE);
      if (lost) { stroke(ctx, [[s * 10 - 6, -74], [s * 10, -69, s * 10 + 6, -74]], PROP, 2.8); continue; }
      const lid = glad ? -80 : -75;
      oval(ctx, s * 10, -75, 8.5, 9, '#fff', true); eye(ctx, s * 10 + 2, -72, 3.4);
      ctx.save(); ctx.beginPath(); ctx.rect(s * 10 - 11, -87, 22, lid + 87); ctx.clip(); oval(ctx, s * 10, -75, 8.5, 9, FRESH, true); ctx.restore();
      stroke(ctx, [[s * 10 - 8, lid], [s * 10 + 8, lid]], PROP, 2.2);
    }
    if (lost) { oval(ctx, 0, -55, 3.6, 3, '#7a2734', true); words(ctx, 'z z', 34, -106, 15, '#fff', { outline: PROP, weight: 950 }); }
    else if (glad) stroke(ctx, [[-8, -58], [0, -49, 8, -58]], PROP, 3);
    else oval(ctx, 0, -53, 7, 6 + 3 * Math.sin(t * 2.2), '#7a2734', true); // (yawning)
    ctx.restore();
  },
};
export const gardens = { width: TILE, paint, props, villains };
