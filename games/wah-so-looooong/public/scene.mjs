import { HEIGHT, LOCATIONS, OTTER_SHAPES, TOURIST_BRIM, TOURIST_OVALS, WIDTH } from './engine.mjs';

function oval(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function stroke(ctx, color, ...points) {
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.stroke();
}

function landscape(marina) {
  const image = document.createElement('canvas');
  image.width = WIDTH;
  image.height = HEIGHT;
  const land = image.getContext('2d');
  const sky = land.createLinearGradient(0, 0, 0, 62);
  sky.addColorStop(0, marina ? '#e0ad9b' : '#a8dce0');
  sky.addColorStop(1, '#fff3c6');
  land.fillStyle = sky;
  land.fillRect(0, 0, WIDTH, HEIGHT);
  oval(land, 292, 20, 12, 12, '#fff5c9');
  for (const [x, y, w] of [[42, 17, 20], [118, 12, 16], [228, 28, 19]]) {
    oval(land, x, y, w, 2, '#e5f1d8');
    oval(land, x - 2, y - 2, w / 2, 2, '#e5f1d8');
  }
  if (marina) drawMarina(land);
  else drawBishan(land);
  const river = land.createLinearGradient(0, 70, 0, 137);
  river.addColorStop(0, '#72b4ae');
  river.addColorStop(1, '#307f81');
  land.fillStyle = river;
  land.fillRect(0, 70, WIDTH, 67);
  land.fillStyle = '#a9b777';
  land.fillRect(0, 136, WIDTH, 3);
  land.fillStyle = '#e7cc98';
  land.fillRect(0, 139, WIDTH, 7);
  return image;
}

function drawBishan(land) {
  for (const [x, y, w, color] of [[110, 26, 20, '#95b8a2'], [132, 33, 16, '#a0beb0'], [153, 23, 24, '#84a9a0'], [181, 31, 16, '#a0beb0'], [319, 30, 20, '#95b8a2']]) {
    land.fillStyle = color;
    land.fillRect(x, y, w, 37);
    land.fillStyle = '#c8dbb9';
    for (let floor = y + 5; floor < 49; floor += 5) {
      land.fillRect(x + 3, floor, w - 6, 1);
    }
  }
  oval(land, 74, 61, 110, 19, '#8cb67d');
  oval(land, 245, 63, 132, 22, '#a2bf76');
  oval(land, 320, 65, 83, 17, '#80ad7b');
  for (const [x, y, size] of [[24, 41, 10], [61, 37, 17], [94, 44, 9], [209, 43, 10], [255, 40, 15], [334, 39, 13]]) {
    stroke(land, '#536c48', [x, y], [x + 1, 62]);
    oval(land, x + 3, y + 2, size, size * 0.52, '#608d60');
    oval(land, x - 4, y, size * 0.82, size * 0.53, '#78a568');
    oval(land, x - 1, y - 4, size * 0.63, size * 0.44, '#a5ba70');
  }
  land.fillStyle = '#e7cc98';
  land.fillRect(0, 61, WIDTH, 4);
  land.fillStyle = '#547e64';
  land.fillRect(0, 65, WIDTH, 5);
}

function drawMarina(land) {
  for (const [x, y, w] of [[8, 33, 19], [32, 25, 13], [49, 37, 20], [74, 20, 22], [100, 29, 15], [295, 34, 17], [317, 25, 16], [340, 39, 18]]) {
    land.fillStyle = '#819695';
    land.fillRect(x, y, w, 69 - y);
    land.fillStyle = '#b7c5a9';
    for (let floor = y + 4; floor < 63; floor += 5) land.fillRect(x + 3, floor, w - 6, 1);
  }
  // The three towers, rooftop deck and lotus museum pick out the bay skyline.
  for (const x of [164, 193, 222]) {
    land.fillStyle = '#658b90';
    land.fillRect(x, 25, 12, 43);
    stroke(land, '#a9c3be', [x + 12, 27], [x + 18, 62], [x + 18, 69]);
  }
  oval(land, 200, 24, 49, 4, '#527978');
  oval(land, 209, 21, 33, 2, '#8dab75');
  for (const x of [252, 260, 268, 276]) oval(land, x, 56, 7, 8, '#f6e4c8');
  oval(land, 264, 62, 16, 5, '#f6e4c8');
  land.fillStyle = '#4b6c69';
  land.fillRect(0, 66, WIDTH, 4);
}

const landscapes = new Map(LOCATIONS.map((name, i) => [name, landscape(i === 1)]));

function drawOtter(ctx, otter, time, bubbling) {
  const wakeX = otter.x - otter.direction * 21;
  ctx.globalAlpha = 0.45;
  oval(ctx, wakeX, otter.y + 5, 21 * otter.scale, 1.3, '#cdf0d1');
  oval(ctx, wakeX - otter.direction * 8, otter.y + 8, 13 * otter.scale, 0.8, '#cdf0d1');
  ctx.globalAlpha = 1;
  if (otter.submerged || bubbling) {
    for (let i = 0; i < 4; i++) {
      oval(ctx, otter.x + 9 - i * 6, otter.y - 16 + (time * 22 + i * 3) % 10, 2 - i * 0.25, 1, '#d4f5dc');
    }
    if (otter.submerged) return;
  }
  ctx.save();
  ctx.translate(otter.x, otter.y);
  ctx.scale(otter.direction * otter.scale, otter.scale);
  const colors = ['#76523d', '#98684b', '#ac7954', '#7d5038'];
  OTTER_SHAPES.forEach(({ x, y, rx, ry }, index) => oval(ctx, x, y, rx, ry, colors[index]));
  oval(ctx, 7, -8.8, 2.8, 2.4, '#c79873');
  oval(ctx, 15.8, -2.8, 3.8, 3, '#e3be97');
  oval(ctx, 14, -7, 1.4, 1.5, '#1c2926');
  oval(ctx, 18.9, -4, 1, 1.2, '#1c2926');
  ctx.lineWidth = 0.55;
  stroke(ctx, '#3e2d26', [16, -1], [19.1, 0]);
  stroke(ctx, '#3e2d26', [15.8, 0], [18, 1.4]);
  stroke(ctx, '#946c51', [-5, -3], [2, -4], [6, -3]);
  ctx.restore();
}

function drawTourist(ctx, { x, y }, time) {
  const stride = Math.sin(time * 12) * 5;
  oval(ctx, x, y + 15, 10, 1.5, '#aa965f');
  ctx.lineWidth = 3;
  stroke(ctx, '#37424b', [x - 2, y + 3], [x - 3 + stride, y + 9], [x - 4 + stride, y + 15]);
  stroke(ctx, '#37424b', [x + 2, y + 3], [x + 3 - stride, y + 9], [x + 4 - stride, y + 15]);
  for (const shape of TOURIST_OVALS) oval(ctx, x + shape.x, y + shape.y, shape.rx, shape.ry, shape.color);
  ctx.fillStyle = '#fbd383';
  ctx.fillRect(x + TOURIST_BRIM.x, y + TOURIST_BRIM.y, TOURIST_BRIM.width, TOURIST_BRIM.height);
}

export function drawScene(ctx, scene, reduced = false) {
  const time = reduced ? 0 : scene.time;
  ctx.drawImage(landscapes.get(scene.location), 0, 0);
  ctx.lineWidth = 1;
  for (let i = 0; i < 23; i++) {
    const x = ((i * 71 + time * (3 + i % 3)) % 390) - 22;
    const y = 72 + (i * 19) % 62;
    ctx.globalAlpha = 0.25 + (i % 4) * 0.1;
    stroke(ctx, '#b6ded0', [x, y], [x + 5 + i % 15, y]);
  }
  ctx.globalAlpha = 1;
  for (const otter of scene.otters) drawOtter(ctx, otter, time, scene.bubbling && otter.id === 1);
  if (scene.tourist) drawTourist(ctx, scene.tourist, time);
}
