import {
  STEP, CORE, FIRE_TICKS, SPEED, DANGER_MARGIN, UPGRADES, createRun, step, chooseUpgrade, wallResponse,
  moonAngle, moonCount, moonOrbit, MOON_RADIUS, arcRange,
} from './engine.mjs';

const byId = id => document.getElementById(id);
const canvas = byId('drum');
const ctx = canvas.getContext('2d');
const machine = byId('machine');
const offer = byId('offer');
const choices = byId('choices');
const result = byId('result');
const sound = byId('sound');
const score = byId('score');
const clock = byId('clock');
const coreMeter = byId('core-meter');
const auto = new URLSearchParams(location.search).get('auto') === '1';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const TAU = Math.PI * 2;
const colors = { blob: '#ff8869', zigzag: '#fff26f', shield: '#ed9bff', clinger: '#6dfff0', boss: '#ff729f' };
const ice = '#b7fcab';
const mint = '#76f1d2';
const pink = '#ff829d';
const recordKey = 'cosmic-laundry-best';
let best = 0;
try { best = Math.max(0, Number(localStorage.getItem(recordKey)) || 0); } catch {}
const digits = n => String(n).padStart(2, '0');
byId('best').textContent = digits(best);
byId('auto').hidden = !auto;
if (auto) byId('controls').textContent = 'Tap to fire · Drum spins automatically';

let run = createRun({ auto });
let started = false;
let pointer = null;
let aim = null;
let queuedShot = null;
let dragPixels = 0;
let queuedFlick = 0;
let keyAim = -Math.PI / 2;
let freezeUntil = 0;
let warningAt = -Infinity;
let whooshAt = -Infinity;
let comboReadout = null;
let trauma = 0;
let accumulator = 0;
let muted = false;
let audio;
let master;
let whooshNoise;
let nextTone = 0;
let nextWallTone = 0;
let particleIndex = 0;
let lastTime = performance.now();
const held = new Set();
const particles = Array.from({ length: 280 }, () => ({ life: 0 }));
const trails = new WeakMap();
const speckles = Array.from({ length: 35 }, (_, i) => {
  const angle = i * 2.39996;
  const r = 0.94 * Math.sqrt((i + 0.4) / 35);
  return { x: r * Math.cos(angle), y: r * Math.sin(angle), size: 0.004 + (i % 4) * 0.0015 };
});

function unlockSound() {
  if (muted) return;
  try {
    if (!audio) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      audio = new Audio();
      master = audio.createGain();
      master.gain.value = 0.62;
      master.connect(audio.destination);
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch {}
}

sound.addEventListener('click', () => {
  muted = !muted;
  sound.textContent = muted ? 'Sound off' : 'Sound on';
  sound.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
  sound.setAttribute('aria-pressed', String(muted));
  if (!muted) unlockSound();
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.62, audio.currentTime, 0.012);
});

function voice(from, to, length, wave, volume, delay = 0) {
  const start = audio.currentTime + delay;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.009);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  oscillator.connect(gain);
  gain.connect(master);
  oscillator.start(start);
  oscillator.stop(start + length);
}

function whoosh() {
  const now = audio.currentTime;
  if (!whooshNoise) {
    whooshNoise = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.38), audio.sampleRate);
    const samples = whooshNoise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = whooshNoise;
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(430, now);
  filter.frequency.exponentialRampToValueAtTime(2200, now + 0.09);
  filter.frequency.exponentialRampToValueAtTime(210, now + 0.38);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.85, now + 0.065);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
  source.connect(filter).connect(gain).connect(master);
  source.start();
}

function play(type, combo) {
  if (muted || !audio || audio.state !== 'running') return;
  const now = audio.currentTime;
  if (type === 'wall' || type === 'clack' || type === 'block') {
    if (now < nextWallTone) return;
    nextWallTone = now + 0.052;
    voice(type === 'wall' ? 315 : 480, 125, 0.07, 'sine', 0.09);
    return;
  }
  if (now < nextTone && type === 'clean' && combo < 2) return;
  nextTone = now + 0.033;
  const pitch = 2 ** (Math.min(7, Math.max(0, combo - 1)) * 3 / 12);
  switch (type) {
    case 'fire': voice(175, 420, 0.105, 'triangle', 0.14); break;
    case 'black': voice(230, 47, 0.26, 'sine', 0.34); break;
    case 'clean': {
      voice(360 * pitch, 710 * pitch, 0.12, 'triangle', 0.17);
      voice(620 * pitch, 290 * pitch, 0.095, 'sine', 0.09, 0.035);
      break;
    }
    case 'flick': whoosh(); voice(150, 48, 0.27, 'triangle', 0.28); break;
    case 'breach':
    case 'boss': voice(155, 38, 0.36, 'triangle', 0.34); break;
    case 'weak': voice(140, 55, 0.18, 'triangle', 0.27); voice(550, 385, 0.14, 'sine', 0.14); break;
    case 'bossClean':
    case 'offer':
    case 'upgrade':
      [440, 554, 659].forEach((note, i) => voice(note * pitch, note * pitch * 1.01, 0.20, 'triangle', 0.14, i * 0.064));
      break;
  }
}

function burst(x, y, count, color, force, angle, size = 1) {
  for (let i = 0; i < count; i++) {
    const p = particles[particleIndex++ % particles.length];
    const direction = angle === undefined ? Math.random() * TAU : angle + (Math.random() - 0.5) * 2.2;
    const speed = force * (0.3 + Math.random() * 0.75);
    p.x = x;
    p.y = y;
    p.vx = Math.cos(direction) * speed;
    p.vy = Math.sin(direction) * speed;
    p.full = p.life = 0.16 + Math.random() * 0.33;
    p.size = size * (0.006 + Math.random() * 0.015);
    p.color = color;
  }
}

function impact(event, now) {
  const { type, x, y, angle, parasite, combo = 0 } = event;
  if (type === 'warning') {
    if (now - warningAt >= 440) warningAt = now;
    return;
  }
  play(type, combo);
  if (type === 'offer') return;
  if (type === 'wall' || type === 'clack' || type === 'block' || type === 'fire') {
    burst(x, y, type === 'block' ? 8 : 4, type === 'block' ? colors.shield : mint,
      type === 'block' ? 0.65 : 0.33, type === 'wall' ? angle + Math.PI : angle);
    return;
  }
  if (type === 'flick' || type === 'upgrade') {
    if (type === 'flick') whooshAt = now;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU + run.angle;
      burst(Math.cos(a) * 0.96, Math.sin(a) * 0.96, 3, ice, 0.83, a + angle * Math.PI / 2);
    }
  } else {
    const count = type === 'bossClean' ? 38 : combo > 1 ? 32 : type === 'clean' ? 20 : 17;
    burst(x, y, count, colors[parasite] ?? pink, 1.25, undefined, 1.65);
  }
  if (combo > 1) comboReadout = { count: combo, at: now };
  const big = type === 'breach' || type === 'bossClean' || type === 'weak' || combo > 1;
  if (big) trauma = Math.min(1, trauma + (combo > 1 ? 0.8 : 0.55));
  if (!reducedMotion.matches && (big || type === 'clean')) {
    freezeUntil = Math.max(freezeUntil, now + (big ? 66 : 40));
  }
}

function updateReadouts() {
  score.textContent = digits(run.score);
  const seconds = Math.max(0, 120 - Math.floor(run.tick * STEP + 0.00001));
  clock.textContent = Math.floor(seconds / 60) + ':' + digits(seconds % 60);
  coreMeter.setAttribute('aria-label', 'Core leaks ' + run.breaches + ' of 3');
  for (let i = 0; i < 3; i++) coreMeter.children[i + 1].classList.toggle('active', i < run.breaches);
}

function reset() {
  run = createRun({ auto });
  queuedShot = null;
  queuedFlick = dragPixels = accumulator = trauma = freezeUntil = 0;
  warningAt = whooshAt = -Infinity;
  comboReadout = null;
  result.hidden = offer.hidden = true;
  for (const p of particles) p.life = 0;
  updateReadouts();
}

function fireAt(point) {
  if (run.offer) return;
  unlockSound();
  if (run.ended) reset();
  started = true;
  queuedShot = { x: point.x, y: point.y, until: run.tick + 9 };
}

function syncOverlay(now) {
  if (run.offer && offer.hidden) {
    queuedShot = null;
    queuedFlick = dragPixels = 0;
    aim = null;
    choices.replaceChildren();
    for (const index of run.offer) {
      const upgrade = UPGRADES[index];
      const button = document.createElement('button');
      const label = document.createElement('strong');
      const level = run.levels[index] + 1;
      label.textContent = upgrade.name + ' · ' + level;
      button.type = 'button';
      button.setAttribute('aria-label', label.textContent + '. ' + upgrade.detail);
      button.append(label, upgrade.detail);
      button.addEventListener('click', () => {
        unlockSound();
        if (!chooseUpgrade(run, index)) return;
        impact(run.events.at(-1), performance.now());
        offer.hidden = true;
        canvas.focus({ preventScroll: true, focusVisible: false });
      });
      choices.append(button);
    }
    offer.hidden = false;
    choices.firstElementChild.focus({ preventScroll: true, focusVisible: false });
  }
  if (run.ended && result.hidden) {
    if (run.score > best) {
      best = run.score;
      byId('best').textContent = digits(best);
      try { localStorage.setItem(recordKey, String(best)); } catch {}
    }
    const title = document.createElement('strong');
    const hint = document.createElement('span');
    title.textContent = run.ended === 'complete' ? 'Cycle complete' : 'Core overloaded';
    hint.textContent = 'Tap to wash again';
    result.replaceChildren(title, hint);
    result.hidden = false;
    pointer = null;
    aim = null;
    freezeUntil = now;
  }
}

function pointAt(event) {
  const box = canvas.getBoundingClientRect();
  const scale = box.width / 2.29;
  const x = (event.clientX - box.left - box.width / 2) / scale;
  const y = (event.clientY - box.top - box.height / 2) / scale;
  return Math.hypot(x, y) < 0.035 ? { x: 0, y: -1 } : { x, y };
}

machine.addEventListener('pointerdown', event => {
  if (event.button !== 0 || pointer || run.offer || event.target.closest('button')) return;
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX,
    at: performance.now(), speed: 0, travel: 0, dragging: false };
  machine.setPointerCapture(event.pointerId);
  if (event.target === canvas) canvas.focus({ preventScroll: true, focusVisible: false });
  unlockSound();
  aim = pointAt(event);
});

function movePointer(event) {
  if (pointer?.id !== event.pointerId) return;
  const now = performance.now();
  const dx = event.clientX - pointer.lastX;
  if (dx !== 0) {
    const span = now - pointer.at;
    const speed = dx / Math.max(8, span);
    pointer.speed = span > 85 ? 0 : pointer.speed * 0.42 + speed * 0.58;
    pointer.lastX = event.clientX;
    pointer.at = now;
  }
  const totalX = event.clientX - pointer.x;
  if (Math.hypot(totalX, event.clientY - pointer.y) > 9) pointer.dragging = true;
  if (pointer.dragging) {
    aim = null;
    pointer.travel += Math.abs(dx);
    if (!auto && started) dragPixels += dx;
  } else {
    aim = pointAt(event);
  }
}

machine.addEventListener('pointermove', movePointer);
machine.addEventListener('pointerup', event => {
  if (pointer?.id !== event.pointerId) return;
  movePointer(event);
  if (!pointer.dragging || run.ended) fireAt(pointAt(event));
  else if (!auto && pointer.travel > 30 && performance.now() - pointer.at < 85 && Math.abs(pointer.speed) > 0.69) {
    queuedFlick = Math.sign(pointer.speed);
  }
  pointer = aim = null;
});
function cancelPointer(event) {
  if (pointer?.id !== event.pointerId) return;
  pointer = aim = null;
  dragPixels = queuedFlick = 0;
}
machine.addEventListener('pointercancel', cancelPointer);
machine.addEventListener('lostpointercapture', cancelPointer);
canvas.addEventListener('keydown', event => {
  if (![' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'x'].includes(event.key)) return;
  event.preventDefault();
  held.add(event.key);
  if (event.repeat) return;
  if (event.key === ' ') fireAt({ x: Math.cos(keyAim), y: Math.sin(keyAim) });
  if (event.key === 'x') queuedFlick = run.spin < 0 ? -1 : 1;
});
window.addEventListener('keyup', event => held.delete(event.key));
window.addEventListener('blur', () => {
  held.clear();
  pointer = aim = null;
  dragPixels = queuedFlick = 0;
});

function circle(x, y, r, fill, stroke, width = 0.008) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function line(x, y, toX, toY, color, width) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(toX, toY);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drum(now) {
  circle(0, 0.018, 1.071, '#100c20', '#6b537f', 0.012);
  circle(0, 0, 1.05, '#302344', '#ab8db4', 0.014);
  circle(0, 0, 1.003, '#19152f', '#89709b', 0.010);
  for (const r of [0.34, 0.56, 0.78]) circle(0, 0, r, null, '#2d2545', 0.006);
  for (const dot of speckles) circle(dot.x, dot.y, dot.size, '#57486f');
  ctx.save();
  ctx.rotate(run.angle);
  const flick = reducedMotion.matches ? 0 : Math.max(0, 1 - (now - whooshAt) / 390);
  const sweep = reducedMotion.matches ? 0 : Math.min(1.25, Math.abs(run.spin) * 0.21);
  const direction = Math.sign(run.spin);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8;
    const stripe = i % 2 ? '#7862a3' : '#76f1d2';
    line(Math.cos(a - 0.24) * 0.86, Math.sin(a - 0.24) * 0.86,
      Math.cos(a) * 0.99, Math.sin(a) * 0.99, stripe, 0.023);
    if (sweep < 0.18 && !flick) continue;
    for (let j = 0; j < 3; j++) {
      const end = a - direction * j * 0.12;
      ctx.beginPath();
      ctx.arc(0, 0, 0.99 - j * 0.043, end - direction * (sweep + flick * 0.35) / (j + 1), end, direction < 0);
      ctx.globalAlpha = Math.min(0.75, sweep * 0.37 + flick * 0.45) / (j + 1);
      ctx.strokeStyle = stripe;
      ctx.lineWidth = 0.018 + 0.015 * flick;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 32; i++) {
    const a = i * TAU / 32;
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    const mark = i % 8 === 0;
    line(nx * (mark ? 0.942 : 0.990), ny * (mark ? 0.942 : 0.990),
      nx * 1.041, ny * 1.041, mark ? ice : '#ad8eb8', mark ? 0.023 : 0.009);
  }
  ctx.restore();
}

function enemy(e, t) {
  const age = Math.max(0, run.tick - e.impact);
  const pop = Math.max(0, 1 - age / 11) ** 2;
  const wobble = reducedMotion.matches ? 0 : 0.13 * Math.sin(t * 12 + e.phase);
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(e.angle);
  ctx.rotate(wobble * 0.65);
  ctx.scale(1 + pop * 0.24 + wobble, 1 - pop * 0.19 - wobble);
  const r = e.radius;
  const color = colors[e.type];
  for (const side of [-1, 1]) {
    line(r * 0.02, side * r * 0.55, r * 0.49, side * r * (1.08 + wobble), color, r * 0.22);
    if (e.type !== 'zigzag') line(-r * 0.5, side * r * 0.49, -r * 0.81, side * r * 0.92, color, r * 0.18);
    if (e.type === 'clinger') {
      line(r * 0.23, side * r * 0.34, r * 1.38, side * r * 0.71, color, r * 0.23);
      circle(r * 1.35, side * r * 0.72, r * 0.24, e.latch > 0 ? '#e4fffc' : color, '#163d47');
    }
  }
  if (e.type === 'zigzag') {
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r * 0.3, -r);
    ctx.lineTo(r * 0.83, 0);
    ctx.lineTo(r * 0.3, r);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#100d22';
    ctx.lineWidth = 0.008;
    ctx.stroke();
  } else {
    circle(0, 0, r * 0.91, age < 3 ? '#ffbdc4' : color, '#100d22', 0.008);
  }
  if (e.type === 'shield') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.92, Math.PI / 2, Math.PI * 1.5);
    ctx.fillStyle = '#463078';
    ctx.fill();
    ctx.strokeStyle = '#f8d8ff';
    ctx.lineWidth = 0.022;
    ctx.stroke();
    circle(r * 0.46, 0, r * 0.25, '#ffed87', '#512f6d');
  }
  circle(-r * 0.29, -r * 0.30, r * 0.17, '#151126');
  circle(-r * 0.29, r * 0.30, r * 0.17, '#151126');
  if (e.type === 'boss') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.03, -0.92, 0.92);
    ctx.strokeStyle = ice;
    ctx.lineWidth = 0.024;
    ctx.stroke();
    circle(r * 0.81, 0, r * 0.28, ice, '#211935', 0.009);
  }
  ctx.restore();
}

function planets() {
  const range = arcRange(run);
  let arcs = 0;
  for (let i = 0; i < run.planets.length; i++) {
    const p = run.planets[i];
    if (range && arcs < 26) {
      for (let j = i + 1; j < run.planets.length && arcs < 26; j++) {
        const q = run.planets[j];
        if (Math.hypot(p.x - q.x, p.y - q.y) > range) continue;
        const wobble = 0.023 * Math.sin(run.tick * 2 + i + j);
        const x = (p.x + q.x) / 2 + wobble;
        const y = (p.y + q.y) / 2 - wobble;
        line(p.x, p.y, x, y, '#bba2ffb8', 0.009);
        line(x, y, q.x, q.y, '#bba2ffb8', 0.009);
        arcs++;
      }
    }
    const pop = Math.max(0, 1 - (run.tick - p.impact) / 9) ** 2;
    const color = p.black ? '#c29bff' : p.moon ? '#fbe185' : ice;
    if (!reducedMotion.matches) {
      const points = trails.get(p)?.points ?? [];
      for (let i = 1; i < points.length; i++) {
        const strength = i / points.length;
        ctx.globalAlpha = strength ** 2 * 0.57;
        line(points[i - 1].x, points[i - 1].y, points[i].x, points[i].y, color, p.radius * strength * 1.6);
      }
      ctx.globalAlpha = 1;
    }
    if (p.black) {
      const pulse = 0.01 * Math.sin(run.tick * 0.23);
      circle(p.x, p.y, p.radius + 0.04 + pulse, null, '#c29bff9c', 0.008);
      circle(p.x, p.y, p.radius + 0.083 + pulse, null, '#bd99ff40', 0.006);
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.atan2(p.vy, p.vx));
    ctx.scale(1 - pop * 0.28, 1 + pop * 0.35);
    circle(0, 0, p.radius, p.black ? '#0e0a24' : color, p.black ? color : '#1c3b38', 0.008);
    if (!p.black) circle(-p.radius * 0.26, -p.radius * 0.28, p.radius * 0.28, '#f4ffe6');
    ctx.restore();
    for (let m = 0; m < moonCount(run, p); m++) {
      const a = moonAngle(run, p, m);
      circle(p.x + Math.cos(a) * moonOrbit(p), p.y + Math.sin(a) * moonOrbit(p), MOON_RADIUS, '#fbe185');
    }
  }
}

function aimGuide() {
  if (!aim || run.offer || run.ended) return;
  const angle = Math.atan2(aim.y, aim.x);
  const nx = Math.cos(angle);
  const ny = Math.sin(angle);
  const speed = wallResponse(nx * SPEED, ny * SPEED, nx, ny, run.spin * 0.54, run.levels[4]);
  ctx.setLineDash([0.025, 0.027]);
  line(nx * 0.16, ny * 0.16, nx * 0.94, ny * 0.94, '#b7fcab85', 0.009);
  if (!run.levels[5]) {
    line(nx * 0.94, ny * 0.94, nx * 0.94 + speed.vx * 0.18, ny * 0.94 + speed.vy * 0.18, '#ffce8e9c', 0.009);
  }
  ctx.setLineDash([]);
}

function draw(now, elapsed) {
  const t = now / 1000;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  const scale = canvas.width / 2.29;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(scale, scale);
  trauma = Math.max(0, trauma - elapsed * 3.2);
  const shake = reducedMotion.matches ? 0 : trauma * trauma * 0.057;
  ctx.translate(shake * (Math.sin(t * 99) + 0.4 * Math.sin(t * 143)),
    shake * (Math.sin(t * 117) + 0.4 * Math.sin(t * 163)));
  ctx.lineCap = 'round';
  drum(now);
  aimGuide();
  const danger = run.enemies.some(e => e.distance <= CORE + e.radius + DANGER_MARGIN);
  const flash = reducedMotion.matches ? 0 : Math.max(0, 1 - (now - warningAt) / 440) ** 2;
  if (flash) {
    ctx.globalAlpha = flash;
    circle(0, 0, CORE + 0.16 * (1 - flash), null, '#ff9c4a', 0.05);
    ctx.globalAlpha = 1;
  }
  circle(0, 0, CORE + 0.023, null, danger ? '#ffad60' : '#71978f', danger ? 0.018 : 0.009);
  circle(0, 0, CORE, danger ? '#662938' : '#28354a', danger ? '#ffbf78' : run.breaches ? pink : mint, 0.012);
  const charge = Math.max(0, Math.min(1, 1 - (run.fireAt - run.tick) / FIRE_TICKS));
  circle(0, 0, 0.053 + 0.028 * charge, charge === 1 ? ice : '#576f78');
  circle(-0.020, -0.021, 0.021, '#efffe2');
  if (!started) {
    enemy({ x: 0, y: -0.8425, radius: 0.126, angle: -Math.PI / 2, type: 'blob', impact: -100, phase: 0 }, t);
    ctx.fillStyle = '#f8f0d7';
    ctx.font = 'bold 0.067px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TAP TO START', 0, 0.32);
  }
  for (const e of run.enemies) enemy(e, t);
  planets();
  for (const p of particles) {
    if (p.life <= 0) continue;
    p.life -= elapsed;
    p.x += p.vx * elapsed;
    p.y += p.vy * elapsed;
    if (reducedMotion.matches && p.size < 0.016) continue;
    ctx.globalAlpha = Math.max(0, p.life / p.full);
    circle(p.x, p.y, p.size, p.color);
  }
  ctx.globalAlpha = 1;
  if (comboReadout && now - comboReadout.at < 850) {
    const age = (now - comboReadout.at) / 850;
    const scale = reducedMotion.matches ? 1 : 1 + 0.42 * Math.max(0, 1 - age * 7) ** 2;
    ctx.font = '900 ' + 0.105 * scale + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.min(1, (1 - age) * 4);
    ctx.strokeStyle = '#100d22';
    ctx.lineWidth = 0.028;
    const label = comboReadout.count + '× COMBO';
    ctx.strokeText(label, 0, -0.25);
    ctx.fillStyle = ice;
    ctx.fillText(label, 0, -0.25);
  }
  ctx.restore();
}

function tick(now) {
  const elapsed = Math.min(0.064, (now - lastTime) / 1000);
  lastTime = now;
  if (started && !run.ended && !run.offer && now >= freezeUntil) {
    accumulator += elapsed;
    while (accumulator >= STEP && now >= freezeUntil && !run.ended && !run.offer) {
      accumulator -= STEP;
      const keyboardSpin = Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft'));
      keyAim += (keyboardSpin * 2 + Number(held.has('ArrowDown')) - Number(held.has('ArrowUp'))) * STEP;
      if (held.has(' ') || held.has('ArrowLeft') || held.has('ArrowRight') || held.has('ArrowUp') || held.has('ArrowDown')) {
        aim = { x: Math.cos(keyAim), y: Math.sin(keyAim) };
      }
      const fire = queuedShot && queuedShot.until >= run.tick && run.tick + 1 >= run.fireAt ? queuedShot : null;
      const size = canvas.clientWidth;
      step(run, { drag: dragPixels * (115 / size) || keyboardSpin * 3.2, flick: queuedFlick, fire });
      if (!reducedMotion.matches) {
        for (const p of run.planets) {
          let trail = trails.get(p);
          if (trail?.expires !== p.expires) {
            trail = { expires: p.expires, points: [] };
            trails.set(p, trail);
          }
          trail.points.push({ x: p.x, y: p.y });
          if (trail.points.length > 7) trail.points.shift();
        }
      }
      dragPixels = queuedFlick = 0;
      if (fire || queuedShot?.until < run.tick) queuedShot = null;
      for (const event of run.events) impact(event, now);
      if (run.events.length || run.tick % 60 === 0 || run.ended) updateReadouts();
    }
    syncOverlay(now);
  } else {
    accumulator = 0;
  }
  draw(now, elapsed);
  requestAnimationFrame(tick);
}

new ResizeObserver(() => {
  const size = Math.max(1, Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2)));
  canvas.width = canvas.height = size;
}).observe(canvas);

requestAnimationFrame(tick);
