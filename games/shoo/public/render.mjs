import { CEILING, FLOOR, HEIGHT, PIGEON_X, WIDTH, RADIUS, FOOD_POINTS, HEIST_GRAB_HALF_WIDTH, HEIST_SNATCH_REACH, heistPoints, PRESENT_RADIUS, CLOSE_POINTS, hitRadius, createPose, obstacleAt, obstaclePose, speedAt, SLIPPER_CHIRP_TIME, SLIPPER_FLIGHT, SLIPPER_GRAVITY, SLIPPER_ORIGIN_Y, SLIPPER_WINDUP, TICK } from './engine.mjs';

const INK = '#2a3543';
const PROP_INK = '#3a2430';
const CLOSE_POP = `+${CLOSE_POINTS} CLOSE!`;
const SHAKE_TIME = .25;
const CLOSE_FLASH_TIME = .16;
const SHIELD_FLASH_TIME = .1;
const SNATCH_FADE_TIME = .24;
const TILE_BAY = 240;
const STALLS = [
  ['Ah Seng', 'CHICKEN RICE', '#9d4441'],
  ['Kopi Kakis', 'COFFEE & TOAST', '#366b68'],
  ['Mdm Lim’s', 'NOODLE HOUSE', '#6f5389'],
  ['Hup Hup', 'MEE GORENG', '#9a542f'],
  ['Uncle Lim Satay', 'SATAY', '#426a3d'],
  ['Ah Ma Kueh', 'NYONYA KUEH', '#984974'],
  ['Teh Tarik Bros', 'PULLED TEA', '#466c98'],
  ['Ah Huat Prawn Mee', 'PRAWN NOODLES', '#9a641e'],
];
const TILE_WIDTH = TILE_BAY * STALLS.length;
export const WORLD_LEFT = .2; // (keep in step with --play-edge in style.css)
const fonts = [];
for (const size of [14, 16, 23, 25, 34, 44]) {
  fonts[size] = `${size >= 24 ? 'italic 950' : '900'} ${size}px system-ui, sans-serif`;
}
const heistLabels = {};
const heistPops = [];
for (const food of Object.keys(FOOD_POINTS)) {
  heistLabels[food] = Array.from({ length: 4 }, (_, heat) =>
    Array.from({ length: 11 }, (_, halfWeight) => {
      const points = heistPoints({ heat, weight: halfWeight / 2 }, food);
      heistPops[points] = `+${points} HEIST!`;
      return `+${points}`;
    }));
}
// Maximum: 15 base × 3 streak × 2 Rush × 2.25 belly, rounded up.
const friesPops = Array.from({ length: 4 }, (_, multiplier) =>
  Array.from({ length: 204 }, (_, points) => `+${points}${multiplier > 1 ? `  ×${multiplier}` : ''}`));
const VICTIM_LINES = {
  uncle: ['Aiyoh my kopi!', 'WAH LAO EH!', 'Siao ah this bird!', 'Oi! Come back here!', 'My paper leh!', 'Kopi also cannot drink ah?'],
  aunty: ['EEYER!', 'My new blouse leh!', 'Come down here!', 'Aiyo, dirty bird!', 'Wah piang!', 'You wait, ah!'],
};
const EFFECT_LABELS = {
  emptyBelly: 'Belly empty!', escape: 'CANNOT CATCH ME!', rushSurvived: 'RUSH SURVIVED! +25',
  splatBlock: 'SPLAT! Blocked +20', ghostBeaten: 'GHOST BEATEN!', oi: 'OI!',
  shieldSaved: 'SAVED!', shieldBonus: '+25',
};
const ESCAPE_LABELS = { 15: '+15 HEAT BONUS', 30: '+30 HEAT BONUS', 45: '+45 HEAT BONUS' };
export const SLIPPER_WARNING_TIME = SLIPPER_FLIGHT;
const VICTIM_TIME = .95;
const BEST_TIME = 1.1;
const REACTIONS = {
  broom: 'SHOO!', fan: 'WHIRR!', lamp: 'BONK!', sign: 'BONK!',
  table: 'BLUR!', tray: 'BLUR!', floor: 'OOF!', slipper: 'KENA!',
};

function box(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function round(ctx, x, y, w, h, radius, color, stroke = false) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) ctx.stroke();
}
function oval(ctx, x, y, rx, ry, color, stroke = false) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) ctx.stroke();
}
function line(ctx, x, y, endX, endY) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.stroke();
}

function stall(ctx, x, name, menu, hue) {
  box(ctx, x, 144, TILE_BAY, 341, '#f2c08b');
  box(ctx, x + 10, 249, 220, 168, '#c49875');
  box(ctx, x + 12, 254, 216, 156, '#d2ad90');
  for (let n = 0; n < 7; n++) {
    box(ctx, x + 18 + n * 31, 260, 1, 141, '#bb9279');
  }
  box(ctx, x + 12, 371, 217, 46, '#cda48d');
  for (let n = 0; n < 4; n++) {
    oval(ctx, x + 51 + n * 37, 369, 16, 3, '#fff0d0');
    oval(ctx, x + 51 + n * 37, 366, 11, 3, n % 2 ? '#e8a96f' : '#b5ab82');
  }
  box(ctx, x + 8, 406, 224, 10, '#fbe1b2');
  box(ctx, x + 13, 416, 213, 54, '#cf9d82');
  for (let n = 0; n < 7; n++) box(ctx, x + 25 + n * 31, 421, 1, 49, '#e4b69b');
  box(ctx, x, 470, TILE_BAY, 8, '#af806a');
  round(ctx, x + 49, 148, 142, 51, 5, hue);
  round(ctx, x + 51, 150, 138, 47, 4, '#f7e1b8');
  ctx.textAlign = 'center';
  ctx.fillStyle = hue;
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText(name, x + 120, 171, 130);
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.fillText(menu, x + 120, 187);
  for (let n = 0; n < 10; n++) {
    round(ctx, x + 10 + 22 * n, 228, 22, 24, 3, n % 2 ? '#f8dba2' : '#df9d80');
  }

  // Pillars stay behind the flying lane. Lanterns hang across the open hall.
  box(ctx, x + 117, 77, 2, 26, '#a77665');
  oval(ctx, x + 118, 111, 19, 12, '#d98370');
  oval(ctx, x + 118, 111, 10, 12, '#eea090');
  box(ctx, x + 111, 122, 14, 3, '#a96b55');
  box(ctx, x + 117, 125, 2, 9, '#bd8664');
}

function pillar(ctx, x) {
  box(ctx, x - 8, 65, 16, 419, '#bd8c71');
  box(ctx, x - 5, 65, 8, 408, '#ffe4b7');
  box(ctx, x - 11, 459, 22, 25, '#9da99e');
}

function paintBackdrop(ctx, width, height, bleed) {
  box(ctx, 0, -bleed, width, height, '#f9dda6');
  box(ctx, 0, 35, width, 26, '#e7ad78');
  box(ctx, 0, 61, width, 15, '#f2bd81');
  box(ctx, 0, 76, width, 5, '#d59a77');
  box(ctx, 0, 133, width, 16, '#f8d49d');
  for (let x = 0; x < width; x += TILE_BAY) {
    const [name, menu, hue] = STALLS[x / TILE_BAY % STALLS.length];
    stall(ctx, x, name, menu, hue);
  }
  for (let x = 0; x <= width; x += TILE_BAY) pillar(ctx, x);
  box(ctx, 0, 478, width, height - 478 - bleed, '#e9ab8b');
  for (let row = 0, y = 480; y < HEIGHT; row++) {
    const depth = 17 + row * 6;
    for (let x = -40; x < width; x += 40) {
      box(ctx, x + row % 2 * 20, y, 39, depth - 1, row % 2 ? '#f8cbaa' : '#f3c3a1');
    }
    y += depth;
  }
  box(ctx, 0, -bleed, width, height, 'rgba(220,234,240,.58)');
  box(ctx, 0, FLOOR, width, 2, '#aa695c');
  box(ctx, 0, FLOOR + 4, width, height - FLOOR - bleed - 4, '#e7a788');
}

const PIGEON_DRAW = .72;

const plumage = {
  white: ['#f9eddb', '#fffaf1', '#d4d3e0'],
  brown: ['#b78054', '#ca9b74', '#8e5e41'],
  gold: ['#ffc649', '#ffdb7b', '#cd8c40'],
};
const grey = ['#afadbd', '#9594a7', '#85879d'];

function pigeon(ctx, x, y, tilt, wing, squash, radius, cosmetic, look = 0, chomp = 0, fear = false, smug = false, grin = false, puff = 0, shield = false) {
  const colours = plumage[cosmetic?.colour] ?? grey;
  const bodyColour = colours[0], headColour = colours[1], wingColour = colours[2];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  // (drawn about 46x34 units: the body matches the 26-unit hit circle, so a close shave looks close)
  const body = PIGEON_DRAW * radius / RADIUS;
  ctx.scale(body * (1 + squash * .45), body * (1 - squash));
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-9, 7);
  ctx.lineTo(-32, 2);
  ctx.lineTo(-26, 14);
  ctx.lineTo(-10, 12);
  ctx.closePath();
  ctx.fillStyle = '#73778c';
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#ad4d2c';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  line(ctx, 0, 12, 1, 19);
  line(ctx, 1, 19, 7, 19);
  line(ctx, 9, 12, 11, 18);
  line(ctx, 11, 18, 16, 18);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;

  for (let i = 0; puff > 0 && i < 4; i++) {
    oval(ctx, -19 + i * 5, -10 - 6 * puff, 3 + 2 * puff, 3 + 3 * puff, bodyColour, true);
  }
  oval(ctx, -4, 1, 21, 16, bodyColour, true);
  oval(ctx, 8, -5, 13, 15, '#467660', true);
  oval(ctx, 8, -1, 11, 8, '#6b5592');
  oval(ctx, 10, -7, 9, 5, '#649988');
  oval(ctx, 12, -13, 12, 11, headColour, true);
  const cheek = (radius - RADIUS) / .6;
  if (cheek > 0) oval(ctx, 15, -6, 7 + cheek * .85, 5 + cheek * .5, headColour, true);
  ctx.beginPath();
  ctx.moveTo(22, -14);
  ctx.lineTo(32, -10);
  ctx.lineTo(22, -7 + chomp * 7);
  ctx.closePath();
  ctx.fillStyle = '#f7b352';
  ctx.fill();
  ctx.stroke();
  if (chomp || grin) {
    ctx.lineWidth = 1.4;
    line(ctx, 21, -9 + chomp * 3, 30, -10);
    if (grin) oval(ctx, 23, -10, 3.5, 1.35, '#fff6dc');
  }
  const halfLid = smug && !fear;
  const eyeY = halfLid ? -14 : -15;
  const pupilY = eyeY + (fear || halfLid ? 0 : look);
  const pupilX = fear ? 16 : 18;
  oval(ctx, 16, eyeY, fear ? 7 : 5, fear ? 7.5 : halfLid ? 3 : 5.5, '#fff6dc');
  oval(ctx, pupilX, pupilY, fear ? 1.8 : 2.4, halfLid ? 1.9 : 3, INK);
  oval(ctx, pupilX + .6, pupilY - 1, .8, .8, '#fff');
  line(ctx, 11, fear ? -24 : halfLid ? -17 : -19, 20, fear ? -23 : halfLid ? -17 : -21);

  if (shield) {
    shieldHelmet(ctx, 12, -29);
  } else if (cosmetic?.hat === 'kopi') {
    round(ctx, 1, -39, 19, 15, 3, '#ffefc7', true);
    oval(ctx, 10, -39, 9, 3, '#744024', true);
    oval(ctx, 23, -34, 3, 4, '#ffefc7', true);
  } else if (cosmetic?.hat === 'chef') {
    round(ctx, 3, -35, 20, 11, 2, '#fffaf0', true);
    oval(ctx, 12, -38, 15, 8, '#fffaf0', true);
  } else if (cosmetic?.hat === 'flower') {
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;
      oval(ctx, 8 + 5 * Math.cos(angle), -25 + 5 * Math.sin(angle), 4, 4, '#e86b9e');
    }
    oval(ctx, 8, -25, 3, 3, '#ffcf54');
  }
  ctx.translate(-6, 3);
  ctx.rotate(wing);
  oval(ctx, -6, 0, 14, 8, wingColour, true);
  ctx.strokeStyle = '#5d647b';
  ctx.lineWidth = 2;
  line(ctx, -17, -2, -10, 0);
  line(ctx, -17, 2, -10, 3);
  ctx.restore();
}

function outlinedPart(ctx, part, color) {
  const { x, y, w, h } = part;
  box(ctx, x, y, w, h, PROP_INK);
  if (h > 2 && w > 3) {
    const rim = Math.min(3, h / 3);
    box(ctx, x + rim, y + rim, w - 2 * rim, h - 2 * rim, color);
  }
}

function contactShade(ctx, x, y, width) {
  oval(ctx, x, y, width * .61, 6, 'rgba(58,36,48,.08)');
  oval(ctx, x, y, width * .49, 3, 'rgba(58,36,48,.15)');
}

function hanging(ctx, object, time, lampLit) {
  const mount = object.parts[0], head = object.parts[1], extra = object.parts[2];
  contactShade(ctx, mount.x + 3, CEILING, 23);
  outlinedPart(ctx, mount, '#b27c60');
  if (extra) {
    contactShade(ctx, extra.x + 3, CEILING, 23);
    outlinedPart(ctx, extra, '#b27c60');
  }
  const { y, w, h } = head;
  outlinedPart(ctx, head, object.kind === 'fan' ? '#147a87' : '#bd302e');
  if (object.kind === 'fan') {
    round(ctx, 1.5, y + 1.5, w - 3, h - 3, 15, '#147a87', true);
    oval(ctx, w / 2, y + h / 2, w / 2 - 5, h / 2 - 4, '#bff7e8');
    ctx.save();
    ctx.translate(w / 2, y + h / 2);
    ctx.scale(w / 53, 1);
    ctx.rotate(time * 18);
    for (let trail = 0; trail < 3; trail++) {
      ctx.globalAlpha = trail === 2 ? 1 : .19;
      for (let blade = 0; blade < 3; blade++) {
        oval(ctx, 12, 0, 9, 4.5, '#145a70');
        ctx.rotate(Math.PI * 2 / 3);
      }
      ctx.rotate(.34);
    }
    oval(ctx, 0, 0, 5, 5, '#ffc653', true);
    ctx.restore();
  } else if (object.kind === 'lamp') {
    if (lampLit) {
      oval(ctx, w / 2, y + h + 11, w * .49, 25, 'rgba(255,218,102,.35)');
      oval(ctx, w / 2, y + h + 4, w * .35, 15, 'rgba(255,226,142,.6)');
    }
    oval(ctx, w / 2, y + h - 8, w * .25, 8, lampLit === false ? '#be9156' : '#ffb832');
    oval(ctx, w / 2, y + h - 8, w * .14, 7, lampLit === false ? '#e0c08c' : '#fff2ab', true);
    ctx.beginPath();
    ctx.moveTo(w * .22, y + 1.5);
    ctx.lineTo(w * .78, y + 1.5);
    ctx.lineTo(w - 2, y + h - 8);
    ctx.lineTo(2, y + h - 8);
    ctx.closePath();
    ctx.fillStyle = '#df3c27';
    ctx.fill();
    ctx.stroke();
    box(ctx, w * .22, y + 7, w * .55, 3, '#ffab66');
  } else {
    round(ctx, 1.5, y + 1.5, w - 3, h - 3, 4, '#bd302e', true);
    round(ctx, 5, y + 5, w - 10, h - 10, 2, '#ffcc52');
    ctx.textAlign = 'center';
    ctx.fillStyle = PROP_INK;
    ctx.font = '950 14px system-ui, sans-serif';
    ctx.fillText('CHICKEN', w / 2, y + 19, w - 13);
    ctx.fillText('RICE', w / 2, y + 33, w - 13);
  }
}

function aunty(ctx, parts, time, reaction, reduced) {
  const head = parts[0], blouse = parts[1], broom = parts[2];
  const handle = parts[3], trousers = parts[4], stool = parts[5];
  const unit = head.h / 30;
  const cx = head.x + head.w / 2;
  if (stool) {
    outlinedPart(ctx, stool, '#634036');
    box(ctx, stool.x + 6, stool.y + 5, stool.w - 12, Math.max(0, stool.h - 9), '#bc7148');
  }

  outlinedPart(ctx, trousers, '#36536c');
  box(ctx, cx - 1, trousers.y + 3 * unit, 2, 28 * unit, PROP_INK);
  for (let foot = 0; foot < 2; foot++) {
    const x = trousers.x + foot * trousers.w / 2;
    box(ctx, x + 2, trousers.y + 29 * unit, trousers.w / 2 - 3, 5 * unit, '#ff8b76');
  }
  outlinedPart(ctx, blouse, '#cf2c65');
  for (let n = 0; n < 10; n++) {
    const x = blouse.x + 5 + (n % 5) * (blouse.w - 10) / 4;
    const y = blouse.y + (9 + Math.floor(n / 5) * 15) * unit;
    oval(ctx, x, y, 2.1, 2.1 * unit, '#ffcf6a');
  }
  round(ctx, cx - blouse.w * .24, blouse.y + 13 * unit, blouse.w * .48, 23 * unit,
    2, '#2cb09e');
  box(ctx, cx - 5, blouse.y + 25 * unit, 10, 6 * unit, '#a0f1cf');

  outlinedPart(ctx, head, '#382638');
  for (let curl = 0; curl < 5; curl++) {
    oval(ctx, head.x + 5 + curl * (head.w - 10) / 4, head.y + 6 * unit,
      4, 4 * unit, curl % 2 ? '#734757' : '#553647');
  }
  const faceY = head.y + 18 * unit;
  oval(ctx, cx, faceY, head.w * .38, 10 * unit, reaction >= 0 ? '#f36453' : '#f9ad78');
  if (reaction >= 0) {
    for (let i = 0; i < (reduced ? 1 : 3); i++) {
      const rise = reduced ? 0 : (reaction * 2 + i / 3) % 1;
      oval(ctx, cx - 12 + i * 10, head.y - 6 - rise * 26, 4 + rise * 4, 3 + rise * 4, '#fff3db');
    }
  }
  oval(ctx, cx - 4, faceY - unit, 1.4, 1.7 * unit, PROP_INK);
  oval(ctx, cx + 4, faceY - unit, 1.4, 1.7 * unit, PROP_INK);
  ctx.lineWidth = 1.3;
  line(ctx, cx - 3, faceY + 5 * unit, cx + 3, faceY + 4 * unit);

  ctx.save();
  ctx.translate(reaction >= 0 && !reduced ? Math.sin(reaction * 65) * 6 * (1 - reaction / VICTIM_TIME) : 0, 0);
  outlinedPart(ctx, handle, '#d58a41');
  oval(ctx, head.x + 2, handle.y + handle.h / 2, 2, 2.6 * unit, '#f9ad78');
  oval(ctx, blouse.x + 5, blouse.y + 9 * unit, 3, 6 * unit, '#f9ad78');
  outlinedPart(ctx, broom, '#eeb644');
  // Only the straw detailing moves. The animated silhouette is the hitbox.
  ctx.lineWidth = 1;
  const wobble = Math.sin(time * 17) * unit;
  for (let n = 5; n < broom.w - 3; n += 4) {
    line(ctx, n, broom.y + 5 * unit, n - 1, broom.y + 10 * unit + wobble);
  }
  ctx.restore();
}

function standing(ctx, object, time, reaction, reduced) {
  const top = object.parts[0], pole = object.parts[1], base = object.parts[2];
  contactShade(ctx, object.kind === 'aunty' ? object.width * .69 : object.width / 2,
    FLOOR, object.kind === 'tray' ? object.width : object.width * .63);
  if (object.kind === 'aunty') {
    aunty(ctx, object.parts, time, reaction, reduced);
  } else if (object.kind === 'table') {
    outlinedPart(ctx, pole, '#398d93');
    outlinedPart(ctx, base, '#398d93');
    outlinedPart(ctx, top, '#e96232');
    round(ctx, 1.5, top.y + 1.5, top.w - 3, top.h - 3, 7, '#e96232', true);
    oval(ctx, top.w * .34, top.y + 7, 13, 4.5, '#fff2d4');
    oval(ctx, top.w * .34, top.y + 6, 8, 3, '#ac5428');
    oval(ctx, top.w * .32, top.y + 5, 3.5, 2, '#fff8db');
    round(ctx, top.w * .63, top.y + 3, 13, 8, 2, '#ee95b1');
    box(ctx, top.w * .63 + 4, top.y + 5, 6, 3, '#fff9ed');
  } else {
    outlinedPart(ctx, top, '#36bca7');
    const shelf = Math.min(34, top.h * .57);
    box(ctx, 5, top.y + 5, top.w - 10, shelf - 5, '#233e52');
    for (let n = 0; n < 3; n++) {
      box(ctx, 11 + n * 2, top.y + shelf - 3 - n * (shelf - 5) / 3,
        top.w - 22 - n * 4, 2, '#ffbd54');
    }
    ctx.fillStyle = PROP_INK;
    ctx.textAlign = 'center';
    ctx.font = '900 10px system-ui, sans-serif';
    ctx.fillText('TRAY RETURN', top.w / 2, top.y + Math.min(top.h - 3, shelf + 12), top.w - 8);
  }
}

function drawItem(ctx, x, y, type, time, run) {
  if (type === 'crumb') {
    oval(ctx, x, y, 4.7, 3.8, '#9d5029');
    oval(ctx, x - .7, y - .9, 3.3, 2.6, '#ffbf44');
    oval(ctx, x - 1.3, y - 1.7, 1.2, .8, '#fff0ad');
  } else if (type === 'fries') {
    y += 2 * Math.sin(time * 5);
    ctx.strokeStyle = PROP_INK;
    ctx.lineWidth = 2;
    for (let n = 0; n < 4; n++) {
      const offset = n === 1 ? 14 : n === 3 ? 9 : 11;
      round(ctx, x - 9 + n * 5, y - offset, 4, 16, 1, '#ffd449', true);
    }
    round(ctx, x - 10, y - 4, 20, 15, 3, '#dd2d35', true);
    oval(ctx, x, y + 3.5, 4, 3, '#ffe284');
  } else if (type === 'shield') {
    const glow = ctx.createRadialGradient(x, y, 5, x, y, 23);
    glow.addColorStop(0, 'rgba(255, 213, 98, .86)');
    glow.addColorStop(1, 'rgba(255, 213, 98, 0)');
    oval(ctx, x, y, 23, 23, glow);
    shieldHelmet(ctx, x, y);
  } else {
    ctx.save();
    ctx.translate(x, y);
    lettering(ctx, heistLabels[type][run.heat][run.weight * 2], 0, -27, 14, '#fff1ad');
    ctx.scale(1.35, 1.65);
    drawFood(ctx, type);
    ctx.restore();
  }
}

function createSnatchGlow() {
  const glow = document.createElement('canvas');
  glow.width = 2 * HEIST_GRAB_HALF_WIDTH;
  glow.height = 64;
  const ctx = glow.getContext('2d');
  const horizontal = ctx.createLinearGradient(0, 0, glow.width, 0);
  horizontal.addColorStop(0, 'rgba(255, 222, 134, .08)');
  horizontal.addColorStop(.5, '#ffde86');
  horizontal.addColorStop(1, 'rgba(255, 222, 134, .08)');
  ctx.fillStyle = horizontal;
  ctx.fillRect(0, 0, glow.width, glow.height);
  const vertical = ctx.createLinearGradient(0, 0, 0, glow.height);
  vertical.addColorStop(0, 'rgba(255, 255, 255, .12)');
  vertical.addColorStop(.6, '#fff');
  vertical.addColorStop(1, 'rgba(255, 255, 255, .4)');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = vertical;
  ctx.fillRect(0, 0, glow.width, glow.height);
  return glow;
}

function snatchColumn(ctx, glow, x, y, radius, time, opacity) {
  const height = radius + HEIST_SNATCH_REACH;
  ctx.globalAlpha = opacity * (.23 + .07 * Math.sin(time * 5));
  ctx.drawImage(glow, x - HEIST_GRAB_HALF_WIDTH, y - height, 2 * HEIST_GRAB_HALF_WIDTH, height);
  for (let i = 0; i < 3; i++) {
    const phase = (time * .65 + i / 3) % 1;
    const px = x + .65 * HEIST_GRAB_HALF_WIDTH * Math.sin(i * 2.4 + time);
    const py = y - 4 - phase * (height - 8);
    ctx.globalAlpha = opacity * .65 * Math.sin(Math.PI * phase);
    box(ctx, px - 1, py - 3, 2, 6, '#fff2bf');
    box(ctx, px - 3, py - 1, 6, 2, '#fff2bf');
  }
  ctx.globalAlpha = 1;
}

function drawFood(ctx, type) {
  const x = 0, y = 0;
  if (type === 'wing') {
    oval(ctx, x, y - 3, 12, 3.5, '#fff3dc');
    oval(ctx, x - 3, y - 8, 6, 5, '#bb572a');
    oval(ctx, x - 3, y - 9, 4, 2.5, '#ed9644');
    oval(ctx, x + 4, y - 7, 6, 2.5, '#d47333');
    oval(ctx, x + 9, y - 7, 2, 2, '#ffe6ae');
  } else if (type === 'satay') {
    oval(ctx, x, y - 3, 12.6, 3.5, '#f5eccc');
    ctx.strokeStyle = '#e7b46d';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 3; i++) {
      line(ctx, x - 11, y - 10 + i * 3, x + 12, y - 7 + i * 3);
      round(ctx, x - 8, y - 12 + i * 3, 13, 3.6, 1, i % 2 ? '#ac4b23' : '#d37a32');
    }
  } else {
    oval(ctx, x, y - 4, 12.6, 5, '#ffefcc');
    oval(ctx, x, y - 8, 12, 5, '#78432d');
    ctx.strokeStyle = '#e4a65a';
    ctx.lineWidth = 1.6;
    for (let i = -2; i <= 2; i++) line(ctx, x - 8, y - 8 + i, x + 7, y - 10 + i);
    oval(ctx, x + 5, y - 11, 3, 1.6, '#87aa49');
    oval(ctx, x - 4, y - 7, 2, 1.6, '#e96842');
  }
}

function glasses(ctx, x, y) {
  box(ctx, x - 11, y - 1, 22, 2, PROP_INK);
  round(ctx, x - 10, y - 4, 8, 6, 2, '#fff4da', true);
  round(ctx, x + 2, y - 4, 8, 6, 2, '#fff4da', true);
}

function uncleHead(ctx, x, y, startled = false) {
  ctx.strokeStyle = PROP_INK;
  ctx.lineWidth = 2;
  oval(ctx, x, y, 13, 15, '#edaa77', true);
  if (startled) {
    oval(ctx, x - 4, y - 4, 2, 2, PROP_INK);
    oval(ctx, x + 4, y - 4, 2, 2, PROP_INK);
  } else {
    glasses(ctx, x, y - 3);
  }
  oval(ctx, x, y + 6, 4, startled ? 4 : 2, PROP_INK);
}

function drawUncle(ctx, x, y, reaction, reduced) {
  box(ctx, x - 12, FLOOR - 19, 4, 19, PROP_INK);
  box(ctx, x + 8, FLOOR - 19, 4, 19, PROP_INK);
  round(ctx, x - 16, FLOOR - 23, 32, 6, 2, '#9d5c3a');
  round(ctx, x - 13, y + 9, 26, 30, 8, '#408784');
  round(ctx, x - 10, y + 35, 8, 20, 3, '#324558');
  round(ctx, x + 3, y + 35, 8, 20, 3, '#324558');
  const startled = reaction >= 0;
  uncleHead(ctx, x, y, startled);
  const shake = startled && !reduced ? Math.sin(reaction * 58) * .28 * (1 - reaction / VICTIM_TIME) : 0;
  ctx.save();
  ctx.translate(x - 5, y + 23);
  ctx.rotate(-.16 + shake);
  round(ctx, -10, -7, 20, 15, 2, '#eee4cb', true);
  box(ctx, -7, -4, 13, 2, '#74685f');
  box(ctx, -7, 0, 12, 1, '#74685f');
  box(ctx, -7, 3, 9, 1, '#74685f');
  ctx.restore();
  kopiCup(ctx, x + 19, y + 17);
  if (!startled) return;
  const age = reduced ? .17 : reaction;
  ctx.save();
  ctx.translate(x + 18 + age * 57, y - 9 - age * 91 + age * age * 142);
  ctx.rotate(age * 17);
  glasses(ctx, 0, 0);
  ctx.restore();
  for (let i = 0; i < (reduced ? 2 : 5); i++) {
    const dx = age * (40 + i * 15);
    const dy = -age * (124 + i * 18) + age * age * 193;
    oval(ctx, x + 18 + dx, y + 11 + dy, 2.5, 3.1, '#9b5a37');
  }
}

function kopiCup(ctx, x, y) {
  ctx.strokeStyle = PROP_INK;
  ctx.lineWidth = 1.4;
  oval(ctx, x + 5, y + 4, 3, 3, '#fff0d1', true);
  round(ctx, x - 6, y, 12, 10, 2, '#fff2da', true);
  oval(ctx, x, y + 1, 5, 2, '#79452c');
}

function shieldHelmet(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = PROP_INK;
  ctx.lineWidth = 1.6;
  oval(ctx, x + 11, y + 1, 4, 4, '#ffc45e', true);
  oval(ctx, x + 11, y + 1, 1.6, 1.8, PROP_INK);
  round(ctx, x - 11, y - 8, 22, 15, 5, '#ffe19a', true);
  round(ctx, x - 12, y + 4, 24, 5, 2.5, '#efad4b', true);
  oval(ctx, x, y - 7, 8.5, 2.5, '#79452c', true);
  oval(ctx, x - 5, y - 1, 2.2, 1.3, '#fff6d8');
  ctx.restore();
}

function trickProp(ctx, x, y, target, hit, reduced) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(hit && !reduced ? -.3 : 0);
  if (target === 0) {
    round(ctx, -12, 0, 24, 17, 5, '#557571');
    oval(ctx, 0, -3, 9, 10, '#ca9c7d');
    oval(ctx, -2, -8, 8, 4, '#5c4a47');
    if (hit) oval(ctx, -2, 0, 3, 2, PROP_INK);
  } else if (target === 1) {
    kopiCup(ctx, 0, -5);
  } else {
    for (let i = 0; i < 3; i++) round(ctx, -11 + i * 2, 3 - i * 4, 24, 3, 1, i % 2 ? '#d5a862' : '#b47961');
  }
  ctx.restore();
}

// When and at what height a slipper will cross the pigeon's column, or null if it will not.
export function slipperThreat(shoe, time) {
  if (time > shoe.arrives + TICK / 2) return null;
  const approach = Math.max(0, Math.min(SLIPPER_FLIGHT, shoe.arrives - time));
  const y = shoe.y + (shoe.vy + SLIPPER_GRAVITY * (approach + TICK) / 2) * approach;
  return y < FLOOR ? { time: approach, y } : null;
}

function slipperMarker(ctx, y, strength) {
  ctx.save();
  ctx.globalAlpha = strength;
  ctx.strokeStyle = '#e8590c';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  for (const dx of [-34, -26]) {
    ctx.beginPath();
    ctx.moveTo(PIGEON_X + dx - 5, y - 6);
    ctx.lineTo(PIGEON_X + dx, y);
    ctx.lineTo(PIGEON_X + dx - 5, y + 6);
    ctx.stroke();
  }
  ctx.restore();
}

function slipperTrail(ctx, x, y, dx, dy) {
  ctx.save();
  for (let k = 1; k <= 3; k++) {
    ctx.globalAlpha = .32 - k * .08;
    oval(ctx, x - dx * k * .03, y - dy * k * .03, 7 - k, 4 - k * .7, '#da5450');
  }
  ctx.restore();
}

function slipperLandingX(shoe) {
  const b = shoe.vy + SLIPPER_GRAVITY * TICK / 2;
  const time = (Math.sqrt(b * b + 2 * SLIPPER_GRAVITY * (FLOOR - shoe.y)) - b) / SLIPPER_GRAVITY;
  return shoe.x + shoe.vx * Math.ceil(time / TICK) * TICK;
}

function slipper(ctx, x, y, angle, lingering) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = PROP_INK;
  if (lingering) {
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#be1431';
    oval(ctx, 0, 0, 11, 6, '#fff7df', true);
    ctx.strokeStyle = PROP_INK;
  }
  ctx.lineWidth = 1.5;
  oval(ctx, 0, 0, 9, 4.5, '#da5450', true);
  line(ctx, -5, -4, 3, 0);
  line(ctx, 3, 0, -3, 4);
  ctx.restore();

}

function lettering(ctx, value, x, y, size, color) {
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.font = fonts[size];
  ctx.strokeStyle = INK;
  ctx.lineWidth = size >= 32 ? 5 : 3;
  ctx.strokeText(value, x, y);
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function popLettering(ctx, value, x, y, size, color, scale) {
  if (scale === 1) {
    lettering(ctx, value, x, y, size, color);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  lettering(ctx, value, 0, 0, size, color);
  ctx.restore();
}

function star(ctx, x, y, radius) {
  ctx.beginPath();
  for (let n = 0; n < 8; n++) {
    const angle = n * Math.PI / 4;
    const r = n % 2 ? radius * .3 : radius;
    ctx.lineTo(x + r * Math.cos(angle), y + r * Math.sin(angle));
  }
  ctx.closePath();
  ctx.fillStyle = '#ffd260';
  ctx.fill();
  ctx.stroke();
}

export const REACTION_TIME = .6;

export function createRenderer(board, { highlightBlock = false } = {}) {
  const ctx = board.getContext('2d', { alpha: false });
  const tile = document.createElement('canvas');
  const backdrop = tile.getContext('2d', { alpha: false });
  const snatchGlow = createSnatchGlow();
  const particles = Array.from({ length: 48 }, () => ({
    x: 0, y: 0, vx: 0, vy: 0, born: -10, life: 0, type: '',
  }));
  const pose = createPose();
  const captions = Array.from({ length: particles.length + 2 }, () => ({ left: 0, right: 0, top: 0, bottom: 0 }));
  const captionWidths = fonts.map(() => new Map());
  let captionCount = 0;
  let cursor = 0;
  let closeAt = -Infinity;
  let shieldSavedAt = -Infinity;
  let bestAt = -Infinity;
  let milestoneAt = -Infinity;
  let milestone = '';
  let uncleHitX = 0;
  let uncleHitAt = -Infinity;
  let auntyHitX = 0;
  let auntyHitAt = -Infinity;
  let reactionLabel = '';
  let reactionAt = -Infinity;
  let chompAt = -Infinity;
  let grinAt = -Infinity;
  let reduced = false;
  let backdropPattern;
  let left, top, scale, ratio, bleed;

  function setReducedMotion(value) {
    if (value && !reduced) {
      for (let i = 0; i < particles.length; i++) particles[i].life = 0;
    }
    reduced = value;
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = board;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    scale = Math.min(width / WIDTH, height / HEIGHT);
    // (On a screen wider than the world, most of the extra width goes ahead of the pigeon: a fifth stays behind.)
    left = (width - WIDTH * scale) * WORLD_LEFT;
    top = (height - HEIGHT * scale) / 2;
    board.width = Math.round(width * ratio);
    board.height = Math.round(height * ratio);
    bleed = Math.ceil(top / scale) + 1;
    const tileHeight = HEIGHT + 2 * bleed;
    const density = Math.min(2, Math.max(1, scale * ratio));
    tile.width = Math.round(TILE_WIDTH * density);
    tile.height = Math.round(tileHeight * density);
    backdrop.setTransform(tile.width / TILE_WIDTH, 0, 0, tile.height / tileHeight, 0, bleed * tile.height / tileHeight);
    paintBackdrop(backdrop, TILE_WIDTH, tileHeight, bleed);
    backdropPattern = ctx.createPattern(tile, 'repeat-x');
    backdropPattern.setTransform(new DOMMatrix([TILE_WIDTH / tile.width, 0, 0, tileHeight / tile.height, 0, -bleed]));
  }

  function emit(event, x, y, time, pickup) {
    if (event === 'crumbJingle') return;
    if (event === 'crumb' || event === 'fries' || event === 'heist') chompAt = time;
    if (event === 'escape') grinAt = time;
    if (event === 'close') closeAt = time;
    if (event === 'shieldSaved') shieldSavedAt = time;
    if (event === 'splat' && pickup.target === 'uncle') {
      uncleHitX = pickup.targetX;
      uncleHitAt = time;
    } else if (event === 'splat' && pickup.target === 'aunty') {
      auntyHitX = pickup.targetX;
      auntyHitAt = time;
    }
    const lines = event === 'splat' && VICTIM_LINES[pickup.target];
    if (lines) {
      reactionLabel = `${lines[Math.floor(Math.random() * lines.length)]} +${pickup.points}`;
      reactionAt = time;
    }
    const count = event === 'shieldSaved' ? 9 : event === 'flap' ? 3 : event === 'fan' ? 12 :
      event === 'broom' || event === 'floor' || event === 'slipper' ? 8 :
      event === 'bonk' ? 6 : event === 'fanFeathers' ? 4 : 1;
    for (let i = 0; i < (reduced ? 1 : count); i++) {
      const p = particles[cursor];
      cursor = (cursor + 1) % particles.length;
      p.x = x;
      p.y = y;
      p.born = time;
      p.type = event;
      if (event === 'heist') p.radius = pickup.radius;
      p.label = event === 'lesson' ? pickup :
        event === 'close' ? CLOSE_POP : event === 'streakBroken' ? 'STREAK BROKEN' :
        event === 'heist' ? heistPops[pickup.points] :
        event === 'fries' ? friesPops[pickup.multiplier][pickup.points] : event === 'crumb' ? '+5' :
        event === 'escapeBonus' ? ESCAPE_LABELS[pickup.points] :
        event === 'trickShot' ? pickup.points ? '+5 TRICK SHOT' : '' : EFFECT_LABELS[event];
      if (event === 'trickShot') p.target = pickup.target;
      if (event === 'escapeBonus') p.y += 38;
      if (event === 'escape' || event === 'rushSurvived' || event === 'ghostBeaten') p.y -= 28;
      p.life = event === 'flap' ? .26 : event === 'lesson' ? 1.25 : EFFECT_LABELS[event] ? VICTIM_TIME : .55;
      p.vx = count === 1 ? 0 : event === 'flap' || event === 'fanFeathers' ? -24 - 17 * i : Math.cos(i * 2.4) * 95;
      p.vy = count === 1 ? -38 : event === 'flap' || event === 'fanFeathers' ? 15 - 18 * i : -35 + Math.sin(i * 2.4) * 67;
      if (event === 'shieldSaved' && i > 0) {
        p.label = '';
        p.y -= 16;
        p.life = .42;
      }
    }
  }

  function clear() {
    for (const p of particles) p.life = 0;
    closeAt = shieldSavedAt = bestAt = milestoneAt = uncleHitAt = auntyHitAt = reactionAt = chompAt = grinAt = -Infinity;
  }

  function celebrate(message, time) {
    milestone = message;
    milestoneAt = time;
  }

  function newBest(time) {
    bestAt = time;
  }

  function hasActiveEffects(run) {
    const time = run.time + run.deadFor;
    return run.deadFor < REACTION_TIME || time - bestAt < BEST_TIME ||
      time - uncleHitAt < VICTIM_TIME || time - auntyHitAt < VICTIM_TIME ||
      particles.some(p => p.life > 0 && time - p.born < p.life);
  }

  function captionWidth(label, size) {
    const widths = captionWidths[size];
    let width = widths.get(label);
    if (width === undefined) {
      ctx.font = fonts[size];
      width = ctx.measureText(label).width;
      widths.set(label, width);
    }
    return width;
  }

  function drawCaption(label, x, y, size, color, pop) {
    const unscaled = captionWidth(label, size) / 2 + 4;
    pop = Math.min(pop, (WIDTH / 2 - 8) / unscaled);
    const halfWidth = unscaled * pop;
    const ascent = (size + 4) * pop;
    const descent = (size / 4 + 4) * pop;
    x = Math.max(halfWidth + 8, Math.min(WIDTH - halfWidth - 8, x));
    const left = x - halfWidth;
    const right = x + halfWidth;
    const down = y < HEIGHT / 2;
    for (let i = 0; i < captionCount;) {
      const other = captions[i];
      if (left < other.right && right > other.left && y - ascent < other.bottom && y + descent > other.top) {
        y = down ? other.bottom + ascent + 2 : other.top - descent - 2;
        i = 0;
      } else {
        i++;
      }
    }
    const bounds = captions[captionCount++];
    bounds.left = left;
    bounds.right = right;
    bounds.top = y - ascent;
    bounds.bottom = y + descent;
    popLettering(ctx, label, x, y, size, color, pop);
  }

  function coversTarget(button, target, distance, y) {
    const x = (button.left + button.width / 2 - left) / scale;
    const by = (button.top + button.height / 2 - top) / scale;
    const reach = button.width / (2 * scale) + 44;
    return Math.hypot(x - PIGEON_X, by - y) < reach ||
      Math.hypot(x - (target.x - distance), by - target.y) < reach;
  }

  function spotlight(button, target, distance, y) {
    const x = target.x - distance;
    const dx = (button.left + button.width / 2 - left) / scale - x;
    const dy = (button.top + button.height / 2 - top) / scale - target.y;
    const width = board.clientWidth / scale;
    const height = board.clientHeight / scale;
    ctx.save();
    // Separate clips keep overlapping circles bright, including in the overlap.
    for (const [cx, cy, r] of [[PIGEON_X, y, 34], [x, target.y, 22]]) {
      ctx.beginPath();
      ctx.rect(-width, -height, width * 2, height * 2);
      ctx.moveTo(cx + r, cy);
      ctx.arc(cx, cy, r, 0, 2 * Math.PI);
      ctx.clip('evenodd');
    }
    box(ctx, -width, -height, width * 2, height * 2, 'rgba(18, 23, 37, .48)');
    ctx.restore();

    ctx.save();
    ctx.translate(x, target.y);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, 2 * Math.PI);
    ctx.moveTo(dx, dy);
    // Approach a slipper from below or above when a straight shaft from
    // right-handed DROP would cross the bird on the way to its left.
    if (dx > 0 && x < PIGEON_X) {
      const side = target.y >= y ? 1 : -1;
      ctx.quadraticCurveTo(0, side * 110, 0, side * 28);
      ctx.rotate(side * Math.PI / 2);
    } else {
      ctx.rotate(Math.atan2(dy, dx));
      ctx.lineTo(28, 0);
    }
    ctx.moveTo(39, -8);
    ctx.lineTo(28, 0);
    ctx.lineTo(39, 8);
    ctx.lineWidth = 8;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffcf47';
    ctx.stroke();
    ctx.restore();
  }

  function draw(run, distance, y, time, cosmetic, ghost, ghostY, lesson, button) {
    captionCount = 0;
    const deviceScale = scale * ratio;
    const viewLeft = -left / scale;
    const scroll = distance * .29 % TILE_WIDTH;
    ctx.setTransform(deviceScale, 0, 0, deviceScale, (left - scroll * scale) * ratio, top * ratio);
    ctx.fillStyle = backdropPattern;
    ctx.fillRect(viewLeft + scroll - 1, -bleed, board.width / deviceScale + 2, HEIGHT + 2 * bleed);
    ctx.setTransform(deviceScale, 0, 0, deviceScale, left * ratio, top * ratio);
    ctx.save();
    ctx.beginPath();
    // A screen wider than the 360-unit world shows the world further ahead (and behind), not empty hawker centre.
    const viewWidth = board.clientWidth / scale; // (the whole screen, in world units)
    ctx.rect(viewLeft, 0, viewWidth, HEIGHT);
    ctx.clip();
    if (run.rush) {
      box(ctx, viewLeft, 0, viewWidth, HEIGHT, 'rgba(238, 106, 33, .16)');
      if (!reduced && run.phase === 'playing') {
        ctx.strokeStyle = 'rgba(255, 236, 175, .48)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const x = WIDTH - (time * (410 + i * 11) + i * 107) % WIDTH;
          const y = i < 6 ? 73 + i * 14 : 498 + (i - 6) * 16;
          ctx.moveTo(x, y);
          ctx.lineTo(x + 19 + i * 2, y - 3);
        }
        ctx.stroke();
      }
    }
    const shaking = !reduced && run.phase === 'dead' && run.deadFor < SHAKE_TIME;
    if (shaking) {
      ctx.save();
      const trauma = Math.max(0, 1 - run.deadFor / SHAKE_TIME);
      const t = run.deadFor * 80;
      const shake = trauma ** 2;
      ctx.translate(9 * shake * Math.sin(t * 1.7), 6 * shake * Math.sin(t * 2.3));
    }
    let lessonLimit = Math.min(120, y - 30);
    const propTime = run.phase === 'dead' ? run.time : time;
    let nearestFood;
    let foodDistance = Infinity;
    let afraid = false;
    const worldX = distance + PIGEON_X;
    const flightSpeed = speedAt(run.time);
    for (let i = 0; i < run.slippers.length; i++) {
      const shoe = run.slippers[i];
      const threat = slipperThreat(shoe, run.time);
      if (run.phase === 'playing' && threat && threat.time <= SLIPPER_WARNING_TIME) {
        slipperMarker(ctx, threat.y, 1 - .6 * threat.time / SLIPPER_WARNING_TIME);
      }
      if (threat && threat.time <= SLIPPER_CHIRP_TIME) {
        const birdY = y + run.vy * Math.min(.12, threat.time);
        if (Math.abs(threat.y - birdY) <= 80) afraid = true;
      }
      if (shoe.dodged && shoe.vy > 0 && shoe.number) {
        trickProp(ctx, slipperLandingX(shoe) - distance, FLOOR - 16, (shoe.number - 1) % 3, false, reduced);
      }
    }

    for (let i = Math.max(0, run.gateIndex - 4); ; i++) {
      const gate = obstacleAt(run.seed, i);
      const x = gate.x - distance;
      if (x - 110 > viewLeft + viewWidth) break; // (past the right edge of the screen, sway included)
      if (i < run.gateIndex - 1 && x + 220 < viewLeft) continue; // (long gone past the left edge)
      ctx.strokeStyle = PROP_INK;
      ctx.lineWidth = 3;
      for (let side = 0; side < 2; side++) {
        const prop = side === 0 ? gate.top : gate.bottom;
        if (!prop) continue;
        const object = obstaclePose(prop, propTime, pose);
        ctx.save();
        ctx.translate(x + object.x, 0);
        if (side === 0) {
          const lampLit = gate.pattern === 'lamp staircase' ? worldX >= gate.x : undefined;
          hanging(ctx, object, reduced ? 0 : time, lampLit);
        } else {
          const age = time - auntyHitAt;
          const reaction = gate.x === auntyHitX && age >= 0 && age < VICTIM_TIME ? age : -1;
          standing(ctx, object, reduced ? 0 : time, reaction, reduced);
        }
        ctx.restore();
      }
      if (gate.uncle) {
        const age = time - uncleHitAt;
        const reaction = gate.uncle.x === uncleHitX && age >= 0 && age < VICTIM_TIME ? age : -1;
        drawUncle(ctx, gate.uncle.x - distance, gate.uncle.y, reaction, reduced);
      }
      if (i < run.gateIndex) continue;
      for (let j = 0; j < gate.items.length; j++) {
        const item = gate.items[j];
        if (run.collected.has(item.key ?? item.x)) continue;
        const itemX = item.x - distance;
        if (item.type === 'fries' && itemX >= -12 && itemX <= WIDTH + 12) {
          lessonLimit = Math.min(lessonLimit, item.y - 18);
        }
        if ((FOOD_POINTS[item.type] || item.type === 'fries') && itemX >= PIGEON_X && itemX <= WIDTH) {
          const range = (itemX - PIGEON_X) ** 2 + (item.y - y) ** 2;
          if (range < foodDistance) {
            nearestFood = item;
            foodDistance = range;
          }
        }
        if (FOOD_POINTS[item.type]) {
          snatchColumn(ctx, snatchGlow, itemX, item.y, hitRadius(run), reduced ? 0 : time, 1);
        }
        drawItem(ctx, itemX, item.y, item.type, reduced ? 0 : time, run);
      }
    }

    if (run.thrower) {
      const x = run.thrower.x - distance;
      const age = propTime - run.thrower.release;
      if (age < 0) {
        const rise = reduced ? 0 : 34 * Math.min(1, -age / SLIPPER_WINDUP);
        const headY = FLOOR - 15 + rise;
        ctx.save();
        ctx.beginPath();
        ctx.rect(viewLeft, 0, viewWidth, FLOOR);
        ctx.clip();
        uncleHead(ctx, x - 15, headY);
        oval(ctx, x, SLIPPER_ORIGIN_Y + rise + 5, 7, 7, '#edaa77', true);
        slipper(ctx, x, SLIPPER_ORIGIN_Y + rise, -.7, false);
        lettering(ctx, '!', x - 15, headY - 20, 16, '#ff5454');
        ctx.restore();
        // Also beside the pigeon's tail, where the player is looking.
        if (run.phase === 'playing') lettering(ctx, '!', PIGEON_X - 34, y - 14, 34, '#e03131');
      } else {
        const peek = Math.max(0, 1 - age / .65);
        if (peek && x > -30) {
          uncleHead(ctx, x - 15, FLOOR - (reduced ? 15 : 9 + 6 * peek));
          const fistY = SLIPPER_ORIGIN_Y + 5 - (reduced ? 0 : Math.sin(age * 42) * 6 * peek);
          oval(ctx, x, fistY, 7, 7, '#edaa77', true);
        }
      }
    }
    for (let i = 0; i < run.slippers.length; i++) {
      const shoe = run.slippers[i];
      if (!reduced) slipperTrail(ctx, shoe.x - distance, shoe.y, shoe.vx - flightSpeed, shoe.vy);
      slipper(ctx, shoe.x - distance, shoe.y, reduced ? -.4 : (propTime - shoe.born) * 19, !run.wanted);
    }
    for (let i = 0; i < run.blobs.length; i++) {
      const blob = run.blobs[i];
      oval(ctx, blob.x - distance, blob.y, PRESENT_RADIUS, 6, '#fff9eb');
    }
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const age = time - p.born;
      if (age < 0 || age >= p.life || (lesson && p.type === 'lesson')) continue;
      if (p.type === 'heist' && age < SNATCH_FADE_TIME) {
        snatchColumn(ctx, snatchGlow, p.x - distance, p.y, p.radius, reduced ? 0 : time, 1 - age / SNATCH_FADE_TIME);
      }
      ctx.globalAlpha = p.type === 'lesson' ? Math.min(1, (p.life - age) * 5) : 1 - age / p.life;
      const x = p.x - distance + (reduced ? 0 : p.vx * age);
      const py = p.y + (reduced ? 0 : p.vy * age);
      if (p.type === 'trickShot') {
        trickProp(ctx, p.x - distance, p.y, p.target, true, reduced);
        ctx.strokeStyle = '#a7563b';
        ctx.lineWidth = 2;
        star(ctx, p.x - distance, p.y - 10, 7);
        if (p.target === 1) oval(ctx, p.x - distance + 8, p.y - 8, 5, 2, '#9a5835');
      }
      if (p.type === 'splat' || p.type === 'splatBlock') {
        const spread = reduced ? 1 : 1 + .4 * (1 - Math.exp(-age * 24));
        oval(ctx, p.x - distance, p.y, 11 * spread, 4, '#fff9eb');
        oval(ctx, p.x - distance - 7 * spread, p.y - 4, 3, 2, '#fff9eb');
      }
      const block = highlightBlock && p.type === 'splatBlock';
      if (block && age < .21) {
        ctx.beginPath();
        ctx.arc(x, p.y, 22, 0, 2 * Math.PI);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = '#ffcf47';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      if (p.label) {
        const pop = reduced ? 1 : 1 - .28 * Math.exp(-age * 19) * Math.cos(age * 34);
        const saved = p.type === 'shieldSaved';
        const large = saved || p.type === 'escape' || p.type === 'rushSurvived' || p.type === 'ghostBeaten';
        const labelX = large ? WIDTH / 2 : p.type === 'lesson' ? p.x : x;
        drawCaption(p.label, labelX, saved ? 205 : block ? py - 32 : Math.max(76, py - 13),
          saved ? 44 : large ? 23 : p.type === 'close' ? 25 : 16, '#fff1ad', pop);
      } else if (p.type === 'shieldSaved') {
        ctx.save();
        ctx.translate(x, py + 135 * age ** 2);
        ctx.rotate(p.vx * (.025 + age * .13));
        ctx.beginPath();
        ctx.moveTo(-5, -3);
        ctx.lineTo(4, -1);
        ctx.lineTo(0, 5);
        ctx.closePath();
        ctx.fillStyle = '#ffdf8b';
        ctx.fill();
        ctx.strokeStyle = '#a95d2c';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      } else if (p.type === 'bonk') {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        star(ctx, x, py, 7);
      } else if (p.type === 'fanFeathers') {
        oval(ctx, x, py, 4.2, 1.8, '#9694a9');
      } else if (p.type !== 'splat' && p.type !== 'trickShot') {
        oval(ctx, x, py, p.type === 'flap' ? 3.8 : 6, 2, '#fff3da');
      }
    }
    ctx.globalAlpha = 1;

    if (ghost) {
      ctx.globalAlpha = .32;
      pigeon(ctx, PIGEON_X - 9, ghostY, Math.max(-.48, Math.min(.78, ghost.vy / 940)), 0, 0, hitRadius(ghost));
      ctx.globalAlpha = 1;
    }
    let x = PIGEON_X;
    let tilt = run.phase === 'playing' ? Math.max(-.48, Math.min(.78, run.vy / 940)) : 0;
    let wing = reduced ? 0 : -.85 * Math.max(0, 1 - run.flapAge * 6) * Math.cos(run.flapAge * 26);
    let squash = reduced ? 0 : -.23 * Math.max(0, 1 - run.flapAge / .19) ** 2 * Math.cos(run.flapAge * 32);
    if (run.phase === 'playing' && (run.streak === 3 || cosmetic?.trail !== 'default' && cosmetic?.trail)) {
      const count = reduced ? 2 : 5;
      for (let i = 0; i < count; i++) {
        const age = (i + (reduced ? 0 : time * 13 % 1)) / count;
        const px = PIGEON_X - 20 - age * 52;
        const py = y + 5 + Math.sin(i * 2.4) * 9 * age;
        ctx.globalAlpha = .9 * (1 - age);
        if (run.streak === 3) {
          ctx.strokeStyle = '#ad681f';
          ctx.lineWidth = 1.2;
          oval(ctx, px, py, 6 - age * 2, 2.7 - age, '#ffd76b', true);
          line(ctx, px - 4, py + 1, px + 4, py - 1);
        } else if (cosmetic.trail === 'sparkles') {
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1;
          star(ctx, px, py, 4);
        } else {
          oval(ctx, px, py, 3, 2, '#b56329');
        }
      }
      ctx.globalAlpha = 1;
    }
    if (run.phase === 'ready') y += reduced ? 0 : 9 * Math.sin(time * 4);
    if (run.phase === 'dead') {
      const age = Math.min(REACTION_TIME, run.deadFor);
      const motion = reduced ? 0 : age;
      switch (run.cause) {
        case 'broom':
          x += motion * 330;
          y -= 310 * motion - 210 * motion * motion;
          tilt = motion * 17;
          break;
        case 'fan':
          tilt = motion * 27;
          y += 68 * motion;
          break;
        case 'lamp': case 'sign':
          tilt = motion * 7;
          x -= motion * 65;
          y += motion * motion * 340;
          break;
        case 'table': case 'tray':
          tilt = -motion * 15;
          x -= motion * 185;
          y -= 150 * motion - 260 * motion * motion;
          break;
        case 'slipper':
          squash = .63;
          wing = 0;
          y += motion * motion * 420;
          break;
        case 'floor':
          squash = .55 * Math.max(.62, 1 - age);
          y = FLOOR - 7;
          wing = 0;
          break;
      }
      y = Math.min(FLOOR - 7, y);
      pigeon(ctx, x, y, tilt, wing, squash, hitRadius(run), cosmetic);
      if (age < REACTION_TIME) {
        const labelY = run.cause === 'floor' ? 526 : Math.max(103, Math.min(535, run.y - 60));
        const pop = reduced ? 1 : 1 - .22 * Math.exp(-age * 18) * Math.cos(age * 32);
        drawCaption(REACTIONS[run.cause], 181, labelY, 44, '#ffdc65', pop);
      }
    } else {
      const look = nearestFood ? Math.max(-2, Math.min(2, (nearestFood.y - y) / 32)) : 0;
      const biteAge = time - chompAt;
      const chomp = biteAge >= 0 && biteAge < .15 ? reduced ? .4 : Math.sin(biteAge / .15 * Math.PI) : 0;
      const puffAge = time - closeAt;
      const puff = puffAge >= 0 && puffAge < .3 ? reduced ? .45 : 1 - puffAge / .3 : 0;
      const grin = time >= grinAt && time - grinAt < .95 && !afraid && !run.wanted;
      const shieldTime = run.shieldUntilTick * TICK;
      if (run.time < shieldTime) {
        ctx.globalAlpha = reduced ? .82 : .72 + .28 * Math.cos((shieldTime - time) * 4 * Math.PI);
      }
      pigeon(ctx, x, y, tilt, wing, squash, hitRadius(run), cosmetic,
        look, chomp, afraid, grin || !!run.wanted && !afraid, grin, puff, run.shield);
      ctx.globalAlpha = 1;
    }
    if (shaking) ctx.restore();

    const reactionAge = time - reactionAt;
    if (reactionAge >= 0 && reactionAge < VICTIM_TIME) {
      const width = Math.min(WIDTH - 24, captionWidth(reactionLabel, 16) + 24);
      const x = WIDTH - width - 12;
      const y = 183;
      ctx.globalAlpha = Math.min(1, (VICTIM_TIME - reactionAge) * 7);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      round(ctx, x, y, width, 32, 10, '#fff6e1', true);
      ctx.beginPath();
      ctx.moveTo(x + 10, y + 31);
      ctx.lineTo(x + 3, y + 40);
      ctx.lineTo(x + 22, y + 31);
      ctx.fill();
      ctx.stroke();
      ctx.font = fonts[16];
      ctx.textAlign = 'center';
      ctx.fillStyle = INK;
      ctx.fillText(reactionLabel, x + width / 2, y + 21, width - 14);
      ctx.globalAlpha = 1;
    }

    const closeAge = time - closeAt;
    if (!reduced && closeAge >= 0 && closeAge < CLOSE_FLASH_TIME) {
      ctx.globalAlpha = .72 * (1 - closeAge / CLOSE_FLASH_TIME) ** 2;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 9;
      ctx.strokeRect(4, 4, WIDTH - 8, HEIGHT - 8);
      ctx.globalAlpha = 1;
    }
    const shieldAge = time - shieldSavedAt;
    if (!reduced && shieldAge >= 0 && shieldAge < SHIELD_FLASH_TIME) {
      ctx.globalAlpha = .26 * (1 - shieldAge / SHIELD_FLASH_TIME) ** 2;
      box(ctx, 0, 0, WIDTH, HEIGHT, '#fff');
      ctx.globalAlpha = 1;
    }
    if (run.phase === 'playing' || run.phase === 'dead') {
      const bestAge = time - bestAt;
      const isBest = bestAge >= 0 && bestAge < BEST_TIME;
      const age = isBest ? bestAge : time - milestoneAt;
      if (age >= 0 && age < BEST_TIME && (isBest || run.phase === 'playing')) {
        const pop = reduced ? 1 : 1 + .35 * Math.exp(-age * 8) * Math.sin(age * 25);
        ctx.globalAlpha = Math.min(1, (BEST_TIME - age) * 5);
        drawCaption(isBest ? 'NEW BEST!' : milestone, WIDTH / 2, 145, isBest ? 34 : 23, '#fff1ad', pop);
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
    if (button) spotlight(button, lesson.target, distance, y);
    return top + lessonLimit * scale;
  }

  return { celebrate, clear, coversTarget, draw, emit, hasActiveEffects, newBest, resize, setReducedMotion, screenY: y => top + y * scale };
}
