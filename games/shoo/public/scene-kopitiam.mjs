// ☕ The kopitiam: an old coffee shop with green walls, mosaic tiles, marble tables, biscuit tins and wooden fans.
import { block, box, eye, oval, PROP, round, shape, stroke, TILE, words } from './scenekit.mjs';
import { paint } from './paint-kopitiam.mjs';

const WOOD = '#8f5b3a';

const props = {
  mount: '#8f6a4c',
  fan(ctx, w, y, h, time) {
    round(ctx, w / 2 - 14, y + 1, 28, h - 14, 8, '#6c4530');
    oval(ctx, w / 2, y + h - 12, 9, 9, '#e9b44c', true);
    const reach = w / 2 - 1;
    for (const turn of [0, Math.PI]) {
      const c = Math.cos(time * 16 + turn);
      shape(ctx, [[w / 2, y + 20], [w / 2 + reach * c, y + 14], [w / 2 + reach * c, y + 30], [w / 2, y + 28]], '#b9794a');
    }
    ctx.globalAlpha *= .35;
    oval(ctx, w / 2, y + 23, reach, 9, '#b9794a');
    ctx.globalAlpha /= .35;
  },
  lamp(ctx, w, y, h) {
    oval(ctx, w / 2, y + h + 2, w * .42, 20, 'rgba(255,222,120,.35)');
    oval(ctx, w / 2, y + h - 6, w * .2, 6, '#fff2ab', true);
    shape(ctx, [[w * .34, y + 1.5], [w * .66, y + 1.5], [w - 1.5, y + h - 9, w - 1.5, y + h - 4], [1.5, y + h - 4], [1.5, y + h - 9, w * .34, y + 1.5]], '#2f7d62');
    stroke(ctx, [[w * .3, y + 9], [w * .16, y + h - 9]], '#79c2a5', 3);
  },
  sign(ctx, w, y, h) {
    round(ctx, 1.5, y + 1.5, w - 3, h - 3, 4, '#2b2f38');
    words(ctx, 'KOPI', w / 2, y + 19, 16, '#fff3c9', { most: w - 12, weight: 950 });
    words(ctx, '$1.20', w / 2, y + 34, 13, '#ffd260', { most: w - 14 });
  },
  table(ctx, w, top, pole, base) {
    block(ctx, pole.x, pole.y, pole.w, pole.h, '#6c4530', 2);
    block(ctx, base.x, base.y, base.w, base.h, '#6c4530', 4);
    round(ctx, 1.5, top.y + 1.5, top.w - 3, top.h - 3, 7, '#f4f1ea');
    stroke(ctx, [[8, top.y + 11], [w * .3, top.y + 6, w * .5, top.y + 12]], '#c3c6cb', 1.5);
    round(ctx, w * .62, top.y - 0, 12, 9, 2, '#fffaf0');
    oval(ctx, w * .62 + 6, top.y + 1.5, 4.5, 1.6, '#5a3524');
    box(ctx, 4, top.y + top.h - 6, w - 8, 3, WOOD);
  },
  tray(ctx, w, y, h) { // (a stack of biscuit tins)
    const rows = Math.max(1, Math.round(h / 44)), tall = h / rows;
    for (let n = 0; n < rows; n++) {
      const at = y + n * tall;
      block(ctx, 0, at, w, tall, ['#d9573f', '#e9b44c', '#3f8f86'][(n + Math.round(w)) % 3], 5);
      round(ctx, 9, at + tall * .26, w - 18, tall * .48, 4, '#fff6df', false);
      if (tall > 26) words(ctx, ['CRACKERS', 'GEM', 'WAFERS'][n % 3], w / 2, at + tall * .5 + 4, 10, '#6c2f28', { most: w - 24 });
    }
  },
};

/** Both stand on the floor at (x, y); `t` seconds; `mood` chase, throw, lost. */
const villains = {
  aunty(ctx, x, y, t, mood) {
    const run = mood === 'chase' ? Math.sin(t * 13) : 0;
    ctx.save();
    ctx.translate(x, y - Math.abs(run) * 4);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = PROP;
    for (const side of [-1, 1]) round(ctx, side * 11 - 7 + run * side * 7, -20, 14, 20, 4, '#36536c');
    round(ctx, -30, -74, 60, 60, 20, '#cf2c65');
    for (const [a, b] of [[-18, -60], [2, -64], [18, -52], [-10, -40], [12, -34], [-20, -28]]) oval(ctx, a, b, 4, 4, '#ffcf6a');
    round(ctx, -17, -58, 34, 38, 6, '#2cb09e');
    oval(ctx, 0, -96, 27, 27, '#4b3240', true);
    for (let n = 0; n < 7; n++) oval(ctx, -24 + n * 8, -112 - Math.sin(n / 6 * Math.PI) * 11, 8, 8, n % 2 ? '#734757' : '#553647', true);
    oval(ctx, 0, -90, 20, 19, '#f9ad78', true);
    if (mood === 'lost') {
      stroke(ctx, [[-11, -96], [-4, -91]], PROP, 2.5); stroke(ctx, [[11, -96], [4, -91]], PROP, 2.5);
      oval(ctx, 0, -79, 6, 7, '#7a2734', true);
    } else {
      stroke(ctx, [[-13, -101], [-4, -96]], PROP, 3); stroke(ctx, [[13, -101], [4, -96]], PROP, 3);
      eye(ctx, -7, -91, 2.6); eye(ctx, 7, -91, 2.6);
      oval(ctx, 0, -80, 7, 4 + 2 * Math.abs(run), '#7a2734', true);
    }
    ctx.translate(24, -56);
    ctx.rotate(mood === 'lost' ? 1.9 : -.5 + .55 * Math.sin(t * 9));
    round(ctx, -3, -66, 6, 84, 3, '#d58a41');
    shape(ctx, [[-13, -92], [13, -92], [9, -62], [-9, -62]], '#eeb644');
    oval(ctx, 0, 0, 8, 8, '#f9ad78', true);
    ctx.restore();
  },
  uncle(ctx, x, y, t, mood) {
    const run = mood === 'chase' ? Math.sin(t * 12) : 0;
    ctx.save();
    ctx.translate(x, y - Math.abs(run) * 4);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = PROP;
    for (const side of [-1, 1]) round(ctx, side * 11 - 6 + run * side * 7, -22, 12, 22, 4, '#edaa77');
    round(ctx, -23, -36, 46, 20, 5, '#4a6fa5');
    round(ctx, -26, -80, 52, 50, 17, '#fffaf0');
    oval(ctx, 0, -48, 18, 14, '#fffaf0');
    oval(ctx, 0, -100, 23, 23, '#edaa77', true);
    stroke(ctx, [[-21, -108], [-23, -98]], '#d8dade', 7);
    stroke(ctx, [[21, -108], [23, -98]], '#d8dade', 7);
    stroke(ctx, [[-8, -122], [0, -127, 9, -121]], '#d8dade', 3);
    for (const side of [-1, 1]) {
      round(ctx, side * 9 - 7, -107, 14, 11, 4, '#ffffffcc');
      eye(ctx, side * 9, -101, mood === 'lost' ? 3.4 : 2.2);
    }
    if (mood === 'lost') oval(ctx, 0, -86, 6, 8, '#7a2734', true);
    else { stroke(ctx, [[-15, -114], [-4, -109]], PROP, 3); stroke(ctx, [[15, -114], [4, -109]], PROP, 3); oval(ctx, 0, -87, 8, 5, '#7a2734', true); }
    ctx.translate(25, -68);
    ctx.rotate(mood === 'lost' ? 2.2 : -.9 + .6 * Math.sin(t * 8));
    round(ctx, -5, -32, 10, 36, 5, '#edaa77');
    if (mood !== 'lost') { oval(ctx, 0, -42, 8, 17, '#da5450', true); stroke(ctx, [[-6, -46], [0, -36], [6, -46]], '#fff6df', 3); }
    ctx.restore();
  },
};

export const kopitiam = { width: TILE, paint, props, villains, land: ['#f7ecd2', '#8fbaa3', '#c98d72'] };
