import { FIRST_OFFER_TICKS, OFFER_TICKS, PARTS, STEP, attach, clamp, createRun, restart, step } from './engine.mjs';
import { createView } from './render.mjs';

const view = createView(document.querySelector('canvas'));
const title = document.querySelector('#title');
const drive = document.querySelector('#drive');
const pedals = [...drive.querySelectorAll('button')];
const mute = document.querySelector('#mute');
const offer = document.querySelector('#offer');
const choices = [...offer.querySelectorAll('button')];
const distance = document.querySelector('#distance');
const bestLabel = document.querySelector('#best');
const charge = document.querySelector('#charge i');
const gas = document.querySelector('#gas');
const brake = pedals[0].querySelector('span');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const BEST_KEY = 'tiny-convoy-best';
let best = 0;
try { best = Math.max(0, Number(localStorage.getItem(BEST_KEY)) || 0); } catch {}
let savedBest = best;

function saveBest() {
  if (savedBest === best) return;
  savedBest = best;
  try { localStorage.setItem(BEST_KEY, String(best)); } catch {}
}

function createAudio() {
  let context, engine, loudness, filter;
  let muted = false;
  function wake() {
    if (muted) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!context) {
      context = new Audio();
      engine = context.createOscillator();
      loudness = context.createGain();
      filter = context.createBiquadFilter();
      engine.type = 'triangle';
      loudness.gain.value = 0;
      filter.frequency.value = 320;
      engine.connect(filter).connect(loudness).connect(context.destination);
      engine.start();
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function motor(speed, throttle, active) {
    if (!context) return;
    const now = context.currentTime;
    engine.frequency.setTargetAtTime(40 + Math.abs(speed) * 8 + Math.abs(throttle) * 9, now, 0.05);
    filter.frequency.setTargetAtTime(throttle ? 640 : 200, now, 0.05);
    loudness.gain.setTargetAtTime(!muted && active ? (throttle ? 0.068 : 0.029) : 0, now, 0.04);
  }

  function tone(from, to, duration, volume, type, delay = 0) {
    if (!context || muted || context.state !== 'running') return;
    const now = context.currentTime + delay;
    const voice = context.createOscillator(), envelope = context.createGain();
    voice.type = type;
    voice.frequency.setValueAtTime(from, now);
    voice.frequency.exponentialRampToValueAtTime(to, now + duration);
    envelope.gain.setValueAtTime(volume, now);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + duration);
    voice.connect(envelope).connect(context.destination);
    voice.start(now);
    voice.stop(now + duration + 0.01);
    voice.onended = () => { voice.disconnect(); envelope.disconnect(); };
  }

  function sound(type) {
    switch (type) {
      case 'crash':
        tone(110, 27, 0.32, 0.22, 'triangle');
        tone(218, 43, 0.24, 0.11, 'sawtooth', 0.026);
        tone(630, 98, 0.18, 0.055, 'square', 0.06);
        tone(740, 190, 0.16, 0.095, 'triangle', 0.15);
        tone(420, 62, 0.24, 0.085, 'sawtooth', 0.27);
        break;
      case 'air':
        tone(170, 360, 0.23, 0.06, 'sine');
        break;
      case 'stunt':
        tone(410, 610, 0.10, 0.10, 'triangle');
        tone(620, 920, 0.15, 0.085, 'triangle', 0.08);
        break;
      case 'offer':
      case 'attach':
        tone(360, 520, 0.12, 0.13, 'triangle');
        tone(550, 760, 0.18, 0.12, 'triangle', 0.07);
        break;
      case 'boost':
        tone(65, 178, 0.38, 0.16, 'sawtooth');
        break;
      case 'magnet':
      case 'bounce':
        tone(155, 420, 0.21, 0.14, 'triangle');
        break;
      default:
        tone(114, 44, 0.18, 0.18, 'triangle');
    }
  }

  mute.addEventListener('click', () => {
    muted = !muted;
    if (!muted) wake();
    if (context && muted) loudness.gain.setTargetAtTime(0, context.currentTime, 0.008);
    mute.textContent = muted ? '♪̸' : '♪';
    mute.setAttribute('aria-pressed', String(muted));
    mute.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
  });
  return { wake, motor, sound };
}

const audio = createAudio();
let seed = Date.now() >>> 0;
let run = createRun(seed);
const previous = { wheels: [{}, {}] };
let started = false, activePointer = null, activeKey = null, throttle = 0, gasTap = false;
let freeze = 0, slow = 0, tumble = 0, bank = 0, elapsed = 0, lastFrame;
let shownDistance, shownBest, shownGas, shownBrake;

function snapshot() {
  const { x, y, angle } = run.car;
  Object.assign(previous, { x, y, angle });
  for (let i = 0; i < 2; i++) Object.assign(previous.wheels[i], run.wheels[i]);
}
snapshot();

function setThrottle(value, tap = false) {
  throttle = value;
  if (tap && value === 1) gasTap = true;
  for (const pedal of pedals) pedal.classList.toggle('held', Number(pedal.dataset.drive) === value);
}

function release() {
  activePointer = null;
  activeKey = null;
  setThrottle(0);
  gasTap = false;
}

function engage(value) {
  audio.wake();
  if (!started) {
    started = true;
    title.hidden = true;
  }
  setThrottle(value, true);
}

for (const pedal of pedals) {
  pedal.addEventListener('pointerdown', event => {
    if (event.button !== 0 || activePointer !== null || activeKey !== null) return;
    event.preventDefault();
    activePointer = event.pointerId;
    pedal.setPointerCapture(event.pointerId);
    engage(Number(pedal.dataset.drive));
  });
  pedal.addEventListener('pointermove', event => {
    if (activePointer !== event.pointerId) return;
    const bounds = drive.getBoundingClientRect();
    const next = event.clientX < bounds.left + bounds.width / 2 ? -1 : 1;
    if (next !== throttle) setThrottle(next);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    pedal.addEventListener(name, event => {
      if (activePointer !== event.pointerId) return;
      activePointer = null;
      setThrottle(0);
      if (name !== 'pointerup') gasTap = false;
    });
  }
}

function keyDirection(event) {
  if (event.key === 'ArrowLeft' || event.code === 'KeyA') return -1;
  if (event.key === 'ArrowRight' || event.code === 'KeyD') return 1;
  return 0;
}

addEventListener('keydown', event => {
  const direction = keyDirection(event);
  if (!direction || run.offer || activePointer !== null) return;
  event.preventDefault();
  if (event.repeat) return;
  activeKey = event.code;
  engage(direction);
});
addEventListener('keyup', event => { if (activeKey === event.code) release(); });
addEventListener('blur', () => { release(); saveBest(); });
addEventListener('pagehide', saveBest);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { release(); saveBest(); audio.motor(0, 0, false); }
  lastFrame = undefined;
});

function showOffer() {
  const fromKeyboard = activeKey !== null;
  release();
  run.offer.forEach((id, i) => {
    const part = PARTS[id];
    const name = document.createElement('strong');
    const effect = document.createElement('small');
    name.textContent = part.name;
    effect.textContent = part.effect;
    choices[i].replaceChildren(name, effect);
    choices[i].dataset.part = id;
    choices[i].style.setProperty('--part', part.color);
    choices[i].setAttribute('aria-label', part.name + '. ' + part.effect);
  });
  drive.hidden = true;
  offer.hidden = false;
  if (fromKeyboard) choices[0].focus();
  audio.sound('offer');
}

for (const choice of choices) {
  choice.addEventListener('click', event => {
    if (!attach(run, choice.dataset.part)) return;
    audio.wake();
    audio.sound('attach');
    if (run.boost) audio.sound('boost');
    view.feedback({ type: 'attach' }, run);
    offer.hidden = true;
    drive.hidden = false;
    if (event.detail === 0) pedals[1].focus();
  });
}

function handleEvent(event) {
  audio.sound(event.type);
  view.feedback(event, run);
  if (event.bonus) audio.sound('stunt');
  if (event.type === 'crash') {
    freeze = 0.075;
    tumble = 0.88;
    slow = 0;
    saveBest();
  } else if (event.type === 'air' && !reducedMotion.matches) {
    slow = 0.28;
  } else if ((event.type === 'land' || event.type === 'bounce') && event.impact > 5.5) {
    freeze = 0.048;
  }
}

function updateHud() {
  best = Math.max(best, run.distance);
  if (shownDistance !== run.distance) {
    shownDistance = run.distance;
    distance.textContent = shownDistance + ' m';
  }
  if (shownBest !== best) {
    shownBest = best;
    bestLabel.textContent = 'BEST ' + best + ' m';
  }
  const interval = run.nextOffer === FIRST_OFFER_TICKS ? FIRST_OFFER_TICKS : OFFER_TICKS;
  const after = clamp(1 - (run.nextOffer - run.tick) / interval, 0, 1);
  charge.style.transform = 'scaleX(' + after + ')';
  const brakeLabel = run.airTicks >= 8 && !run.wreck ? 'FLIP' : 'BRAKE';
  if (brakeLabel !== shownBrake) {
    shownBrake = brakeLabel;
    brake.textContent = brakeLabel;
    pedals[0].setAttribute('aria-label', brakeLabel === 'FLIP' ? 'Hold to flip' : 'Hold to brake or reverse');
  }
  const gasLabel = run.fuel ? 'GAS · ⚡' + run.fuel : 'GAS';
  if (gasLabel !== shownGas) {
    shownGas = gasLabel;
    gas.textContent = gasLabel;
    pedals[1].setAttribute('aria-label', run.fuel ? 'Hold to accelerate. Re-tap for rocket boost' : 'Hold to accelerate');
  }
}

function frame(now) {
  const dt = Math.min(0.08, (now - (lastFrame ?? now)) / 1000);
  lastFrame = now;
  elapsed += dt;
  if (freeze > 0) freeze = Math.max(0, freeze - dt);
  else if (tumble > 0) {
    tumble -= dt;
    if (tumble <= 0) {
      restart(run);
      snapshot();
      view.snap(run);
    }
  } else if (started && !run.offer) {
    const slowTime = Math.min(slow, dt);
    slow -= slowTime;
    bank = Math.min(bank + dt - slowTime * 0.50, 10 * STEP);
    while (bank >= STEP) {
      snapshot();
      step(run, throttle || (gasTap ? 1 : 0), gasTap);
      gasTap = false;
      bank -= STEP;
      if (run.event) handleEvent(run.event);
      if (run.offer) showOffer();
      if (run.finished || run.wreck || run.offer || freeze > 0) {
        bank = 0;
        break;
      }
    }
    if (run.finished) {
      best = Math.max(best, run.distance);
      saveBest();
      run = createRun(++seed);
      snapshot();
      view.snap(run);
      freeze = slow = tumble = 0;
    }
  }

  if (elapsed > 0.052 && throttle && !run.wreck && !run.offer && run.wheels[0].contact) {
    const tire = run.wheels[0];
    view.scatter(tire.x, tire.y + tire.radius, run.boost ? 3 : 1, 3, '#ffdca0');
    elapsed = 0;
  }
  updateHud();
  audio.motor(run.car.vx, throttle, started && !run.offer && !run.wreck && !document.hidden);
  const blend = freeze > 0 || run.wreck || run.offer ? 1 : bank / STEP;
  view.frame(run, previous, blend, dt, freeze > 0);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
