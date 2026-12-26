// 🌴 East Coast at sunset: ships on the horizon, palms, tents and sandcastles, pinwheels that move, a tide, and coconuts.
import { block, box, eye, oval, pile, PROP, round, shape, stander, stroke, TILE, trestle, words } from './scenekit.mjs';
import { paint } from './paint-eastcoast.mjs';

function nut(ctx, size = 1) {
  oval(ctx, 0, 0, 10 * size, 9 * size, '#8a5a3c', true);
  oval(ctx, -3 * size, -3 * size, 4 * size, 2.5 * size, '#b98a62');
  for (const [a, b] of [[3, -2], [6, 1], [3, 3]]) oval(ctx, a * size, b * size, 1.2 * size, 1.2 * size, PROP);
}
const missile = (ctx, x, y, angle, lingering, size = 9) => {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle * .5); ctx.scale(size / 9, size / 9);
  if (lingering) oval(ctx, 0, 0, 14, 13, '#fff7dfcc');
  ctx.lineWidth = 1.6; ctx.strokeStyle = lingering ? '#be1431' : PROP;
  nut(ctx);
  ctx.restore();
};
function monkeyFace(ctx, x, y, size, mood) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
  for (const side of [-1, 1]) { oval(ctx, side * 15, -1, 6, 7, '#9a6e55', true); oval(ctx, side * 15, -1, 3, 4, '#f0c3a0'); }
  oval(ctx, 0, 0, 15, 15, '#9a6e55', true);
  oval(ctx, -5, -2, 6, 7, '#f0c3a0'); oval(ctx, 5, -2, 6, 7, '#f0c3a0'); oval(ctx, 0, 6, 9, 6.5, '#f0c3a0');
  eye(ctx, -5, -2, mood === 'lost' ? 2.8 : 2); eye(ctx, 5, -2, mood === 'lost' ? 2.8 : 2);
  if (mood === 'lost') oval(ctx, 0, 8, 3, 3.5, '#7a2734'); else { ctx.beginPath(); ctx.arc(0, 5, 5.5, .1, Math.PI - .1); ctx.fillStyle = '#7a2734'; ctx.fill(); box(ctx, -4, 5.500, 8, 1.8, '#fff'); }
  ctx.restore();
}
const props = {
  mount: '#a4704f',
  missile,
  thrower(ctx, x, y) { ctx.lineWidth = 2; ctx.strokeStyle = PROP; monkeyFace(ctx, x, y, 1); },
  fan(ctx, w, y, h, time) { // (a big pinwheel)
    const cx = w / 2, cy = y + h / 2, r = h / 2 - 1;
    ctx.save(); ctx.translate(cx, cy); ctx.scale((w / 2 - 1) / r, 1);
    oval(ctx, 0, 0, r, r, '#ffffff50');
    ctx.rotate(time * 7);
    ctx.lineWidth = 2; ctx.strokeStyle = PROP;
    for (let n = 0; n < 6; n++) { shape(ctx, [[0, 0], [r * .2, -r * .95, r * .78, -r * .62], [r * .5, -r * .05, 0, 0]], ['#e8574a', '#ffd45e', '#4fa7c4'][n % 3]); ctx.rotate(Math.PI / 3); }
    ctx.restore();
    ctx.strokeStyle = PROP; ctx.lineWidth = 2;
    oval(ctx, cx, cy, 5, 5, '#fff', true);
  },
  lamp(ctx, w, y, h) { // (a bunch of coconuts under two leaves)
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.2;
    for (const side of [-1, 1]) shape(ctx, [[w / 2, y + 1], [w / 2 + side * w * .3, y - 1, w / 2 + side * (w / 2 - 1.5), y + 15], [w / 2 + side * w * .24, y + 11, w / 2, y + 13]], '#4c9a72');
    for (const at of [-.31, 0, .31]) { ctx.save(); ctx.translate(w / 2 + at * w, y + h - 11); nut(ctx, 1.02); ctx.restore(); }
  },
  sign(ctx, w, y, h) {
    round(ctx, 1.5, y + 1.5, w - 3, h - 3, 5, '#c98a55');
    round(ctx, 5, y + 5, w - 10, h - 10, 3, '#fff3d6', false);
    words(ctx, 'BEACH', w / 2, y + 19, 13, '#2f7f8c', { most: w - 15, weight: 950 });
    stroke(ctx, [[w * .22, y + 28], [w * .78, y + 28], [w * .66, y + 23]], '#e2574a', 3); stroke(ctx, [[w * .78, y + 28], [w * .66, y + 33]], '#e2574a', 3);
  },
  table(ctx, w, top, pole, base) { // (a beach umbrella)
    trestle(ctx, pole, base, '#f4ead8');
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.6;
    const b = top.y + top.h - 1.5;
    shape(ctx, [[1.5, b], [2, top.y + 2, w / 2, top.y + 1.5], [w - 2, top.y + 2, w - 1.5, b]], '#e2574a');
    shape(ctx, [[w * .36, b - 1], [w * .4, top.y + 3, w / 2, top.y + 3], [w * .6, top.y + 3, w * .64, b - 1]], '#fff4dc', false);
    shape(ctx, [[4, b - 1], [6, top.y + 6, w * .2, top.y + 5], [w * .13, top.y + 9, w * .13, b - 1]], '#fff4dc', false);
    shape(ctx, [[w - 4, b - 1], [w - 6, top.y + 6, w * .8, top.y + 5], [w * .87, top.y + 9, w * .87, b - 1]], '#fff4dc', false);
  },
  tray(ctx, w, y, h) { // (a sandcastle, tall and proud)
    block(ctx, 0, y, w, h, '#eac384', 4);
    for (let n = 0; n < 4; n++) box(ctx, 7 + n * (w - 8) / 4, y, (w - 8) / 8, 8, '#a9793f');
    pile(y + 14, h - 16, 40, (at, tall, n) => {
      box(ctx, 3, at, w - 6, 2, '#cfa25f');
      round(ctx, w / 2 - 6, at + 9, 12, Math.max(8, tall - 18), 6, '#a9793f', false);
      for (const side of [.18, .82]) oval(ctx, w * side, at + tall / 2, 3.4, 3.4, n % 2 ? '#e2745f' : '#fff4dc');
    });
  },
  aunty: stander({ // (the lifeguard, with a float)
    shirt: '#f4f1ea', pants: '#e2382e', skin: '#d99a68', hair: '#e2382e', handle: '#d99a68', stool: '#fff4dc',
    chest(ctx, cx, y, w, unit) {
      box(ctx, cx - w / 2 + 2.5, y + 25 * unit, w - 5, 7 * unit, '#e2382e'); // (a stripe, and a whistle)
      stroke(ctx, [[cx - 8, y + 3], [cx, y + 13 * unit], [cx + 8, y + 3]], '#2f6fb5', 2);
      oval(ctx, cx, y + 16 * unit, 4, 3.4 * unit, '#ffc93c');
    },
    tool(ctx, { x, y, w, h }) { block(ctx, x, y, w, h, '#ff8a3c', 7); box(ctx, x + w * .3, y + 2.5, w * .18, h - 5, '#fff'); box(ctx, x + w * .65, y + 2.5, w * .14, h - 5, '#fff'); },
  }),
  /** A tentacle out of the sea, or a kite's long tail. */
  tower(ctx, x, y, w, h, side) {
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.6;
    if (side === 'top') {
      stroke(ctx, [[x, y], [x, y + h - 40]], PROP, 3);
      for (let at = y + h - 70, n = 0; at > y; at -= 34, n++) { shape(ctx, [[x, at], [x - w / 2, at - 11], [x - w / 2, at + 11]], ['#ffd45e', '#4fa7c4', '#e8574a'][n % 3]); shape(ctx, [[x, at], [x + w / 2, at - 11], [x + w / 2, at + 11]], ['#ffd45e', '#4fa7c4', '#e8574a'][n % 3]); }
      shape(ctx, [[x, y + h - 56], [x + w / 2, y + h - 28], [x, y + h - 1], [x - w / 2, y + h - 28]], '#e8574a');
      eye(ctx, x - 7, y + h - 32, 3); eye(ctx, x + 7, y + h - 32, 3);
      return;
    }
    shape(ctx, [[x - w / 2 + 2, y + h + 4], [x - w / 2 + 2, y + 34], [x - w / 2 - 1, y + 1, x + 2, y + 1], [x + w / 2 + 2, y + 2, x + w / 2 - 2, y + 40], [x + w / 2 - 2, y + h + 4]], '#a773c9');
    for (let at = y + 20; at < y + h; at += 23) { oval(ctx, x - 9, at, 6, 6, '#e8c9f2', true); oval(ctx, x - 9, at, 2, 2, '#a773c9'); }
  },
};
const villains = {
  monkey(ctx, x, y, t, mood) {
    const run = mood === 'chase' ? Math.sin(t * 12) : 0;
    ctx.save(); ctx.translate(x, y - Math.abs(run) * 8);
    ctx.lineWidth = 2.6; ctx.strokeStyle = PROP;
    stroke(ctx, [[-16, -30], [-60, -20, -48, -66], [-42, -84, -58, -84]], PROP, 10); stroke(ctx, [[-16, -30], [-60, -20, -48, -66], [-42, -84, -58, -84]], '#9a6e55', 6);
    for (const side of [-1, 1]) oval(ctx, side * 14 + run * side * 7, -8, 12, 8, '#9a6e55', true);
    oval(ctx, 0, -40, 25, 29, '#9a6e55', true); oval(ctx, 3, -36, 15, 20, '#f0c3a0');
    monkeyFace(ctx, 4, -84, 1.7, mood);
    if (mood === 'lost') { stroke(ctx, [[-20, -50], [-32, -108]], '#9a6e55', 9); stroke(ctx, [[22, -50], [38, -108]], '#9a6e55', 9); }
    else {
      const up = Math.sin(t * 9) * 8;
      stroke(ctx, [[20, -52], [40, -70, 36, -108 + up]], PROP, 12); stroke(ctx, [[20, -52], [40, -70, 36, -108 + up]], '#9a6e55', 8);
      ctx.translate(37, -122 + up); nut(ctx, 1.5);
    }
    ctx.restore();
  },
  octopus(ctx, x, y, t, mood) {
    ctx.save(); ctx.translate(x - 2, y - 6 + Math.sin(t * 5) * 3);
    ctx.lineWidth = 2.8; ctx.strokeStyle = PROP;
    for (let n = 0; n < 6; n++) {
      const a = -58 + n * 23, w = Math.sin(t * 6 + n * 1.3) * 12;
      stroke(ctx, [[a * .45, -44], [a * 1.1, -10 + w, a + w, 2 - (n % 2) * 16]], PROP, 17); stroke(ctx, [[a * .45, -44], [a * 1.1, -10 + w, a + w, 2 - (n % 2) * 16]], '#a773c9', 12);
    }
    shape(ctx, [[-40, -46], [-52, -128, 2, -130], [54, -128, 42, -46], [2, -22, -40, -46]], '#a773c9');
    oval(ctx, -20, -106, 11, 8, '#cfa4e6');
    for (const side of [-1, 1]) {
      oval(ctx, side * 15 + 4, -76, 12, 13, '#fff', true); eye(ctx, side * 15 + 7, -74, mood === 'lost' ? 3 : 5);
      if (mood !== 'lost') stroke(ctx, [[side * 28 + 4, -94], [side * 7 + 4, -86]], PROP, 4);
    }
    if (mood === 'lost') oval(ctx, 5, -51, 7, 8, '#7a2734', true); else stroke(ctx, [[-8, -48], [4, -58, 17, -48]], PROP, 4);
    if (mood !== 'lost') { round(ctx, -30, -140, 62, 13, 5, '#fff4dc'); round(ctx, -18, -156, 38, 18, 6, '#e2574a'); }
    ctx.restore();
  },
};
export const eastcoast = { width: TILE, paint, props, villains, dry: true };
