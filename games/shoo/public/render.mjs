import { FLOOR, HEIGHT, PIGEON_X, WIDTH, obstacleAt } from './engine.mjs';

const INK = '#2a3543';
const TILE_BAY = 240;
const STALLS = [
  ['Ah Seng', 'CHICKEN RICE', '#9d4441'],
  ['Kopi Kakis', 'COFFEE & TOAST', '#366b68'],
  ['Mdm Lim’s', 'NOODLE HOUSE', '#6f5389'],
  ['Hup Hup', 'MEE GORENG', '#9a542f'],
];
const REACTIONS = {
  broom: 'SHOO!', fan: 'WHIRR!', lamp: 'BONK!', sign: 'BONK!',
  table: 'BLUR!', tray: 'BLUR!', floor: 'OOF!',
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
  for (let n = 0; n < 7; n++) box(ctx, x + 25 + n * 31, 421, 2, 49, '#e4b69b');
  box(ctx, x, 470, TILE_BAY, 8, '#af806a');
  round(ctx, x + 23, 164, 194, 65, 8, hue);
  round(ctx, x + 28, 169, 184, 55, 5, '#f7e1b8');
  ctx.textAlign = 'center';
  ctx.fillStyle = hue;
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText(name, x + 120, 195);
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.fillText(menu, x + 120, 212);
  for (let n = 0; n < 10; n++) {
    round(ctx, x + 10 + 22 * n, 228, 22, 24, 3, n % 2 ? '#f8dba2' : '#df9d80');
  }

  // Pillars stay behind the flying lane. Lanterns hang across the open hall.
  box(ctx, x - 8, 65, 16, 419, '#bd8c71');
  box(ctx, x - 5, 65, 8, 408, '#ffe4b7');
  box(ctx, x - 11, 459, 22, 25, '#9da99e');
  box(ctx, x + 117, 77, 2, 26, '#a77665');
  oval(ctx, x + 118, 111, 19, 12, '#d98370');
  oval(ctx, x + 118, 111, 10, 12, '#eea090');
  box(ctx, x + 111, 122, 14, 3, '#a96b55');
  box(ctx, x + 117, 125, 2, 9, '#bd8664');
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
  box(ctx, width - 8, 65, 8, 394, '#bd8c71');
  box(ctx, width - 11, 459, 11, 25, '#9da99e');
  box(ctx, 0, 478, width, height - 478 - bleed, '#e9ab8b');
  for (let row = 0, y = 480; y < HEIGHT; row++) {
    const depth = 17 + row * 6;
    for (let x = -40; x < width; x += 40) {
      box(ctx, x + row % 2 * 20, y, 39, depth - 1, row % 2 ? '#f8cbaa' : '#f3c3a1');
    }
    y += depth;
  }
  box(ctx, 0, FLOOR, width, 4, '#aa695c');
  box(ctx, 0, FLOOR + 4, width, height - FLOOR - bleed - 4, '#e7a788');
}

function pigeon(ctx, x, y, tilt, wing, squash) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(1 + squash * .45, 1 - squash);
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

  oval(ctx, -4, 1, 21, 16, '#afadbd', true);
  oval(ctx, 8, -5, 13, 15, '#467660', true);
  oval(ctx, 8, -1, 11, 8, '#6b5592');
  oval(ctx, 10, -7, 9, 5, '#649988');
  oval(ctx, 12, -13, 12, 11, '#9594a7', true);
  ctx.beginPath();
  ctx.moveTo(22, -14);
  ctx.lineTo(32, -10);
  ctx.lineTo(22, -7);
  ctx.closePath();
  ctx.fillStyle = '#f7b352';
  ctx.fill();
  ctx.stroke();
  oval(ctx, 16, -15, 5, 5.5, '#fff6dc');
  oval(ctx, 18, -15, 2.7, 3.7, INK);
  oval(ctx, 18.7, -16.8, .9, .9, '#fff');
  line(ctx, 11, -19, 20, -21);

  ctx.translate(-6, 3);
  ctx.rotate(wing);
  oval(ctx, -6, 0, 14, 8, '#85879d', true);
  ctx.strokeStyle = '#5d647b';
  ctx.lineWidth = 2;
  line(ctx, -17, -2, -10, 0);
  line(ctx, -17, 2, -10, 3);
  ctx.restore();
}

function hanging(ctx, object, time) {
  const [mount, head, extra] = object.parts;
  box(ctx, mount.x, mount.y, mount.w, mount.h, '#665447');
  if (extra) box(ctx, extra.x, extra.y, extra.w, extra.h, '#665447');
  const { y, w, h } = head;
  if (object.kind === 'fan') {
    round(ctx, 0, y, w, h, 16, '#345c62', true);
    oval(ctx, w / 2, y + h / 2, w / 2 - 5, h / 2 - 4, '#d5e7d4');
    ctx.save();
    ctx.translate(w / 2, y + h / 2);
    ctx.rotate(time * 17);
    for (let blade = 0; blade < 3; blade++) {
      oval(ctx, 10, 1, 10, 5, '#507b78');
      ctx.rotate(Math.PI * 2 / 3);
    }
    oval(ctx, 0, 0, 4, 4, INK);
    ctx.restore();
  } else if (object.kind === 'lamp') {
    round(ctx, w * .36, y + 8, w * .28, h - 8, 9, '#fff2b4');
    ctx.beginPath();
    ctx.moveTo(w * .22, y);
    ctx.lineTo(w * .78, y);
    ctx.lineTo(w, y + h - 4);
    ctx.lineTo(0, y + h - 4);
    ctx.closePath();
    ctx.fillStyle = '#bf433b';
    ctx.fill();
    ctx.stroke();
    box(ctx, w * .13, y + h - 10, w * .74, 3, '#ef8e6c');
  } else {
    round(ctx, 0, y, w, h, 5, '#943f37', true);
    round(ctx, 4, y + 4, w - 8, h - 8, 3, '#fff0ce');
    ctx.textAlign = 'center';
    ctx.font = '900 12px system-ui, sans-serif';
    ctx.fillStyle = '#943f37';
    ctx.fillText('TODAY’S', w / 2, y + 18);
    ctx.font = '800 10px system-ui, sans-serif';
    ctx.fillText('SPECIAL', w / 2, y + 31);
  }
}

function standing(ctx, object, time, screenX) {
  const [top, base] = object.parts;
  if (object.kind === 'aunty') {
    const { x, y, w, h } = top;
    const headY = y + Math.min(16, h * .25);
    round(ctx, x, headY + 5, w, Math.max(3, FLOOR - headY - 5), 8, '#8f385a', true);
    oval(ctx, x + w * .53, headY, w * .48, Math.min(15, h * .23), '#403542', true);
    oval(ctx, x + w * .43, headY + 3, w * .40, Math.min(10, h * .19), '#d69369');
    oval(ctx, x + w * .3, headY + 3, 2, 1.6, INK);
    if (FLOOR - headY > 35) {
      round(ctx, x + 5, headY + 19, w - 10, Math.max(8, h * .48), 5, '#eea66d');
      box(ctx, x + 8, headY + 25, w - 16, 3, '#f4c390');
    }
    const near = Math.max(0, 1 - Math.abs(screenX - PIGEON_X) / 110);
    const sweep = Math.sin(time * 19) * 4 * near;
    ctx.strokeStyle = '#6b442f';
    ctx.lineWidth = 4;
    line(ctx, base.x + 12, base.y + 6 + sweep, x + 10, base.y + 7 - sweep);
    round(ctx, base.x, base.y + 2 + sweep * .4, 19, 10, 3, '#db9a49');
    ctx.strokeStyle = '#996233';
    ctx.lineWidth = 1;
    for (let n = 3; n < 18; n += 4) line(ctx, n, base.y + 4 + sweep * .4, n - 2, base.y + 10 + sweep * .4);
  } else if (object.kind === 'table') {
    const { x, y, w, h } = base;
    box(ctx, x, y, w, h, '#ba7462');
    box(ctx, x + 8, y, w - 16, h, '#dfaa8c');
    box(ctx, x + w / 2 - 4, y, 8, h, '#a96154');
    round(ctx, 0, top.y, top.w, top.h, 5, '#b54d3a', true);
    round(ctx, 4, top.y + 3, top.w - 8, 4, 2, '#efa580');
  } else {
    round(ctx, 0, top.y, top.w, top.h, 6, '#376a79', true);
    box(ctx, 5, top.y + 4, top.w - 10, 6, '#a4cbd0');
    const labelY = top.y + Math.min(44, top.h * .64);
    ctx.fillStyle = '#fff2d4';
    ctx.textAlign = 'center';
    ctx.font = '800 10px system-ui, sans-serif';
    ctx.fillText('TRAY RETURN', top.w / 2, labelY, top.w - 8);
  }
}

function drawItem(ctx, x, y, type) {
  if (type === 'crumb') {
    oval(ctx, x, y, 6.5, 5, '#a95526');
    oval(ctx, x - 1, y - 1.3, 4.5, 3.5, '#ffc561');
    oval(ctx, x - 2, y - 2.5, 1.5, 1, '#ffebb2');
  } else {
    box(ctx, x - 6, y - 9, 3, 11, '#d1842a');
    box(ctx, x - 2, y - 11, 3, 13, '#efac3f');
    box(ctx, x + 2, y - 8, 3, 10, '#f8bb42');
    round(ctx, x - 7, y - 3, 14, 11, 2, '#bf4034');
    box(ctx, x - 3, y, 6, 2, '#fce0a4');
  }
}

function lettering(ctx, value, x, y, size, color) {
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.font = size === 44 ? '950 italic 44px system-ui, sans-serif' : '900 16px system-ui, sans-serif';
  ctx.strokeStyle = INK;
  ctx.lineWidth = size === 44 ? 5 : 3;
  ctx.strokeText(value, x, y);
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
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

export function createRenderer(board) {
  const ctx = board.getContext('2d', { alpha: false });
  const tile = document.createElement('canvas');
  const backdrop = tile.getContext('2d', { alpha: false });
  const particles = Array.from({ length: 48 }, () => ({
    x: 0, y: 0, vx: 0, vy: 0, born: -10, life: 0, type: '',
  }));
  let cursor = 0;
  let left, top, scale, ratio, tileWidth, tileHeight, bleed;

  function resize() {
    const { clientWidth: width, clientHeight: height } = board;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    scale = Math.min(width / WIDTH, height / HEIGHT);
    left = (width - WIDTH * scale) / 2;
    top = (height - HEIGHT * scale) / 2;
    board.width = Math.round(width * ratio);
    board.height = Math.round(height * ratio);
    const stripe = TILE_BAY * STALLS.length;
    tileWidth = stripe * Math.max(1, Math.ceil(width / scale / stripe));
    bleed = Math.ceil(top / scale);
    tileHeight = HEIGHT + 2 * bleed;
    const density = Math.min(2, Math.max(1, scale * ratio));
    tile.width = Math.round(tileWidth * density);
    tile.height = Math.round(tileHeight * density);
    backdrop.setTransform(tile.width / tileWidth, 0, 0, tile.height / tileHeight, 0, bleed * tile.height / tileHeight);
    paintBackdrop(backdrop, tileWidth, tileHeight, bleed);
  }

  function emit(event, x, y, time) {
    const count = event === 'flap' ? 3 : event === 'fan' ? 12 :
      event === 'broom' || event === 'floor' ? 8 : event === 'bonk' ? 6 : 1;
    for (let i = 0; i < count; i++) {
      const p = particles[cursor];
      cursor = (cursor + 1) % particles.length;
      p.x = x;
      p.y = y;
      p.born = time;
      p.type = event;
      p.life = event === 'flap' ? .26 : .55;
      p.vx = count === 1 ? 0 : event === 'flap' ? -24 - 17 * i : Math.cos(i * 2.4) * 95;
      p.vy = count === 1 ? -38 : event === 'flap' ? 15 - 18 * i : -35 + Math.sin(i * 2.4) * 67;
    }
  }

  function clear() {
    for (const p of particles) p.life = 0;
  }

  function draw(run, distance, y, time, reduced) {
    ctx.setTransform(scale * ratio, 0, 0, scale * ratio, left * ratio, top * ratio);
    const viewLeft = -left / scale;
    const scroll = ((distance * .29 + viewLeft) % tileWidth + tileWidth) % tileWidth;
    const tileX = viewLeft - scroll;
    ctx.drawImage(tile, tileX, -bleed, tileWidth, tileHeight);
    ctx.drawImage(tile, tileX + tileWidth, -bleed, tileWidth, tileHeight);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, WIDTH, HEIGHT);
    ctx.clip();

    for (let i = run.gateIndex; ; i++) {
      const gate = obstacleAt(run.seed, i);
      const x = gate.x - distance;
      if (x - 90 > WIDTH) break;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      for (let side = 0; side < 2; side++) {
        const object = side === 0 ? gate.top : gate.bottom;
        if (!object) continue;
        ctx.save();
        ctx.translate(x + object.x, 0);
        if (side === 0) hanging(ctx, object, reduced ? 0 : time);
        else standing(ctx, object, reduced ? 0 : time, x + object.x);
        ctx.restore();
      }
      for (const item of gate.items) {
        if (!run.collected.has(item.x)) drawItem(ctx, item.x - distance, item.y, item.type);
      }
    }

    for (const p of particles) {
      const age = time - p.born;
      if (age < 0 || age >= p.life) continue;
      ctx.globalAlpha = 1 - age / p.life;
      const x = p.x - distance + (reduced ? 0 : p.vx * age);
      const py = p.y + (reduced ? 0 : p.vy * age);
      if (p.type === 'crumb' || p.type === 'fries') {
        lettering(ctx, p.type === 'crumb' ? '+5' : '+15', x, py - 13, 16, '#fff1ad');
      } else if (p.type === 'bonk') {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        star(ctx, x, py, 7);
      } else {
        oval(ctx, x, py, p.type === 'flap' ? 3.8 : 6, 2, '#fff3da');
      }
    }
    ctx.globalAlpha = 1;

    let x = PIGEON_X;
    let tilt = run.phase === 'playing' ? Math.max(-.34, Math.min(.58, run.vy / 850)) : 0;
    let wing = reduced ? 0 : -.85 * Math.max(0, 1 - run.flapAge * 6) * Math.cos(run.flapAge * 26);
    let squash = 0;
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
        case 'floor':
          squash = .55 * Math.max(.62, 1 - age);
          y = FLOOR - 7;
          wing = 0;
          break;
      }
      y = Math.min(FLOOR - 7, y);
      pigeon(ctx, x, y, tilt, wing, squash);
      if (age < REACTION_TIME) {
        ctx.save();
        ctx.translate(181, run.cause === 'floor' ? 526 : Math.max(103, Math.min(535, run.y - 60)));
        const pop = reduced ? 1 : 1 - .22 * Math.exp(-age * 18) * Math.cos(age * 32);
        ctx.scale(pop, pop);
        lettering(ctx, REACTIONS[run.cause], 0, 0, 44, '#ffdc65');
        ctx.restore();
      }
    } else {
      pigeon(ctx, x, y, tilt, wing, squash);
    }
    ctx.restore();
  }

  return { clear, draw, emit, resize };
}
