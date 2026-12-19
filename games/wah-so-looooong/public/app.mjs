import {
  CAPTURE_TICKS, FPS, HEIGHT, PHOTO_COUNT, PREVIEW_TICKS, REEL_WIDTH, ROUNDS,
  ROUND_TICKS, STRIP, WIDTH, captureTick, createPhoto, sceneAt, scorePhoto,
} from './engine.mjs';
import { drawScene } from './scene.mjs';

const $ = id => document.getElementById(id);
const live = $('live').getContext('2d');
const reel = $('reel').getContext('2d');
const sceneCanvas = newCanvas(WIDTH, HEIGHT);
const sceneContext = sceneCanvas.getContext('2d');
const drag = $('drag');
const stepMs = 1000 / FPS;
const storageKey = 'wah-so-looooong';
let settings = {};
try {
  settings = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch { /* Playing works without storage. */ }
let best = Number(settings.best) || 0;
let sound = Boolean(settings.sound);
let reduced = settings.reduced ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
let audio;
let run;
let pointer = null;
let frameTime = null;
let accumulator = 0;

function newCanvas(width, height) {
  const result = document.createElement('canvas');
  result.width = width;
  result.height = height;
  return result;
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ seen: true, best, sound, reduced }));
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
  run = { seed, mode, date, photos: [], round: 0 };
  frameTime = null;
  accumulator = 0;
  wakeAudio();
  save();
  $('instructions').hidden = true;
  show('play');
  beginRound();
  requestAnimationFrame(frame);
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
    shutter: 0, target: 0, columns: [], warning: '',
  });
  pointer = null;
  drag.value = 0;
  drag.disabled = true;
  $('play').classList.remove('developed');
  $('round-number').textContent = 'Photo ' + (run.round + 1) + ' / ' + PHOTO_COUNT;
  $('round-name').textContent = ROUNDS[run.round];
  $('caption').textContent = 'Drag on the strip below the river when the shutter opens.';
  $('film-note').textContent = 'Ready';
  $('tape').hidden = true;
  setCue(roundHint());
  reel.clearRect(0, 0, REEL_WIDTH, HEIGHT);
  drawScene(sceneContext, sceneAt(run.config, 0));
  renderLive();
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
  if (run.phase === 'review') ticks = ROUND_TICKS - elapsed;
  $('timer').textContent = Math.max(0, Math.ceil(ticks / FPS)) + ' s';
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
  pointer = null;
  drag.disabled = true;
  run.phase = 'review';
  const score = scorePhoto(run.columns);
  const picture = newCanvas(run.columns.length, HEIGHT);
  picture.getContext('2d').drawImage(reel.canvas, 0, 0, picture.width, HEIGHT, 0, 0, picture.width, HEIGHT);
  const label = caption(score);
  run.photos.push({ picture, score, label });
  setCue(timedOut ? 'Time’s up! Photo saved.' : 'Click! Photo saved.');
  const adjustments = score.bonus || score.bombs
    ? ' · ' + metres(score.points) + ' scored' + (score.bonus ? ' ×1.25 bonus' : '') + (score.bombs ? ' − ' + (score.bombs * 3) + ' m photobomb' : '')
    : '';
  $('caption').textContent = label + adjustments;
  const tape = $('tape');
  tape.hidden = score.length === 0;
  tape.style.left = (score.start / REEL_WIDTH * 100) + '%';
  tape.style.width = (score.length / REEL_WIDTH * 100) + '%';
  tape.classList.toggle('end-label', score.start > REEL_WIDTH * 0.85);
  $('tape-length').textContent = metres(score.length);
  $('play').classList.add('developed');
  blip(480);
}

function advanceTick() {
  if (run.tick === PREVIEW_TICKS) {
    run.phase = 'capture';
    drag.disabled = false;
    drag.focus({ preventScroll: true });
    $('caption').textContent = run.round === 0 ? roundHint() : 'Slide right. Keep the line on the otter’s body.';
    blip(620);
  }

  if (run.phase === 'preview') {
    const preview = sceneAt(run.config, 0);
    drawScene(sceneContext, { ...preview, time: run.tick / FPS });
  } else if (run.phase === 'capture') {
    const sample = captureTick(run.config, run.tick - PREVIEW_TICKS, run.shutter, run.target);
    run.shutter = sample.shutter;
    drawScene(sceneContext, sample.scene);
    reel.drawImage(sceneCanvas, sample.sourceX, 0, STRIP, HEIGHT, run.columns.length, 0, STRIP, HEIGHT);
    run.columns.push(...sample.columns);
    if (sample.scene.warning !== run.warning) {
      run.warning = sample.scene.warning;
      if (run.warning) blip(330);
    }
    setCue(run.warning);
    const tag = sample.columns[0];
    $('film-note').textContent = tag.part === 'body' ? 'Stretching!' : tag.part === 'tourist' && tag.otter !== null ? 'Photobomb!' : 'Scanning';
    if (sample.finished) finishPhoto(sample.timedOut);
  }

  run.tick++;
  if (run.tick === ROUND_TICKS) {
    run.round++;
    if (run.round === PHOTO_COUNT) return showResults();
    beginRound();
  }
}

function frame(now) {
  if (frameTime !== null) accumulator += now - frameTime;
  frameTime = now;
  while (accumulator >= stepMs && run.phase !== 'results') {
    accumulator -= stepMs;
    advanceTick();
  }
  if (run.phase === 'results') return;
  renderLive();
  renderTimer();
  requestAnimationFrame(frame);
}

function setPointerTarget(event) {
  const bounds = drag.getBoundingClientRect();
  const thumbRadius = 9.5;
  const fraction = (event.clientX - bounds.left - thumbRadius) / (bounds.width - 2 * thumbRadius);
  run.target = Math.max(run.target, WIDTH * fraction);
}

drag.addEventListener('pointerdown', event => {
  if (drag.disabled || pointer !== null || event.button !== 0) return;
  event.preventDefault();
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
drag.addEventListener('lostpointercapture', event => {
  if (event.pointerId === pointer) pointer = null;
});
drag.addEventListener('input', () => {
  run.target = Math.max(run.target, Number(drag.value));
});
document.addEventListener('visibilitychange', () => { frameTime = null; });

function paintPrint(destination, picture) {
  const ctx = destination.getContext('2d');
  ctx.fillStyle = '#263e3a';
  ctx.fillRect(0, 0, destination.width, destination.height);
  const drawWidth = Math.max(1, picture.width * destination.width / REEL_WIDTH);
  ctx.drawImage(picture, 0, 0, drawWidth, destination.height);
}

function showResults() {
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
  $('result-caption').textContent = photo.label;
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

$('instructions').hidden = Boolean(settings.seen);
updateSettings();
updateBest();
drawScene($('cover').getContext('2d'), sceneAt(createPhoto(31, 0), 260));
