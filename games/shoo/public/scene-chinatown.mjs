// 🏮 Chinatown at night: shophouses with shutters, strings of lanterns that swing, dumplings through the air, a lion and a dragon.
import { block, box, dice, eye, fade, oval, pile, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';

function lantern(ctx, x, y, size, color = '#e8493c') {
  box(ctx, x - 1, y - 19 * size, 2, 8 * size, '#ffd87a');
  oval(ctx, x, y, 14 * size, 11 * size, color);
  oval(ctx, x, y, 7 * size, 11 * size, '#ff8f6a');
  box(ctx, x - 6 * size, y - 12 * size, 12 * size, 3 * size, '#ffd87a'); box(ctx, x - 6 * size, y + 9 * size, 12 * size, 3 * size, '#ffd87a');
  for (const a of [-3, 0, 3]) box(ctx, x + a * size - .6, y + 12 * size, 1.4, 9 * size, '#ffd87a');
}
function shophouse(ctx, x, w, wall, trim, name, roll) {
  shape(ctx, [[x - 8, 150], [x + w / 2, 118, x + w + 8, 150], [x + w + 8, 164], [x - 8, 164]], '#8c4a4a', false);
  box(ctx, x, 162, w, 320, wall);
  for (let n = 0; n < 3; n++) { // (windows with shutters, somebody's still up)
    const at = x + 16 + n * (w - 20) / 3, wide = (w - 20) / 3 - 14;
    const lit = roll() < .7;
    round(ctx, at, 186, wide, 88, [wide / 2, wide / 2, 0, 0], trim, false);
    round(ctx, at + 5, 192, wide - 10, 82, [wide / 2 - 5, wide / 2 - 5, 0, 0], lit ? '#ffdf94' : '#55507c', false);
    box(ctx, at + wide / 2 - 1.5, 192, 3, 82, trim); box(ctx, at + 5, 232, wide - 10, 3, trim);
  }
  box(ctx, x, 286, w, 9, trim);
  round(ctx, x + 14, 302, w - 28, 36, 4, '#7a2e35', false);
  words(ctx, name, x + w / 2, 327, 21, '#ffd87a', { most: w - 48, weight: 950 });
  fade(ctx, x + 14, 346, w - 28, 136, '#ffe1a0', '#f0a964');
  for (let n = 0; n < 5; n++) box(ctx, x + 14 + n * (w - 34) / 4, 346, 6, 136, trim);
  for (let n = 0; n < 6; n++) round(ctx, x + 26 + n * (w - 60) / 6, 420 - n % 3 * 9, 24, 62 + n % 3 * 9, 4, ['#c9574a', '#5f9a8b', '#e3b04c'][n % 3], false);
}
function paint(ctx, width, height, bleed) {
  const roll = dice(81);
  fade(ctx, 0, -bleed, width, bleed + 300, '#34315f', '#6d5190', '#b06a92');
  for (let n = 0; n < 90; n++) oval(ctx, roll(0, width), roll(-bleed, 150), 1.4, 1.4, '#fff6cf');
  oval(ctx, 250, 70, 38, 38, '#fff0bd'); oval(ctx, 236, 62, 7, 6, '#ecd79a'); oval(ctx, 262, 82, 5, 4, '#ecd79a');
  const names = ['BAK KWA', 'TEA HOUSE', 'MEDICINE HALL', 'DUMPLINGS', 'SILK & FANS', 'MOONCAKES', 'NOODLES'];
  const walls = [['#7fb0a2', '#f0e2c4'], ['#d98a7a', '#f7e4c8'], ['#8a96c9', '#f0e6d2'], ['#e0b866', '#fff0cf'], ['#c98ab0', '#f9e6e8'], ['#86b3cf', '#f0ead8'], ['#a5b87a', '#f4ecd0']];
  names.forEach((name, n) => shophouse(ctx, 10 + n * 274, 252, ...walls[n], name, roll));
  for (let n = 0; n < 8; n++) { // (lanterns from house to house)
    const x = n * 240;
    stroke(ctx, [[x, 104], [x + 120, 168, x + 240, 104]], '#4b3560', 2);
    for (let k = 1; k < 6; k++) { const t = k / 6; lantern(ctx, x + 240 * t, 104 + 128 * t * (1 - t) + 18, .82, k % 2 ? '#e8493c' : '#f2933e'); }
  }
  fade(ctx, 0, 482, width, 126, '#8b6687', '#6f5377');
  for (let row = 0, y = 484; y < 608; row++) { for (let x = -30 + row % 2 * 30; x < width; x += 60) round(ctx, x, y, 57, 16 + row * 4, 4, row % 2 ? '#957091' : '#9d7898', false); y += 19 + row * 4; }
  for (let n = 0; n < 12; n++) oval(ctx, 80 + n * 160, 540 + n % 3 * 18, 58, 9, '#ffd98a55');
  wash(ctx, width, height, bleed, { veil: 'rgba(238,214,232,.44)', floor: '#7d5470', edge: '#4c2f48' });
}

function dumpling(ctx, color = '#fff4dc') {
  shape(ctx, [[-13, 4], [-12, -8, 0, -9], [12, -8, 13, 4], [0, 10, -13, 4]], color);
  for (let n = 0; n < 4; n++) stroke(ctx, [[-6 + n * 4, -8], [-7 + n * 4.600, -2]], '#cfa777', 1.4);
}
const missile = (ctx, x, y, angle, lingering, size = 9) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle * .6); ctx.scale(size / 11, size / 11);
  if (lingering) oval(ctx, 0, 0, 17, 14, '#ffffffcc');
  ctx.lineWidth = 2; ctx.strokeStyle = lingering ? '#be1431' : PROP;
  dumpling(ctx);
  ctx.restore();
};
const props = {
  mount: '#e3b04c',
  missile,
  thrower(ctx, x, y) {
    ctx.lineWidth = 2; ctx.strokeStyle = PROP;
    oval(ctx, x, y, 13, 14, '#f4bd8c', true);
    round(ctx, x - 12, y - 22, 24, 13, 6, '#fff'); round(ctx, x - 14, y - 14, 28, 6, 2, '#fff');
    eye(ctx, x - 4, y - 1); eye(ctx, x + 5, y - 1); stroke(ctx, [[x - 5, y + 6], [x + 5, y + 6]], PROP, 2);
  },
  fan(ctx, w, y, h, time) { // (a paper parasol, turning)
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.4;
    const top = y + 1.5, b = y + h - 6;
    shape(ctx, [[1.5, b], [w * .14, top + 4, w / 2, top], [w * .86, top + 4, w - 1.5, b]], '#2f9e8f');
    for (let n = 0; n < 5; n++) { const at = ((n / 5 + time * .35) % 1) * 2 - 1; stroke(ctx, [[w / 2, top + 2], [w / 2 + at * w * .36, top + 12, w / 2 + at * (w / 2 - 3), b]], '#bff0e2', 1.8); }
    for (let n = 0; n < 5; n++) shape(ctx, [[2 + n * (w - 4) / 5, b], [2 + (n + 1) * (w - 4) / 5, b], [2 + (n + .5) * (w - 4) / 5, y + h - 1]], '#ffd45e', false);
  },
  lamp(ctx, w, y, h, time) { // (a big red lantern)
    oval(ctx, w / 2, y + h / 2, w * .62, h * .95, 'rgba(255,196,96,.28)');
    ctx.strokeStyle = PROP; ctx.lineWidth = 2.4;
    round(ctx, 1.5, y + 1.5, w - 3, h - 3, 13, '#e33a2f');
    round(ctx, w * .26, y + 2.5, w * .48, h - 5, 12, '#ff6a4a', false); round(ctx, w * .4, y + 2.5, w * .2, h - 5, 7, '#ffb765', false);
    box(ctx, w * .3, y + 1, w * .4, 4, '#ffd45e'); box(ctx, w * .3, y + h - 5, w * .4, 4, '#ffd45e');
    for (const a of [-5, 0, 5]) stroke(ctx, [[w / 2 + a, y + h], [w / 2 + a + Math.sin(time * 4 + a) * 2, y + h + 12]], '#ffd45e', 1.8);
  },
  sign(ctx, w, y, h) {
    round(ctx, 1.5, y + 1.5, w - 3, h - 3, 5, '#8c1f2b');
    ctx.lineWidth = 1.6; ctx.strokeStyle = '#ffd45e'; round(ctx, 5, y + 5, w - 10, h - 10, 3, '#a92a34');
    words(ctx, 'BAO', w / 2, y + 21, 17, '#ffd45e', { most: w - 16, weight: 950 }); words(ctx, '8 for $8', w / 2, y + 33, 9.5, '#ffeec2', { most: w - 14 });
  },
  table(ctx, w, top, pole, base) { // (a round steamer basket on a stand)
    trestle(ctx, pole, base, '#a2543f');
    round(ctx, 1.5, top.y + 1.5, w - 3, top.h - 3, 4, '#d9a760');
    for (let n = 0; n < 7; n++) box(ctx, 6 + n * (w - 14) / 6, top.y + 6, 2, top.h - 9, '#a97838');
    box(ctx, 3, top.y + 3, w - 6, 3, '#fff0d0');
  },
  tray(ctx, w, y, h) { // (steamers up to the sky)
    pile(y, h, 34, (at, tall, n) => {
      block(ctx, 0, at, w, tall, n % 2 ? '#e0b26c' : '#d6a35c', 6);
      box(ctx, 3, at + 3, w - 6, 3.5, '#fbe5b8');
      for (let k = 0; k < 6; k++) box(ctx, 7 + k * (w - 16) / 5, at + 10, 2, tall - 16, '#a97838');
      if (n === 0) for (const a of [.28, .5, .72]) oval(ctx, w * a, at + 5, 6, 3, '#fff');
    });
  },
  aunty: stander({ // (the lady with the hand fan)
    shirt: '#c22f4e', pants: '#7a1f3a', hair: '#2f2430', handle: '#f4bd8c', skin: '#f4bd8c', stool: '#a2543f',
    chest(ctx, cx, y, w, unit) { for (const [a, b] of [[-8, 8], [7, 14], [-6, 24], [9, 29]]) star(ctx, cx + a, y + b * unit, 4, '#ffd45e', false, 5); },
    hat(ctx, cx, y, w, unit) { oval(ctx, cx + w * .3, y + 4 * unit, 4, 4 * unit, '#ffd45e'); },
    tool(ctx, { x, y, w, h }) { block(ctx, x, y, w, h, '#ffd45e', 5); for (let n = 1; n < 5; n++) box(ctx, x + n * w / 5, y + 3, 1.2, h - 6, '#c22f4e'); },
  }),
  /** Firecrackers from above, a pillar with a golden dragon round it from below. */
  tower(ctx, x, y, w, h, side) {
    ctx.strokeStyle = PROP; ctx.lineWidth = 2;
    if (side === 'top') {
      stroke(ctx, [[x, y], [x, y + h - 8]], '#ffd45e', 3);
      for (let at = y + h - 16, n = 0; at > y - 8; at -= 14, n++) for (const s of [-1, 1]) { ctx.save(); ctx.translate(x + s * 10, at); ctx.rotate(s * .5); round(ctx, -11, -5.500, 22, 11, 3, '#e33a2f'); box(ctx, s < 0 ? -10 : 6, -4.500, 4, 9, '#ffd45e'); ctx.restore(); }
      star(ctx, x, y + h - 8, 11, '#ffe27a', true, 8);
      return;
    }
    block(ctx, x - w / 2 + 4, y + 6, w - 8, h, '#a92a34', 2); block(ctx, x - w / 2, y, w, 14, '#ffd45e', 3);
    for (let at = y + 36; at < y + h; at += 34) { stroke(ctx, [[x - w / 2 + 6, at + 12], [x, at + 16, x + w / 2 - 6, at - 6]], '#c98a2a', 11); stroke(ctx, [[x - w / 2 + 6, at + 12], [x, at + 16, x + w / 2 - 6, at - 6]], '#ffd45e', 7); }
  },
};
function beastEyes(ctx, mood, gap, y, r) {
  for (const s of [-1, 1]) { oval(ctx, s * gap, y, r, r * 1.05, '#fff', true); eye(ctx, s * gap + r * .3, y, mood === 'lost' ? r * .25 : r * .45); }
}
const villains = {
  lion(ctx, x, y, t, mood) { // (a lion-dance lion on two pairs of legs)
    const run = mood === 'chase' ? t * 13 : 0;
    ctx.save(); ctx.translate(x - 4, y); ctx.lineWidth = 2.6; ctx.strokeStyle = PROP;
    for (const [a, turn] of [[-52, 0], [-40, 3], [0, 1.5], [13, 4.6]]) { round(ctx, a - 6 + Math.sin(run + turn) * 8, -26, 13, 22, 4, '#ffd45e'); round(ctx, a - 7 + Math.sin(run + turn) * 8, -8, 17, 8, 4, '#e33a2f'); }
    shape(ctx, [[-66, -24], [-70, -66, -34, -66], [0, -72, 14, -52], [14, -22]], '#e33a2f');
    for (let n = 0; n < 6; n++) oval(ctx, -58 + n * 13, -24 + Math.abs(Math.sin(run + n)) * 2, 8, 5, '#fff3cf', true);
    for (let n = 0; n < 4; n++) star(ctx, -52 + n * 15, -48, 5, '#ffd45e');
    ctx.translate(14, -66 + Math.sin(run) * 5); ctx.rotate(mood === 'lost' ? -.3 : Math.sin(t * 6) * .1);
    for (let n = 0; n < 11; n++) oval(ctx, Math.cos(n * .57) * 34, Math.sin(n * .57) * 29, 9, 9, n % 2 ? '#fff3cf' : '#ffd45e', true);
    oval(ctx, 0, 0, 33, 28, '#e33a2f', true);
    shape(ctx, [[-9, -26], [0, -46, 9, -26]], '#ffd45e');
    beastEyes(ctx, mood, 14, -7, 10);
    for (const s of [-1, 1]) stroke(ctx, [[s * 26, -21], [s * 14, -25, s * 5, -17]], '#ffd45e', 5);
    oval(ctx, 0, 4, 7, 5, '#7ccb74', true);
    const open = mood === 'chase' ? 5 + 5 * Math.abs(Math.sin(t * 7)) : 4;
    shape(ctx, [[-20, 11], [0, 16, 20, 11], [18, 15 + open], [0, 21 + open, -18, 15 + open]], '#7a2734');
    for (let n = 0; n < 5; n++) oval(ctx, -14 + n * 7, 20 + open, 5, 4, '#fff3cf', true);
    ctx.restore();
  },
  dragon(ctx, x, y, t, mood) {
    ctx.save(); ctx.translate(x, y - 8); ctx.lineWidth = 2.8; ctx.strokeStyle = PROP;
    for (let n = 6; n >= 0; n--) { // (its body comes in from the left, up and down)
      const a = -96 + n * 15, b = -42 + Math.sin(t * 7 - n * .8) * 15 - n * 4;
      stroke(ctx, [[a, b + 12], [a, 8]], '#8c5a3a', 3);
      oval(ctx, a, b, 17, 17, n % 2 ? '#2f9e8f' : '#37b3a0', true); oval(ctx, a, b + 7, 10, 7, '#ffd45e');
      shape(ctx, [[a - 7, b - 14], [a, b - 28], [a + 7, b - 14]], '#ff8a3c');
    }
    ctx.translate(17, -88 + Math.sin(t * 7) * 7); ctx.rotate(mood === 'lost' ? .5 : 0);
    for (const s of [-1, 1]) stroke(ctx, [[-8 + s * 10, -20], [-14 + s * 14, -40, -26 + s * 16, -48]], '#ffd45e', 6);
    for (let n = 0; n < 6; n++) shape(ctx, [[-18, -20 + n * 8], [-46, -26 + n * 11 + Math.sin(t * 9 + n) * 4], [-16, -10 + n * 8]], n % 2 ? '#ff8a3c' : '#ffd45e');
    shape(ctx, [[-24, -10], [-22, -32, 4, -30], [24, -28, 32, -12], [48, -10, 47, 4], [28, 8, 14, 6], [-22, 14, -24, -10]], '#37b3a0');
    const open = mood === 'chase' ? 7 + 6 * Math.abs(Math.sin(t * 6)) : 4;
    shape(ctx, [[2, 7], [45, 5], [38, 8 + open], [22, 16 + open, 2, 12 + open]], '#7a2734');
    for (const a of [18, 29, 40]) shape(ctx, [[a - 4, 5], [a + 4, 5], [a, 13]], '#fff', false);
    shape(ctx, [[0, 11 + open], [22, 18 + open, 40, 8 + open], [30, 26 + open, 0, 21 + open]], '#37b3a0');
    oval(ctx, 41, -5, 3, 2.500, PROP);
    beastEyes(ctx, mood, 10, -17, 8.5);
    stroke(ctx, [[42, 0], [62, 8 + Math.sin(t * 5) * 8, 58, 28]], '#ffd45e', 3.4);
    ctx.restore();
  },
};
export const chinatown = { width: TILE, paint, props, villains, dry: true };
