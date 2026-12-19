import {
  canStart, COMPLAINT_LIMIT, coverAt, createRun, hiddenAt, JOBS, NEIGHBOURS, renovationPercent,
  RUN_TICKS, shareText, SOUNDS, STEP_MS, step,
} from './engine.mjs';
import { drawTimeline } from './timeline.mjs';

const $ = (id) => document.getElementById(id);
const buttons = [...document.querySelectorAll('.job')];
const flats = [...document.querySelectorAll('.flat')];
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let run;
let held;
let queued;
let frameId = null;
let paused = false;
let expiredPreview = false;
let lastTime;
let elapsed;
let trauma;
let popUntil;
let impactUntil;
let signal;
let worksiteTint;
let muted = read('sound') !== 'on';
let savedEffects = read('effects');
let effects = (savedEffects ?? (motionPreference.matches ? 'off' : 'on')) === 'on';
let best = Number(read('best')) || 0;
let audio;
let master;
const voices = new Set();

function read(key) {
  try { return localStorage.getItem(`sorry-ah-${key}`); } catch { return null; }
}

function save(key, value) {
  try { localStorage.setItem(`sorry-ah-${key}`, value); } catch { /* Storage is optional. */ }
}

function updatePreferences() {
  $('sound').textContent = muted ? 'Sound off' : 'Sound on';
  $('sound').setAttribute('aria-pressed', String(!muted));
  $('motion').textContent = effects ? 'Motion full' : 'Motion reduced';
  $('motion').setAttribute('aria-pressed', String(!effects));
  if (master) master.gain.value = muted ? 0 : 0.55;
}

function unlockAudio() {
  if (muted || !window.AudioContext) return;
  if (!audio) {
    audio = new AudioContext();
    master = audio.createGain();
    master.connect(audio.destination);
  }
  audio.resume().catch(() => {});
  updatePreferences();
}

function tone(wave, start, end, duration, volume) {
  if (muted || audio?.state !== 'running') return;
  const time = audio.currentTime;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(start, time);
  oscillator.frequency.exponentialRampToValueAtTime(end, time + duration);
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(volume, time + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  oscillator.connect(gain).connect(master);
  voices.add(oscillator);
  oscillator.onended = () => {
    voices.delete(oscillator);
    oscillator.disconnect();
    gain.disconnect();
  };
  oscillator.start(time);
  oscillator.stop(time + duration);
}

function stopVoices() {
  for (const voice of voices) voice.stop();
  voices.clear();
}

const coverTones = {
  train: ['triangle', 100, 52], bike: ['sawtooth', 135, 60], thunder: ['triangle', 62, 31],
  dog: ['square', 200, 82], karaoke: ['sine', 500, 810],
};

function feedback(tier, text, alert) {
  trauma = Math.min(1, trauma + tier);
  if (!text) return;
  const pop = $('pop');
  pop.textContent = text;
  pop.dataset.alert = alert;
  pop.hidden = false;
  popUntil = performance.now() + 620;
  if (effects) {
    signal?.cancel();
    signal = pop.animate([
      { transform: 'translate(-50%, 5px) scale(.85)', opacity: .65 },
      { transform: 'translate(-50%, -3px) scale(1.07)', opacity: 1, offset: .25 },
      { transform: 'translate(-50%, -8px) scale(1)', opacity: 1, offset: .55 },
      { transform: 'translate(-50%, -16px) scale(1)', opacity: 0 },
    ], { duration: 620, easing: 'ease-out' });
  }
}

function handle(event) {
  switch (event.type) {
    case 'cover':
      tone(...coverTones[event.kind], event.duration / 100, 0.18);
      break;
    case 'start':
      $('tool').textContent = JOBS[event.kind].icon;
      break;
    case 'impact':
      $('impact').textContent = event.hidden ? '✓ Masked hit' : '− Heard hit';
      $('impact').dataset.alert = String(!event.hidden);
      $('impact').hidden = false;
      impactUntil = performance.now() + 270;
      if (effects) {
        worksiteTint?.cancel();
        worksiteTint = $('worksite').animate([
          { transform: 'scale(.97, 1.03)', backgroundColor: event.hidden ? '#386257' : '#78483d' },
          { transform: 'scale(1.025, .99)', offset: .35 },
          { transform: 'scale(1)', backgroundColor: '#4a3a34' },
        ], { duration: 180, easing: 'ease-out' });
      }
      tone(event.kind === 'drill' ? 'sawtooth' : 'triangle', 180, 50, .09, event.hidden ? .07 : .22);
      feedback(event.hidden ? .12 : .34);
      if (!event.hidden) $('reaction').textContent = `“Eh, what was that?” · ${NEIGHBOURS[event.neighbour]}`;
      break;
    case 'complaint':
      tone('square', 115, 63, .22, .13);
      feedback(.55, 'Complaint!', true);
      $('reaction').textContent = '“Aiyo, I call town council already.”';
      break;
    case 'finish':
      if (event.hidden) {
        feedback(.14, `+${event.points}${event.bonus ? ` · ${run.combo} combo` : ' · Hidden!'}`, false);
        $('reaction').textContent = 'Steady lah. Nobody heard.';
        tone('sine', 425, 660, .14, .14);
      } else if ($('pop').hidden || $('pop').textContent !== 'Complaint!') {
        feedback(0, `+${event.points} · Heard!`, true);
      }
      break;
    case 'expired':
      if (held) {
        cancelHeld();
        expiredPreview = true;
      }
      break;
  }
}

function render() {
  $('points').textContent = run.points;
  $('time').textContent = `${Math.ceil((RUN_TICKS - run.tick) / 100)}s`;
  $('complaints').textContent = `${run.complaints} / ${COMPLAINT_LIMIT}`;
  $('percent').textContent = `${renovationPercent(run)}% done`;
  const cover = coverAt(run, run.tick);
  const next = run.covers.find(({ start }) => start > run.tick);
  $('cover').textContent = cover ? `${SOUNDS[cover.kind].icon} ${SOUNDS[cover.kind].name} now` : 'Quiet now';
  $('next').textContent = next ? `Next ${SOUNDS[next.kind].name} · ${((next.start - run.tick) / 100).toFixed(1)}s` : 'No more cover';

  flats.forEach((flat, index) => {
    const value = run.suspicion[[0, 2, 1][index]];
    const mood = value >= 70 ? ['😡', 'Banging!'] : value >= 25 ? ['😒', 'Annoyed'] : ['😴', 'Sleeping'];
    flat.querySelector('.face').textContent = mood[0];
    flat.querySelector('small').textContent = mood[1];
    flat.querySelector('progress').value = value;
    flat.dataset.hot = value >= 70;
  });

  const input = held ?? queued;
  const selection = input?.version === run.offerVersion && canStart(run, input.slot)
    ? { ...run.offers[input.slot], start: run.tick } : null;
  drawTimeline($('timeline'), run, run.active ?? selection);
  if (paused) $('preview').textContent = 'The clock is stopped. Resume when ready.';
  else if (queued) $('preview').textContent = 'Starting job…';
  else if (selection) {
    $('preview').textContent = hiddenAt(run, selection.kind, selection.start)
      ? 'All hits under cover. Release now.'
      : 'Marked hits will be heard. Hold for cover.';
  } else if (expiredPreview) $('preview').textContent = 'Offer expired. Hold a job again.';
  else if (run.active) $('preview').textContent = 'Plain marks are hidden. Split marks will be heard.';
  else $('preview').textContent = run.tick < run.covers[0].start
    ? 'Hold Hammer. Release when MRT reaches NOW.'
    : 'Hold to preview. Release to start.';
  $('job-status').textContent = paused ? 'Paused' : run.active ? `${JOBS[run.active.kind].name} in progress`
    : run.tick < run.readyAt ? 'Tools cooling down…' : 'Choose a job';
  $('expiry').textContent = run.active ? 'Job locked in'
    : `New jobs in ${(Math.max(0, run.offerUntil - run.tick) / 100).toFixed(1)}s`;
  buttons.forEach((button, slot) => {
    const { kind, neighbour } = run.offers[slot];
    const job = JOBS[kind];
    button.querySelector('b').textContent = `${job.icon} ${job.name}`;
    button.querySelector('small').textContent = `${job.points} pts · ${NEIGHBOURS[neighbour]}`;
    button.classList.toggle('selected', Boolean(selection && input.slot === slot));
    button.setAttribute('aria-disabled', String(paused || !canStart(run, slot)));
  });
}

function frame(time) {
  frameId = null;
  if (paused) return;
  const delta = Math.max(0, Math.min(100, time - lastTime));
  lastTime = time;
  elapsed += delta;
  while (elapsed >= STEP_MS && !run.reason) {
    const slot = queued?.version === run.offerVersion ? queued.slot : undefined;
    queued = null;
    for (const event of step(run, slot)) handle(event);
    elapsed -= STEP_MS;
  }
  if (run.reason) {
    end();
    return;
  }
  trauma = Math.max(0, trauma - delta * .0028);
  const shake = effects ? 7 * trauma ** 2 : 0;
  $('block').style.transform = shake ? `translateX(${shake * Math.sin(time / 18)}px)` : '';
  if (time >= popUntil) $('pop').hidden = true;
  if (time >= impactUntil) $('impact').hidden = true;
  render();
  frameId = requestAnimationFrame(frame);
}

function begin() {
  unlockAudio();
  save('played', '1');
  run = createRun(Date.now());
  held = queued = null;
  paused = expiredPreview = false;
  elapsed = trauma = popUntil = impactUntil = 0;
  lastTime = performance.now();
  $('reaction').textContent = 'Wah, so quiet.';
  $('tool').textContent = '🪣';
  $('pop').hidden = $('impact').hidden = $('resume').hidden = true;
  $('jobs').hidden = false;
  $('block').style.transform = '';
  $('intro').hidden = $('results').hidden = true;
  $('play').hidden = false;
  render();
  buttons[0].focus({ preventScroll: true });
  frameId = requestAnimationFrame(frame);
}

function end() {
  stopVoices();
  cancelHeld();
  if (run.points > best) {
    best = run.points;
    save('best', best);
  }
  $('play').hidden = true;
  $('results').hidden = false;
  $('result-icon').textContent = run.reason === 'complaints' ? '👮' : '🏠';
  $('result-title').textContent = run.reason === 'complaints' ? 'Town council at the door!' : 'Tools down, can already!';
  $('best').textContent = `Best score ${best}`;
  $('summary').textContent = shareText(run);
  $('share-status').textContent = '';
  $('restart').focus();
}

function release(slot) {
  if (held?.slot !== slot) return;
  if (!paused && held.version === run.offerVersion && canStart(run, slot)) queued = held;
  cancelHeld();
  render();
}

function cancelHeld() {
  const input = held;
  held = null;
  if (input?.pointer !== undefined && buttons[input.slot].hasPointerCapture(input.pointer)) {
    buttons[input.slot].releasePointerCapture(input.pointer);
  }
}

function canHold(slot) {
  return run && !paused && !held && !queued && canStart(run, slot);
}

buttons.forEach((button, slot) => {
  button.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !canHold(slot)) return;
    button.setPointerCapture(event.pointerId);
    held = { slot, version: run.offerVersion, pointer: event.pointerId };
    expiredPreview = false;
    render();
  });
  button.addEventListener('pointerup', (event) => {
    if (held?.pointer === event.pointerId) release(slot);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, (event) => {
      if (held?.pointer !== event.pointerId) return;
      cancelHeld();
      render();
    });
  }
  button.addEventListener('keydown', (event) => {
    if (event.code !== 'Space' && event.code !== 'Enter') return;
    event.preventDefault();
    if (!event.repeat && canHold(slot)) {
      held = { slot, version: run.offerVersion, key: event.code };
      expiredPreview = false;
      render();
    }
  });
  button.addEventListener('keyup', (event) => {
    if (held?.key !== event.code) return;
    event.preventDefault();
    release(slot);
  });
  button.addEventListener('blur', () => {
    if (held?.slot === slot && held.key) {
      cancelHeld();
      render();
    }
  });
});

$('start').addEventListener('click', begin);
$('restart').addEventListener('click', begin);
$('sound').addEventListener('click', () => {
  muted = !muted;
  save('sound', muted ? 'off' : 'on');
  unlockAudio();
  updatePreferences();
});
$('motion').addEventListener('click', () => {
  effects = !effects;
  savedEffects = effects ? 'on' : 'off';
  save('effects', savedEffects);
  applyMotion();
});
function applyMotion() {
  if (!effects) {
    signal?.cancel();
    worksiteTint?.cancel();
    trauma = 0;
    $('block').style.transform = '';
  }
  updatePreferences();
}
motionPreference.addEventListener('change', ({ matches }) => {
  if (savedEffects !== null) return;
  effects = !matches;
  applyMotion();
});
$('share').addEventListener('click', async () => {
  const text = shareText(run);
  try {
    if (navigator.share) {
      await navigator.share({ text });
      return;
    }
  } catch (error) {
    if (error.name === 'AbortError') return;
  }
  try {
    await navigator.clipboard.writeText(text);
    $('share-status').textContent = 'Copied!';
  } catch {
    $('share-status').textContent = 'Select the result text to copy it.';
  }
});
function pause() {
  if (!run || run.reason || paused) return;
  paused = true;
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = null;
  stopVoices();
  cancelHeld();
  queued = null;
  signal?.cancel();
  worksiteTint?.cancel();
  trauma = 0;
  $('block').style.transform = '';
  $('impact').hidden = $('pop').hidden = $('jobs').hidden = true;
  $('resume').hidden = false;
  render();
}

function focusResume() {
  if (paused && !document.hidden) $('resume').focus({ preventScroll: true });
}

$('resume').addEventListener('click', () => {
  if (!paused || document.hidden) return;
  paused = false;
  unlockAudio();
  $('resume').hidden = true;
  $('jobs').hidden = false;
  render();
  buttons[0].focus({ preventScroll: true });
  lastTime = performance.now();
  frameId = requestAnimationFrame(frame);
});
window.addEventListener('blur', pause);
window.addEventListener('focus', focusResume);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
  else focusResume();
});
$('instructions').open = read('played') !== '1';
updatePreferences();
