// 🚇 An underground station: platform screen doors with a train behind them, coloured lines on the map, escalators full of
// commuters, backpacks through the air, a very polite robot and the last train home.
import { block, box, dice, eye, fade, oval, pile, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

const GREEN = '#17a35b', RED = '#e2382e', YELLOW = '#ffc629', STEEL = '#c3d0d9', DARK = '#33475a', LINES = [GREEN, RED, YELLOW];
const COATS = ['#4a7fb5', '#e0705f', '#5d9e83', '#8d78b8', '#e0a53c', '#5b6b7c'];

function commuter(ctx, x, y, size, roll) {
  const coat = COATS[Math.floor(roll(0, 6))], hair = ['#3b2f3a', '#5c4336', '#8f8a94'][Math.floor(roll(0, 3))];
  round(ctx, x - 7 * size, y - 24 * size, 6 * size, 24 * size, 2, DARK, false); round(ctx, x + size, y - 24 * size, 6 * size, 24 * size, 2, DARK, false);
  round(ctx, x - 10 * size, y - 54 * size, 20 * size, 34 * size, 6 * size, coat, false);
  oval(ctx, x, y - 64 * size, 9 * size, 10 * size, hair);
  oval(ctx, x + 2 * size, y - 62 * size, 6.5 * size, 7.5 * size, '#eab389');
  if (roll() < .5) round(ctx, x + 8 * size, y - 46 * size, 5 * size, 9 * size, 1, '#263442', false); // (looking at a phone, of course)
}
/** The line map over the doors, with made-up stations. */
function lineMap(ctx, x, w, color, name) {
  box(ctx, x, 142, w, 62, '#f8fbfc'); box(ctx, x, 200, w, 6, STEEL); box(ctx, x, 142, w, 9, color);
  const board = x + w / 2;
  for (const [from, to] of [[x + 24, board - 124], [board + 124, x + w - 24]]) {
    box(ctx, from, 172, to - from, 7, color);
    for (let n = 0; n < 4; n++) { const at = from + 10 + n * (to - from - 20) / 3; oval(ctx, at, 175.5, 8, 8, color); oval(ctx, at, 175.5, 4.5, 4.5, '#fff'); }
  }
  round(ctx, board - 108, 157, 216, 38, 7, DARK, false);
  oval(ctx, board - 88, 176, 10, 10, color);
  words(ctx, name, board + 10, 183, 20, '#fff', { most: 168, weight: 900 });
}
/** Glass doors along the platform; behind them the dark tunnel, or a train that has just come in. */
function doors(ctx, x, bays, color, name, train, roll) {
  const w = bays * 124;
  box(ctx, x, 204, w, 272, '#4d6273');
  if (train) {
    round(ctx, x + 6, 226, w - 12, 240, 16, '#f5f9fa', false);
    box(ctx, x + 6, 396, w - 12, 15, color); box(ctx, x + 6, 415, w - 12, 5, DARK); box(ctx, x + 6, 446, w - 12, 20, '#8b9ca9');
    for (let n = 0; n < bays; n++) {
      const at = x + 16 + n * 124;
      round(ctx, at, 254, 92, 116, 9, '#fff0bd', false);
      ctx.save();
      ctx.beginPath(); ctx.rect(at, 254, 92, 116); ctx.clip();
      box(ctx, at, 268, 92, 3, '#a9b8c2');
      for (let k = 0; k < 3; k++) { commuter(ctx, at + 17 + k * 29 + roll(-3, 3), 416, 1.4, roll); box(ctx, at + 24 + k * 26, 270, 2, 14, '#7f909d'); oval(ctx, at + 25 + k * 26, 287, 4.5, 5, LINES[k]); }
      ctx.restore();
    }
  } else {
    for (let n = 0; n < 4; n++) box(ctx, x, 236 + n * 52, w, 3, '#5f7687');
    for (let n = 0; n < bays; n++) { round(ctx, x + 32 + n * 124, 278, 60, 13, 6, '#ffefb0', false); box(ctx, x + 60 + n * 124, 204, 4, 74, '#3d5161'); }
    box(ctx, x, 440, w, 8, '#91a3b0'); box(ctx, x, 456, w, 20, '#3d5161');
  }
  for (let n = 0; n < bays; n++) {
    const at = x + n * 124;
    shape(ctx, [[at + 30, 210], [at + 54, 210], [at + 24, 470], [at + 10, 470], [at + 10, 390]], '#ffffff30', false);
    box(ctx, at, 204, 11, 274, STEEL); box(ctx, at + 8, 204, 3, 274, '#93a5b2');
    if (n % 2) { // (doors that open)
      box(ctx, at + 65, 206, 4, 270, '#eef4f7'); box(ctx, at + 11, 206, 113, 6, '#eef4f7');
      for (const side of [-1, 1]) shape(ctx, [[at + 67 + side * 12, 424], [at + 67 + side * 24, 434], [at + 67 + side * 12, 444]], '#fff', false);
      round(ctx, at + 50, 208, 34, 12, 5, DARK, false);
      oval(ctx, at + 60, 214, 4, 4, train ? GREEN : '#5c7467'); oval(ctx, at + 74, 214, 4, 4, train ? '#74605f' : RED);
    } else box(ctx, at + 11, 446, 113, 30, '#e3ebf0');
  }
  box(ctx, x + w, 204, 11, 274, STEEL);
  lineMap(ctx, x, w + 11, color, name);
}
function pillar(ctx, x, color, letter) {
  fade(ctx, x, 92, 46, 392, '#fbfdfe', '#e3ebf0'); box(ctx, x + 36, 92, 10, 392, '#c9d5dd');
  box(ctx, x - 5, 92, 56, 12, STEEL); box(ctx, x, 262, 46, 58, color);
  words(ctx, letter, x + 22, 303, 34, '#fff', { weight: 950 });
  box(ctx, x - 3, 466, 52, 18, '#93a5b2');
}
/** One escalator, from low left to high right. */
function escalator(ctx, x, color, roll) {
  const at = t => [x + 40 + t * 280, 470 - t * 290];
  shape(ctx, [[x, 482], [x, 452], [x + 40, 452], [x + 320, 162], [x + 390, 162], [x + 390, 196], [x + 345, 196], [x + 72, 482]], '#eef4f7', false);
  for (let n = 0; n < 17; n++) { const [a, b] = at((n + .5) / 17); shape(ctx, [[a - 12, b + 4], [a + 6, b + 4], [a + 6, b - 14], [a + 20, b - 14], [a + 20, b + 8], [a - 12, b + 40]], n % 2 ? '#8b9ca9' : '#7a8c9a', false); }
  for (let n = 0; n < 5; n++) { const [a, b] = at(.1 + n * .19); commuter(ctx, a, b - 2, .92, roll); }
  shape(ctx, [[x + 20, 482], [x + 40, 460], [x + 325, 168], [x + 390, 168], [x + 390, 214], [x + 350, 214], [x + 88, 482]], '#bcd6e2b8', false);
  stroke(ctx, [[x + 8, 470], [x + 8, 446, x + 42, 442], [x + 322, 154], [x + 390, 154]], color, 10);
  stroke(ctx, [[x + 84, 482], [x + 352, 210], [x + 390, 210]], '#93a5b2', 8);
}
function paint(ctx, width, height, bleed) {
  const roll = dice(101);
  fade(ctx, 0, -bleed, width, bleed + 142, '#a9bac6', '#c6d3dc', '#e7eef2');
  for (let x = 0; x < width; x += 160) { box(ctx, x, -bleed, 3, bleed + 142, '#b4c3cd'); round(ctx, x + 14, 40, 136, 23, 11, '#ffffff66', false); round(ctx, x + 26, 46, 112, 11, 5, '#fff', false); }
  for (let y = 6; y > -bleed; y -= 74) box(ctx, 0, y, width, 3, '#b4c3cd');
  LINES.forEach((color, n) => box(ctx, 0, 104 + n * 9, width, 6, color)); // (three lines run through the whole station)
  box(ctx, 0, 138, width, 346, '#dce6ec');
  for (let x = 0; x < width; x += 64) for (let y = 142; y < 480; y += 48) box(ctx, x, y, 62, 46, '#e8eff3');
  doors(ctx, 60, 5, GREEN, 'MAKAN CENTRAL', true, roll);
  escalator(ctx, 760, '#2f3e4c', roll);
  round(ctx, 776, 176, 176, 92, 8, DARK, false); // (when is the next one?)
  words(ctx, 'NEXT TRAIN', 864, 202, 17, '#ffd45e', { most: 150 }); words(ctx, '1 min', 864, 231, 25, '#fff', { weight: 900 }); words(ctx, 'and 1 min again', 864, 254, 14, '#9fd8b5', { most: 156 });
  doors(ctx, 1200, 5, RED, 'ALAMAK AVENUE', false, roll);
  pillar(ctx, 1146, RED, 'B'); pillar(ctx, 1862, YELLOW, 'A');
  fade(ctx, 0, 482, width, 126, '#e9f0f4', '#c5d2db');
  for (let row = 0, y = 502; y < 608; row++) {
    const tall = 18 + row * 6;
    box(ctx, 0, y, width, 2, '#b3c2cc');
    for (let x = row % 2 * 48; x < width; x += 96) box(ctx, x, y, 2, tall, '#b3c2cc');
    y += tall;
  }
  box(ctx, 0, 482, width, 16, YELLOW); // (stand behind the yellow line)
  for (let x = 6; x < width; x += 16) { oval(ctx, x, 487, 2.6, 1.8, '#d79a14'); oval(ctx, x + 8, 493, 2.6, 1.8, '#d79a14'); }
  for (let n = 0; n < 12; n++) shape(ctx, [[70 + n * 160, 514], [110 + n * 160, 514], [90 + n * 160, 596], [40 + n * 160, 596]], '#ffffff55', false);
  for (const x of [330, 1500]) for (const side of [-1, 1]) shape(ctx, [[x + side * 14, 530], [x + side * 48, 547], [x + side * 14, 564]], GREEN, false);
  wash(ctx, width, height, bleed, { veil: 'rgba(236,243,247,.42)', floor: '#8fa3b1', edge: '#465a69' });
}

/** Somebody's backpack. */
const missile = (ctx, x, y, angle, lingering, size = 9) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle * .6); ctx.scale(size / 11, size / 11);
  if (lingering) oval(ctx, 0, 0, 17, 17, '#ffffffcc');
  ctx.lineWidth = 2; ctx.strokeStyle = lingering ? '#be1431' : PROP;
  stroke(ctx, [[-4, -10], [0, -17, 4, -10]], PROP, 3);
  round(ctx, -10, -11, 20, 23, [9, 9, 4, 4], '#ff8a3c');
  round(ctx, -7, 1, 14, 9, 3, '#ffd45e'); box(ctx, -5, -4, 10, 2, '#a84a1c'); box(ctx, -1, 3, 2, 4, '#a84a1c');
  ctx.restore();
};
const BAGS = ['#3f7fc4', '#e2574a', '#ffc629', '#2fa06a', '#8d6fc0'];
const props = {
  mount: '#dfe8ee',
  missile,
  thrower(ctx, x, y) { // (a commuter with headphones, very late)
    ctx.lineWidth = 2; ctx.strokeStyle = PROP;
    oval(ctx, x, y - 3, 15, 15, '#3b2f3a', true); oval(ctx, x, y, 12, 12.5, '#eab389', true);
    shape(ctx, [[x - 13, y - 3], [x - 12, y - 16, x, y - 16], [x + 12, y - 16, x + 13, y - 3], [x, y - 9]], '#3b2f3a', false);
    for (const s of [-1, 1]) round(ctx, x + s * 14 - 4, y - 5, 8, 12, 4, RED);
    eye(ctx, x - 4, y); eye(ctx, x + 5, y); oval(ctx, x, y + 7, 2.8, 2.8, '#7a2734');
  },
  fan(ctx, w, y, h, time) { // (the big tunnel fans, two in a box)
    block(ctx, 0, y, w, h, '#a9bcc9', 5);
    box(ctx, 5, y + 4, w - 10, 4, GREEN);
    const r = Math.min((w - 12) / 4, 17);
    for (const s of [-1, 1]) {
      const cx = w / 2 + s * (r + 1), cy = y + h / 2 + 3;
      oval(ctx, cx, cy, r, r, '#2f4353');
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 11 * s);
      for (let n = 0; n < 5; n++) { oval(ctx, r * .5, 0, r * .42, r * .2, '#e8f0f4'); ctx.rotate(Math.PI * .4); }
      ctx.restore();
      oval(ctx, cx, cy, 3, 3, YELLOW);
    }
    for (const a of [6, w - 6]) oval(ctx, a, y + h - 6, 1.7, 1.7, PROP);
  },
  lamp(ctx, w, y, h, time) { // (hand grips on their rail)
    const each = (w - 2) / 3, r = Math.min(each / 2 - 1.5, 10);
    for (let k = 0; k < 3; k++) {
      const x = 1 + each * (k + .5), sway = Math.sin(time * 4 + k * .5) * .8;
      block(ctx, x - 4, y + 4, 8, h - 2 * r, '#eef4f7', 1);
      ctx.beginPath(); ctx.ellipse(x + sway, y + h - r - 1, r - 2.8, r - 2.8, 0, 0, Math.PI * 2);
      ctx.lineWidth = 7.5; ctx.strokeStyle = PROP; ctx.stroke();
      ctx.lineWidth = 3.6; ctx.strokeStyle = LINES[k]; ctx.stroke();
    }
    block(ctx, 0, y, w, 9, '#eef4f7', 4);
  },
  sign(ctx, w, y, h) {
    block(ctx, 0, y, w, h, '#22313e', 5);
    box(ctx, 5, y + 5, w - 10, 4, YELLOW);
    words(ctx, 'MIND', w / 2, y + 21, 11.5, '#fff', { most: w - 14, weight: 900 });
    words(ctx, 'THE GAP', w / 2, y + 34, 13.5, '#ffd45e', { most: w - 12, weight: 950 });
  },
  table(ctx, w, top, pole, base) { // (a ticket gate: tap in, tap out)
    trestle(ctx, pole, base, '#93a8b6');
    block(ctx, 0, top.y, w, top.h, '#eef4f7', 5);
    box(ctx, 4, top.y + top.h - 6.5, w - 8, 3, GREEN);
    round(ctx, w - 25, top.y + 4, 18, 6, 2, '#2f4353', false);
    shape(ctx, [[9, top.y + 4], [17, top.y + 7], [9, top.y + 10]], GREEN, false); box(ctx, 4, top.y + 6, 6, 2, GREEN);
    if (pole.h > 34) { oval(ctx, pole.x + 6, pole.y + 14, 3, 3, GREEN); oval(ctx, pole.x + 6, pole.y + 24, 3, 3, RED); }
  },
  tray(ctx, w, y, h) { // (everybody's bags, one on top of another)
    pile(y, h, 36, (at, tall, n) => {
      const color = BAGS[(n * 2 + Math.round(w)) % 5];
      block(ctx, 0, at, w, tall, color, n % 3 === 1 ? 11 : 6);
      if (n % 3 === 0) { // (a suitcase)
        for (let k = 1; k < 5; k++) box(ctx, k * w / 5 - 1, at + 5, 2, tall - 10, '#00000026');
        round(ctx, w / 2 - 10, at + 5, 20, 5, 2, PROP, false);
        star(ctx, w * .76, at + tall * .62, 5, '#fff');
      } else if (n % 3 === 1) { // (a sports bag)
        box(ctx, w * .24, at + 2.5, 5, tall - 5, '#ffffffb0'); box(ctx, w * .7, at + 2.5, 5, tall - 5, '#ffffffb0');
        box(ctx, w * .36, at + 8, w * .28, 2.5, PROP);
      } else { // (a backpack, lying down)
        round(ctx, w * .5, at + 7, w * .4, tall - 14, 5, '#ffffff66', false);
        box(ctx, 8, at + tall * .3, w * .34, 2.5, PROP); box(ctx, 8, at + tall * .62, w * .34, 2.5, '#ffffffa0');
      }
    });
  },
  aunty: stander({ // (off to work, umbrella first)
    shirt: '#f4f8fa', pants: '#33475a', hair: '#3b2f3a', skin: '#eab389', handle: '#93a8b6', stool: '#c3d0d9',
    chest(ctx, cx, y, w, unit) {
      shape(ctx, [[cx - 3, y + 4 * unit], [cx + 3, y + 4 * unit], [cx + 5, y + 24 * unit], [cx, y + 30 * unit], [cx - 5, y + 24 * unit]], RED, false);
      round(ctx, cx + 7, y + 14 * unit, 8, 11 * unit, 1, GREEN, false);
    },
    hat(ctx, cx, y, w, unit) { for (const s of [-1, 1]) round(ctx, cx + s * (w / 2 - 3) - 3, y + 12 * unit, 6, 11 * unit, 3, YELLOW, false); box(ctx, cx - w / 2 + 4, y + 1, w - 8, 3, YELLOW); },
    tool(ctx, { x, y, w, h }) { // (pointing it at everyone, not on purpose)
      ctx.lineWidth = 2; ctx.strokeStyle = PROP;
      shape(ctx, [[x + w - 1, y + 1], [x + 1, y + 1, x + 1, y + h / 2], [x + 1, y + h - 1, x + w - 1, y + h - 1]], '#3f7fc4');
      stroke(ctx, [[x + 3, y + h / 2], [x + w - 2, y + h / 2]], '#bfe0ff', 1.6);
    },
  }),
  /** A train door that shuts from above; a platform pillar from below. */
  tower(ctx, x, y, w, h, side) {
    const left = x - w / 2;
    if (side === 'top') {
      block(ctx, left, y - 6, w, h + 6, '#e3ebf0', 5);
      const low = y + h;
      box(ctx, left + 2.5, low - 34, w - 5, 9, RED);
      for (let n = 0; n < 4; n++) box(ctx, left + 2.5 + n * (w - 5) / 4, low - 12, (w - 5) / 4, 9.5, n % 2 ? PROP : YELLOW);
      for (let at = low - 126; at > y - 90; at -= 118) { // (its windows)
        const from = Math.max(y, at), tall = at + 82 - from;
        if (tall < 16) continue;
        block(ctx, left + 7, from, w - 14, tall, '#7fb4cf', 6);
        if (tall > 40) shape(ctx, [[left + 13, from + tall - 10], [left + 24, from + 8], [left + 30, from + 8], [left + 19, from + tall - 10]], '#ffffff80', false);
      }
      return;
    }
    block(ctx, left + 3, y + 8, w - 6, h, '#eef4f7', 2); box(ctx, x + w / 2 - 12, y + 16, 6, h, '#c3d0d9');
    LINES.forEach((color, n) => box(ctx, left + 5.5, y + 30 + n * 11, w - 11, 8, color));
    for (let at = y + 84; at < y + h - 20; at += 52) shape(ctx, [[x - 10, at + 12], [x, at], [x + 10, at + 12], [x + 4, at + 12], [x + 4, at + 25], [x - 4, at + 25], [x - 4, at + 12]], GREEN, false);
    block(ctx, left, y, w, 17, '#93a8b6', 4);
  },
};

const villains = {
  robot(ctx, x, y, t, mood) { // (the station's helper: rolls after you, very politely)
    const bob = mood === 'chase' ? Math.sin(t * 11) * 2 : 0, lost = mood === 'lost';
    ctx.save(); ctx.translate(x, y); ctx.lineWidth = 2.6; ctx.strokeStyle = PROP;
    const c = 5 * Math.cos(t * 14), s = 5 * Math.sin(t * 14);
    for (const a of [-20, 0, 20]) { oval(ctx, a, -10, 9, 9, '#3a4c5b', true); stroke(ctx, [[a - c, -10 - s], [a + c, -10 + s]], '#c3d0d9', 2.4); }
    ctx.translate(0, bob);
    round(ctx, -34, -30, 68, 16, 6, '#93a8b6');
    shape(ctx, [[-31, -28], [-34, -80], [-30, -90, -18, -90], [18, -90], [30, -90, 34, -80], [31, -28]], '#f8fbfc');
    LINES.forEach((color, n) => box(ctx, -30, -46 + n * 5, 60, 4, color));
    round(ctx, -17, -80, 34, 25, 4, GREEN); // (an arrow on its belly: the way out)
    shape(ctx, [[-9, -70], [2, -70], [2, -75], [11, -67.5], [2, -60], [2, -65], [-9, -65]], '#fff', false);
    round(ctx, -7, -98, 14, 10, 2, '#93a8b6');
    ctx.save(); ctx.translate(0, -96); ctx.rotate(lost ? -.22 : Math.sin(t * 3) * .05);
    round(ctx, -7, -44, 14, 11, [6, 6, 1, 1], Math.sin(t * 9) >= 0 && !lost ? '#ff5a4d' : '#a82c27');
    round(ctx, -30, -36, 60, 38, 13, '#f8fbfc'); round(ctx, -24, -30, 48, 26, 8, '#1f3040', false);
    const glow = lost ? '#8fd3ff' : mood === 'glad' ? '#7df0a4' : '#ffd45e';
    for (const side of [-1, 1]) {
      if (mood === 'glad') { stroke(ctx, [[side * 11 - 5, -18], [side * 11, -25, side * 11 + 5, -18]], glow, 3); continue; }
      round(ctx, side * 11 - 4, -25, 8, 11, 3, glow, false);
      if (mood === 'chase' || mood === 'throw') stroke(ctx, [[side * 18, -28], [side * 6, -24]], '#1f3040', 4);
    }
    if (lost) oval(ctx, 0, -9, 4, 3, glow); else stroke(ctx, [[-7, -9], [0, mood === 'glad' ? -5 : -10, 7, -9]], glow, 2.4);
    ctx.restore();
    stroke(ctx, [[-31, -74], [-46, -62, -40, -46]], PROP, 10); stroke(ctx, [[-31, -74], [-46, -62, -40, -46]], '#c3d0d9', 5.5);
    ctx.translate(31, -74); ctx.rotate(lost ? 1.9 : .15 + Math.sin(t * 7) * .14); // (its paddle says no)
    stroke(ctx, [[0, 0], [10, -22]], PROP, 10); stroke(ctx, [[0, 0], [10, -22]], '#c3d0d9', 5.5);
    oval(ctx, 13, -34, 14, 14, RED, true); round(ctx, 4, -37, 18, 6, 2, '#fff', false);
    ctx.restore();
  },
  train(ctx, x, y, t, mood) { // (its nose is here, the rest of it is still in the tunnel)
    const chase = mood === 'chase', lost = mood === 'lost';
    ctx.save(); ctx.translate(x, y); ctx.lineWidth = 3; ctx.strokeStyle = PROP;
    const c = 6 * Math.cos(t * 16), s = 6 * Math.sin(t * 16);
    for (let a = 18; a > -420; a -= 46) { oval(ctx, a, -12, 11, 11, '#3a4c5b', true); stroke(ctx, [[a - c, -12 - s], [a + c, -12 + s]], '#c3d0d9', 2.6); }
    ctx.translate(0, chase ? Math.sin(t * 23) * 1.6 : 0);
    shape(ctx, [[-440, -16], [-440, -136], [6, -136], [40, -134, 47, -74], [52, -34, 46, -16]], '#f8fbfc');
    ctx.save(); ctx.clip();
    box(ctx, -440, -134.5, 500, 12, '#c3d0d9'); box(ctx, -440, -44, 500, 11, RED); box(ctx, -440, -31, 500, 5, YELLOW);
    for (let a = -96; a > -440; a -= 74) round(ctx, a, -110, 54, 48, 8, '#ffe9a6');
    ctx.restore();
    // (its windscreen is where its eyes are)
    shape(ctx, [[-34, -116], [6, -118], [32, -116, 38, -78], [-34, -78], [-40, -96, -34, -116]], '#1f3040');
    for (const [cx, r] of [[-15, 13], [17, 12]]) {
      oval(ctx, cx, -96, r, r + 1.5, '#fff', true);
      eye(ctx, cx + (lost ? 0 : 4), -94, lost ? 3 : 5);
      if (lost) round(ctx, cx - r - 1, -112, 2 * r + 2, 13, 4, '#93a8b6', false); // (sleepy)
      else shape(ctx, [[cx - r - 2, -113], [cx + r + 2, -113], [cx + r + 2, cx < 0 ? -100 : -109], [cx - r - 2, cx < 0 ? -109 : -100]], '#1f3040', false);
    }
    round(ctx, -26, -134, 50, 14, 4, '#1f3040', false); words(ctx, lost ? 'ZZZ' : 'HOME', -1, -123, 11, '#ffd45e', { weight: 950, most: 44 });
    const open = lost ? 3 : chase ? 12 + 6 * Math.abs(Math.sin(t * 7)) : 12;
    shape(ctx, [[-28, -66], [8, -60, 43, -67], [42, -60 + open], [8, -52 + open * 1.25, -24, -60 + open]], '#7a2734');
    if (!lost) for (let n = 0; n < 5; n++) shape(ctx, [[-22 + n * 12.5, -64], [-11 + n * 12.5, -64], [-16.5 + n * 12.5, -55]], '#fff', false);
    for (const a of [-20, 34]) { oval(ctx, a, -31, 10, 10, '#ffffff66'); oval(ctx, a, -31, 6.5, 6.5, lost ? '#d9c98f' : '#ffe27a', true); }
    ctx.restore();
  },
};
export const mrt = { width: TILE, paint, props, villains, dry: true };
