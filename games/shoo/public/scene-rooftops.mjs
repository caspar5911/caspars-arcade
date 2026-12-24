// 🌇 The roofs, high up in the blue hour: big clouds, a city full of lights far below, water tanks, antennas and washing in
// the wind, shuttlecocks from the badminton court next door, a gang of mynahs, and the king of the crows.
import { block, box, dice, eye, fade, oval, pile, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

const GOLD = '#ffcf4a', CORAL = '#ff7a5c', BRICK = '#c8563f', TEAL = '#1f9a94', NIGHT = '#2c2a44', BEAK = '#ffbe2e';
const SHIRTS = ['#ff8d74', '#fff3da', '#ffd667', '#7fd0c4', '#f7a9c0'];

function cloud(ctx, x, y, size, color, light) {
  const puffs = [[-78, 6, 46, 26], [-34, -16, 50, 40], [22, -30, 56, 50], [74, -4, 48, 32], [112, 10, 34, 18]];
  for (const [a, b, rx, ry] of puffs) oval(ctx, x + a * size, y + b * size, rx * size, ry * size, color);
  round(ctx, x - 122 * size, y + 2 * size, 266 * size, 28 * size, 14 * size, color, false);
  for (const [a, b, rx, ry] of puffs.slice(1, 4)) oval(ctx, x + (a - 7) * size, y + (b - 7) * size, rx * .72 * size, ry * .66 * size, light);
}
/** A tower far away, with some windows lit. */
function far(ctx, x, w, top, low, color, roll) {
  box(ctx, x, top, w, low - top, color);
  for (let y = top + 9; y < low - 8; y += 12) for (let a = x + 6; a < x + w - 8; a += 11) if (roll() < .42) box(ctx, a, y, 5, 6, roll() < .75 ? '#ffe39a' : '#ffc37a');
}
/** A water tank on legs. */
function tank(ctx, x, low, size, color) {
  for (const a of [-24, 0, 24]) box(ctx, x + a * size - 2, low - 42 * size, 4, 42 * size, '#3f5574');
  stroke(ctx, [[x - 24 * size, low - 36 * size], [x + 24 * size, low - 4 * size]], '#3f5574', 2.4);
  stroke(ctx, [[x + 24 * size, low - 36 * size], [x - 24 * size, low - 4 * size]], '#3f5574', 2.4);
  round(ctx, x - 34 * size, low - 98 * size, 68 * size, 58 * size, 6 * size, color, false);
  for (const a of [18, 36]) box(ctx, x - 34 * size, low - (98 - a) * size, 68 * size, 3 * size, '#ffffff55');
  shape(ctx, [[x - 38 * size, low - 96 * size], [x, low - 124 * size], [x + 38 * size, low - 96 * size]], '#54698a', false);
}
function aerial(ctx, x, low, tall) {
  box(ctx, x - 1.5, low - tall, 3, tall, '#3f5574');
  for (let n = 0; n < 4; n++) box(ctx, x - 20 + n * 4, low - tall + 6 + n * 9, 40 - n * 8, 2.4, '#3f5574');
}
function washing(ctx, x, w, low, roll) {
  for (const a of [x, x + w]) { box(ctx, a - 2.5, low - 74, 5, 74, '#4b5f7d'); box(ctx, a - 12, low - 72, 24, 4, '#4b5f7d'); }
  stroke(ctx, [[x, low - 70], [x + w / 2, low - 58, x + w, low - 70]], '#e8eefc', 2);
  const many = Math.floor((w - 16) / 30);
  for (let n = 0; n < many; n++) {
    const a = x + 13 + n * 30, t = (a + 11 - x) / w, y = low - 70 + 24 * t * (1 - t), color = SHIRTS[Math.floor(roll(0, 5))];
    ctx.save(); ctx.translate(a, y); ctx.transform(1, 0, -.22, 1, 0, 0); // (it's windy)
    if (n % 3 === 1) { box(ctx, 1, 0, 19, 9, color); box(ctx, 1, 9, 8, 21, color); box(ctx, 12, 9, 8, 21, color); }
    else if (n % 3 === 0) shape(ctx, [[-3, 3], [5, 0], [16, 0], [24, 3], [22, 12], [17, 10], [17, 31], [4, 31], [4, 10], [-1, 12]], color, false);
    else { box(ctx, 0, 0, 21, 27, color); box(ctx, 0, 20, 21, 3, '#ffffff99'); }
    ctx.restore();
  }
}
function paint(ctx, width, height, bleed) {
  const roll = dice(141);
  fade(ctx, 0, -bleed, width, bleed + 456, '#2f6fb8', '#5a9fdb', '#a8d4ec', '#fdecc0');
  for (let n = 0; n < 46; n++) oval(ctx, roll(0, width), roll(-bleed, 130), 1.5, 1.5, '#ffffffcc');
  shape(ctx, [[634, 64], [600, 72, 610, 102], [624, 132, 660, 114], [634, 112, 627, 94], [622, 76, 634, 64]], '#fff8dc', false); // (a thin moon)
  for (const [x, y, size] of [[190, 232, 1.15], [860, 186, 1.4], [1370, 250, 1.05], [1700, 150, .9], [470, 150, .62], [1130, 118, .6]]) cloud(ctx, x, y, size, '#c5dcf3', '#f6f3ee');
  // ---- the towers of the city, far away
  for (let x = 0; x < width; x += 48) far(ctx, x, 45, 348 + roll(-34, 34), 452, '#8fb2d4', roll);
  for (const [x, w, top] of [[70, 62, 272], [330, 52, 296], [560, 74, 262], [782, 50, 304], [1010, 66, 256], [1236, 56, 290], [1500, 78, 268], [1790, 58, 284]]) {
    far(ctx, x, w, top, 456, '#6d94bf', roll); box(ctx, x + w / 2 - 1.5, top - 26, 3, 26, '#6d94bf'); oval(ctx, x + w / 2, top - 27, 3.6, 3.6, CORAL);
  }
  // ---- the streets, far below
  fade(ctx, 0, 446, width, 164, '#5f8dae', '#3f6f95');
  for (let n = 0; n < 96; n++) {
    const row = n % 4, y = 456 + row * 25, x = Math.floor(n / 4) * 80 + row * 19, w = 44 + row * 7 + roll(-6, 8), h = 11 + row * 3;
    box(ctx, x, y + h, w, 8 + row * 2, '#39618a'); box(ctx, x, y, w, h, ['#e3a58c', '#8fc0b2', '#d8dcc8', '#a7b9d8', '#e8c98c'][Math.floor(roll(0, 5))]);
    for (let a = x + 4; a < x + w - 5; a += 9) if (roll() < .6) box(ctx, a, y + h + 2, 4, 4, '#ffe39a');
  }
  for (const y of [474, 500, 527]) for (let n = 0; n < 34; n++) { // (little cars)
    const x = n * 57 + roll(0, 34), color = n % 2 ? '#fff4c4' : '#ff8f78';
    oval(ctx, x, y, 2.4, 1.8, color); oval(ctx, x + 7, y, 2.4, 1.8, color);
  }
  for (let n = 0; n < 7; n++) oval(ctx, 130 + n * 280, 470 + n % 3 * 12, 120, 9, '#e9f3fb55'); // (clouds below you!)
  // ---- the roofs next door
  const roofs = [[0, 290, 526, '#7fa1bd'], [330, 250, 546, '#a88fa8'], [622, 330, 518, '#6f9fae'], [990, 270, 540, '#8d9cc4'], [1300, 320, 522, '#a89a98'], [1660, 250, 542, '#7fa1bd']];
  roofs.forEach(([x, w, top, color], n) => {
    box(ctx, x, top, w, 90, color); box(ctx, x, top - 7, w, 10, '#dfe6ee');
    for (let a = x + 16; a < x + w - 24; a += 36) box(ctx, a, top + 20, 19, 25, roll() < .6 ? '#ffe19a' : '#4d6b8c');
    if (n % 2 === 0) { tank(ctx, x + 58, top - 7, .92, ['#d98f6a', '#6fb7ae', '#e2b85e'][n / 2]); washing(ctx, x + 116, w - 162, top - 7, roll); aerial(ctx, x + w - 22, top - 7, 104); }
    else {
      aerial(ctx, x + 34, top - 7, 92); washing(ctx, x + 70, 112, top - 7, roll);
      round(ctx, x + w - 52, top - 37, 42, 30, 4, '#e6ecf0', false); oval(ctx, x + w - 31, top - 22, 11, 11, '#7f95ae'); oval(ctx, x + w - 31, top - 22, 3, 3, '#e6ecf0');
    }
  });
  wash(ctx, width, height, bleed, { veil: 'rgba(214,232,248,.4)', floor: '#6f87a6', edge: '#33496b' });
}

/** A shuttlecock, cork first. */
const missile = (ctx, x, y, angle, lingering, size = 9) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle * .6); ctx.scale(size / 11, size / 11);
  if (lingering) oval(ctx, 0, 0, 18, 15, '#ffffffcc');
  ctx.lineWidth = 2; ctx.strokeStyle = lingering ? '#be1431' : PROP;
  shape(ctx, [[5, -5], [-13, -11], [-10, -5.5], [-14, 0], [-10, 5.5], [-13, 11], [5, 5]], '#fff');
  for (const a of [-1, 0, 1]) stroke(ctx, [[4, a * 3], [-9, a * 7]], '#9fb4cc', 1.4);
  stroke(ctx, [[-4, -7], [-4, 7]], CORAL, 2);
  shape(ctx, [[5, -6], [14, -6, 14, 0], [14, 6, 5, 6]], '#f0d2a0');
  ctx.restore();
};
/** A mynah's head, about `r` big, looking right, in sunglasses. */
function mynahHead(ctx, x, y, r, mood = 'chase', shades = CORAL) {
  const lost = mood === 'lost', open = mood === 'throw' || mood === 'chase' ? 3 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(r / 14, r / 14); ctx.lineWidth = 2.4; ctx.strokeStyle = PROP;
  shape(ctx, [[-6, -11], [-11, -20], [-1, -15], [1, -23], [6, -12]], NIGHT);
  shape(ctx, [[9, 1], [15, 4 + open, 21, 5 + open], [14, 10 + open, 7, 8]], '#e89a1c');
  shape(ctx, [[8, -5], [19, -5, 25, 2], [16, 5, 8, 4]], BEAK);
  oval(ctx, 0, 0, 14, 13.5, NIGHT, true);
  shape(ctx, [[-9, -3], [0, -8, 9, -3], [8, 7, -2, 6], [-8, 4, -9, -3]], BEAK, false);
  if (lost) { oval(ctx, 3, -4, 4, 4.4, '#fff', true); eye(ctx, 4, -4, 1.4); }
  ctx.translate(0, lost ? 7 : 0); ctx.rotate(lost ? .3 : 0); // (the glasses slip when it goes wrong)
  stroke(ctx, [[-13, -4], [-2, -3]], shades, 3);
  round(ctx, -4, -7, 9, 8, 3, '#1c1b2c'); round(ctx, 6, -7, 7, 8, 3, '#1c1b2c');
  stroke(ctx, [[-4, -7.5], [13, -7.5]], shades, 3); stroke(ctx, [[-1.5, -1.5], [1.5, -5]], '#fff', 1.4);
  ctx.restore();
}

const props = {
  mount: '#b8c4d2',
  missile,
  thrower(ctx, x, y) { mynahHead(ctx, x, y, 13, 'throw', '#ff5f9a'); },
  fan(ctx, w, y, h, time) { // (a roof ventilator: a shiny ball that never stops turning)
    const cx = w / 2, ball = h - 12, cy = y + 7 + ball / 2;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.4;
    block(ctx, w * .2, y, w * .6, 9, '#8fa3ba', 3);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, cy, cx - 1.3, ball / 2, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f0f4f8'; ctx.fill(); ctx.clip();
    for (let n = 0; n < 9; n++) {
      const a = ((n / 9 + time * .4) % 1) * 2 - 1, to = Math.sin(a * Math.PI / 2) * (cx + 3);
      stroke(ctx, [[cx + to * .3, y + 6], [cx + to * 1.3, cy, cx + to * .3, y + 8 + ball]], n % 3 ? '#8195ad' : CORAL, n % 3 ? 3 : 5);
    }
    oval(ctx, cx - w * .2, y + 15, w * .13, 4, '#ffffffcc');
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(cx, cy, cx - 1.3, ball / 2, 0, 0, Math.PI * 2); ctx.stroke();
    block(ctx, w * .12, y + h - 8, w * .76, 8, GOLD, 3);
  },
  lamp(ctx, w, y, h, time) { // (the window cleaner's bucket, full of foam)
    const many = Math.round(w / 13);
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    for (let n = 0; n < many; n++) oval(ctx, 8 + n * (w - 16) / (many - 1), y + 7.5, 6.8, 6.3, '#fff', true);
    shape(ctx, [[1.3, y + 9], [w - 1.3, y + 9], [w - 6, y + h - 1.2], [6, y + h - 1.2]], '#ffb43c');
    box(ctx, 4, y + 12, w - 8, 3, '#ffe09a');
    words(ctx, 'SOAP', w / 2, y + 25, 9.5, PROP, { most: w - 20, weight: 950 });
    for (const [a, b] of [[.18, 0], [.44, 2], [.8, 4]]) oval(ctx, w * a, y + 6 + Math.sin(time * 3 + b) * 1.2, 2.4, 2.4, '#a9dcf2');
  },
  sign(ctx, w, y, h, time) { // (a neon sign)
    block(ctx, 0, y, w, h, '#2a2350', 6);
    ctx.lineWidth = 2; ctx.strokeStyle = '#ff6fa8'; round(ctx, 5, y + 5, w - 10, h - 10, 5, '#372d66');
    words(ctx, 'MIND YOUR', w / 2, y + 17, 9, '#8ff2e6', { most: w - 18, weight: 900 });
    words(ctx, 'HEAD', w / 2, y + 31, 14.5, Math.sin(time * 5) > -.8 ? '#ffe27a' : '#b09a5c', { most: w - 18, weight: 950 });
  },
  table(ctx, w, top, pole, base) { // (a solar panel)
    const wide = (w - 8) / 5;
    trestle(ctx, pole, base, '#e8edf2');
    block(ctx, 0, top.y, w, top.h, '#fff3da', 3);
    for (let n = 0; n < 5; n++) {
      const a = 4.5 + n * wide;
      box(ctx, a, top.y + 4, wide - 1.6, 4, '#4a7fd6'); box(ctx, a, top.y + 9, wide - 1.6, 4, '#2f5fb4');
      stroke(ctx, [[a + 1.5, top.y + 11], [a + 5.5, top.y + 6]], '#b8d4ff', 1.3);
    }
    if (pole.h > 40) box(ctx, pole.x + 2.5, pole.y + 14, pole.w - 5, 7, CORAL);
  },
  tray(ctx, w, y, h, time = 0) { // (a brick chimney, or aircon units up to the sky)
    if (Math.round(w) % 2) {
      block(ctx, 0, y, w, h, BRICK, 3);
      for (let at = y + 18, n = 0; at < y + h - 5; at += 11, n++) {
        box(ctx, 3, at, w - 6, 1.6, '#f0b79a');
        for (let a = n % 2 ? 9 : 18; a < w - 5; a += 18) box(ctx, a, at, 1.6, Math.min(11, y + h - 3 - at), '#f0b79a');
      }
      block(ctx, 0, y, w, 15, '#f4e3c8', 3); box(ctx, 5, y + 9, w - 10, 2.4, '#c9ac86');
      return;
    }
    pile(y, h, 46, (at, tall, n) => {
      block(ctx, 0, at, w, tall, n % 2 ? '#dfe8ee' : '#f6f4ea', 5);
      const r = Math.min(tall / 2 - 6, 17), cx = 7 + r, cy = at + tall / 2;
      oval(ctx, cx, cy, r, r, '#5f7690');
      for (let k = 0; k < 4; k++) { const a = time * 6 + n + k * Math.PI / 2; stroke(ctx, [[cx, cy], [cx + Math.cos(a) * r * .72, cy + Math.sin(a) * r * .72]], '#c6d6e4', 4.5); }
      oval(ctx, cx, cy, 3, 3, CORAL);
      for (let k = 0; k < 4; k++) box(ctx, cx + r + 5, cy - 11 + k * 6, w - cx - r - 11, 2.6, '#9fb0c0');
      if (n % 3 === 1) oval(ctx, w - 10, at + tall - 8, 2.6, 2.6, '#54c46a');
    });
  },
  aunty: stander({ // (the window cleaner, never afraid of heights)
    shirt: '#ff9b3d', pants: '#35588a', apron: '#ffe27a', hair: '#3a2f38', skin: '#c98a5e', handle: '#dfe6ee', stool: '#8795ab',
    chest(ctx, cx, y, w, unit) { box(ctx, cx - w * .27, y + 20 * unit, w * .54, 4 * unit, '#fff'); },
    hat(ctx, cx, y, w, unit) {
      round(ctx, cx - w * .36, y + 1, w * .72, 9 * unit, [8, 8, 0, 0], GOLD, false); round(ctx, cx - w / 2 + 1, y + 8 * unit, w - 2, 4 * unit, 2, '#e8912c', false);
      box(ctx, cx - 2, y + 2, 4, 7 * unit, '#fff3da');
    },
    tool(ctx, { x, y, w, h }) { // (the squeegee)
      block(ctx, x, y, w, h, TEAL, 2); box(ctx, x + 2.5, y + h - 5.5, w - 5, 3, '#c8f4ff'); box(ctx, x + 3, y + 3, w - 6, 2, '#8fe0d6');
    },
  }),
  /** A crane's hook from above, an antenna mast from below. */
  tower(ctx, x, y, w, h, side) {
    const left = x - w / 2;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    if (side === 'top') {
      const low = y + h, body = low - 78;
      for (const a of [-11, 11]) { box(ctx, x + a - 2.6, y - 6, 5.2, body - y + 10, PROP); box(ctx, x + a - 1.2, y - 6, 2.4, body - y + 10, '#dfe6ee'); }
      for (let at = body - 12; at > y; at -= 30) block(ctx, x - 15, at, 30, 8, CORAL, 2);
      block(ctx, left, body, w, 34, GOLD, 5);
      ctx.save(); ctx.beginPath(); ctx.rect(left + 3, body + 22, w - 6, 9); ctx.clip();
      for (let a = left - 6; a < left + w; a += 15) shape(ctx, [[a, body + 31], [a + 8, body + 22], [a + 15, body + 22], [a + 7, body + 31]], PROP, false);
      ctx.restore();
      eye(ctx, x - 7, body + 11, 2.4); eye(ctx, x + 7, body + 11, 2.4); // (he likes his work)
      stroke(ctx, [[x - 4, body + 16], [x, body + 19, x + 4, body + 16]], PROP, 1.8);
      const hook = [[x, body + 36], [x, low - 32], [x + 17, low - 27, x + 15, low - 15], [x + 10, low - 5, x - 1, low - 6], [x - 14, low - 7, x - 15, low - 19]];
      stroke(ctx, hook, PROP, 12); stroke(ctx, hook, '#dfe6ee', 7);
      return;
    }
    oval(ctx, x, y + 9, 9, 8, '#ff5a4c', true); oval(ctx, x - 3, y + 6, 2.6, 2.2, '#ffd2c4');
    for (let at = y + 17, n = 0; at < y + h; at += 30, n++) {
      const wide = Math.min(w - 4, 14 + n * 5), next = Math.min(w - 4, wide + 5);
      shape(ctx, [[x - wide / 2, at], [x + wide / 2, at], [x + next / 2, at + 30], [x - next / 2, at + 30]], n % 2 ? '#fff' : '#f0503f');
      stroke(ctx, [[x - wide / 2 + 3, at + 3], [x + next / 2 - 3, at + 27]], n % 2 ? '#b9c6d6' : '#ffb3a4', 2.4);
    }
    for (const [s, at] of [[-1, 34], [1, 62]]) { // (dishes, for the football)
      oval(ctx, x + s * 13, y + at, 8, 11, '#fff', true); oval(ctx, x + s * 13, y + at, 4.5, 7, '#a9bfd6'); oval(ctx, x + s * 15, y + at, 2, 2, CORAL);
    }
  },
};

/** A whole mynah with its feet at (x, 0). */
function mynah(ctx, x, size, t, mood, n) {
  const chase = mood === 'chase', lost = mood === 'lost', step = chase ? t * 13 + n * 2 : 0;
  ctx.save(); ctx.translate(x, chase ? -Math.abs(Math.sin(step)) * 5 : 0); ctx.scale(size, size); ctx.lineWidth = 2.4; ctx.strokeStyle = PROP;
  for (const s of [-1, 1]) {
    const go = chase ? Math.sin(step + (s > 0 ? Math.PI : 0)) * 7 : 0;
    stroke(ctx, [[s * 5, -16], [s * 5 + go, -2]], '#e89a1c', 3.6); stroke(ctx, [[s * 5 + go - 3, -1.5], [s * 5 + go + 7, -1.5]], '#e89a1c', 3.4);
  }
  shape(ctx, [[-10, -30], [-32, -22], [-29, -13], [-8, -16]], NIGHT); stroke(ctx, [[-29, -15], [-22, -16]], '#fff', 3.4);
  oval(ctx, 0, -28, 16, 17, '#76503f', true); oval(ctx, 5, -23, 9, 11, '#e9d5bd');
  ctx.save(); ctx.translate(-6, -36); ctx.rotate(lost ? .9 : chase ? Math.sin(t * 9 + n) * .5 : .1);
  shape(ctx, [[0, -3], [-14, 4, -14, 21], [2, 20, 6, 4]], '#4f362f'); stroke(ctx, [[-9, 13], [0, 14]], '#fff', 4);
  ctx.restore();
  mynahHead(ctx, 3, -52, 14, mood, ['#ff5f9a', GOLD, '#59d6c8'][n]);
  ctx.restore();
}
const villains = {
  mynahs(ctx, x, y, t, mood) { // (the cool one, the boss, and the small loud one with the racket)
    ctx.save(); ctx.translate(x + 9, y);
    mynah(ctx, -25, 1, t, mood, 1);
    if (mood !== 'lost') {
      ctx.save(); ctx.translate(38, -30); ctx.rotate(.28 + (mood === 'chase' ? Math.sin(t * 9) * .16 : 0));
      ctx.lineWidth = 2.4; ctx.strokeStyle = PROP;
      stroke(ctx, [[0, 0], [0, -34]], PROP, 6); stroke(ctx, [[0, 0], [0, -34]], CORAL, 3);
      oval(ctx, 0, -48, 12, 15, '#ffffffc0', true);
      for (const a of [-5, 0, 5]) { stroke(ctx, [[a, -59], [a, -37]], '#7f95ae', 1); stroke(ctx, [[-9, -48 + a], [9, -48 + a]], '#7f95ae', 1); }
      ctx.restore();
    }
    mynah(ctx, 6, 1.4, t, mood, 0); mynah(ctx, 42, .72, t, mood, 2);
    ctx.restore();
  },
  kingcrow(ctx, x, y, t, mood) { // (very big, very royal, very small legs)
    const chase = mood === 'chase', lost = mood === 'lost', step = chase ? t * 11 : 0, INKY = '#38365a', SHINE = '#6464a0';
    ctx.save(); ctx.translate(x + 9, y); ctx.lineWidth = 2.8; ctx.strokeStyle = PROP;
    for (const s of [-1, 1]) {
      const go = chase ? Math.sin(step + (s > 0 ? Math.PI : 0)) * 7 : 0;
      stroke(ctx, [[s * 11, -16], [s * 11 + go, -3]], PROP, 7); stroke(ctx, [[s * 11, -16], [s * 11 + go, -3]], '#f59a2f', 4);
      for (const a of [-6, 1, 8]) stroke(ctx, [[s * 11 + go, -4], [s * 11 + go + a, -1.5]], '#f59a2f', 4);
    }
    ctx.translate(0, chase ? -Math.abs(Math.sin(step)) * 3 : 0); ctx.rotate(lost ? -.08 : Math.sin(step) * .03);
    const blow = Math.sin(t * 6) * 5; // (the royal cape)
    shape(ctx, [[-8, -78], [-42, -66, -50 - blow, -14], [-36, -8 + blow / 2, -22, -12], [-6, -8, 10, -14]], '#d8344a');
    for (let n = 0; n < 5; n++) oval(ctx, -47 - blow + n * 13, -13 + n % 2 * 2, 7, 5, '#fff', true);
    oval(ctx, 2, -46, 35, 35, INKY, true);
    for (let row = 0; row < 3; row++) for (let n = -1; n <= 1; n++) { const a = 10 + n * 12, b = -46 + row * 12; stroke(ctx, [[a - 5, b], [a, b + 6, a + 5, b]], SHINE, 2.6); }
    ctx.save(); ctx.translate(-8, -62); ctx.rotate(lost ? 1.1 : chase ? .3 + Math.sin(t * 8) * .5 : -.1);
    shape(ctx, [[4, -6], [-22, 0, -30, 34], [-22, 30], [-19, 41], [-11, 33], [-5, 42], [0, 31], [10, 14, 4, -6]], '#2b2946'); stroke(ctx, [[-4, 6], [-16, 12, -20, 24]], SHINE, 2.6);
    ctx.restore();
    ctx.translate(8, -92); // (his head, on a very fine collar)
    for (let n = -3; n <= 3; n++) oval(ctx, n * 7.5, 23 - Math.abs(n) * 1.8, 6, 5, '#fff', true);
    oval(ctx, 0, 0, 26, 23, INKY, true);
    const open = chase ? 4 + 5 * Math.abs(Math.sin(t * 6)) : lost ? 7 : 2;
    shape(ctx, [[13, 5], [24, 9 + open, 34, 8 + open], [24, 17 + open, 10, 13]], '#c9821c');
    shape(ctx, [[12, -7], [34, -8, 43, 8], [28, 8, 12, 7]], BEAK);
    for (const s of [-1, 1]) {
      const a = 2 + s * 9;
      oval(ctx, a, -5, 8, 8.5, '#fff', true); eye(ctx, a + 2, -4, lost ? 1.6 : 3.2, '#c22438');
      if (!lost) stroke(ctx, [[a - 7, s < 0 ? -15 : -8], [a + 7, s < 0 ? -8 : -15]], PROP, 4);
    }
    // (when he loses the crown, everybody sees why he wears one)
    if (lost) { oval(ctx, -2, -21, 14, 5, '#f3b8a8', true); for (const a of [-5, 0, 5]) stroke(ctx, [[a - 2, -25], [a * 1.5 - 2, -33]], INKY, 2.2); }
    ctx.translate(lost ? -30 : -2, lost ? 2 : -20); ctx.rotate(lost ? -1.1 : -.08 + Math.sin(t * 5) * .04);
    shape(ctx, [[-18, 2], [-22, -22], [-10, -11], [0, -30], [10, -11], [22, -22], [18, 2], [0, 6, -18, 2]], GOLD);
    for (const [a, b, color] of [[-22, -22, '#ff5f7a'], [0, -30, '#59d6c8'], [22, -22, '#ff5f7a']]) oval(ctx, a, b, 4, 4, color, true);
    star(ctx, 0, -7, 6, '#fff7d0');
    ctx.restore();
  },
};
export const rooftops = { width: TILE, paint, props, villains, dry: true };
