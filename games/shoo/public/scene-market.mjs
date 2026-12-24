// 🐟 The wet market: white tiles and puddles, red lampshades, crates of greens, ice boxes, and fish that fly.
import { block, box, dice, eye, fade, oval, pile, PROP, round, shape, stander, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

function fish(ctx, color, light, size = 1) { // (12 by 6 around the middle, nose to the right)
  ctx.save();
  ctx.scale(size, size);
  shape(ctx, [[-7, 0], [-14, -6], [-11, 0], [-14, 6]], color);
  shape(ctx, [[12, 0], [6, -8, -4, -6], [-9, -1], [-9, 1], [-4, 6], [6, 8, 12, 0]], color);
  ctx.beginPath(); ctx.ellipse(1, 2.4, 7, 2.6, 0, 0, Math.PI * 2); ctx.fillStyle = light; ctx.fill();
  oval(ctx, 7, -1.6, 1.8, 1.8, '#fff');
  oval(ctx, 7.6, -1.6, .9, .9, PROP);
  ctx.restore();
}

const STALLS = [
  ['FISH', '#2f7fb5', (ctx, x, y) => { for (let n = 0; n < 6; n++) { ctx.save(); ctx.translate(x + 26 + n * 38, y - 8 - n % 2 * 9); ctx.strokeStyle = '#6d8796'; ctx.lineWidth = 1.5; fish(ctx, ['#8fb6c9', '#d98f86', '#a9bcc4'][n % 3], '#e8f1f3', 1.35); ctx.restore(); } }],
  ['VEGETABLES', '#4c9350', (ctx, x, y, roll) => { for (let n = 0; n < 24; n++) oval(ctx, x + 14 + n * 9.6, y - 6 - n % 3 * 7, 10, 9, ['#6cae57', '#8cc46c', '#e8785a', '#f0b84a', '#7b4f96'][Math.floor(roll() * 5)]); }],
  ['EGGS', '#d98a35', (ctx, x, y) => { for (let row = 0; row < 3; row++) for (let n = 0; n < 15 - row; n++) oval(ctx, x + 16 + row * 7 + n * 15, y - 6 - row * 12, 7, 8.5, n % 4 === row ? '#d9a679' : '#f3d9b8'); }],
  ['FLOWERS', '#c2588f', (ctx, x, y, roll) => { for (let n = 0; n < 9; n++) { const at = x + 20 + n * 26; shape(ctx, [[at - 9, y - 22], [at + 9, y - 22], [at + 6, y], [at - 6, y]], '#8fa6b2', false); for (let k = 0; k < 5; k++) oval(ctx, at - 11 + k * 5.5, y - 30 - k % 2 * 9, 7, 7, ['#f08cb0', '#ffd45e', '#fff', '#b08ce0', '#f2705e'][Math.floor(roll() * 5)]); } }],
];
function stall(ctx, x, which, roll) {
  const [name, color, goods] = STALLS[which];
  box(ctx, x + 6, 196, 8, 270, '#8b98a0');
  box(ctx, x + 246, 196, 8, 270, '#8b98a0');
  box(ctx, x + 10, 226, 240, 170, '#cfdadd');
  round(ctx, x + 22, 238, 216, 40, 4, '#fdfaf0', false);
  words(ctx, name, x + 130, 267, 24, color, { weight: 950, most: 196 });
  for (let n = 0; n < 10; n++) { // (its awning)
    shape(ctx, [[x - 8 + n * 27.6, 176], [x + 19.6 + n * 27.6, 176], [x + 19.600 + n * 27.6, 212], [x + 6 + n * 27.6, 226, x - 8 + n * 27.6, 212]], n % 2 ? '#fdfaf0' : color, false);
  }
  goods(ctx, x, 392, roll);
  block(ctx, x, 390, 260, 92, '#dfe8e8', 4);
  for (let a = 0; a < 10; a++) for (let b = 0; b < 3; b++) box(ctx, x + 6 + a * 25, 397 + b * 27, 23, 25, '#f4f8f6');
  box(ctx, x + 6, 424, 248, 6, color);
}

function paint(ctx, width, height, bleed) {
  const roll = dice(23);
  box(ctx, 0, -bleed, width, height, '#d8e6e6');
  box(ctx, 0, -bleed, width, bleed + 92, '#a9bcc2'); // (a high tin roof)
  for (let x = 0; x < width; x += 30) box(ctx, x, -bleed, 13, bleed + 92, '#b8cace');
  for (let x = -80; x < width; x += 160) stroke(ctx, [[x, 92], [x + 80, 40], [x + 160, 92]], '#7f949b', 6);
  box(ctx, 0, 90, width, 9, '#7f949b');
  for (let x = 0; x < width; x += 32) for (let y = 104; y < 480; y += 24) box(ctx, x + (y / 24 % 2 | 0) * 16, y, 30, 22, '#e9f2f0');
  box(ctx, 0, 150, width, 10, '#6fa7bd');
  for (let n = 0; n < 6; n++) stall(ctx, 32 + n * 320, [0, 1, 3, 0, 2, 1][n], roll);
  for (let n = 0; n < 6; n++) { // (their lamps)
    const x = 312 + n * 320;
    box(ctx, x - 1, 99, 3, 88, '#55606a');
    shape(ctx, [[x - 8, 184], [x + 8, 184], [x + 26, 206], [x - 26, 206]], '#e8574a', false);
    oval(ctx, x, 209, 11, 5, '#fff2b8');
  }
  fade(ctx, 0, 482, width, 126, '#a7bcc4', '#8aa3ae');
  for (let y = 482, row = 0; y < 608; row++) { box(ctx, 0, y, width, 2, '#95adb7'); y += 18 + row * 8; }
  for (let n = 0; n < 15; n++) { // (puddles)
    const x = 40 + n * 128 + roll(0, 40), y = roll(505, 590);
    oval(ctx, x, y, roll(26, 54), roll(5, 9), '#d6ebf0');
    oval(ctx, x - 9, y - 1, 12, 2, '#fff');
  }
  wash(ctx, width, height, bleed, { floor: '#7d99a6', edge: '#41606e' });
}

const missile = (ctx, x, y, angle, lingering, size = 9) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * .6);
  ctx.scale(size / 9, size / 9);
  ctx.lineWidth = 1.6;
  if (lingering) oval(ctx, 0, 0, 15, 9, '#fff7dfcc');
  ctx.strokeStyle = lingering ? '#be1431' : PROP;
  fish(ctx, '#f0705f', '#ffd9c9', .92);
  ctx.restore();
};
function monger(ctx, x, y) {
  ctx.lineWidth = 2;
  ctx.strokeStyle = PROP;
  oval(ctx, x, y, 14, 15, '#e8a06f', true);
  round(ctx, x - 15, y - 19, 30, 10, 4, '#fffdf4');
  eye(ctx, x - 4, y - 2); eye(ctx, x + 6, y - 2);
  stroke(ctx, [[x - 7, y + 5], [x + 1, y + 1, x + 8, y + 5]], PROP, 4);
}

const props = {
  mount: '#6b7a83',
  missile, thrower: monger,
  fan(ctx, w, y, h, time) { // (the thing that keeps the flies off: plastic bags going round)
    round(ctx, w / 2 - 12, y + 1.5, 24, 17, 5, '#e8574a');
    for (let n = 0; n < 4; n++) {
      const turn = time * 6 + n * Math.PI / 2, x = w / 2 + Math.cos(turn) * (w / 2 - 11), near = Math.sin(turn) > 0;
      stroke(ctx, [[w / 2, y + 14], [x, y + 15]], '#8c979d', 2.5);
      ctx.globalAlpha *= near ? 1 : .65;
      shape(ctx, [[x - 6, y + 15], [x + 6, y + 15], [x + 9, y + 36], [x + 6, y + h - 2, x, y + h - 2], [x - 6, y + h - 2, x - 9, y + 36]], near ? '#f6b5cb' : '#b9e0ea');
      ctx.globalAlpha /= near ? 1 : .65;
    }
  },
  lamp(ctx, w, y, h) {
    oval(ctx, w / 2, y + h + 5, w * .4, 18, 'rgba(255,214,120,.4)');
    oval(ctx, w / 2, y + h - 6, w * .22, 6, '#fff2ab', true);
    shape(ctx, [[w * .3, y + 1.5], [w * .7, y + 1.5], [w - 1.5, y + h - 8], [w - 1.5, y + h - 4], [1.5, y + h - 4], [1.5, y + h - 8]], '#e2382e');
    box(ctx, w * .3, y + 5, w * .4, 3, '#ffa08f');
  },
  sign(ctx, w, y, h) { // (today's price on a board)
    round(ctx, 1.5, y + 1.5, w - 3, h - 3, 4, '#fff6cf');
    round(ctx, 4.5, y + 4.5, w - 9, 15, 2, '#d8352d', false);
    words(ctx, 'FRESH!', w / 2, y + 16, 11, '#fff', { most: w - 14, weight: 950 });
    words(ctx, '$5/kg', w / 2, y + 34, 15, '#24476b', { most: w - 12, weight: 950 });
  },
  table(ctx, w, top, pole, base) {
    trestle(ctx, pole, base, '#7a8f98');
    round(ctx, 1.5, top.y + 1.5, w - 3, top.h - 3, 5, '#5aa452');
    for (let n = 0; n < 6; n++) oval(ctx, 9 + n * (w - 18) / 5, top.y + 6, 5.5, 4, ['#8fd06e', '#f27259', '#ffce57'][n % 3]);
    box(ctx, 3, top.y + top.h - 7, w - 6, 4, '#c98f55');
  },
  tray(ctx, w, y, h) {
    pile(y, h, 46, (at, tall, n) => {
      block(ctx, 0, at, w, tall, '#eef6f8', 5);
      box(ctx, 2.5, at + Math.min(11, tall * .28), w - 5, 2, '#b3c9d1');
      if (tall > 30) words(ctx, ['ICE', 'FISH', 'PRAWN'][n % 3], w / 2, at + tall * .68, 13, ['#4d9cc0', '#2d6d95', '#d9604f'][n % 3], { most: w - 12, weight: 950 });
      if (n === 0) for (let k = 0; k < 4; k++) round(ctx, 8 + k * (w - 24) / 3, at + 3, 9, 6, 2, '#bfe6f2', false);
    });
  },
  aunty: stander({ // (with her shopping: a big fish)
    shirt: '#6b56a8', apron: '#ffb84f', pants: '#2f5a55', hair: '#6b6670', handle: '#e8a06f',
    chest(ctx, cx, y, w, unit) { for (const [a, b] of [[-9, 6], [9, 8], [-10, 26], [10, 28]]) oval(ctx, cx + a, y + b * unit, 2.5, 2.5 * unit, '#ffd2e2'); },
    tool(ctx, { x, y, w, h }) {
      block(ctx, x, y, w, h, '#f0705f', 6);
      eye(ctx, x + 5, y + h * .4, 1.6);
      box(ctx, x + w * .4, y + 3, 1.6, h - 6, '#a83a35');
    },
  }),
  /** A crab's claw, up from the floor or down from a hook. */
  tower(ctx, x, y, w, h, side) {
    const up = side === 'bottom', tip = up ? y : y + h, way = up ? 1 : -1;
    block(ctx, x - 11, up ? y + 48 : y, 22, Math.max(0, h - 48), '#c9402f', 5);
    for (let at = 62; at < h - 6; at += 22) oval(ctx, x, tip + way * at, 9, 5, '#e8705a');
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.6;
    shape(ctx, [[x - w / 2 + 1, tip + way * 28], [x - w / 2 - 1, tip + way * 2, x - 7, tip + way], [x - 8, tip + way * 14, x, tip + way * 28], [x + 7, tip + way * 14, x + 7, tip + way], [x + w / 2 + 1, tip + way * 2, x + w / 2 - 1, tip + way * 28], [x + w / 2, tip + way * 56, x, tip + way * 56], [x - w / 2, tip + way * 56, x - w / 2 + 1, tip + way * 28]], '#e8523d');
    oval(ctx, x - 9, tip + way * 38, 4, 5, '#ff9a80');
  },
};

const villains = {
  monger(ctx, x, y, t, mood) {
    const run = mood === 'chase' ? Math.sin(t * 12) : 0;
    ctx.save();
    ctx.translate(x, y - Math.abs(run) * 4);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = PROP;
    for (const side of [-1, 1]) round(ctx, side * 12 - 8 + run * side * 7, -30, 16, 30, 5, '#f2c230'); // (yellow boots)
    round(ctx, -30, -86, 60, 60, 18, '#3f83b8');
    round(ctx, -19, -74, 38, 48, 6, '#f7fbfb');
    oval(ctx, 5, -46, 5, 4, '#f2a49c'); oval(ctx, -7, -58, 3, 3, '#f2a49c');
    oval(ctx, 0, -106, 25, 24, '#e8a06f', true);
    round(ctx, -25, -131, 50, 14, 6, '#fffdf4');
    oval(ctx, 12, -124, 3, 3, '#e8574a');
    eye(ctx, -7, -110, mood === 'lost' ? 3.4 : 2.4); eye(ctx, 10, -110, mood === 'lost' ? 3.4 : 2.4);
    if (mood === 'lost') oval(ctx, 2, -93, 7, 8, '#7a2734', true);
    else { stroke(ctx, [[-14, -119], [-3, -114]], PROP, 3); stroke(ctx, [[17, -119], [6, -114]], PROP, 3); oval(ctx, 2, -90, 8, 4 + 2 * Math.abs(run), '#7a2734', true); }
    stroke(ctx, [[-13, -99], [2, -104, 16, -98]], PROP, 6);
    ctx.translate(29, -72);
    ctx.rotate(mood === 'lost' ? 2.1 : -.8 + .6 * Math.sin(t * 8));
    round(ctx, -6, -34, 12, 38, 5, '#e8a06f');
    ctx.translate(0, -44); ctx.rotate(-1.2);
    if (mood !== 'lost') fish(ctx, '#8fc4d8', '#e8f6fa', 2);
    ctx.restore();
  },
  crab(ctx, x, y, t, mood) {
    const run = mood === 'chase' ? t * 16 : t * 3, snap = .5 + .5 * Math.sin(t * 9);
    ctx.save();
    ctx.translate(x - 4, y - 4 - Math.abs(Math.sin(run)) * 5);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = PROP;
    for (const side of [-1, 1]) for (let n = 0; n < 3; n++) {
      const lift = Math.sin(run + n * 2 + side) * 6;
      stroke(ctx, [[side * 26, -34 + n * 6], [side * (48 + n * 3), -46 + n * 11 + lift], [side * (52 - n * 3), 2]], PROP, 8);
      stroke(ctx, [[side * 26, -34 + n * 6], [side * (48 + n * 3), -46 + n * 11 + lift], [side * (52 - n * 3), 2]], '#d8452f', 4.5);
    }
    oval(ctx, 0, -40, 42, 30, '#e8523d', true);
    oval(ctx, -10, -52, 14, 7, '#ff9a80');
    for (const side of [-1, 1]) {
      box(ctx, side * 12 - 2, -84, 4, 20, PROP);
      oval(ctx, side * 12, -86, 9, 10, '#fff', true);
      eye(ctx, side * 12 + 3, -85, mood === 'lost' ? 2 : 3.6);
      if (mood !== 'lost') stroke(ctx, [[side * 21, -99], [side * 5, -93]], PROP, 3.4);
      ctx.save(); // (the claws)
      ctx.translate(side * 40, -58);
      ctx.rotate(side * (mood === 'lost' ? 2 : .35 + .25 * Math.sin(t * 7 + side)));
      stroke(ctx, [[0, 8], [0, -8]], PROP, 12);
      shape(ctx, [[-14, -20], [-17, -48, -2 - snap * 6, -50], [-3, -34, 1, -26], [4, -36, 5 + snap * 7, -46], [19, -40, 13, -18], [2, 0, -14, -20]], '#e8523d');
      ctx.restore();
    }
    if (mood === 'lost') oval(ctx, 2, -30, 7, 8, '#7a2734', true);
    else stroke(ctx, [[-10, -29], [2, -22, 14, -30]], PROP, 4);
    ctx.restore();
  },
};

export const market = { width: TILE, paint, props, villains, dry: true, land: ['#d8e6e6', '#6fa7bd', '#8aa3ae'] };
