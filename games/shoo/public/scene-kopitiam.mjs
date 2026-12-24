// ☕ The kopitiam: an old coffee shop with green walls, mosaic tiles, marble tables, biscuit tins and wooden fans.
import { block, box, dice, eye, fade, floorTiles, oval, PROP, round, shape, stroke, TILE, wash, words } from './scenekit.mjs';

const GREEN = '#7fae95', CREAM = '#f7ecd2', WOOD = '#8f5b3a';

function mirror(ctx, x, text) {
  block(ctx, x, 168, 110, 150, WOOD, 5);
  fade(ctx, x + 8, 176, 94, 134, '#dbeae6', '#b9d3cf');
  shape(ctx, [[x + 20, 176], [x + 44, 176], [x + 14, 310], [x + 8, 310], [x + 8, 240]], '#ffffff66', false);
  words(ctx, text, x + 55, 296, 13, '#a8483a');
  oval(ctx, x + 40, 274, 8, 6, '#d98a7a');
  oval(ctx, x + 70, 274, 8, 6, '#d98a7a');
}
function calendar(ctx, x, day) {
  block(ctx, x, 184, 66, 92, '#fffdf4');
  box(ctx, x + 3, 187, 60, 24, '#c8493c');
  words(ctx, 'HENG ONG', x + 33, 203, 10, '#fff4d8', { most: 54 });
  words(ctx, String(day), x + 33, 250, 36, '#c8493c', { weight: 950 });
}
function counter(ctx, x) {
  // the drinks stall: menu, tins on a shelf, the coffee pot with its sock
  block(ctx, x, 150, 300, 40, '#b7402f', 6);
  words(ctx, 'KOPI · TEH · TOAST', x + 150, 178, 23, '#ffe9b0', { weight: 950, most: 270 });
  box(ctx, x + 12, 190, 276, 210, '#d9c79d');
  for (let shelf = 0; shelf < 2; shelf++) {
    box(ctx, x + 14, 250 + shelf * 56, 272, 7, WOOD);
    for (let n = 0; n < 8; n++) {
      const color = ['#d9644a', '#e9b44c', '#5f9a8b', '#f0ead6'][(n + shelf) % 4];
      round(ctx, x + 22 + n * 33, 216 + shelf * 56, 25, 34, 3, color, false);
      box(ctx, x + 22 + n * 33, 226 + shelf * 56, 25, 9, '#ffffffaa');
    }
  }
  block(ctx, x - 6, 372, 312, 112, '#ede3cc', 4);
  for (let n = 0; n < 9; n++) box(ctx, x + 6 + n * 33, 392, 29, 84, n % 2 ? GREEN : '#f7f1df');
  shape(ctx, [[x + 60, 372], [x + 66, 336], [x + 104, 336], [x + 110, 372]], '#9fa9ad', false);
  stroke(ctx, [[x + 108, 346], [x + 134, 334]], '#9fa9ad', 6);
  shape(ctx, [[x + 178, 338], [x + 214, 338], [x + 208, 372], [x + 196, 372 + 6], [x + 184, 372]], '#c9a27a', false);
}

function paint(ctx, width, height, bleed) {
  const roll = dice(11);
  box(ctx, 0, -bleed, width, height, CREAM);
  for (let x = 0; x < width; x += 48) box(ctx, x, 40, 24, 74, '#efdfbd'); // (wooden ceiling boards)
  box(ctx, 0, 34, width, 10, WOOD);
  box(ctx, 0, 112, width, 8, '#b98a63');
  box(ctx, 0, 330, width, 154, GREEN);
  for (let x = 0; x < width; x += 24) for (let y = 334; y < 480; y += 24) box(ctx, x + 1, y + 1, 22, 22, roll() < .12 ? '#a9ccb8' : '#8fbaa3');
  box(ctx, 0, 326, width, 6, '#c9693f');
  counter(ctx, 90);
  mirror(ctx, 470, 'LUCKY');
  calendar(ctx, 640, 8);
  mirror(ctx, 760, 'GOOD LUCK');
  counter(ctx, 960);
  calendar(ctx, 1330, 18);
  mirror(ctx, 1450, 'PROSPER');
  for (const x of [1620, 1740]) { // (the open front: shutters, and the street outside)
    block(ctx, x, 150, 112, 334, '#8bb4c4');
    fade(ctx, x + 6, 156, 100, 322, '#cfeaf3', '#fdf3d6');
    for (let y = 160; y < 214; y += 9) box(ctx, x + 6, y, 100, 5, '#7e9aa2');
    round(ctx, x + 18, 420, 70, 40, 10, '#e7877a', false);
    oval(ctx, x + 34, 462, 8, 8, '#55606a');
    oval(ctx, x + 74, 462, 8, 8, '#55606a');
  }
  floorTiles(ctx, width, 482, '#efe2c4', '#c98d72', 34);
  wash(ctx, width, height, bleed, { floor: '#c98d72', edge: '#7a4a3a' });
}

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
