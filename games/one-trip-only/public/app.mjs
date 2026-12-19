import {
  HEAVY_LOAD, HZ, ITEMS, STUMBLE_TILT, TRIPS, WARNING, casualtyText, createRun, crushIndex,
  currentOffer, handWeight, loadOptions, multiplierFor, secondsLeft, shareText, step, warningFor, windFor,
} from './engine.mjs';
import { bestFor, dailyChallenge, dailyFromUrl, localDate, loadProgress, recordResult, resultUrl, saveProgress } from './progress.mjs';
import { locationFor, makeRenderer } from './render.mjs';

const nodes = Object.fromEntries([...document.querySelectorAll('[id]')].map(node => [node.id, node]));
const renderer = makeRenderer(nodes.board);
const loadButtons = [...document.querySelectorAll('[data-load]')];
const controls = { left: nodes['lean-left'], right: nodes['lean-right'] };
const frameMs = 1000 / HZ;

const getStorage = () => window.localStorage;
const linkedDaily = dailyFromUrl(window.location.href);
let progress = loadProgress(getStorage, matchMedia('(prefers-reduced-motion: reduce)').matches);
let { gentle, sound } = progress;
let audio;
let run = createRun();
let playing = false;
let paused = false;
const actions = [];
let cueEnd = 0;
let phase = '';
let previous = 0;
let lag = 0;
let tap = null;
let shownOffer = -1;
let shareAttempt = 0;
let midnightTimer;
const held = new Map();
const captures = new Map();

function setText(node, value) {
  const label = String(value);
  if (node.textContent !== label) node.textContent = label;
}

function animate(node, frames, options) {
  for (const animation of node.getAnimations()) animation.cancel();
  node.animate(frames, options);
}

function wakeAudio() {
  if (!sound || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch { /* audio is optional */ }
}

function blip(kind) {
  if (!sound || audio?.state !== 'running') return;
  const tones = { pick: [480, 620], skip: [280, 205], loss: [190, 58], hazard: [330, 184], go: [390, 690], score: [480, 920] };
  const [from, to] = tones[kind];
  const length = kind === 'loss' ? 0.23 : 0.12;
  const now = audio.currentTime;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.type = kind === 'loss' ? 'triangle' : 'sine';
  tone.frequency.setValueAtTime(from, now);
  tone.frequency.exponentialRampToValueAtTime(to, now + length);
  volume.gain.setValueAtTime(0.001, now);
  volume.gain.exponentialRampToValueAtTime(0.095, now + 0.02);
  volume.gain.exponentialRampToValueAtTime(0.001, now + length);
  tone.connect(volume).connect(audio.destination);
  tone.start(now);
  tone.stop(now + length);
}

function persistProgress(settings) {
  progress = saveProgress(getStorage, progress, settings);
  if (sound !== progress.sound) {
    sound = progress.sound;
    nodes.sound.setAttribute('aria-pressed', String(sound));
    if (!sound && audio?.state === 'running') audio.suspend().catch(() => {});
  }
  if (gentle !== progress.gentle) {
    gentle = progress.gentle;
    nodes.motion.setAttribute('aria-pressed', String(gentle));
    if (gentle) {
      for (const node of [nodes.cue.firstChild, nodes['item-icon']]) {
        for (const animation of node?.getAnimations() ?? []) animation.cancel();
      }
    }
  }
}

function clearInput() {
  actions.length = 0;
  held.clear();
  tap = null;
  for (const [id, target] of captures) {
    if (target.hasPointerCapture(id)) target.releasePointerCapture(id);
  }
  captures.clear();
}

function setPaused(value) {
  paused = value;
  previous = 0;
  lag = 0;
  clearInput();
  nodes.pause.hidden = !paused;
  nodes.play.inert = paused;
  if (paused && !document.hidden) nodes.resume.focus({ preventScroll: true });
}

function pauseRun() {
  if (playing && run.phase !== 'results' && !paused) setPaused(true);
}

function resumeRun() {
  if (!paused || document.hidden) return;
  setPaused(false);
  wakeAudio();
  const target = run.phase === 'walking' ? controls.left : run.phase === 'loading' ? loadButtons[0] : nodes.sound;
  target.focus({ preventScroll: true });
}

function showCue(cues, now) {
  for (const cue of cues) renderer.cue(cue, now);
  const cue = cues.find(event => event.kind === 'loss') ?? cues.at(-1);
  if (!cue) return;
  const label = document.createElement('span');
  label.textContent = cue.text;
  nodes.cue.replaceChildren(label);
  nodes.cue.dataset.kind = cue.kind;
  cueEnd = now + (cue.kind === 'loss' ? 1650 : 1100);
  if (!gentle) {
    animate(label, [
      { transform: 'translateY(7px) scale(.86)' },
      { transform: 'translateY(-2px) scale(1.07)', offset: 0.58 },
      { transform: 'translateY(0) scale(1)' },
    ], { duration: 180, easing: 'ease-out' });
  }
  blip(cue.kind);
}

function startRun(mode, challenge = null) {
  clearTimeout(midnightTimer);
  progress.tutorialSeen = true;
  persistProgress();
  wakeAudio();
  run = createRun(challenge?.seed ?? Math.floor(Math.random() * 2 ** 32), { mode, date: challenge?.date });
  playing = true;
  setPaused(false);
  phase = '';
  shownOffer = -1;
  cueEnd = 0;
  shareAttempt++;
  nodes.cue.replaceChildren();
  renderer.reset();
  nodes.welcome.hidden = true;
  nodes['share-status'].hidden = true;
  nodes['share-copy'].hidden = true;
  update(performance.now());
}

function refreshDailyDetail() {
  clearTimeout(midnightTimer);
  if (playing) return;
  const now = new Date();
  const daily = linkedDaily ?? dailyChallenge(localDate(now));
  const dailyBest = progress.daily[daily.date];
  const label = linkedDaily ? 'Challenge date: ' : 'Local date: ';
  setText(nodes['daily-detail'], label + daily.date + (dailyBest === undefined ? '' : ' · Best ' + dailyBest + ' pts'));
  if (!linkedDaily) {
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    midnightTimer = setTimeout(refreshDailyDetail, midnight - now);
  }
}

function showMenu() {
  playing = false;
  phase = '';
  clearInput();
  run = createRun();
  cueEnd = 0;
  shareAttempt++;
  renderer.reset();
  nodes.cue.replaceChildren();
  nodes.results.hidden = true;
  nodes.welcome.hidden = false;
  nodes.tutorial.open = !progress.tutorialSeen;
  refreshDailyDetail();
  nodes.start.classList.toggle('primary', !linkedDaily);
  nodes.daily.classList.toggle('primary', Boolean(linkedDaily));
  if (linkedDaily) nodes.daily.focus({ preventScroll: true });
}

function queue(buttonAction) {
  if (!playing || paused || document.hidden) return;
  if (run.phase === 'loading') {
    if (buttonAction !== 'go' && (!currentOffer(run) || !['left', 'skip', 'right'].includes(buttonAction))) return;
  } else if (run.phase !== 'walking' || buttonAction !== 'dash' || warningFor(run)?.id !== 'lift' || run.dash) return;
  wakeAudio();
  const queued = run.phase === 'loading' ? run.queue.length - run.cursor : 1;
  if (!actions.includes('go') && (buttonAction === 'go' || actions.length < queued)) actions.push(buttonAction);
}

function describeReceipt(receipt) {
  const undelivered = receipt.undelivered ? ` · ${receipt.undelivered} still in hand` : '';
  return `${receipt.loaded} loaded · ${receipt.delivered} delivered · ${receipt.lost} lost${undelivered} · +${receipt.points} pts`;
}

function showResults() {
  const stored = loadProgress(getStorage);
  const oldBest = Math.max(bestFor(progress, run), bestFor(stored, run));
  const oldTrip = Math.max(progress.bestTrip, stored.bestTrip);
  progress = recordResult(progress, run);
  persistProgress();
  const titles = {
    delivered: run.tripCount === 1 ? 'Practice delivery sorted!' : 'Three trips sorted!',
    dropped: 'Alamak, empty hands!',
    empty: 'Forgot the groceries!',
    timeout: 'Took too long, lah!',
  };
  const tips = {
    dropped: 'Try loading fewer heavy bags and leaning opposite the tilt.',
    empty: 'Load at least one grocery before you leave the boot.',
    timeout: run.dash === 'early' ? 'Wait for DASH NOW to catch the lift.' : 'Stay near the middle of the balance meter to keep walking at full speed.',
  };
  setText(nodes['result-title'], titles[run.reason]);
  const mode = run.mode === 'daily' ? `Daily ${run.date} · ` : '';
  setText(nodes['result-detail'], `${mode}${run.score} pts · ${run.delivered} delivered · Casualties: ${casualtyText(run.losses)}.`);
  const best = run.score > oldBest ? 'New score best!' : run.score && run.score === oldBest
    ? 'Matched your score best!' : oldBest ? `${oldBest - run.score} pts from your score best.` : '';
  const tripRecord = run.bestTrip > oldTrip ? 'New one-trip record!' : `One-trip record: ${progress.bestTrip} items.`;
  setText(nodes['result-record'], [best, `Best this run: ${run.bestTrip} in one trip.`, tripRecord].filter(Boolean).join(' '));
  const fragileLoss = run.losses.eggs || run.losses.bread;
  setText(nodes['result-tip'], tips[run.reason] ?? (fragileLoss ? 'Put eggs and bread on top to protect them on bumps.' : ''));
  nodes.receipts.replaceChildren(...run.receipts.map((receipt, index) => {
    const line = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = 'Trip ' + (index + 1);
    line.append(title, describeReceipt(receipt));
    if (receipt.lost) {
      const losses = document.createElement('small');
      losses.textContent = ' Casualties: ' + casualtyText(receipt.losses) + '.';
      line.append(losses);
    }
    return line;
  }));
  nodes['result-title'].focus({ preventScroll: true });
}

function updatePhase() {
  if (!playing || run.phase === phase) return;
  phase = run.phase;
  clearInput();
  nodes.play.hidden = phase !== 'loading' && phase !== 'walking';
  nodes.loading.hidden = phase !== 'loading';
  nodes.walking.hidden = phase !== 'walking';
  nodes.between.hidden = phase !== 'between';
  nodes.results.hidden = phase !== 'results';
  nodes.scene.dataset.walking = phase === 'walking';
  if (phase === 'loading') {
    shownOffer = -1;
    loadButtons[0].focus({ preventScroll: true });
  } else if (phase === 'walking') {
    controls.left.focus({ preventScroll: true });
  } else if (phase === 'between') {
    setText(nodes['trip-points'], describeReceipt(run.receipts.at(-1)) + '. Next boot coming up!');
  } else if (phase === 'results') showResults();
}

function balanceLabel(difference) {
  return difference ? Math.abs(difference) + ' kg ' + (difference > 0 ? 'right' : 'left') : 'Even load';
}

function update(now) {
  updatePhase();
  if (cueEnd && now >= cueEnd) {
    nodes.cue.replaceChildren();
    cueEnd = 0;
  }
  const left = handWeight(run.hands.left);
  const right = handWeight(run.hands.right);
  const difference = right - left;
  const location = locationFor(run);
  const warning = warningFor(run);
  const wind = windFor(run);
  const walking = phase === 'walking';
  setText(nodes.trip, (run.trip + 1) + '/' + run.tripCount);
  setText(nodes.best, bestFor(progress, run));
  setText(nodes.score, run.score);
  setText(nodes.clock, phase === 'loading' || walking ? secondsLeft(run) + 's' : '–');
  setText(nodes.location, playing && phase === 'loading' ? run.route : location);
  nodes.route.value = run.distance / (TRIPS[run.trip].walkSeconds * HZ);
  setText(nodes['left-load'], left + ' kg');
  setText(nodes['right-load'], right + ' kg');
  nodes['left-risk'].hidden = crushIndex(run.hands.left) < 0;
  nodes['right-risk'].hidden = crushIndex(run.hands.right) < 0;
  const wobbling = Math.abs(run.tilt) >= STUMBLE_TILT;
  setText(nodes['meter-label'], walking ? (wobbling ? 'Stumbling' : 'Balance') : left + right + ' kg total');
  const leanAgainst = force => force < 0 ? 'Lean right →' : '← Lean left';
  const walkHint = wobbling ? leanAgainst(run.tilt)
    : run.grip ? 'Recovering grip' : wind ? leanAgainst(wind.direction) : balanceLabel(difference);
  setText(nodes.difference, walking ? walkHint : left + right > HEAVY_LOAD ? 'Heavy load' : balanceLabel(difference));
  if (walking) setText(nodes['walk-multiplier'], '×' + Number(run.multiplier.toFixed(3)));
  const needle = walking ? run.tilt : difference / 12;
  nodes.needle.style.left = 50 + Math.max(-1, Math.min(1, needle)) * 48 + '%';

  if (phase === 'loading') {
    const offer = currentOffer(run);
    if (run.cursor !== shownOffer) {
      shownOffer = run.cursor;
      const grocery = ITEMS[offer];
      setText(nodes['item-icon'], grocery?.icon ?? '✓');
      setText(nodes['item-name'], grocery?.name ?? 'Boot checked');
      const note = grocery?.fragile ? ' · fragile' : grocery?.bulky ? ' · bulky' : grocery?.spiky ? ' · spiky' : grocery?.rolls ? ' · rolls out' : '';
      setText(nodes['item-detail'], grocery
        ? `${run.cursor + 1}/${run.queue.length} · ${grocery.kg} kg · ${grocery.value} pts${note}`
        : 'Tap GO to walk');
      for (const button of loadButtons) button.setAttribute('aria-disabled', String(!grocery));
      const options = offer ? loadOptions(run, offer) : {};
      for (const side of ['left', 'right']) {
        const option = options[side];
        setText(nodes[side + '-preview'], option ? balanceLabel(option.balance) + (option.crush ? ' · Crush risk' : '') : '');
        loadButtons.find(button => button.dataset.load === side).dataset.risk = String(Boolean(option?.crush));
      }
      if (grocery && !gentle) animate(nodes['item-icon'], [
        { transform: 'translateX(-13px) scale(.8)' }, { transform: 'translateX(0) scale(1)' },
      ], { duration: 140, easing: 'ease-out' });
    }
    setText(nodes['load-multiplier'], '×' + multiplierFor(run.hands.left.length + run.hands.right.length).toFixed(1));
  }

  nodes.warning.hidden = !warning;
  const dashOpen = warning?.id === 'lift' && !run.dash;
  const dashReady = dashOpen && warning.ready;
  nodes.dash.disabled = !dashOpen;
  setText(nodes.dash, dashReady ? 'Dash now!' : 'Dash');
  nodes.dash.classList.toggle('ready', Boolean(dashReady));
  nodes.warning.classList.toggle('ready', Boolean(dashReady));
  if (warning) {
    setText(nodes.hazard, warning.name);
    const counter = warning.direction < 0 ? 'Hold right →' : '← Hold left';
    const approach = { kerb: 'Brace for the bump', gust: 'Lean into the wind', scooter: 'Counter the swerve' };
    const liftHint = run.dash === 'hit' ? 'You’re through!' : run.dash === 'early' ? 'Missed it. Next lift coming.' : dashReady ? 'DASH NOW!' : warning.hint;
    setText(nodes.hint, warning.id === 'lift' ? liftHint : warning.id === 'auntie' ? warning.hint : `${approach[warning.id]} · ${counter}`);
    nodes.countdown.max = WARNING;
    nodes.countdown.value = warning.remaining;
  }
  const lean = currentLean();
  controls.left.classList.toggle('held', walking && lean === -1);
  controls.right.classList.toggle('held', walking && lean === 1);
  renderer.draw(run, location, warning, now, gentle, wind);
}

function currentLean() {
  return [...held.values()].at(-1) ?? tap?.direction ?? 0;
}

function frame(now) {
  if (!paused && !document.hidden) {
    if (previous && playing && run.phase !== 'results') lag += Math.min(now - previous, 100);
    previous = now;
    while (playing && lag >= frameMs && run.phase !== 'results') {
      const oldPhase = run.phase;
      run = step(run, { action: actions.shift(), lean: currentLean() });
      if (tap && --tap.ticks <= 0) tap = null;
      if (run.cues.length) showCue(run.cues, now);
      if (oldPhase !== run.phase) updatePhase();
      lag -= frameMs;
    }
    update(now);
  }
  requestAnimationFrame(frame);
}

function bindSteering(node, getDirection, slide = false) {
  node.addEventListener('pointerdown', event => {
    if (run.phase !== 'walking' || !playing || paused || document.hidden || event.button !== 0) return;
    try {
      node.setPointerCapture(event.pointerId);
    } catch {
      return;
    }
    wakeAudio();
    const direction = getDirection(event);
    captures.set(event.pointerId, node);
    held.set(event.pointerId, direction);
    tap = { id: event.pointerId, direction, ticks: 7 };
  });
  if (slide) node.addEventListener('pointermove', event => {
    if (!held.has(event.pointerId)) return;
    const direction = getDirection(event);
    held.set(event.pointerId, direction);
    if (tap?.id === event.pointerId) tap.direction = direction;
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    node.addEventListener(type, event => {
      const wasHeld = held.delete(event.pointerId);
      captures.delete(event.pointerId);
      if (type !== 'pointerup' && wasHeld && tap?.id === event.pointerId) tap = null;
    });
  }
}

bindSteering(controls.left, () => -1);
bindSteering(controls.right, () => 1);
bindSteering(nodes.scene, event => {
  const bounds = nodes.scene.getBoundingClientRect();
  return event.clientX < bounds.left + bounds.width / 2 ? -1 : 1;
}, true);

window.addEventListener('keydown', event => {
  if (!playing || paused || document.hidden || (run.phase !== 'loading' && run.phase !== 'walking')) return;
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  const side = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (side) {
    event.preventDefault();
    if (event.repeat) return;
    if (run.phase === 'walking') {
      held.set(event.key, side);
      tap = { id: event.key, direction: side, ticks: 7 };
    } else queue(side < 0 ? 'left' : 'right');
    return;
  }
  const shortcuts = run.phase === 'loading' ? { s: 'skip', g: 'go' } : { d: 'dash' };
  const shortcut = shortcuts[event.key.toLowerCase()] ?? (
    event.code === 'Space' && !(event.target instanceof HTMLElement && event.target.closest('button, a, input'))
      ? (run.phase === 'loading' ? 'go' : 'dash') : undefined
  );
  if (shortcut) {
    event.preventDefault();
    if (!event.repeat) queue(shortcut);
  }
});
window.addEventListener('keyup', event => held.delete(event.key));
window.addEventListener('blur', pauseRun);
window.addEventListener('pagehide', pauseRun);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseRun();
  else if (paused) nodes.resume.focus({ preventScroll: true });
  else if (!playing) refreshDailyDetail();
});

async function shareResult() {
  const url = resultUrl(window.location.href, run);
  const label = shareText(run, url);
  const attempt = ++shareAttempt;
  try {
    if (navigator.share) {
      await navigator.share({ text: shareText(run), url });
      return;
    }
  } catch (error) {
    if (error?.name === 'AbortError') return;
  }
  if (attempt !== shareAttempt) return;
  try {
    await navigator.clipboard.writeText(label);
    if (attempt !== shareAttempt) return;
    nodes['share-status'].hidden = false;
    setText(nodes['share-status'], 'Copied!');
  } catch {
    if (attempt !== shareAttempt) return;
    nodes['share-status'].hidden = false;
    setText(nodes['share-status'], 'Select and copy your result.');
    nodes['share-copy'].hidden = false;
    nodes['share-copy'].value = label;
    nodes['share-copy'].focus();
    nodes['share-copy'].select();
  }
}

for (const button of loadButtons) button.addEventListener('click', () => queue(button.dataset.load));
nodes.go.addEventListener('click', () => queue('go'));
nodes.dash.addEventListener('click', () => queue('dash'));
nodes.resume.addEventListener('click', resumeRun);
nodes.start.addEventListener('click', () => startRun('standard'));
nodes.daily.addEventListener('click', () => startRun('daily', linkedDaily ?? dailyChallenge()));
nodes.practice.addEventListener('click', () => startRun('practice'));
nodes.restart.addEventListener('click', () => startRun(run.mode, run.mode === 'daily' ? dailyChallenge(run.date) : null));
nodes.menu.addEventListener('click', () => {
  showMenu();
  (linkedDaily ? nodes.daily : nodes.start).focus({ preventScroll: true });
});
nodes.share.addEventListener('click', shareResult);
nodes.tutorial.addEventListener('toggle', () => {
  if (nodes.tutorial.open && !progress.tutorialSeen) {
    progress.tutorialSeen = true;
    persistProgress();
  }
});
for (const [direction, button] of [[-1, controls.left], [1, controls.right]]) {
  button.addEventListener('click', event => {
    if (event.detail === 0 && playing && !paused && run.phase === 'walking') tap = { direction, ticks: 7 };
  });
}
nodes.sound.setAttribute('aria-pressed', String(sound));
nodes.motion.setAttribute('aria-pressed', String(gentle));
nodes.sound.addEventListener('click', () => {
  persistProgress({ sound: !sound });
  wakeAudio();
});
nodes.motion.addEventListener('click', () => {
  persistProgress({ gentle: !gentle });
});
if (/^\d+$/.test(document.querySelector('meta[name="one-trip-only-build"]')?.content ?? '')) {
  try { navigator.serviceWorker?.register('./sw.js').catch(() => {}); } catch { /* offline support is optional */ }
}
showMenu();
requestAnimationFrame(frame);
