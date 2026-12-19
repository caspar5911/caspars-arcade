import { autopilot, createRun, FLOOR, obstacleAt, PIGEON_X, PILOT_TICKS, RADIUS, RESTART_DELAY, step, tap, TICK } from './engine.mjs';
import { createRenderer, REACTION_TIME } from './render.mjs';
import * as sound from './sound.mjs';

const $ = id => document.getElementById(id);
const board = $('board');
const score = $('score');
const streak = $('streak');
const title = $('title');
const quip = $('quip');
const bestScore = $('best');
const overlay = $('overlay');
const result = $('result');
const badge = $('resultBadge');
const resultScore = $('resultScore');
const resultBest = $('resultBest');
const resultStats = $('resultStats');
const status = $('status');
const play = $('play');
const soundButton = $('sound');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const renderer = createRenderer(board);

const MILESTONE_STEP = 100;
const MILESTONES = ['Steady lah!', 'Power!', 'Wah, not bad!', 'Siao liao!', 'Pigeon king!'];
const QUIPS = {
  broom: 'Aunty says this table is reserved.',
  fan: 'That fan had a bone to pick.',
  lamp: 'Bright idea. Poor landing.',
  sign: 'Today’s special is pigeon.',
  table: 'Table for one?',
  tray: 'Please return your pigeon.',
  floor: 'Found the crumbs the hard way.',
};

function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function save(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Storage can be unavailable. */ }
}

const query = new URLSearchParams(location.search);
const seed = query.get('seed');
const seconds = query.get('t');
const previewCause = query.get('dead');
const fastForward = seconds !== null && seconds.trim() !== '' && Number.isFinite(Number(seconds)) && Number(seconds) >= 0;
const previewDeath = Object.hasOwn(QUIPS, previewCause);
const frozen = fastForward || previewDeath;
const run = createRun(seed !== null && /^-?\d+$/.test(seed) ? Number(seed) : Math.floor(Math.random() * 2 ** 32));
let best = storedBest();
let savedBest = best;
let bestAtStart = best;
let muted = read('shoo-muted') === 'true';
let shownScore = -1;
let shownBest = -1;
let shownStreak = -1;
let previousY = run.y;
let previousDistance = run.distance;
let previousFrame;
let availableTime = 0;
let raf = 0;

function storedBest() {
  const value = Number(read('shoo-best'));
  return Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

function rememberBest() {
  if (frozen || best <= savedBest) return;
  best = Math.max(best, storedBest());
  save('shoo-best', best);
  savedBest = best;
}

function syncSound() {
  sound.setMuted(muted);
  soundButton.setAttribute('aria-pressed', String(!muted));
}

function updateHUD() {
  if (run.score !== shownScore) {
    shownScore = run.score;
    score.textContent = shownScore;
  }
  if (run.streak !== shownStreak) {
    shownStreak = run.streak;
    streak.hidden = shownStreak === 1;
    streak.textContent = `x${shownStreak}`;
  }
  if (best !== shownBest) {
    shownBest = best;
    bestScore.textContent = shownBest;
  }
}

function showResults() {
  overlay.dataset.result = '';
  result.hidden = false;
  badge.hidden = run.score <= bestAtStart;
  resultScore.textContent = run.score;
  resultBest.textContent = best;
  resultStats.textContent = `${run.nearMisses} close calls · Best fries streak ${run.longestStreak}`;
  title.hidden = true;
  status.hidden = true;
  quip.textContent = QUIPS[run.cause];
  play.setAttribute('aria-describedby', 'quip');
  play.textContent = 'Again';
  overlay.hidden = false;
}

function takeInput() {
  if (frozen || document.hidden) return;
  sound.unlock();
  const starting = run.phase !== 'playing';
  if (!tap(run)) return;
  if (starting) {
    bestAtStart = best;
    renderer.clear();
    score.classList.remove('bump-a', 'bump-b');
    previousY = run.y;
    previousDistance = run.distance;
    previousFrame = undefined;
    availableTime = 0;
    overlay.hidden = true;
    updateHUD();
  }
  renderer.emit('flap', run.distance + PIGEON_X - 19, run.y + 5, run.time);
  sound.play('flap');
}

function impact() {
  const effect = run.cause === 'lamp' || run.cause === 'sign' ? 'bonk' : run.cause;
  if (effect === 'broom' || effect === 'fan' || effect === 'bonk' || effect === 'floor') {
    renderer.emit(effect, run.distance + PIGEON_X, run.y, run.time);
  }
}

function tick() {
  previousY = run.y;
  previousDistance = run.distance;
  const wasPlaying = run.phase === 'playing';
  const wasRush = run.rush;
  const previousScore = run.score;
  step(run);
  if (run.rush && !wasRush) sound.play('rush');
  const milestone = Math.floor(run.score / MILESTONE_STEP);
  if (milestone > Math.floor(previousScore / MILESTONE_STEP)) {
    renderer.celebrate(MILESTONES[(milestone - 1) % MILESTONES.length], run.time);
    sound.play('milestone');
  }
  if (run.pickups.length) {
    const alternate = score.classList.contains('bump-a');
    score.classList.toggle('bump-a', !alternate);
    score.classList.toggle('bump-b', alternate);
  }
  if (run.score > best) best = run.score;
  for (const item of run.pickups) {
    renderer.emit(item.type, item.x, item.y, run.time, item.multiplier, run.rush);
    sound.play(item.type);
  }
  if (wasPlaying && run.phase === 'dead') {
    rememberBest();
    impact();
    sound.play(run.cause === 'broom' ? 'broom' : 'crash');
    navigator.vibrate?.(35);
  }
  if (run.phase === 'dead' && run.deadFor >= RESTART_DELAY && overlay.hidden) showResults();
}

function draw() {
  const alpha = frozen ? 1 : availableTime / TICK;
  const time = run.phase === 'ready' ? run.readyFor :
    run.phase === 'dead' ? run.time + run.deadFor : Math.max(0, run.time - (1 - alpha) * TICK);
  renderer.draw(run, previousDistance + (run.distance - previousDistance) * alpha,
    previousY + (run.y - previousY) * alpha, time, motion.matches);
}

function frame(now) {
  raf = 0;
  if (document.hidden) return;
  availableTime += Math.min(.05, (now - (previousFrame ?? now)) / 1000);
  previousFrame = now;
  while (availableTime >= TICK) {
    tick();
    availableTime -= TICK;
  }
  updateHUD();
  draw();
  if (run.phase !== 'dead' || run.deadFor < REACTION_TIME) scheduleFrame();
}

function scheduleFrame() {
  if (!raf && !frozen && !document.hidden) raf = requestAnimationFrame(frame);
}

function resize() {
  renderer.resize();
  draw();
}

document.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest('a, #sound, #play')) return;
  event.preventDefault();
  takeInput();
  scheduleFrame();
});
for (const type of ['pointerup', 'touchend', 'click', 'keydown']) {
  window.addEventListener(type, () => { if (!frozen) sound.unlock(); }, { capture: true, passive: true });
}
play.addEventListener('click', () => {
  takeInput();
  scheduleFrame();
});
window.addEventListener('keydown', event => {
  if ((event.code !== 'Space' && event.code !== 'ArrowUp') || event.target.closest('a, #sound, #play') ||
      event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  if (event.repeat) return;
  takeInput();
  scheduleFrame();
});
soundButton.addEventListener('click', () => {
  muted = !muted;
  save('shoo-muted', muted);
  syncSound();
  sound.unlock();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) rememberBest();
  cancelAnimationFrame(raf);
  raf = 0;
  previousFrame = undefined;
  availableTime = 0;
  previousY = run.y;
  previousDistance = run.distance;
  if (run.phase !== 'dead' || run.deadFor < REACTION_TIME) scheduleFrame();
});
window.addEventListener('pagehide', rememberBest);
window.addEventListener('resize', resize);
motion.addEventListener('change', draw);

function stageCrash(cause) {
  const kind = cause === 'broom' ? 'aunty' : cause;
  for (let i = 0; i < 20; i++) {
    const gate = obstacleAt(run.seed, i);
    const fromAbove = gate.top?.kind === kind;
    const prop = fromAbove ? gate.top : gate.bottom;
    if (prop?.kind !== kind) continue;
    run.gateIndex = i;
    run.distance = gate.x + prop.x + 10 - PIGEON_X;
    run.y = gate.gapY + (fromAbove ? -1 : 1) * (gate.gapSize / 2 - RADIUS);
    break;
  }
}

if (frozen) {
  tap(run);
  if (fastForward) {
    const ticks = Math.min(3600, Number(seconds)) / TICK;
    for (let i = 0; i < ticks && run.phase === 'playing'; i++) {
      if (i % PILOT_TICKS === 0 && autopilot(run)) tap(run);
      step(run);
    }
  }
  if (previewDeath) {
    run.phase = 'dead';
    run.cause = previewCause;
    if (run.cause === 'floor') run.y = FLOOR - RADIUS;
    else if (!fastForward) stageCrash(run.cause);
  }
  if (run.phase === 'dead') {
    run.deadFor = .25;
    impact();
  }
  overlay.hidden = true;
  previousDistance = run.distance;
  previousY = run.y;
}

if ('serviceWorker' in navigator && /^\d+$/.test(document.querySelector('meta[name="shoo-build"]')?.content ?? '')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

syncSound();
updateHUD();
resize();
scheduleFrame();
