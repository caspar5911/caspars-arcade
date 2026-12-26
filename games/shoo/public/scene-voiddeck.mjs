// 🏢 The void deck: a sunny block of flats with laundry out on bamboo poles, letterboxes, chess tables, a cat and a football.
import { block, box, eye, oval, pile, PROP, round, shape, stander, stroke, TILE, trestle, words } from './scenekit.mjs';
import { paint } from './paint-voiddeck.mjs';

const WASH = ['#f0616d', '#ffd45e', '#63b5ea', '#7ccb74', '#fff', '#a98be0'];
function shirt(ctx, x, y, size, color) {
  shape(ctx, [[x - 5 * size, y], [x + 5 * size, y], [x + 11 * size, y + 5 * size], [x + 8 * size, y + 10 * size], [x + 6 * size, y + 8 * size], [x + 6 * size, y + 20 * size], [x - 6 * size, y + 20 * size], [x - 6 * size, y + 8 * size], [x - 8 * size, y + 10 * size], [x - 11 * size, y + 5 * size]], color, false);
}

const missile = (ctx, x, y, angle, lingering, size = 9) => { // (a football)
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * .7);
  ctx.scale(size / 9, size / 9);
  if (lingering) oval(ctx, 0, 0, 13, 13, '#fff7dfcc');
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = lingering ? '#be1431' : PROP;
  oval(ctx, 0, 0, 9.5, 9.5, '#fffdf6', true);
  shape(ctx, Array.from({ length: 5 }, (_, n) => [4 * Math.sin(n * 1.257), -4 * Math.cos(n * 1.257)]), PROP, false);
  for (let n = 0; n < 5; n++) { const a = Math.sin(n * 1.257), b = -Math.cos(n * 1.257); stroke(ctx, [[4 * a, 4 * b], [7 * a, 7 * b]], PROP, 1.2); oval(ctx, 8 * a, 8 * b, 1.7, 1.7, PROP); }
  ctx.restore();
};
function kid(ctx, x, y) {
  ctx.lineWidth = 2;
  ctx.strokeStyle = PROP;
  oval(ctx, x, y, 13, 14, '#d99a68', true);
  shape(ctx, [[x - 14, y - 3], [x - 14, y - 18, x, y - 18], [x + 15, y - 18, x + 14, y - 3], [x + 4, y - 9]], '#3b2a2e');
  eye(ctx, x - 3, y); eye(ctx, x + 6, y);
  oval(ctx, x + 1, y + 7, 5, 3, '#fff');
}
const props = {
  mount: '#c69a5c',
  missile, thrower: kid,
  fan(ctx, w, y, h, time) { // (an air-con compressor)
    round(ctx, 1.5, y + 1.5, w - 3, h - 3, 5, '#eef1f0');
    oval(ctx, w / 2, y + h / 2, Math.min(w / 2 - 7, 20), h / 2 - 6, '#59656e', true);
    ctx.save(); ctx.translate(w / 2, y + h / 2); ctx.rotate(time * 15);
    for (let n = 0; n < 4; n++) { oval(ctx, 8, 0, 8, 3.6, '#b9c4ca'); ctx.rotate(Math.PI / 2); }
    ctx.restore();
    oval(ctx, w / 2, y + h / 2, 3.5, 3.5, PROP);
    for (let n = 0; n < 3; n++) box(ctx, w - 9, y + 9 + n * 6, 5, 2.5, '#9aa7ad');
  },
  lamp(ctx, w, y, h, time) { // (washing on its pole)
    block(ctx, 0, y, w, 7, '#d9a75c', 3);
    for (let n = 0; n < 3; n++) {
      const x = 4 + n * (w - 8) / 3, wide = (w - 14) / 3, sway = Math.sin(time * 3 + n) * 1.5;
      ctx.strokeStyle = PROP; ctx.lineWidth = 2;
      shape(ctx, [[x + 1, y + 6], [x + wide + 1, y + 6], [x + wide + 1 + sway, y + h - 2], [x + 1 + sway, y + h - 2]], ['#f0616d', '#ffd45e', '#63b5ea'][n]);
      box(ctx, x + 4 + sway / 2, y + 14, wide - 6, 3, '#ffffffb0');
    }
  },
  sign(ctx, w, y, h) {
    round(ctx, 1.5, y + 1.5, w - 3, h - 3, 4, '#2f6fae');
    oval(ctx, w / 2, y + 14, 8.5, 8.5, '#fff');
    ctx.strokeStyle = '#e2382e'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(w / 2, y + 14, 8.5, 0, Math.PI * 2); ctx.moveTo(w / 2 - 6, y + 8); ctx.lineTo(w / 2 + 6, y + 20); ctx.stroke();
    words(ctx, 'NO PIGEONS', w / 2, y + 34, 10, '#fff', { most: w - 9, weight: 950 });
  },
  table(ctx, w, top, pole, base) { // (a stone chess table)
    trestle(ctx, pole, base, '#cfc4b0');
    round(ctx, 1.5, top.y + 1.5, w - 3, top.h - 3, 5, '#ece3d0');
    for (let n = 0; n < 8; n++) box(ctx, 8 + n * (w - 16) / 8, top.y + 4, (w - 16) / 8, top.h - 9, n % 2 ? '#6c5246' : '#fffaf0');
  },
  tray(ctx, w, y, h) { // (letterboxes, all the way up)
    block(ctx, 0, y, w, h, '#7f8d99', 4);
    pile(y + 3, h - 6, 26, (at, tall, n) => {
      for (let k = 0; k < 3; k++) {
        const x = 5 + k * (w - 10) / 3, wide = (w - 10) / 3 - 2.5;
        box(ctx, x, at + 1.5, wide, tall - 3, (n * 3 + k) % 7 === 2 ? '#f2a35e' : '#d5dde2');
        box(ctx, x + 3, at + 5, wide - 6, 2.5, '#4a5560');
        oval(ctx, x + wide / 2, at + tall - 7, 1.7, 1.7, '#4a5560');
      }
    });
  },
  aunty: stander({ // (morning exercise, with a red fan)
    shirt: '#3fa58c', pants: '#f4f1ea', hair: '#bdb9c4', handle: '#f9ad78', stool: '#cfc4b0',
    chest(ctx, cx, y, w, unit) { box(ctx, cx - 1.5, y + 6 * unit, 3, 28 * unit, '#eafff6'); },
    tool(ctx, { x, y, w, h }) {
      block(ctx, x, y, w, h, '#e2382e', 5);
      for (let n = 1; n < 4; n++) box(ctx, x + n * w / 4 - .7, y + 3, 1.5, h - 6, '#ffd45e');
    },
  }),
  /** The cat's paw from below; a bamboo pole with washing from above. */
  tower(ctx, x, y, w, h, side) {
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.6;
    if (side === 'top') {
      block(ctx, x - 5, y, 10, h, '#d9a75c', 4);
      for (let at = y + h - 34, n = 0; at > y; at -= 38, n++) { round(ctx, x - w / 2 + 1, at, w - 2, 32, 5, WASH[(n + 1) % 4]); box(ctx, x - w / 2 + 6, at + 9, w - 12, 4, '#ffffffb0'); }
      return;
    }
    round(ctx, x - w / 2 + 4, y + 20, w - 8, h, 14, '#f2a24c');
    for (let at = y + 58; at < y + h; at += 26) box(ctx, x - w / 2 + 6, at, w - 24, 7, '#d67d2c');
    round(ctx, x - w / 2, y + 1, w, 42, 19, '#fff3dc');
    oval(ctx, x, y + 28, 9, 7, '#f28c9c');
    for (const [a, b] of [[-13, 16], [0, 11], [13, 16]]) oval(ctx, x + a, y + b, 4.5, 5, '#f28c9c');
  },
};

const villains = {
  cat(ctx, x, y, t, mood) {
    const run = mood === 'chase' ? t * 13 : 0, tail = Math.sin(t * 4) * 8;
    ctx.save();
    ctx.translate(x - 6, y - Math.abs(Math.sin(run)) * 6);
    ctx.lineWidth = 2.6; ctx.strokeStyle = PROP;
    stroke(ctx, [[-34, -34], [-62, -48, -52 + tail, -86]], PROP, 13); stroke(ctx, [[-34, -34], [-62, -48, -52 + tail, -86]], '#f2a24c', 8);
    for (const [a, turn] of [[-28, 0], [-14, 2], [12, 3], [24, 5]]) round(ctx, a - 6 + Math.sin(run + turn) * 9, -22, 13, 22, 6, '#f2a24c');
    oval(ctx, -4, -38, 38, 23, '#f2a24c', true);
    for (let n = 0; n < 3; n++) stroke(ctx, [[-22 + n * 12, -58], [-20 + n * 12, -46]], '#d67d2c', 5);
    ctx.translate(24, -64);
    for (const side of [-1, 1]) { shape(ctx, [[side * 25, -8], [side * 23, -38], [side * 5, -22]], '#f2a24c'); shape(ctx, [[side * 20, -15], [side * 19, -29], [side * 10, -21]], '#f7b7b7', false); }
    oval(ctx, 0, 0, 28, 24, '#f2a24c', true);
    oval(ctx, 3, 9, 14, 10, '#fff3dc');
    for (const side of [-1, 1]) {
      oval(ctx, side * 11, -4, 6.5, mood === 'lost' ? 8 : 6, '#d9f27a', true);
      oval(ctx, side * 11 + 1.5, -4, mood === 'lost' ? 4.5 : 1.8, 5, PROP);
      if (mood !== 'lost') stroke(ctx, [[side * 19, -14], [side * 5, -8]], PROP, 3);
      stroke(ctx, [[side * 14, 8], [side * 32, 4]], PROP, 1.4); stroke(ctx, [[side * 14, 11], [side * 32, 13]], PROP, 1.4);
    }
    shape(ctx, [[-1, 4], [7, 4], [3, 8]], '#e2707f', false);
    if (mood === 'chase') { shape(ctx, [[-7, 11], [13, 11], [3, 21]], '#7a2734'); shape(ctx, [[-4, 11], [0, 11], [-2, 16]], '#fff', false); shape(ctx, [[6, 11], [10, 11], [8, 16]], '#fff', false); }
    ctx.restore();
  },
  striker(ctx, x, y, t, mood) {
    const run = mood === 'chase' ? Math.sin(t * 13) : 0;
    ctx.save();
    ctx.translate(x, y - Math.abs(run) * 5);
    ctx.lineWidth = 2.4; ctx.strokeStyle = PROP;
    for (const side of [-1, 1]) { round(ctx, side * 10 - 6 + run * side * 9, -30, 12, 24, 4, '#d99a68'); round(ctx, side * 10 - 7 + run * side * 9, -18, 14, 13, 3, '#fff'); round(ctx, side * 10 - 7 + run * side * 9, -7, 20, 8, 4, '#2f3e55'); }
    round(ctx, -21, -46, 42, 20, 5, '#fff');
    round(ctx, -25, -84, 50, 46, 13, '#e2382e');
    words(ctx, '9', 0, -53, 26, '#fff', { weight: 950 });
    oval(ctx, 0, -103, 23, 22, '#d99a68', true);
    shape(ctx, [[-24, -104], [-26, -130, 0, -130], [26, -130, 24, -106], [10, -116], [2, -110], [-8, -116]], '#3b2a2e');
    eye(ctx, -6, -102, mood === 'lost' ? 3.4 : 2.6); eye(ctx, 10, -102, mood === 'lost' ? 3.4 : 2.6);
    if (mood === 'lost') oval(ctx, 3, -90, 6, 6, '#7a2734', true); else round(ctx, -6, -93, 18, 7, 3, '#fff');
    ctx.translate(24, -72); ctx.rotate(mood === 'lost' ? 1.8 : -.9 + .4 * Math.sin(t * 8));
    round(ctx, -5, -30, 10, 36, 5, '#d99a68');
    ctx.restore();
    if (mood !== 'lost') { ctx.strokeStyle = PROP; missile(ctx, x + 42, y - 14 - Math.abs(Math.sin(t * 6)) * 22, t * 9, false, 13); }
  },
};

export const voiddeck = { width: TILE, paint, props, villains, dry: true };
