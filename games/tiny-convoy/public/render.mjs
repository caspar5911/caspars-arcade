import { HEAD, LENGTH, PARTS, START_X, clamp, chunkAt, groundAt, mix } from './engine.mjs';

const INK = '#192537';
const CREAM = '#fff6dd';
const SPRAY = ['#ffd160', '#fff6dd', '#ff896d', '#83ebcf'];

export function createView(canvas) {
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dust = Array.from({ length: 80 }, () => ({ life: 0 }));
  const chunks = Array.from({ length: 14 }, () => ({ life: 0 }));
  const surface = {};
  let cursor = 0, trauma = 0, squash = 0, clock = 0;
  let cameraX = START_X, cameraY = -1, lead = 0;
  let popup;
  let width = 1, height = 1, ratio = 1;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  function scatter(x, y, count, force, color) {
    for (let i = 0; i < count; i++) {
      const p = dust[cursor++ % dust.length];
      const direction = Math.random() * Math.PI * 2;
      Object.assign(p, {
        x, y, life: 0.22 + Math.random() * 0.53,
        vx: Math.cos(direction) * force * Math.random(),
        vy: Math.sin(direction) * force - 1.1,
        size: 0.04 + Math.random() * 0.12, color: color || SPRAY[i % SPRAY.length],
      });
    }
  }

  function feedback(event, run) {
    const { type, impact = 0, bonus, flips } = event;
    const { car, wheels, parts } = run;
    if (type === 'air') return;
    const wreck = type === 'crash';
    const landed = type === 'land' || type === 'bounce';
    trauma = Math.min(1, trauma + (wreck ? 1 : flips ? 0.7 : landed ? 0.48 : 0.24));
    squash = type === 'attach' ? -0.17 : landed ? clamp(0.16 + impact * 0.019, 0.16, 0.36) : 0;
    if (landed) {
      for (const wheel of wheels) {
        if (wheel.contact) scatter(wheel.x, wheel.y + wheel.radius, flips ? 16 : 10, 3 + impact * 0.5, '#ffdca0');
      }
    } else {
      scatter(car.x, car.y, wreck ? 40 : 12, wreck ? 10 : 5, type === 'attach' ? PARTS[parts.at(-1)].color : undefined);
    }
    if (bonus) {
      popup = { x: car.x, y: car.y - 1.6, age: 0, text: (flips ? 'FLIP' : 'AIR TIME') + '  +' + bonus + ' m' };
    }
    if (!wreck) return;
    popup = null;
    const cos = Math.cos(car.angle), sin = Math.sin(car.angle);
    for (let i = 0; i < 7 + parts.length; i++) {
      const p = chunks[i];
      const rx = i === 3 ? HEAD.x : i % 2 ? 0.55 : -0.55;
      const ry = i === 3 ? HEAD.y : i < 3 ? 0 : 0.38;
      Object.assign(p, {
        x: i < 2 ? wheels[i].x : car.x + rx * cos - ry * sin,
        y: i < 2 ? wheels[i].y : car.y + rx * sin + ry * cos,
        vx: car.vx * 0.42 + (i % 2 ? 1 : -1) * (2 + Math.random() * 5),
        vy: Math.min(0, car.vy * 0.35) - 3.6 - Math.random() * 6,
        spin: (Math.random() - 0.5) * 23, angle: car.angle, life: 1.03,
        size: i < 2 ? wheels[i].radius : i === 2 ? 0.87 : 0.22,
        color: i < 2 ? INK : i === 2 ? '#ff896d' : i === 3 ? CREAM : PARTS[parts[i - 7]]?.color || '#ffd160',
        kind: i < 2 ? 'wheel' : i === 3 ? 'driver' : 'scrap',
      });
    }
  }

  function circle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function line(x, y, tx, ty, color, size) {
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tx, ty);
    ctx.stroke();
  }

  function backdrop(scale) {
    box(0, 0, width, height, '#8ed8cc');
    circle(width * 0.79, height * 0.23, width * 0.12, '#fff0b6');
    for (let layer = 0; layer < 2; layer++) {
      const y = height * (layer ? 0.53 : 0.40) - cameraY * scale * (layer ? 0.12 : 0.05);
      ctx.fillStyle = layer ? '#5caaa8' : '#73c3b9';
      ctx.beginPath();
      ctx.moveTo(-16, height);
      for (let x = -16; x <= width + 24; x += 12) {
        const u = x / scale + cameraX * (layer ? 0.23 : 0.11);
        ctx.lineTo(x, y + scale * (0.85 * Math.sin(u * 0.48 + layer) + 0.5 * Math.sin(u * 0.97)));
      }
      ctx.lineTo(width + 24, height);
      ctx.fill();
    }
  }

  function course(run, left, right, bottom) {
    let start = null, end = 0;
    for (let x = Math.floor(left); x <= right + 1; x += 0.5) {
      const solid = groundAt(run, x, surface, false);
      if (solid) {
        if (start === null) {
          ctx.beginPath();
          ctx.moveTo(x, surface.y);
          start = x;
        } else ctx.lineTo(x, surface.y);
        end = x;
      }
      if (start === null || (solid && x + 0.5 <= right + 1)) continue;
      ctx.strokeStyle = '#ffe48a';
      ctx.lineWidth = 0.16;
      ctx.stroke();
      ctx.lineTo(end, bottom);
      ctx.lineTo(start, bottom);
      ctx.closePath();
      ctx.fillStyle = '#4b465b';
      ctx.fill();
      start = null;
    }
    for (let x = Math.floor(left); x <= right; x++) {
      if (!groundAt(run, x, surface, false)) continue;
      box(x + 0.06, surface.y + 0.31, 0.24, 0.08, '#75667a');
      if (x % 4 === 0) box(x + 0.5, surface.y + 0.95, 0.39, 0.11, '#5e556c');
    }
    for (let i = Math.max(0, Math.floor(left / LENGTH)); i <= Math.floor(right / LENGTH); i++) {
      const chunk = chunkAt(run, i), x = i * LENGTH;
      if (chunk.ceiling !== null) {
        box(x + 15, chunk.ceiling - 0.73, 12, 0.73, INK);
        box(x + 15, chunk.ceiling - 0.12, 12, 0.12, '#c3a8ff');
        for (let j = 15.2; j < 27; j += 0.8) line(x + j, chunk.ceiling - 0.24, x + j + 0.28, chunk.ceiling - 0.56, '#c3a8ff', 0.09);
      }
      if (chunk.kind === 'seesaw') {
        line(x + 21, 0, x + 21, 1.6, INK, 0.37);
        ctx.save();
        ctx.translate(x + 21, 0);
        ctx.rotate(chunk.angle);
        box(-5.05, 0, 10.1, 0.22, INK);
        box(-5.05, 0, 10.1, 0.08, '#ffd160');
        ctx.restore();
        circle(x + 21, 0.16, 0.15, '#ffd160');
      }
      if (run.checkpoint === x + START_X && run.checkpoint > START_X) {
        line(run.checkpoint, 0, run.checkpoint, -2.7, INK, 0.08);
        box(run.checkpoint, -2.7, 0.68, 0.4, '#ffa2c0');
      }
    }
  }

  function wheelAt(x, y, r, angle, color, compression = 0) {
    ctx.save();
    ctx.translate(x, y + r * compression);
    ctx.scale(1 + compression * 0.55, 1 - compression);
    circle(0, 0, r, INK);
    circle(0, 0, r * 0.68, color);
    ctx.rotate(angle);
    box(-r * 0.55, -0.045, r * 1.1, 0.09, INK);
    box(-0.045, -r * 0.55, 0.09, r * 1.1, INK);
    circle(0, 0, r * 0.19, CREAM);
    ctx.restore();
  }

  function truck(run, prev, t, x, y, angle) {
    const { wheels, parts, trailer, car } = run;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    for (let i = 0; i < 2; i++) {
      const wheel = wheels[i];
      const wx = mix(prev.wheels[i].x, wheel.x, t), wy = mix(prev.wheels[i].y, wheel.y, t);
      const axle = i === 0 ? -0.82 : 0.82;
      line(x + axle * cos, y + axle * sin, wx, wy, '#ffd160', 0.16);
      wheelAt(wx, wy, wheel.radius, mix(prev.wheels[i].angle, wheel.angle, t),
        i === 0 && parts.includes('wheel') ? '#ffd160' : '#b7d8d3',
        wheel.contact ? Math.max(0, squash) : 0);
    }
    if (parts.includes('trailer')) {
      line(x - cos * 1.05, y - sin * 1.05, trailer.x, trailer.y, INK, 0.12);
      wheelAt(trailer.x, trailer.y, 0.32, trailer.wobble * 8, '#79e4cf');
      box(trailer.x - 0.51, trailer.y - 0.28, 1.02, 0.22, INK);
      ctx.save();
      ctx.translate(trailer.x, trailer.y - 0.3);
      ctx.rotate(Math.sin(clock * 11 + trailer.wobble) * 0.27);
      circle(0, -0.27, 0.39, '#79e4cf');
      circle(0.12, -0.3, 0.055, INK);
      ctx.restore();
    }
    if (parts.includes('balloon')) {
      const bx = x - car.vx * 0.09 + Math.sin(clock * 4) * 0.36, by = y - 2.34;
      line(x - 0.75 * cos, y - 0.75 * sin, bx, by, INK, 0.055);
      circle(bx, by - 0.48, 0.61, '#ffa2c0');
      circle(bx - 0.19, by - 0.69, 0.13, CREAM);
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(1 + squash * 0.6, 1 - squash);
    if (parts.includes('springs')) {
      for (const axle of [-0.72, 0.72]) {
        for (let i = 0; i < 4; i++) box(axle - 0.28 + (i % 2) * 0.12, 0.20 + i * 0.10, 0.44, 0.085, '#a5e87c');
      }
    }
    box(-1.07, -0.33, 2.14, 0.58, INK);
    box(-0.98, -0.25, 1.96, 0.36, '#ff896d');
    box(0.81, -0.17, 0.25, 0.15, '#ffe48a');
    box(-0.89, -0.21, 0.21, 0.2, '#ffd160');
    if (parts.includes('rocket')) {
      box(-1.55, -0.58, 1.02, 0.36, '#ff896d');
      box(-1.45, -0.51, 0.82, 0.22, '#ffd160');
      if (run.boost > 0) {
        box(-2.43 - Math.sin(clock * 85) * 0.24, -0.44, 1.12, 0.19, '#ff896d');
        box(-1.86, -0.39, 0.55, 0.1, CREAM);
      }
    }
    if (parts.includes('anvil')) {
      box(-0.89, -0.61, 0.57, 0.31, '#aebfdb');
      box(-1.08, -0.76, 0.88, 0.19, '#aebfdb');
    }
    if (parts.includes('magnet')) {
      box(0.58, -0.86, 0.45, 0.54, '#c3a8ff');
      box(0.71, -0.86, 0.19, 0.31, INK);
      box(0.58, -0.86, 0.13, 0.13, CREAM);
      box(0.9, -0.86, 0.13, 0.13, CREAM);
    }
    circle(HEAD.x, HEAD.y, HEAD.radius + 0.042, INK);
    circle(HEAD.x, HEAD.y, HEAD.radius, CREAM);
    box(HEAD.x - 0.24, HEAD.y - 0.2, 0.47, 0.15, '#ffd160');
    circle(HEAD.x + 0.1, HEAD.y + 0.02, 0.043, INK);
    ctx.restore();
  }

  function frame(run, prev, t, dt, frozen) {
    clock += dt;
    trauma = Math.max(0, trauma - dt * 2.6);
    squash *= Math.exp(-dt * 13);
    if (Math.abs(squash) < 0.001) squash = 0;
    const x = mix(prev.x, run.car.x, t), y = mix(prev.y, run.car.y, t);
    const angle = mix(prev.angle, run.car.angle, t);
    lead = mix(lead, clamp(run.car.vx * 0.20, 0, 1.3), 1 - Math.exp(-dt * 5));
    cameraX = x + lead;
    const followY = y + clamp(cameraY - y, -0.20, 0.20);
    cameraY = mix(cameraY, followY, 1 - Math.exp(-dt * 6));
    const scale = width / 11.8;
    const shake = reduced.matches ? 0 : trauma * trauma;
    const ox = width * 0.27 + shake * Math.sin(clock * 86) * 9;
    const oy = height * 0.63 + shake * Math.sin(clock * 71) * 7;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    backdrop(scale);
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    ctx.translate(-cameraX, -cameraY);
    course(run, cameraX - ox / scale - 1, cameraX + (width - ox) / scale + 1, cameraY + height / scale + 3);
    if (!run.wreck || frozen) truck(run, prev, t, x, y, angle);
    for (const p of dust) {
      if (p.life <= 0) continue;
      if (!frozen) {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 9 * dt;
      }
      ctx.globalAlpha = Math.min(1, Math.max(0, p.life * 4));
      box(p.x, p.y, p.size, p.size, p.color);
    }
    ctx.globalAlpha = 1;
    for (const p of chunks) {
      if (p.life <= 0 || frozen) continue;
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 20 * dt;
      p.angle += p.spin * dt;
      if (groundAt(run, p.x, surface) && p.y + p.size * 0.3 > surface.y && p.vy > 0) {
        p.y = surface.y - p.size * 0.3;
        p.vy *= -0.38;
        p.vx *= 0.8;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      if (p.kind === 'wheel') wheelAt(0, 0, p.size, p.angle, '#b7d8d3');
      else if (p.kind === 'driver') {
        const flail = Math.sin(clock * 30) * 0.17;
        line(0, 0.16, 0, 0.53, '#ff896d', 0.24);
        line(-0.31, 0.16 + flail, 0.31, 0.31 - flail, CREAM, 0.09);
        line(0, 0.44, -0.24, 0.71 - flail, INK, 0.12);
        line(0, 0.44, 0.26, 0.72 + flail, INK, 0.12);
        circle(0, 0, p.size, CREAM);
        box(-0.24, -0.2, 0.47, 0.15, '#ffd160');
      } else box(-p.size, -0.16, p.size * 2, 0.32, p.color);
      ctx.restore();
    }
    if (popup) {
      popup.age += dt;
      const lift = reduced.matches ? 0 : 24 * (1 - Math.exp(-popup.age * 5));
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.font = '900 15px system-ui';
      ctx.textAlign = 'center';
      const margin = ctx.measureText(popup.text).width / 2 + 10;
      const px = clamp(ox + (popup.x - cameraX) * scale, margin, width - margin);
      const py = clamp(oy + (popup.y - cameraY) * scale - lift, 105, height - 95);
      ctx.globalAlpha = clamp((0.95 - popup.age) * 4, 0, 1);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.strokeText(popup.text, px, py);
      ctx.fillStyle = '#ffd160';
      ctx.fillText(popup.text, px, py);
      ctx.globalAlpha = 1;
      if (popup.age >= 0.95) popup = null;
    }
  }

  return {
    frame, feedback, scatter,
    snap(run) {
      cameraX = run.car.x;
      cameraY = run.car.y;
      lead = trauma = squash = 0;
      popup = null;
      for (const p of dust) p.life = 0;
      for (const p of chunks) p.life = 0;
    },
  };
}
