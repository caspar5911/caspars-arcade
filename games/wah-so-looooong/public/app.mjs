import {
  CAPTURE_TICKS, FPS, HEIGHT, PHOTO_COUNT, PREVIEW_TICKS, REEL_WIDTH,
  ROUND_TICKS, STRIP, WIDTH, bodySpan, captureTick, createPhoto, sceneAt, scorePhoto,
} from './engine.mjs';
import { drawScene } from './scene.mjs';
import { createCameraClock, createShutterInput, pointerPosition, THUMB_WIDTH } from './camera.mjs';

import {
  GALLERY_LIMIT, bestPhotoIndex, dailyRiver, linkedRiver, loadGallery, loadProgress, metres,
  photoCaption, recordRun, saveGallery, saveProgress, shareLine, todayLocal,
} from './progress.mjs';

const $ = id => document.getElementById(id);
const live = $('live').getContext('2d');
const reel = $('reel').getContext('2d');
const sceneCanvas = newCanvas(WIDTH, HEIGHT);
const sceneContext = sceneCanvas.getContext('2d');
const drag = $('drag');
const clock = createCameraClock();
const input = createShutterInput();
drag.style.setProperty('--thumb-width', THUMB_WIDTH + 'px');
let storage;
try { storage = window.localStorage; } catch { /* Browser settings can block storage. */ }
const progress = loadProgress(storage, matchMedia('(prefers-reduced-motion: reduce)').matches);
let gallery = loadGallery(storage);
const sharedRiver = linkedRiver(document.baseURI);
let audio;
let run;
let pointer = null;
let frameId = null;
let midnightTimer;

function newCanvas(width, height) {
  const result = document.createElement('canvas');
  result.width = width;
  result.height = height;
  return result;
}

function blip(frequency, length = 0.11) {
  if (!progress.sound || !audio || audio.state !== 'running') return;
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
  if (!progress.sound || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
  } catch { /* Visual cues are always available. */ }
}

function updateSettings() {
  $('sound').setAttribute('aria-pressed', progress.sound);
  $('sound').textContent = progress.sound ? 'Sound on' : 'Sound off';
  $('motion').setAttribute('aria-pressed', progress.reduced);
  document.documentElement.classList.toggle('reduced', progress.reduced);
}

function show(section) {
  for (const name of ['menu', 'play', 'results']) $(name).hidden = name !== section;
}

function updateBest(date = todayLocal()) {
  const records = [];
  if (progress.best) records.push('Best outing ' + metres(progress.best));
  if (progress.longest) records.push('Longest otter ' + metres(progress.longest));
  const today = progress.daily[date];
  if (today !== undefined) records.push('Today’s best ' + metres(today));
  $('best').textContent = records.join(' · ');
}

function refreshDaily() {
  clearTimeout(midnightTimer);
  const now = new Date();
  const date = todayLocal(now);
  $('daily').textContent = 'Daily River · ' + date + ' (local date)';
  updateBest(date);
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  midnightTimer = setTimeout(refreshDaily, midnight - now);
}

function start(mode, river = dailyRiver(todayLocal())) {
  const seed = mode === 'daily' ? river.seed : Math.floor(Math.random() * 0x100000000);
  run = { seed, mode, date: river.date, schedule: mode === 'daily' ? river.schedule : undefined,
    photos: [], round: 0, paused: false };
  progress.seen = true;
  saveProgress(storage, progress);
  updateSettings();
  wakeAudio();
  showHelp(false);
  show('play');
  beginRound();
  $('round-name').focus({ preventScroll: true });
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
    config: createPhoto(run.seed, run.round, run.schedule), phase: 'preview', tick: 0,
    shutter: 0, columns: [], spans: [], cue: roundHint(),
  });
  clearInput();
  drag.value = 0;
  drag.disabled = true;
  $('play').classList.remove('developed', 'tracking', 'opening');
  $('round-number').textContent = 'Photo ' + (run.round + 1) + ' / ' + PHOTO_COUNT + ' · ' + run.config.location;
  $('round-name').textContent = run.config.name;
  $('caption').textContent = 'Drag on the strip below the river when the shutter opens.';
  $('film-note').textContent = 'Ready';
  $('tape').hidden = true;
  $('photo-hint').textContent = '';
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

function finishPhoto(timedOut) {
  const focusWasOnDrag = document.activeElement === drag;
  clearInput();
  drag.disabled = true;
  run.phase = 'review';
  run.reviewEnd = Math.min(ROUND_TICKS, run.tick + ROUND_TICKS - PREVIEW_TICKS - CAPTURE_TICKS + 1);
  const score = scorePhoto(run.columns, { timedOut });
  const picture = newCanvas(run.columns.length, HEIGHT);
  picture.getContext('2d').drawImage(reel.canvas, 0, 0, picture.width, HEIGHT, 0, 0, picture.width, HEIGHT);
  const photo = { picture, score, location: run.config.location, spans: run.spans };
  photo.label = photoCaption(photo);
  paintOutline(reel, photo, REEL_WIDTH, HEIGHT);
  run.cue = timedOut ? 'Time’s up! Partial panorama.' : 'Click! Panorama complete.';
  setCue(run.cue);
  const adjustments = [];
  if (score.bonus) adjustments.push('25% head-and-tail bonus');
  if (score.bombs) adjustments.push('−' + metres(score.bombs * 30) + ' photobomb');
  if (timedOut) adjustments.push('−25% for stopping short');
  const counts = score.heads + (score.heads === 1 ? ' head' : ' heads')
    + ' · ' + score.tails + (score.tails === 1 ? ' tail' : ' tails');
  photo.details = counts + ' · ' + metres(score.points) + ' scored' +
    (adjustments.length ? ' (' + adjustments.join(', ') + ')' : '');
  run.photos.push(photo);
  $('caption').textContent = photo.label + ' ' + photo.details;
  $('photo-hint').textContent = !score.length ? 'Next time, hold the line over the otter’s belly.'
    : timedOut ? 'Start sweeping when 2 seconds are left.' : '';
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
    if ([document.body, $('round-name')].includes(document.activeElement)) {
      drag.focus({ preventScroll: true });
    }
    $('caption').textContent = run.round === 0 ? 'Put the line through the ring and follow it.' : 'Keep the line on the otter’s body.';
    $('play').classList.add('opening');
    blip(620);
  }

  if (run.phase === 'preview') {
    const preview = sceneAt(run.config, 0);
    if (!progress.reduced) drawScene(sceneContext, { ...preview, time: run.tick / FPS });
  } else if (run.phase === 'capture') {
    const captureTime = run.tick - PREVIEW_TICKS;
    const sample = captureTick(run.config, captureTime, run.shutter, input.next(run.shutter));
    run.shutter = sample.shutter;
    drawScene(sceneContext, sample.scene, progress.reduced);
    run.spans.push(bodySpan(sample.scene, sample.columns[0], sample.sourceX + STRIP / 2));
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
  if (run.phase === 'preview') $('round-name').focus({ preventScroll: true });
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
  refreshDaily();
});

function paintPrint(destination, picture) {
  const ctx = destination.getContext('2d');
  ctx.fillStyle = '#263e3a';
  ctx.fillRect(0, 0, destination.width, destination.height);
  const drawWidth = Math.max(1, picture.width * destination.width / REEL_WIDTH);
  ctx.drawImage(picture, 0, 0, drawWidth, destination.height);
}

function paintOutline(ctx, { score, spans }, width, height) {
  if (!score.length) return;
  const first = score.start / STRIP;
  const end = (score.start + score.length) / STRIP;
  const x = index => index * STRIP * width / REEL_WIDTH;
  const y = value => value * height / HEIGHT;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x(first), y(spans[first].top));
  for (let i = first; i < end; i++) ctx.lineTo(x(i + 1), y(spans[i].top));
  for (let i = end - 1; i >= first; i--) ctx.lineTo(x(i), y(spans[i].bottom));
  ctx.closePath();
  ctx.fillStyle = '#f7cc6640';
  ctx.strokeStyle = '#fff3b4';
  ctx.lineWidth = 1.5;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function showResults() {
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = null;
  run.phase = 'results';
  run.total = run.photos.reduce((total, photo) => total + photo.score.points, 0);
  const stored = loadProgress(storage);
  const previous = run.mode === 'daily'
    ? Math.max(progress.daily[run.date] ?? -1, stored.daily[run.date] ?? -1)
    : Math.max(progress.best, stored.best) || -1;
  recordRun(progress, run);
  saveProgress(storage, progress);
  updateSettings();
  updateBest();
  show('results');
  $('restart').focus({ preventScroll: true });
  $('result-mode').textContent = run.mode === 'daily' ? 'Daily River · ' + run.date : 'Random Practice';
  $('total').textContent = metres(run.total) + ' total';
  $('comparison').textContent = previous < 0 ? '' : run.total > previous
    ? 'New best · +' + metres(run.total - previous)
    : run.total === previous ? 'Matched your best' : metres(previous - run.total) + ' short of your best';
  $('share-status').textContent = '';
  $('share-copy').hidden = true;
  const strip = $('photo-strip');
  strip.replaceChildren();
  run.bestIndex = bestPhotoIndex(run.photos);
  run.photos.forEach((photo, index) => {
    const button = document.createElement('button');
    const thumb = newCanvas(160, 46);
    paintPrint(thumb, photo.picture);
    button.type = 'button';
    const name = 'Photo ' + (index + 1) + (index === run.bestIndex ? ' · Best' : '');
    button.setAttribute('aria-label', name + ', ' + metres(photo.score.points) + ' scored');
    button.append(thumb, name);
    button.addEventListener('click', () => selectPrint(index));
    strip.append(button);
  });
  selectPrint(run.bestIndex);
  prepareShare(run.photos[run.bestIndex]);
}

function selectPrint(index) {
  run.selected = index;
  const photo = run.photos[index];
  const canvas = $('result-photo');
  paintPrint(canvas, photo.picture);
  paintOutline(canvas.getContext('2d'), photo, canvas.width, canvas.height);
  $('result-caption').textContent = photo.label + ' ' + photo.details;
  $('favorite').disabled = gallery.includes(photo.favorite);
  $('favorite').textContent = $('favorite').disabled ? 'Saved to favourites' : 'Save selected photo';
  Array.from($('photo-strip').children).forEach((button, number) => {
    button.setAttribute('aria-pressed', number === index);
  });
}

function renderGallery() {
  const list = $('gallery-photos');
  list.replaceChildren();
  $('gallery-heading').textContent = 'Favourites (' + gallery.length + '/' + GALLERY_LIMIT + ')';
  for (const photo of gallery) {
    const card = document.createElement('li');
    const img = document.createElement('img');
    img.src = photo.image;
    img.alt = 'Saved otter panorama';
    const label = document.createElement('p');
    label.textContent = photo.label;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Delete photo';
    remove.setAttribute('aria-label', 'Delete photo: ' + photo.label);
    remove.addEventListener('click', () => {
      const remaining = gallery.filter(item => item !== photo);
      if (saveGallery(storage, remaining)) {
        gallery = remaining;
        $('gallery-status').textContent = 'Photo deleted.';
        renderGallery();
        $('gallery-heading').focus();
      } else $('gallery-status').textContent = 'Could not update your favourites.';
    });
    card.append(img, label, remove);
    list.append(card);
  }
}

function keepFavorite() {
  const status = $('share-status');
  const photo = run.photos[run.selected];
  if (gallery.includes(photo.favorite)) return;
  if (gallery.length >= GALLERY_LIMIT) {
    status.textContent = 'Favourites are full. Delete a photo in Choose mode to make space.';
    return;
  }
  const print = newCanvas(480, 100);
  paintPrint(print, photo.picture);
  const favorite = { image: print.toDataURL('image/png'), label: photo.label };
  const next = [...gallery, favorite];
  if (!saveGallery(storage, next)) {
    status.textContent = 'Could not save to this device. Try downloading your best photo.';
    return;
  }
  gallery = next;
  photo.favorite = favorite;
  $('favorite').disabled = true;
  $('favorite').textContent = 'Saved to favourites';
  status.textContent = 'Photo saved to favourites.';
  renderGallery();
}

function prepareShare(photo) {
  const currentRun = run;
  const buttons = [$('share-photo'), $('download')];
  buttons.forEach(button => { button.disabled = true; });
  const postcard = newCanvas(960, 350);
  const ctx = postcard.getContext('2d');
  ctx.fillStyle = '#f6eed9';
  ctx.fillRect(0, 0, 960, 350);
  ctx.fillStyle = '#163c38';
  ctx.font = 'bold 38px Georgia';
  ctx.fillText('Wah, So Looooong!', 24, 51);
  ctx.font = 'bold 22px system-ui';
  ctx.textAlign = 'right';
  ctx.fillText(metres(photo.score.points) + ' scored', 936, 51);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#263e3a';
  ctx.fillRect(24, 70, 912, 209);
  ctx.drawImage(photo.picture, 24, 70, Math.max(1, 912 * photo.picture.width / REEL_WIDTH), 209);
  ctx.fillStyle = '#163c38';
  ctx.font = '20px system-ui';
  ctx.fillText(photo.label, 24, 315, 912);
  postcard.toBlob(blob => {
    if (currentRun !== run) return;
    if (!blob) {
      $('share-status').textContent = 'Photo export unavailable. You can still share text.';
      return;
    }
    run.shareBlob = blob;
    buttons.forEach(button => { button.disabled = false; });
  }, 'image/png');
}

function downloadPhoto() {
  if (!run.shareBlob) return;
  const link = document.createElement('a');
  const url = URL.createObjectURL(run.shareBlob);
  link.href = url;
  link.download = 'wah-so-looooong.png';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $('share-status').textContent = 'PNG download requested.';
}

async function sharePhoto() {
  const currentRun = run;
  if (!run.shareBlob) return;
  if (navigator.share && typeof File === 'function') {
    const file = new File([run.shareBlob], 'wah-so-looooong.png', { type: 'image/png' });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: shareLine(run, document.baseURI) });
        return;
      }
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  if (currentRun === run) downloadPhoto();
}

async function shareText() {
  const currentRun = run;
  const text = shareLine(run, document.baseURI);
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    if (currentRun !== run) return;
    await navigator.clipboard.writeText(text);
    if (currentRun === run) $('share-status').textContent = 'Share text copied.';
  } catch {
    if (currentRun !== run) return;
    const field = $('share-copy');
    field.value = text;
    field.hidden = false;
    field.focus({ preventScroll: true });
    field.select();
    $('share-status').textContent = 'Copy the selected text.';
  }
}

$('daily').addEventListener('click', () => start('daily'));
$('practice').addEventListener('click', () => start('practice'));
$('restart').addEventListener('click', () => start(run.mode, dailyRiver(run.date)));
$('to-menu').addEventListener('click', () => {
  refreshDaily();
  show('menu');
  $('daily').focus({ preventScroll: true });
});
$('help').addEventListener('click', () => showHelp($('instructions').hidden));
$('pause').addEventListener('click', () => setPaused(!run.paused));
$('skip').addEventListener('click', () => {
  if (run.paused || run.phase !== 'review') return;
  clock.reset(performance.now());
  nextPhoto();
});
$('share-photo').addEventListener('click', sharePhoto);
$('favorite').addEventListener('click', keepFavorite);
$('download').addEventListener('click', downloadPhoto);
$('share-text').addEventListener('click', shareText);
$('sound').addEventListener('click', () => {
  saveProgress(storage, progress, { sound: !progress.sound });
  wakeAudio();
  updateSettings();
});
$('motion').addEventListener('click', () => {
  saveProgress(storage, progress, { reduced: !progress.reduced });
  updateSettings();
});

if (sharedRiver) {
  $('shared-river').hidden = false;
  $('shared-river').textContent = 'Play Daily River · ' + sharedRiver.date;
  $('shared-river').addEventListener('click', () => start('daily', sharedRiver));
}

showHelp(!progress.seen);
updateSettings();
refreshDaily();
renderGallery();
drawScene($('cover').getContext('2d'), sceneAt(createPhoto(4, 0), 270));

if ('serviceWorker' in navigator && /^\d+$/.test(document.querySelector('meta[name="wah-so-looooong-build"]')?.content ?? '')) {
  Promise.resolve().then(() => navigator.serviceWorker.register('./sw.js')).catch(() => {});
}
