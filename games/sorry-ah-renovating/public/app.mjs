import {
  canStart, COMPLAINT_LIMIT, CONTRACTS, coverAt, createRun, difficulty, hiddenAt, JOBS, NEIGHBOURS, renovationPercent,
  RUN_TICKS, shareText, SOUNDS, STAGES, STEP_MS, step,
} from './engine.mjs';
import { dailySeed, gameLink, loadProgress, modeFromLink, recordRun, runResult, saveProgress } from './progress.mjs';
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
let rattle;
let dust;
let latestComplaint;
let latestHit;
let resultShare;
let activeMode;
let lastPracticeSeed = (Date.now() - 1) >>> 0;
const page = location.href;
const linkedMode = modeFromLink(page);
const getStorage = () => {
  try { return window.localStorage; } catch { return null; }
};
const progress = loadProgress(getStorage());
let muted = !progress.sound;
let effects = progress.effects ?? !motionPreference.matches;
let audio;
let master;
const voices = new Set();

const MILESTONES = ['Bare flat', 'Walls stripped', 'Wiring in', 'Walls sealed', 'Tiles laid', 'Fittings in', 'Move-in ready'];
const MILESTONE_PERCENT = [0, 17, 34, 50, 67, 84, 100];
const MEDAL_NAMES = ['No medal', 'Bronze', 'Silver', 'Gold'];
const todayMode = () => {
  const now = new Date();
  return 'daily:' + [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
};
const modeName = (mode) => mode.startsWith('daily:') ? `Daily Flat ${mode.slice(6)} (local date)`
  : CONTRACTS.find(({ id }) => id === mode)?.name ?? 'Practice';

function menuMode(today = todayMode()) {
  return $('mode').value === 'daily' ? today : $('mode').value || 'practice';
}

function describeRecord(record) {
  if (!record) return 'No runs saved yet.';
  const clean = record.clean === null ? '' : ` · Cleanest 100%: ${record.clean} complaints`;
  return `Best score ${record.score} · Best progress ${record.percent}% · Longest hidden streak ${record.streak}${clean}`;
}

function updateMenu() {
  const today = todayMode();
  $('today').textContent = modeName(today);
  const mode = menuMode(today);
  const contract = CONTRACTS.find(({ id }) => id === mode);
  $('mode-brief').textContent = contract
    ? `${contract.brief} Survive for bronze at 75%, silver for the full objective, or gold with zero complaints and a 10-job hidden streak.`
    : mode === 'practice' ? 'Time your work to the neighbourhood sounds. Get the flat done before time or patience runs out.'
      : 'Everyone playing on the same local date gets the same cover schedule.';
  const record = progress.records[mode];
  $('menu-record').textContent = describeRecord(record) + (contract && record ? ` · ${MEDAL_NAMES[record.medals]}` : '');
}

let midnightTimer;
function refreshDailyMenu() {
  clearTimeout(midnightTimer);
  const now = new Date();
  updateMenu();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  midnightTimer = setTimeout(refreshDailyMenu, midnight - now);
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
      latestHit = event.hidden ? null : { neighbour: event.neighbour, until: run.tick + 30 };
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
        dust?.cancel();
        dust = $('dust').animate([
          { opacity: .9, transform: 'scale(.6)' },
          { opacity: 0, transform: 'translateY(-9px) scale(1.5)' },
        ], { duration: 240, easing: 'ease-out' });
        if (!event.hidden) {
          rattle?.cancel();
          rattle = flats[[0, 2, 1][event.neighbour]]?.animate([
            { transform: 'translateX(-2px)' }, { transform: 'translateX(2px)' }, { transform: 'none' },
          ], { duration: 160, easing: 'ease-out' });
        }
      }
      tone(event.kind === 'drill' ? 'sawtooth' : 'triangle', 180, 50, .09, event.hidden ? .07 : .22);
      feedback(event.hidden ? .12 : .34);
      if (!event.hidden) $('reaction').textContent = `${NEIGHBOURS[event.neighbour]} heard that. Wait until every mark is covered.`;
      break;
    case 'complaint':
      latestComplaint = { neighbour: event.neighbour, until: run.tick + 200 };
      tone('square', 115, 63, .22, .13);
      feedback(.55, 'Complaint!', true);
      $('reaction').textContent = `Complaint from ${NEIGHBOURS[event.neighbour]}. Hold for full cover.`;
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
  $('stage').textContent = STAGES[difficulty(run.tick).stage];
  const percent = renovationPercent(run);
  const milestone = MILESTONE_PERCENT.findLastIndex((threshold) => percent >= threshold);
  $('room').dataset.milestone = milestone;
  $('milestone').textContent = MILESTONES[milestone];
  $('percent').textContent = `${percent}% done`;
  if (run.contract?.tileJobs) $('tile-target').textContent = `Tile jobs ${run.tileJobs} / ${run.contract.tileJobs}`;
  const cover = coverAt(run, run.tick);
  const next = run.covers.find(({ start }) => start > run.tick);
  $('cover').textContent = cover ? `${SOUNDS[cover.kind].icon} ${SOUNDS[cover.kind].name} now` : 'Quiet now';
  $('next').textContent = next ? `Next ${SOUNDS[next.kind].name} · ${((next.start - run.tick) / 100).toFixed(1)}s` : 'No more cover';

  flats.forEach((flat, index) => {
    const neighbour = [0, 2, 1][index];
    const value = run.suspicion[neighbour];
    const complaining = latestComplaint?.neighbour === neighbour && run.tick < latestComplaint.until;
    const rattling = latestHit?.neighbour === neighbour && run.tick < latestHit.until;
    const mood = complaining ? ['📋', 'Complaint filed'] : rattling || value >= 70 ? ['😡', 'Window rattling']
      : value >= 25 ? ['😒', 'Suspicious'] : ['😴', 'Sleeping'];
    flat.querySelector('.face').textContent = mood[0];
    flat.querySelector('small').textContent = mood[1];
    flat.querySelector('progress').value = value;
    flat.dataset.hot = value >= 70 || complaining || rattling;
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

function begin(mode) {
  unlockAudio();
  progress.played = true;
  saveProgress(getStorage(), progress);
  activeMode = mode;
  const contract = CONTRACTS.find(({ id }) => id === mode);
  const seed = mode.startsWith('daily:') ? dailySeed(mode.slice(6)) : contract?.seed;
  if (mode === 'practice') lastPracticeSeed = (lastPracticeSeed + 1) >>> 0;
  run = createRun(seed ?? lastPracticeSeed, contract);
  held = queued = null;
  paused = expiredPreview = false;
  latestComplaint = latestHit = null;
  elapsed = trauma = popUntil = impactUntil = 0;
  lastTime = performance.now();
  $('reaction').textContent = 'Wah, so quiet.';
  $('tool').textContent = '🪣';
  $('pop').hidden = $('impact').hidden = $('resume').hidden = true;
  $('jobs').hidden = false;
  $('tile-target').hidden = !contract?.tileJobs;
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
  const { percent, complete, medals } = runResult(run);
  const { improved } = recordRun(progress, activeMode, run);
  saveProgress(getStorage(), progress);
  const record = progress.records[activeMode];
  $('play').hidden = true;
  $('results').hidden = false;
  $('result-icon').textContent = run.reason === 'complaints' ? '👮' : '🏠';
  $('result-title').textContent = run.reason === 'complaints' ? 'Officer at the door!'
    : complete ? 'Renovation complete!' : 'Time’s up!';
  const tiles = run.contract?.tileJobs ? ` · Tile jobs ${run.tileJobs} / ${run.contract.tileJobs}` : '';
  const near = percent < 100 && percent >= 90 ? ` · Just ${100 - percent} percentage points to go` : '';
  $('summary').textContent = `${modeName(activeMode)} · ${percent}% renovated · Score ${run.points} · ${run.complaints} complaints · Hidden streak ${run.longestStreak}${tiles}${near}`;
  $('best').textContent = (improved && run.points === record.score ? 'New personal best! ' : '') + describeRecord(record);
  $('medals').hidden = !run.contract;
  $('medals').textContent = `${MEDAL_NAMES[medals]} this run · Best: ${MEDAL_NAMES[record.medals]}`;
  resultShare = shareText(run, gameLink(page, activeMode), modeName(activeMode));
  $('share-fallback').hidden = true;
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

$('start').addEventListener('click', () => begin(menuMode()));
$('restart').addEventListener('click', () => begin(activeMode));
$('mode').addEventListener('change', updateMenu);
$('mode').addEventListener('focus', updateMenu);
$('menu').addEventListener('click', () => {
  $('results').hidden = true;
  $('intro').hidden = false;
  updateMenu();
  $('mode').focus();
});
$('sound').addEventListener('click', () => {
  muted = !muted;
  saveProgress(getStorage(), progress, { sound: !muted });
  unlockAudio();
  updatePreferences();
});
$('motion').addEventListener('click', () => {
  effects = !effects;
  progress.effects = effects;
  saveProgress(getStorage(), progress, { effects });
  applyMotion();
});
function applyMotion() {
  if (!effects) {
    signal?.cancel();
    worksiteTint?.cancel();
    rattle?.cancel();
    dust?.cancel();
    trauma = 0;
    $('block').style.transform = '';
  }
  updatePreferences();
}
motionPreference.addEventListener('change', ({ matches }) => {
  if (progress.effects !== null) return;
  effects = !matches;
  applyMotion();
});
$('share').addEventListener('click', async () => {
  const text = resultShare;
  const sharedRun = run;
  const isCurrent = () => run === sharedRun && !$('results').hidden;
  try {
    if (navigator.share) {
      await navigator.share({ text });
      return;
    }
  } catch (error) {
    if (error.name === 'AbortError') return;
  }
  if (!isCurrent()) return;
  try {
    await navigator.clipboard.writeText(text);
    if (isCurrent()) $('share-status').textContent = 'Copied!';
  } catch {
    if (!isCurrent()) return;
    $('share-fallback').hidden = false;
    $('share-text').value = text;
    $('share-text').focus();
    $('share-text').select();
    $('share-status').textContent = 'Copy the selected result text and link.';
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
  rattle?.cancel();
  dust?.cancel();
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
  else {
    refreshDailyMenu();
    focusResume();
  }
});
for (const contract of CONTRACTS) {
  const option = document.createElement('option');
  option.value = contract.id;
  option.textContent = contract.name;
  $('contracts').append(option);
}
if (linkedMode.startsWith('daily:')) {
  const option = $('linked-daily');
  option.value = linkedMode;
  option.textContent = modeName(linkedMode) + ' · shared';
  option.hidden = option.disabled = false;
}
$('mode').value = linkedMode;
$('instructions').open = !progress.played;
refreshDailyMenu();
updatePreferences();

try {
  const build = document.querySelector('meta[name="sorry-ah-renovating-build"]')?.content ?? '';
  if ('serviceWorker' in navigator && /^\d+$/.test(build)) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
} catch { /* Offline installation is optional. */ }
