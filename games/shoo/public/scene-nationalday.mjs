// 🎆 National Day: the bay at night, everybody's there with a little light, a birthday cake on the floating platform, fireworks
// over the towers, a band with drums and trumpets, a fountain that can't stop splashing, and the leader of two hundred pigeons.
import { block, box, dice, eye, fade, oval, pile, PROP, round, shape, stander, star, stroke, TILE, trestle, wash, words } from './scenekit.mjs';
import { TRIAL } from './trial.mjs';

const RED = '#ee3b46', WHITE = '#fffaf0', GOLD = '#ffc93f', NAVY = '#1d2f6f', BLUE = '#4f86e0', PALE = '#ffe9a8', SKIN = '#e0a273';

/** One firework, `r` big: rays with a bright end, or a willow whose rays hang down. */
function burst(ctx, x, y, r, color, tip, willow = 0) {
  const many = r > 70 ? 22 : 16;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 1.5);
  glow.addColorStop(0, `${color}66`); glow.addColorStop(1, `${color}00`);
  oval(ctx, x, y, r * 1.5, r * 1.5, glow);
  for (let ring = 0; ring < 2; ring++) for (let n = 0; n < many; n++) {
    const a = (n + ring * .5) * Math.PI * 2 / many, far = r * (ring ? .62 : 1), hang = willow * far;
    const at = part => [x + Math.cos(a) * far * part, y + Math.sin(a) * far * part + hang * part * part];
    const [ex, ey] = at(1), [mx, my] = at(.6);
    stroke(ctx, [at(.24), [mx, my - hang * .1, ex, ey]], ring ? tip : color, r > 70 ? 3 : 2.2);
    oval(ctx, ex, ey, r * .035 + 1.2, r * .035 + 1.2, ring ? color : tip);
  }
  star(ctx, x, y, r * .16, '#fff', false, 8);
}
/** A tower of the city with its lights on, and those lights again in the water. */
function tower(ctx, x, w, top, low, color, roll, roof = 0) {
  if (roof === 1) shape(ctx, [[x, top + 1], [x + w, top - 22], [x + w, top + 1]], color, false);
  if (roof === 2) { box(ctx, x + w / 2 - 1.5, top - 34, 3, 36, color); oval(ctx, x + w / 2, top - 35, 3.4, 3.4, '#ff8088'); }
  if (roof === 3) round(ctx, x + 6, top - 12, w - 12, 20, 8, color, false);
  box(ctx, x, top, w, low - top, color);
  for (let y = top + 9; y < low - 8; y += 13) for (let a = x + 7; a < x + w - 8; a += 11) if (roll() < .52) box(ctx, a, y, 6, 7, roll() < .8 ? '#ffe59c' : '#bfe0ff');
}
/** Two round concert halls with a spiky skin. */
function hall(ctx, x, low, w, h) {
  shape(ctx, [[x, low], [x + w * .08, low - h * 1.15, x + w / 2, low - h], [x + w * .92, low - h * 1.15, x + w, low]], '#6f8fd8', false);
  for (let row = 0; row < 4; row++) for (let n = 0; n < 9; n++) {
    const y = low - 8 - row * h * .22, half = w * (.44 - row * .062), a = x + w / 2 - half + n * half / 4.5;
    shape(ctx, [[a, y], [a + half / 5, y - h * .17], [a + half / 4.5, y]], (n + row) % 2 ? '#ffe59c' : '#a9c4f5', false);
  }
}
/** The big wheel, with a light in every cabin. */
function wheel(ctx, x, y, r, low) {
  stroke(ctx, [[x, y], [x - r * .5, low]], '#7f9ce0', 7); stroke(ctx, [[x, y], [x + r * .5, low]], '#7f9ce0', 7);
  ctx.lineWidth = 5; ctx.strokeStyle = '#a9c4f5'; oval(ctx, x, y, r, r, 'transparent', true);
  ctx.lineWidth = 2; oval(ctx, x, y, r * .84, r * .84, 'transparent', true);
  for (let n = 0; n < 20; n++) {
    const a = n * Math.PI / 10, cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r;
    stroke(ctx, [[x, y], [cx, cy]], '#8fabe8', 1.4);
    round(ctx, cx - 6, cy - 4, 12, 9, 4, n % 2 ? WHITE : '#ff7f86', false);
  }
  oval(ctx, x, y, 9, 9, GOLD);
}
function boat(ctx, x, y, size) { // (a river boat with eyes, looking where it goes)
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
  round(ctx, -34, -25, 52, 5, 2, '#ff8088', false);
  for (const a of [-31, -8, 13]) box(ctx, a, -22, 2.5, 16, WHITE);
  for (let n = 0; n < 5; n++) oval(ctx, -27 + n * 10, -17, 2.6, 3, PALE);
  shape(ctx, [[-46, -8], [38, -8], [50, -14], [42, 6], [-38, 6]], '#8a4a58', false); box(ctx, -42, -5, 86, 3, GOLD);
  oval(ctx, 37, -1, 4.5, 4.5, '#fff'); oval(ctx, 38.5, -1, 2, 2.4, PROP);
  ctx.restore();
}
/** Strings of little flags of every party: red, white, gold. */
function bunting(ctx, x, y, w, deep) {
  stroke(ctx, [[x, y], [x + w / 2, y + deep * 2, x + w, y]], '#dbe6ff', 2);
  for (let n = 1; n < 12; n++) {
    const t = n / 12, a = x + w * t, b = y + 4 * deep * t * (1 - t);
    shape(ctx, [[a - 8, b], [a + 8, b], [a, b + 19]], n % 2 ? '#ff5964' : '#ffffff', false);
  }
}
/** The cake on the platform. Nobody has told the pigeons it's made of wood. */
function cake(ctx, x, low) {
  for (const [w, h, y, color] of [[210, 40, 0, WHITE], [150, 36, 40, '#ff8088'], [92, 32, 76, WHITE]]) {
    round(ctx, x - w / 2, low - y - h, w, h, 7, color, false);
    const icing = color === WHITE ? '#ff5964' : WHITE;
    box(ctx, x - w / 2 + 3, low - y - h, w - 6, 7, icing);
    for (let a = x - w / 2 + 9; a < x + w / 2 - 4; a += 15) oval(ctx, a, low - y - h + 8, 6.5, 7, icing);
    for (let a = x - w / 2 + 12; a < x + w / 2 - 6; a += 18) star(ctx, a, low - y - 10, 4.5, GOLD);
  }
  for (let n = -2; n <= 2; n++) { round(ctx, x + n * 17 - 3, low - 130, 6, 23, 2, n % 2 ? '#ff5964' : '#8fc0ff', false); oval(ctx, x + n * 17, low - 137, 7, 10, '#ffd45e66'); oval(ctx, x + n * 17, low - 136, 3.4, 6, '#fff0b0'); }
}
function crowd(ctx, width, roll) {
  for (let row = 0; row < 4; row++) {
    const y = 508 + row * 27, size = 10 + row * 2, dark = ['#4965b0', '#3d579f', '#324a8d', '#293e7b'][row];
    for (let x = row * 11; x < width; x += size * 2.7) {
      const at = x + roll(-3, 3), up = y + roll(-4, 4), kind = roll();
      round(ctx, at - size * 1.15, up + size * .7, size * 2.3, 40, size * .9, dark, false);
      oval(ctx, at, up, size * .82, size * .92, dark);
      if (kind < .16) { oval(ctx, at - size * .75, up - size * .75, size * .36, size * .36, dark); oval(ctx, at + size * .75, up - size * .75, size * .36, size * .36, dark); } // (hair in two buns)
      if (kind > .4) { // (arm up, light on)
        const side = kind > .7 ? 1 : -1, a = at + side * size * 1.25, b = up - size * 1.5, light = ['#ff7f86', '#ffffff', '#ffe07a'][Math.floor(roll(0, 3))];
        stroke(ctx, [[at + side * size * .9, up + size], [a, b + 6]], dark, 4 + row * .5);
        oval(ctx, a, b - 2, 6 + row, 8 + row, `${light}44`); round(ctx, a - 1.8, b - 8, 3.6, 13, 1.8, light, false);
      }
    }
  }
}
function paint(ctx, width, height, bleed) {
  const roll = dice(181);
  fade(ctx, 0, -bleed, width, bleed + 410, '#0c1a57', '#17307f', '#2a55ab', '#5c8fd6');
  for (let n = 0; n < 80; n++) oval(ctx, roll(0, width), roll(-bleed, 220), 1.4, 1.4, '#dfeaff');
  for (const [x, a] of [[640, -120], [700, 60], [1130, -70], [1200, 110]]) shape(ctx, [[x - 6, 440], [x + a - 34, -bleed], [x + a + 34, -bleed], [x + 6, 440]], '#ffffff16', false); // (searchlights)
  for (const [x, y, r, color, tip, willow] of [[170, 170, 88, '#ff5964', '#ffd45e'], [410, 96, 58, '#ffffff', '#ff8088'], [600, 214, 50, '#ffd45e', '#ffffff'], [905, TRIAL ? 100 : 138, TRIAL ? 98 : 108, '#ffd45e', '#fff4cf', .45],
    [1150, 214, 52, '#ff5964', '#ffffff'], [1330, 104, 74, '#ffffff', '#8fc0ff'], [1610, 92, 62, '#ff5964', '#ffd45e'], [1800, 196, 78, '#ffd45e', '#ff8088', .3]]) burst(ctx, x, y, r, color, tip, willow);
  // ---- the city on the other side
  for (let x = 0; x < width; x += 52) tower(ctx, x, 49, 338 + roll(-26, 30), 412, '#4a70bf', roll);
  for (const [x, w, top, roof] of [[24, 56, 262, 2], [92, 66, 226, 1], [170, 50, 286, 3], [232, 74, 244, 0], [318, 54, 206, 2], [384, 62, 274, 1], [1256, 56, 268, 3], [1322, 68, 238, 2], [1836, 60, 258, 1]]) tower(ctx, x, w, top, 412, '#33549f', roll, roof);
  hall(ctx, 470, 412, 128, 74); hall(ctx, 612, 412, 104, 62);
  wheel(ctx, 1604, 296, 96, 412);
  // ---- the bay
  fade(ctx, 0, 410, width, 100, '#3f74c4', '#1f4694'); box(ctx, 0, 408, width, 4, '#a9c8f5');
  for (let n = 0; n < 190; n++) { const y = 417 + roll(0, 74); box(ctx, roll(0, width), y, roll(10, 30), 2, ['#ffe59c99', '#ffffff77', '#ff8f9777', '#8fc0ff88'][n % 4]); }
  boat(ctx, 330, 452, 1.1); boat(ctx, 1440, 462, 1.25); boat(ctx, 1760, 440, .8);
  // ---- the floating platform, and what floats on it
  shape(ctx, [[640, 462], [1190, 462], [1214, 484], [616, 484]], '#dfe8fb', false); shape(ctx, [[616, 484], [1214, 484], [1204, 498], [626, 498]], '#ff5964', false);
  for (let x = 632; x < 1204; x += 22) oval(ctx, x, 490, 3.4, 3.4, '#fff2c0');
  cake(ctx, 915, 466);
  for (let n = 0; n < 14; n++) { // (the band, very far away and very loud)
    const x = 662 + n * 37 + (n > 6 ? 25 : 0);
    if (Math.abs(x - 915) < 112) continue;
    round(ctx, x - 6, 446, 12, 24, 3, n % 2 ? '#fffaf0' : '#ff5964', false); oval(ctx, x, 440, 5.5, 6, SKIN); round(ctx, x - 5, 428, 10, 8, 2, NAVY, false); round(ctx, x - 9, 453, 9, 8, 2, GOLD, false);
  }
  for (let n = 0; n < 6; n++) bunting(ctx, n * 320, 78, 320, n % 2 ? 20 : 27);
  fade(ctx, 0, 498, width, 112, '#3a5aa8', '#233a78');
  crowd(ctx, width, roll);
  wash(ctx, width, height, bleed, { veil: 'rgba(112,150,226,.25)', floor: '#24397a', edge: '#131f4a' });
}

/** A fun-pack: one bag, a hundred things. */
const missile = (ctx, x, y, angle, lingering, size = 9) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle * .6); ctx.scale(size / 11, size / 11);
  if (lingering) oval(ctx, 0, 0, 18, 18, '#ffffffcc');
  ctx.lineWidth = 2; ctx.strokeStyle = lingering ? '#be1431' : PROP;
  stroke(ctx, [[-6, -8], [-9, -18, 0, -16], [9, -18, 6, -8]], PROP, 3);
  shape(ctx, [[-9, -9], [9, -9], [14, 3, 11, 11], [-11, 11], [-14, 3, -9, -9]], BLUE);
  box(ctx, -9, -7, 18, 3.5, GOLD);
  eye(ctx, -4, 1, 1.8, '#fff'); eye(ctx, 4, 1, 1.8, '#fff'); stroke(ctx, [[-4, 5], [0, 9, 4, 5]], '#fff', 1.8);
  ctx.restore();
};
function drum(ctx, x, y, w, h, color) {
  block(ctx, x, y, w, h, color, 5);
  const top = y + 7, low = y + h - 7, many = Math.round(w / 15);
  if (h > 22) for (let n = 0; n < many; n++) { const a = x + 5 + n * (w - 10) / many, wide = (w - 10) / many; stroke(ctx, [[a, top], [a + wide / 2, low], [a + wide, top]], WHITE, 2); }
  const rim = h > 22 ? 5 : 3;
  box(ctx, x + 2.5, y + 2.5, w - 5, rim, GOLD); box(ctx, x + 2.5, y + h - 2.5 - rim, w - 5, rim, GOLD);
}
function speaker(ctx, x, y, w, h, time, n) {
  block(ctx, x, y, w, h, '#33478f', 5);
  const r = Math.min(h / 2 - 5, w * .2), thump = 1 + .07 * Math.sin(time * 9 + n);
  for (const a of [.29, .71]) { oval(ctx, x + w * a, y + h / 2, r, r, '#dce7ff'); oval(ctx, x + w * a, y + h / 2, r * .76 * thump, r * .76 * thump, NAVY); oval(ctx, x + w * a, y + h / 2, r * .3 * thump, r * .3 * thump, GOLD); }
  for (const a of [6.5, w - 6.5]) for (const b of [6.5, h - 6.5]) oval(ctx, x + a, y + b, 1.4, 1.4, '#a9c4f5');
}

const bandsman = stander({ // (she has practised since March)
  shirt: WHITE, pants: NAVY, hair: '#3a2c38', skin: SKIN, handle: GOLD, stool: BLUE,
  chest(ctx, cx, y, w, unit) {
    shape(ctx, [[cx - w * .36, y + 5 * unit], [cx - w * .16, y + 4 * unit], [cx + w * .38, y + 34 * unit], [cx + w * .2, y + 35 * unit]], BLUE, false);
    for (let n = 0; n < 3; n++) oval(ctx, cx + w * .2, y + (9 + n * 8) * unit, 2, 2, GOLD);
    for (const s of [-1, 1]) round(ctx, cx + s * w * .34 - 5, y + 2.5, 10, 4, 2, GOLD, false);
  },
  hat(ctx, cx, y, w, unit) {
    round(ctx, cx - w * .36, y + 1, w * .72, 10 * unit, [4, 4, 0, 0], NAVY, false); box(ctx, cx - w * .36, y + 7 * unit, w * .72, 3 * unit, GOLD);
    star(ctx, cx, y + 4.5 * unit, 3.4, WHITE);
  },
  tool(ctx, { x, y, w, h }) { // (the bell of the trumpet. Toot!)
    ctx.lineWidth = 2.2; ctx.strokeStyle = PROP;
    shape(ctx, [[x + 1.2, y + 1.2], [x + w * .4, y + h * .3, x + w, y + h * .36], [x + w, y + h - 1.2], [x + w * .4, y + h * .92, x + 1.2, y + h - 1.2]], GOLD);
    box(ctx, x + 2.5, y + 3.5, 3, h - 7, PALE);
  },
});
const props = {
  mount: '#dfe8fb',
  missile,
  thrower(ctx, x, y) { // (a very happy child: catch!)
    ctx.lineWidth = 2; ctx.strokeStyle = PROP;
    stroke(ctx, [[x + 12, y + 14], [x + 19, y - 4]], PROP, 7); stroke(ctx, [[x + 12, y + 14], [x + 19, y - 4]], SKIN, 4);
    round(ctx, x + 16, y - 21, 6, 18, 3, PALE);
    for (const s of [-1, 1]) oval(ctx, x + s * 11, y - 10, 5.5, 5.5, '#3a2c38', true);
    oval(ctx, x, y, 13, 13, '#3a2c38', true); oval(ctx, x, y + 2.5, 10.5, 10, SKIN);
    for (const s of [-1, 1]) stroke(ctx, [[x + s * 4.5 - 2.5, y + 1], [x + s * 4.5, y - 2.5, x + s * 4.5 + 2.5, y + 1]], PROP, 2);
    star(ctx, x + 7.5, y + 5, 3, GOLD);
    shape(ctx, [[x - 5, y + 4], [x + 4, y + 4], [x, y + 13, x - 5, y + 4]], '#8a2734', false);
  },
  fan(ctx, w, y, h, time) { // (a wheel of fire, turning)
    block(ctx, 0, y, w, h, GOLD, 21);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(5.5, y + 5.5, w - 11, h - 11, 16); ctx.fillStyle = NAVY; ctx.fill(); ctx.clip();
    ctx.translate(w / 2, y + h / 2); ctx.rotate(time * 5);
    for (let n = 0; n < 8; n++) {
      stroke(ctx, [[5, 0], [w * .24, 3, w * .46, 15]], n % 2 ? '#ff5964' : WHITE, 5);
      oval(ctx, w * .3, -4, 1.8, 1.8, GOLD);
      ctx.rotate(Math.PI / 4);
    }
    ctx.restore();
    ctx.strokeStyle = PROP; ctx.lineWidth = 2; star(ctx, w / 2, y + h / 2, 10, GOLD, true);
    for (let n = 0; n < 5; n++) for (const b of [y + 4, y + h - 4]) oval(ctx, w * (.26 + n * .12), b, 1.5, 1.5, '#fff');
  },
  lamp(ctx, w, y, h, time) { // (a paper lantern, red and white, with a tassel)
    const many = 7, each = (w - 5) / many;
    block(ctx, 0, y, w, h, WHITE, 13);
    ctx.save(); ctx.beginPath(); ctx.roundRect(2.5, y + 2.5, w - 5, h - 5, 11); ctx.clip();
    for (let n = 0; n < many; n += 2) box(ctx, 2.5 + n * each, y, each, h, RED);
    oval(ctx, w / 2, y + h / 2, w * .3, h * .3, '#fff1b866');
    box(ctx, 0, y + 2.5, w, 3.5, GOLD); box(ctx, 0, y + h - 6, w, 3.5, GOLD);
    ctx.restore();
    for (const a of [-4, 0, 4]) stroke(ctx, [[w / 2 + a, y + h], [w / 2 + a * 1.3 + Math.sin(time * 4 + a) * 2, y + h + 10]], GOLD, 1.8);
  },
  sign(ctx, w, y, h, time) {
    block(ctx, 0, y, w, h, RED, 6); round(ctx, 7, y + 7, w - 14, h - 14, 3, WHITE, false);
    const many = Math.round(w / 10), on = Math.floor(time * 4);
    for (let n = 0; n < many; n++) for (const [b, odd] of [[y + 4.8, 0], [y + h - 4.8, 1]]) oval(ctx, 7 + n * (w - 14) / (many - 1), b, 1.7, 1.7, (n + odd + on) % 2 ? '#fff' : GOLD);
    words(ctx, 'HAPPY', w / 2, y + 19.5, 12, RED, { most: w - 19, weight: 950 }); words(ctx, 'BIRTHDAY!', w / 2, y + 31, 11, NAVY, { most: w - 18, weight: 950 });
  },
  table(ctx, w, top, pole, base) { // (a drum on a stand)
    trestle(ctx, pole, base, '#dfe8fb');
    drum(ctx, 0, top.y, w, top.h, RED);
    for (let n = 0; n < 6; n++) box(ctx, 7 + n * (w - 19) / 5, top.y + 5.5, 5, 6, WHITE);
    if (pole.h > 44) block(ctx, pole.x, pole.y + 14, pole.w, 9, GOLD, 2);
  },
  tray(ctx, w, y, h, time = 0) { // (loud, louder, loudest)
    pile(y, h, 38, (at, tall, n) => { if ((n + Math.round(w)) % 3 === 0) drum(ctx, 0, at, w, tall, n % 2 ? BLUE : RED); else speaker(ctx, 0, at, w, tall, time, n); });
  },
  aunty(ctx, object, time) {
    bandsman(ctx, object, time);
    const stool = object.parts[5];
    if (!stool || stool.h < 22) return;
    box(ctx, stool.x + 2.5, stool.y + 2.5, stool.w - 5, 5, GOLD);
    if (stool.h > 38) star(ctx, stool.x + stool.w / 2, stool.y + stool.h / 2 + 3, 10, WHITE);
  },
  /** Party flags on a string from above, a fountain of sparks from below. */
  tower(ctx, x, y, w, h, side) {
    const left = x - w / 2;
    ctx.strokeStyle = PROP; ctx.lineWidth = 2;
    if (side === 'top') {
      const low = y + h, colours = [RED, WHITE, GOLD, '#7fb0ff'];
      stroke(ctx, [[x, y - 4], [x, low - 16]], '#dfe8fb', 3);
      for (let at = low - 40, row = 0; at > y - 26; at -= 21, row++) {
        for (let n = 0; n < 3; n++) { const a = left + 1 + n * (w - 2) / 3; shape(ctx, [[a, at], [a + (w - 2) / 3, at], [a + (w - 2) / 6, at + 20]], colours[(n + row) % 4]); }
        stroke(ctx, [[left + 1.5, at], [left + w - 1.5, at]], PROP, 4); stroke(ctx, [[left + 1.5, at], [left + w - 1.5, at]], WHITE, 1.6);
      }
      star(ctx, x, low - 13, 15, GOLD, true); eye(ctx, x - 3.5, low - 14, 1.6); eye(ctx, x + 3.5, low - 14, 1.6);
      return;
    }
    // (its middle is white hot; the head is as wide as what you bump into)
    shape(ctx, [[left + 1, y + 22], [left + 1, y + 1, x, y + 1], [left + w - 1, y + 1, left + w - 1, y + 22], [left + w - 4, y + h], [left + 4, y + h]], '#ff9a2e');
    shape(ctx, [[left + 6, y + 24], [left + 7, y + 6, x, y + 6], [left + w - 7, y + 6, left + w - 6, y + 24], [x + 9, y + h], [x - 9, y + h]], GOLD, false);
    shape(ctx, [[x - 9, y + 26], [x, y + 8, x + 9, y + 26], [x + 4, y + h], [x - 4, y + h]], '#fffbe4', false);
    star(ctx, x, y + 22, 21, '#fffbe4', true, 9); star(ctx, x, y + 22, 11, GOLD, false, 9);
    for (let at = y + 52, n = 0; at < y + h - 34; at += 13, n++) star(ctx, x + (n % 2 ? 1 : -1) * (13 - n % 3 * 3), at, 5.5 - n % 3, n % 3 ? '#fff' : '#ff5964', false, 4, n);
    if (h > 44) { block(ctx, left, y + h - 30, w, 30, NAVY, 4); box(ctx, left + 2.5, y + h - 24, w - 5, 4, GOLD); star(ctx, x, y + h - 11, 6, WHITE); }
  },
};

const STONE = '#f7f1e1', SHADE = '#d9cfb8', CURL = '#ece2c9', WATER = '#8fdcf7';
const villains = {
  merlion(ctx, x, y, t, mood) { // (a fountain with a lion's head and a fish's tail, and the giggles)
    const chase = mood === 'chase', lost = mood === 'lost', hop = chase ? Math.abs(Math.sin(t * 6)) : 0;
    ctx.save(); ctx.translate(x - 2, y); ctx.lineWidth = 2.8; ctx.strokeStyle = PROP;
    for (const [a, r] of [[-30, 11], [32, 11], [-12, 13], [14, 13]]) oval(ctx, a + Math.sin(t * 7 + a) * 2, -r + 2, r + 5, r, WATER, true); // (it rides its own wave)
    box(ctx, -34, -12, 70, 9, WATER);
    ctx.translate(0, -7 - hop * 6); ctx.rotate(lost ? -.08 : Math.sin(t * 6) * .035);
    const flip = Math.sin(t * 8) * 4; // (the tail)
    shape(ctx, [[-14, -8], [-50, -6, -49, -38], [-66, -50 + flip], [-49, -52], [-40, -68 + flip], [-36, -42], [-32, -26, -16, -30]], CURL);
    for (const [a, b] of [[-57, -47], [-42, -58]]) stroke(ctx, [[-45, -42], [a, b + flip * .7]], SHADE, 2.2);
    shape(ctx, [[-22, 0], [-38, -40, -20, -78], [24, -80], [42, -42, 25, 0]], STONE);
    for (let row = 0; row < 5; row++) for (let n = 0; n < 4; n++) {
      const a = -20 + n * 12 + row % 2 * 6, b = -58 + row * 11;
      stroke(ctx, [[a - 5, b], [a, b + 8, a + 5, b]], n % 2 ? SHADE : '#a9cfe0', 2.4);
    }
    shape(ctx, [[8, -46], [32, -46, 36, -26], [20, -24, 8, -34]], CURL); stroke(ctx, [[14, -41], [29, -31]], SHADE, 2.2); // (a fin to wave with)
    ctx.translate(4, -97); ctx.rotate(lost ? -.12 : chase ? Math.sin(t * 9) * .05 : 0);
    for (let n = 0; n < 11; n++) { const a = n * .571 + .5; oval(ctx, Math.cos(a) * 27 - 3, Math.sin(a) * 25, 10.5, 10.5, n % 2 ? CURL : STONE, true); stroke(ctx, [[Math.cos(a) * 29 - 7, Math.sin(a) * 27], [Math.cos(a) * 32 - 3, Math.sin(a) * 31 - 3, Math.cos(a) * 30, Math.sin(a) * 27 + 2]], SHADE, 2); }
    oval(ctx, 0, 0, 25, 24, STONE, true);
    for (const s of [-1, 1]) { oval(ctx, -2 + s * 16, -21, 6.5, 6.5, STONE, true); oval(ctx, -2 + s * 16, -20, 3, 3, '#ffb7a8'); }
    if (chase) { // (splash!)
      const jet = [[27, 9], [50, 4, 62, 34 + Math.sin(t * 10) * 3]];
      stroke(ctx, jet, PROP, 14); stroke(ctx, jet, WATER, 9); stroke(ctx, [[29, 7], [47, 4, 58, 24]], '#fff', 2.6);
      for (let n = 0; n < 4; n++) { const at = (t * 1.6 + n / 4) % 1; oval(ctx, 58 + n * 4, 34 + at * 34, 3.6, 4.6, WATER, true); }
    }
    oval(ctx, 13, 8, 15, 11.5, '#fffdf4', true);
    shape(ctx, [[8, -3], [22, -3], [15, 6]], '#e58f7d');
    if (chase) oval(ctx, 21, 11, 6, 6.5, '#7a2734', true);
    else { stroke(ctx, [[5, 9], [10, 15, 15, 9], [20, 15, 25, 9]], PROP, 2.6); if (lost) oval(ctx, 25, 19 + Math.sin(t * 6) * 2, 3.4, 4.6, WATER, true); }
    if (lost || mood === 'glad') for (const a of [-7, 13]) stroke(ctx, [[a - 5, -7], [a, -13, a + 5, -7]], PROP, 2.8);
    else for (const a of [-6, 13]) { oval(ctx, a, -9, 6, 7, '#fff', true); eye(ctx, a + 1.8, -8.5, 3); }
    for (const [a, b] of [[-12, 3], [30, 0]]) oval(ctx, a, b, 4, 2.6, '#ffb7a8');
    ctx.translate(-3, -23); ctx.rotate(-.12); // (it's a party)
    shape(ctx, [[-11, 0], [0, -20], [11, 0], [0, 4, -11, 0]], '#8f7ae0'); oval(ctx, -3, -4, 2, 2, GOLD); oval(ctx, 3, -8, 1.8, 1.8, GOLD); oval(ctx, 0, -20, 3.6, 3.6, GOLD, true);
    ctx.restore();
  },
  drummajor(ctx, x, y, t, mood) { // (nobody's enemy: he shows the way, and at the end he takes off with everybody)
    const chase = mood === 'chase', home = mood === 'lost', sorry = mood === 'glad', step = chase ? t * 10 : 0, DOVE = '#93abd8', LIGHT = '#c3d3f2';
    const since = home ? Math.max(0, 36 - x) / 90 : 0; // (he doesn't fall behind like the others, he goes up)
    ctx.save(); ctx.translate(home ? 44 + since * 120 : x + 8, y - since * since * 560); ctx.lineWidth = 2.8; ctx.strokeStyle = PROP;
    if (home) ctx.rotate(-.14);
    for (const s of [-1, 1]) { // (knees up!)
      const up = chase ? Math.max(0, Math.sin(step + (s > 0 ? Math.PI : 0))) * 12 : 0;
      stroke(ctx, [[s * 10, -18], [s * 11 + up * .4, -4 - up]], PROP, 7.5); stroke(ctx, [[s * 10, -18], [s * 11 + up * .4, -4 - up]], '#f59a2f', 4.5);
      stroke(ctx, [[s * 11 + up * .4 - 5, -2.5 - up], [s * 11 + up * .4 + 9, -2.5 - up]], PROP, 6.5); stroke(ctx, [[s * 11 + up * .4 - 5, -2.5 - up], [s * 11 + up * .4 + 9, -2.5 - up]], '#f59a2f', 3.6);
    }
    ctx.translate(0, chase ? -Math.abs(Math.cos(step)) * 3 : 0);
    shape(ctx, [[-22, -52], [-54, -40], [-52, -28], [-44, -30], [-40, -21], [-18, -26]], '#7b93c4');
    oval(ctx, 0, -46, 32, 32, DOVE, true);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -46, 30.6, 30.6, 0, 0, Math.PI * 2); ctx.clip(); // (the uniform)
    shape(ctx, [[-14, -84], [40, -84], [40, -14], [-2, -12], [-20, -44, -14, -84]], WHITE);
    shape(ctx, [[-20, -76], [-6, -82], [40, -34], [40, -18]], BLUE);
    ctx.restore();
    for (let n = 0; n < 3; n++) oval(ctx, 21 - n * 3, -57 + n * 14, 2.8, 2.8, GOLD, true);
    ctx.save(); ctx.translate(-10, -58); ctx.rotate(home ? 1.1 + Math.sin(t * 22) * .7 : chase ? Math.sin(step) * .3 : .1); // (one wing keeps the beat)
    shape(ctx, [[3, -8], [-20, -4, -30, 26], [-22, 24], [-19, 33], [-11, 27], [-5, 34], [0, 24], [12, 8, 3, -8]], '#7b93c4'); stroke(ctx, [[-5, 4], [-16, 9, -20, 20]], LIGHT, 2.6);
    for (let n = 0; n < 4; n++) stroke(ctx, [[-7 + n * 4, -4], [-9 + n * 4.5, 5]], GOLD, 3);
    ctx.restore();
    // ---- the other holds the baton
    const hand = [36, -76 + Math.sin(step) * 5];
    stroke(ctx, [[20, -56], [32, -54, ...hand]], PROP, 14); stroke(ctx, [[20, -56], [32, -54, ...hand]], '#7b93c4', 8.5);
    ctx.save(); ctx.translate(...hand); ctx.rotate(chase || home ? t * 8 : .5);
    stroke(ctx, [[0, -21], [0, 21]], PROP, 7); stroke(ctx, [[0, -21], [0, 21]], '#fff', 3.6); oval(ctx, 0, -22, 6.5, 6.5, GOLD, true); oval(ctx, 0, 22, 4, 4, GOLD, true);
    ctx.restore();
    ctx.translate(4, -91); ctx.rotate(sorry ? .14 : Math.sin(step / 2) * .06);
    round(ctx, -17, 14, 33, 9, 4, '#5cbfa8'); // (a pigeon's collar shines by itself)
    oval(ctx, 0, 0, 22, 20.5, DOVE, true); oval(ctx, 8, 6, 10, 8, LIGHT);
    if (!sorry) shape(ctx, [[16, 5], [24, 9, 29, 8], [24, 18, 13, 12]], '#d97e1e');
    shape(ctx, [[15, -4], [31, -4, 34, 6], [24, 8, 14, 6]], '#f8a838'); oval(ctx, 17, -4, 4.4, 3, '#fff', true);
    if (home) for (const a of [-5, 9]) stroke(ctx, [[a - 4, -3], [a, -9, a + 4, -3]], PROP, 2.8);
    else for (const a of [-5, 9]) { oval(ctx, a, -5, 5.6, 6.6, '#fff', true); eye(ctx, a + (sorry ? 0 : 1.6), sorry ? -3.5 : -5, 2.8); }
    if (sorry) { stroke(ctx, [[-11, -13], [-3, -16]], PROP, 2.6); stroke(ctx, [[15, -13], [8, -16]], PROP, 2.6); }
    oval(ctx, -11, 5, 4, 2.6, '#ffb0b4');
    ctx.translate(-1, -15); ctx.rotate(-.06); // (the hat, taller than his ideas)
    shape(ctx, [[-1, -28], [-11, -40, 1, -44], [13, -40, 3, -28]], RED);
    shape(ctx, [[-16, 0], [-19, -28], [18, -28], [15, 0], [0, 4, -16, 0]], WHITE); shape(ctx, [[-16, 1], [-16.6, -6], [15.7, -6], [15, 1], [0, 5, -16, 1]], GOLD);
    star(ctx, 0, -16, 7, GOLD, true); round(ctx, 2, 0, 20, 4.5, 2, NAVY);
    ctx.restore();
  },
};
export const nationalday = { width: TILE, paint, props, villains, dry: true };
