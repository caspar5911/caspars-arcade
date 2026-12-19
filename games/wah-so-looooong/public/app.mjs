import {
  CAPTURE_TICKS, FPS, HEIGHT, PHOTO_COUNT, PREVIEW_TICKS, REEL_WIDTH, ROUNDS,
  ROUND_TICKS, STRIP, WIDTH, captureTick, createPhoto, sceneAt, scorePhoto,
} from './engine.mjs';
import { drawScene } from './scene.mjs';
import { createCameraClock, createShutterInput, pointerPosition, THUMB_WIDTH } from './camera.mjs';

const $ = id => document.getElementById(id);
const live = $('live').getContext('2d');
const reel = $('reel').getContext('2d');
const sceneCanvas = newCanvas(WIDTH, HEIGHT);
const sceneContext = sceneCanvas.getContext('2d');
const drag = $('drag');
const clock = createCameraClock();
const input = createShutterInput();
drag.style.setProperty('--thumb-width', THUMB_WIDTH + 'px');
const storageKey = 'wah-so-looooong';
let settings = {};
try {
  settings = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch { /* Playing works without storage. */ }
let best = Number.isSafeInteger(settings.bestV2) && settings.bestV2 > 0 ? settings.bestV2 : 0;
let sound = settings.sound === true;
let reduced = typeof settings.reduced === 'boolean' ? settings.reduced : matchMedia('(prefers-reduced-motion: reduce)').matches;
let seen = settings.seen === true;
let audio;
let run;
let pointer = null;
let frameId = null;

function newCanvas(width, height) {
  const result = document.createElement('canvas');
  result.width = width;
  result.height = height;
  return result;
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ seen, best: settings.best, bestV2: best, sound, reduced }));
  } catch { /* Storage is optional. */ }
}

function blip(frequency, length = 0.11) {
  if (!sound || !audio || audio.state !== 'running') return;
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  const time = audio.currentTime;
  oscillator.frequency.setValueAtTime(frequency, time);
  oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.7, time + length);
  volume.gain.setValueAtTime(0.075, time);
  volume.gain.exponentialRampToValueAtTime(0.001, time + length);
  oscillator.connect(volume).connect(audio.destination);
  oscillator.start(time);
  oscillator.stop(time + length);
}

function wakeAudio() {
  if (!sound || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
  } catch { /* Visual cues are always available. */ }
}

function updateSettings() {
  $('sound').setAttribute('aria-pressed', sound);
  $('sound').textContent = sound ? 'Sound on' : 'Sound off';
  $('motion').setAttribute('aria-pressed', reduced);
  document.documentElement.classList.toggle('reduced', reduced);
}

function show(section) {
  for (const name of ['menu', 'play', 'results']) $(name).hidden = name !== section;
}

function metres(tenths) {
  return (tenths / 10).toFixed(1) + ' m';
}

function updateBest() {
  $('best').textContent = best > 0 ? 'Personal best · ' + metres(best) : '';
}

function dateSeed(date) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

function start(mode) {
  const date = new Date();
  const seed = mode === 'daily' ? dateSeed(date) : Math.floor(Math.random() * 0x100000000);
  run = { seed, mode, date, photos: [], round: 0, paused: false };
  seen = true;
  wakeAudio();
  save();
  showHelp(false);
  show('play');
  beginRound();
  startClock();
}

function showHelp(open) {
  $('instructions').hidden = !open;
  $('help').setAttribute('aria-expanded', open);
}

function roundHint() {
  return ['Follow the otter to stretch it!', 'Watch for bubbles before the dive.', 'Watch for a U-turn and visitors.'][run.round];
}

function setCue(text) {
  if ($('cue').textContent !== text) $('cue').textContent = text;
}

function beginRound() {
  Object.assign(run, {
    config: createPhoto(run.seed, run.round), phase: 'preview', tick: 0,
    shutter: 0, columns: [], cue: roundHint(),
  });
  clearInput();
  drag.value = 0;
  drag.disabled = true;
  $('play').classList.remove('developed', 'tracking', 'opening');
  $('round-number').textContent = 'Photo ' + (run.round + 1) + ' / ' + PHOTO_COUNT;
  $('round-name').textContent = ROUNDS[run.round];
  $('caption').textContent = 'Drag on the strip below the river when the shutter opens.';
  $('film-note').textContent = 'Ready';
  $('tape').hidden = true;
  $('skip').hidden = true;
  $('guide').hidden = true;
  setCue(run.cue);
  reel.clearRect(0, 0, REEL_WIDTH, HEIGHT);
  drawScene(sceneContext, sceneAt(run.config, 0));
  renderLive();
  renderTimer();
}

function renderLive() {
  live.drawImage(sceneCanvas, 0, 0);
  $('shutter').style.left = 'clamp(0px, ' + (run.shutter / WIDTH * 100) + '%, calc(100% - 2px))';
  drag.value = run.shutter;
}

function renderTimer() {
  const elapsed = run.tick;
  let ticks = PREVIEW_TICKS - elapsed;
  if (run.phase === 'capture') ticks = PREVIEW_TICKS + CAPTURE_TICKS - elapsed;
  if (run.phase === 'review') ticks = run.reviewEnd - elapsed;
  const label = Math.max(0, Math.ceil(ticks / FPS)) + ' s';
  if ($('timer').textContent !== label) $('timer').textContent = label;
  $('timer').classList.toggle('urgent', run.phase === 'capture' && ticks <= 3 * FPS);
  if (run.phase === 'review') {
    const next = run.round + 1 === PHOTO_COUNT ? 'Results' : 'Next photo';
    $('film-note').textContent = next + ' in ' + Math.ceil(ticks / FPS) + ' s';
  }
}

function caption(score) {
  const date = run.date.toLocaleDateString('en-SG', { day: 'numeric', month: 'short' });
  let joke = 'Camera shy, lah.';
  if (score.length) {
    if (score.heads > 1) joke = 'Has ' + score.heads + ' heads. All looking for fish, ah?';
    else if (score.bombs) joke = 'Got tourist in the middle, hor.';
    else if (score.bonus) joke = 'One head, one tail. Everything in between, extra.';
    else joke = 'So long, the fish had time to go home.';
  }
  return metres(score.length) + ' otter. ' + joke + ' Bishan Park, ' + date;
}

function finishPhoto(timedOut) {
  const focusWasOnDrag = document.activeElement === drag;
  clearInput();
  drag.disabled = true;
  run.phase = 'review';
  run.reviewEnd = Math.min(ROUND_TICKS, run.tick + ROUND_TICKS - PREVIEW_TICKS - CAPTURE_TICKS + 1);
  const score = scorePhoto(run.columns, { timedOut });
  const picture = newCanvas(run.columns.length, HEIGHT);
  picture.getContext('2d').drawImage(reel.canvas, 0, 0, picture.width, HEIGHT, 0, 0, picture.width, HEIGHT);
  const label = caption(score);
  run.cue = timedOut ? 'Time’s up! Partial panorama.' : 'Click! Panorama complete.';
  setCue(run.cue);
  const adjustments = [];
  if (score.bonus) adjustments.push('25% head-and-tail bonus');
  if (score.bombs) adjustments.push('−' + metres(score.bombs * 30) + ' photobomb');
  if (timedOut) adjustments.push('−25% for stopping short');
  const review = label + ' · ' + metres(score.points) + ' scored' +
    (adjustments.length ? ' (' + adjustments.join(', ') + ')' : '');
  run.photos.push({ picture, score, label, review });
  $('caption').textContent = review;
  const tape = $('tape');
  tape.hidden = score.length === 0;
  tape.style.left = (score.start / REEL_WIDTH * 100) + '%';
  tape.style.width = (score.length / REEL_WIDTH * 100) + '%';
  tape.classList.toggle('end-label', score.start > REEL_WIDTH * 0.85);
  $('tape-length').textContent = metres(score.length);
  $('guide').hidden = true;
  $('play').classList.remove('tracking', 'opening');
  $('play').classList.add('developed');
  $('skip').textContent = run.round + 1 === PHOTO_COUNT ? 'See results' : 'Next photo';
  $('skip').hidden = false;
  if (focusWasOnDrag) $('skip').focus({ preventScroll: true });
  blip(480);
}

function advanceTick() {
  if (run.tick === PREVIEW_TICKS) {
    run.phase = 'capture';
    drag.disabled = false;
    if (document.activeElement === document.body) {
      drag.focus({ preventScroll: true });
    }
    $('caption').textContent = run.round === 0 ? 'Put the line through the ring and follow it.' : 'Keep the line on the otter’s body.';
    $('play').classList.add('opening');
    blip(620);
  }

  if (run.phase === 'preview') {
    const preview = sceneAt(run.config, 0);
    if (!reduced) drawScene(sceneContext, { ...preview, time: run.tick / FPS });
  } else if (run.phase === 'capture') {
    const captureTime = run.tick - PREVIEW_TICKS;
    const sample = captureTick(run.config, captureTime, run.shutter, input.next(run.shutter));
    run.shutter = sample.shutter;
    drawScene(sceneContext, reduced ? { ...sample.scene, time: 0 } : sample.scene);
    reel.drawImage(sceneCanvas, sample.sourceX, 0, STRIP, HEIGHT, run.columns.length, 0, STRIP, HEIGHT);
    run.columns.push(...sample.columns);
    const finishing = CAPTURE_TICKS - captureTime <= 2 * FPS;
    const cue = finishing ? 'Sweep to the right edge!' :
      sample.scene.warning || (captureTime < FPS ? 'Shutter open!' : '');
    if (cue !== run.cue && cue && captureTime >= FPS) blip(330);
    run.cue = cue;
    setCue(cue);
    const tag = sample.columns[0];
    const tracking = tag.part === 'body';
    $('play').classList.toggle('tracking', tracking);
    const note = tracking ? 'Stretching!' : tag.part === 'tourist' && tag.otter !== null ? 'Photobomb!' : 'Scanning';
    if ($('film-note').textContent !== note) $('film-note').textContent = note;
    if (run.round === 0 && !finishing) {
      const [otter] = sample.scene.otters;
      $('guide').hidden = false;
      $('guide').style.left = (otter.x - 9 * otter.scale) / WIDTH * 100 + '%';
      $('guide').style.top = otter.y / HEIGHT * 100 + '%';
    } else {
      $('guide').hidden = true;
    }
    if (sample.finished) finishPhoto(sample.timedOut);
  }

  run.tick++;
  if (run.phase === 'review' && run.tick >= run.reviewEnd) nextPhoto();
}

function nextPhoto() {
  if (document.activeElement === $('skip')) $('skip').blur();
  run.round++;
  if (run.round === PHOTO_COUNT) showResults();
  else beginRound();
}

function startClock() {
  clock.reset(performance.now());
  frameId = requestAnimationFrame(frame);
}

function frame(now) {
  frameId = null;
  if (run.paused) return;
  clock.advance(now, action => {
    if (run.phase === 'capture') input.apply(action, run.shutter);
  }, () => {
    advanceTick();
    return run.phase !== 'results';
  });
  if (run.phase === 'results') return;
  renderLive();
  renderTimer();
  frameId = requestAnimationFrame(frame);
}

function clearInput() {
  const captured = pointer;
  pointer = null;
  if (captured !== null && drag.hasPointerCapture(captured)) drag.releasePointerCapture(captured);
  input.clear(run.shutter);
}

function setPaused(paused) {
  if (!run || run.phase === 'results' || run.paused === paused) return;
  if (!paused && document.hidden) return;
  run.paused = paused;
  clearInput();
  drag.disabled = paused || run.phase !== 'capture';
  $('skip').disabled = paused;
  $('pause').textContent = paused ? 'Resume' : 'Pause';
  setCue(paused ? 'Paused · Resume when ready' : run.cue);
  if (paused) {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
    return;
  }
  wakeAudio();
  if (run.phase === 'capture') drag.focus({ preventScroll: true });
  startClock();
}

function setPointerTarget(event) {
  clock.queue(event.timeStamp, { type: 'position', x: pointerPosition(event.clientX, drag.getBoundingClientRect()) });
}

drag.addEventListener('pointerdown', event => {
  if (drag.disabled || pointer !== null || event.button !== 0) return;
  event.preventDefault();
  drag.focus({ preventScroll: true });
  pointer = event.pointerId;
  drag.setPointerCapture(pointer);
  setPointerTarget(event);
});
drag.addEventListener('pointermove', event => {
  if (event.pointerId === pointer) setPointerTarget(event);
});
drag.addEventListener('pointerup', event => {
  if (event.pointerId !== pointer) return;
  setPointerTarget(event);
  pointer = null;
});
function cancelPointer(event) {
  if (event.pointerId !== pointer) return;
  pointer = null;
  clock.queue(event.timeStamp, { type: 'cancel' });
}
drag.addEventListener('pointercancel', cancelPointer);
drag.addEventListener('lostpointercapture', cancelPointer);
drag.addEventListener('input', event => {
  if (!drag.disabled) clock.queue(event.timeStamp, { type: 'position', x: Number(drag.value) });
});
const trackKeys = new Set(['ArrowRight', 'End']);
drag.addEventListener('keydown', event => {
  if (drag.disabled || !trackKeys.has(event.key)) return;
  event.preventDefault();
  if (!event.repeat) clock.queue(event.timeStamp, { type: 'down', key: event.key });
});
window.addEventListener('keyup', event => {
  if (!drag.disabled && trackKeys.has(event.key)) clock.queue(event.timeStamp, { type: 'up', key: event.key });
});
drag.addEventListener('blur', event => {
  if (!drag.disabled) clock.queue(event.timeStamp, { type: 'release-keys' });
});
window.addEventListener('blur', () => setPaused(true));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) setPaused(true);
});

function paintPrint(destination, picture) {
  const ctx = destination.getContext('2d');
  ctx.fillStyle = '#263e3a';
  ctx.fillRect(0, 0, destination.width, destination.height);
  const drawWidth = Math.max(1, picture.width * destination.width / REEL_WIDTH);
  ctx.drawImage(picture, 0, 0, drawWidth, destination.height);
}

function showResults() {
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = null;
  run.phase = 'results';
  run.total = run.photos.reduce((total, photo) => total + photo.score.points, 0);
  best = Math.max(best, run.total);
  save();
  updateBest();
  show('results');
  $('restart').focus({ preventScroll: true });
  $('result-mode').textContent = run.mode === 'daily' ? 'Today’s river' : 'Random practice';
  $('total').textContent = metres(run.total) + ' total';
  $('share-status').textContent = '';
  $('share-copy').hidden = true;
  const strip = $('photo-strip');
  strip.replaceChildren();
  const bestIndex = run.photos.reduce((index, photo, current) =>
    photo.score.points > run.photos[index].score.points ? current : index, 0);
  run.photos.forEach((photo, index) => {
    const button = document.createElement('button');
    const thumb = newCanvas(160, 46);
    paintPrint(thumb, photo.picture);
    button.type = 'button';
    button.append(thumb, 'Photo ' + (index + 1));
    button.addEventListener('click', () => selectPrint(index));
    strip.append(button);
  });
  selectPrint(bestIndex);
  prepareShare(run.photos[bestIndex]);
}

function selectPrint(index) {
  const photo = run.photos[index];
  paintPrint($('result-photo'), photo.picture);
  $('result-caption').textContent = photo.review;
  Array.from($('photo-strip').children).forEach((button, number) => {
    button.setAttribute('aria-pressed', number === index);
  });
}

function shareLine() {
  return 'Wah, So Looooong! · ' + metres(run.total) + ' total · This otter needs its own postcode, lah.';
}

function prepareShare(photo) {
  const currentRun = run;
  const button = $('share-photo');
  button.disabled = true;
  const postcard = newCanvas(960, 350);
  const ctx = postcard.getContext('2d');
  ctx.fillStyle = '#f6eed9';
  ctx.fillRect(0, 0, 960, 350);
  ctx.fillStyle = '#163c38';
  ctx.font = 'bold 38px Georgia';
  ctx.fillText('Wah, So Looooong!', 24, 51);
  ctx.fillStyle = '#263e3a';
  ctx.fillRect(24, 70, 912, 209);
  ctx.drawImage(photo.picture, 24, 70, Math.max(1, 912 * photo.picture.width / REEL_WIDTH), 209);
  ctx.font = '20px system-ui';
  ctx.fillText(photo.label, 24, 315, 912);
  postcard.toBlob(blob => {
    if (currentRun !== run) return;
    if (!blob) {
      $('share-status').textContent = 'Photo export unavailable.';
      return;
    }
    run.shareFile = new File([blob], 'wah-so-looooong.png', { type: 'image/png' });
    button.disabled = false;
  }, 'image/png');
}

async function sharePhoto() {
  const file = run.shareFile;
  const data = { files: [file], text: shareLine() };
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share(data);
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  $('share-status').textContent = 'Photo downloaded.';
}

async function shareText() {
  const text = shareLine();
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    $('share-status').textContent = 'Share text copied.';
  } catch {
    const field = $('share-copy');
    field.value = text;
    field.hidden = false;
    field.select();
    $('share-status').textContent = 'Copy the selected text.';
  }
}

$('daily').addEventListener('click', () => start('daily'));
$('practice').addEventListener('click', () => start('practice'));
$('restart').addEventListener('click', () => start(run.mode));
$('to-menu').addEventListener('click', () => show('menu'));
$('help').addEventListener('click', () => showHelp($('instructions').hidden));
$('pause').addEventListener('click', () => setPaused(!run.paused));
$('skip').addEventListener('click', () => {
  if (run.paused || run.phase !== 'review') return;
  clock.reset(performance.now());
  nextPhoto();
});
$('share-photo').addEventListener('click', sharePhoto);
$('share-text').addEventListener('click', shareText);
$('sound').addEventListener('click', () => {
  sound = !sound;
  wakeAudio();
  updateSettings();
  save();
});
$('motion').addEventListener('click', () => {
  reduced = !reduced;
  updateSettings();
  save();
});

showHelp(!seen);
updateSettings();
updateBest();
drawScene($('cover').getContext('2d'), sceneAt(createPhoto(31, 0), 260));
