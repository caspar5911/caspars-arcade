import {
  HEAVY_LOAD, HZ, ITEMS, STUMBLE_TILT, TRIPS, WARNING, casualtyText, createRun, crushIndex,
  currentOffer, handWeight, loadOptions, multiplierFor, secondsLeft, shareText, step, warningFor,
} from './engine.mjs';
import { locationFor, makeRenderer } from './render.mjs';

const nodes = Object.fromEntries([...document.querySelectorAll('[id]')].map(node => [node.id, node]));
const renderer = makeRenderer(nodes.board);
const loadButtons = [...document.querySelectorAll('[data-load]')];
const controls = { left: nodes['lean-left'], right: nodes['lean-right'] };
const frameMs = 1000 / HZ;

function read(key) {
  try { return localStorage.getItem('one-trip-only:' + key); } catch { return null; }
}

function save(key, value) {
  try { localStorage.setItem('one-trip-only:' + key, value); } catch { /* private storage */ }
}

let best = Math.max(0, Number(read('best')) || 0);
let gentle = (read('gentle') ?? String(matchMedia('(prefers-reduced-motion: reduce)').matches)) === 'true';
let sound = read('sound') === 'true';
let audio;
let run = createRun();
let playing = false;
let paused = false;
let action;
let cueEnd = 0;
let phase = '';
let previous = 0;
let lag = 0;
let tap = null;
let shownOffer = -1;
let shareAttempt = 0;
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

function clearInput() {
  action = undefined;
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

function startRun() {
  wakeAudio();
  save('tutorial', 'seen');
  run = createRun(Math.floor(Math.random() * 2 ** 32));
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

function queue(buttonAction) {
  if (!playing || paused || document.hidden) return;
  if (run.phase === 'loading') {
    if (buttonAction !== 'go' && (!currentOffer(run) || !['left', 'skip', 'right'].includes(buttonAction))) return;
  } else if (run.phase !== 'walking' || buttonAction !== 'dash' || warningFor(run)?.id !== 'lift' || run.dash) return;
  wakeAudio();
  action ??= buttonAction;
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
    const load = run.hands.left.length + run.hands.right.length;
    setText(nodes['trip-points'], `${load} delivered · +${run.lastPoints} pts · next boot coming up!`);
  } else if (phase === 'results') {
    if (run.score > best) {
      best = run.score;
      save('best', best);
    }
    const titles = {
      delivered: 'Three trips sorted!',
      dropped: 'Alamak, empty hands!',
      empty: 'Forgot the groceries!',
      timeout: 'Took too long, lah!',
    };
    setText(nodes['result-title'], titles[run.reason]);
    setText(nodes['result-detail'], `${run.score} pts · ${run.delivered} delivered · Casualties: ${casualtyText(run.losses)}.`);
    nodes.restart.focus({ preventScroll: true });
  }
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
  const walking = phase === 'walking';
  setText(nodes.trip, (run.trip + 1) + '/' + TRIPS.length);
  setText(nodes.best, best);
  setText(nodes.score, run.score);
  setText(nodes.clock, phase === 'loading' || walking ? secondsLeft(run) + 's' : '–');
  setText(nodes.location, location);
  nodes.route.value = run.distance / (TRIPS[run.trip].walkSeconds * HZ);
  setText(nodes['left-load'], left + ' kg');
  setText(nodes['right-load'], right + ' kg');
  nodes['left-risk'].hidden = crushIndex(run.hands.left) < 0;
  nodes['right-risk'].hidden = crushIndex(run.hands.right) < 0;
  const wobbling = Math.abs(run.tilt) >= STUMBLE_TILT;
  setText(nodes['meter-label'], walking ? (wobbling ? 'Stumbling' : 'Balance') : left + right + ' kg total');
  const walkHint = wobbling ? (run.tilt < 0 ? 'Lean right →' : '← Lean left') : run.grip ? 'Recovering grip' : balanceLabel(difference);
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
    const push = warning.direction < 0 ? 'Push left · Hold right →' : 'Push right · ← Hold left';
    const liftHint = run.dash === 'hit' ? 'You’re through!' : run.dash === 'early' ? 'Missed it. Next lift coming.' : dashReady ? 'DASH NOW!' : warning.hint;
    setText(nodes.hint, warning.id === 'lift' ? liftHint : warning.id === 'auntie' ? warning.hint : push);
    nodes.countdown.max = WARNING;
    nodes.countdown.value = warning.remaining;
  }
  const lean = currentLean();
  controls.left.classList.toggle('held', walking && lean === -1);
  controls.right.classList.toggle('held', walking && lean === 1);
  renderer.draw(run, location, warning, now, gentle);
}

function currentLean() {
  return [...held.values()].at(-1) ?? tap?.direction ?? 0;
}

function frame(now) {
  if (!paused && !document.hidden) {
    if (previous && playing && run.phase !== 'results') lag += Math.min(now - previous, 100);
    previous = now;
    while (lag >= frameMs && run.phase !== 'results') {
      const oldPhase = run.phase;
      run = step(run, { action, lean: currentLean() });
      action = undefined;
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
});

async function shareResult() {
  const label = shareText(run);
  const attempt = ++shareAttempt;
  try {
    if (navigator.share) {
      await navigator.share({ text: label });
      return;
    }
  } catch (error) {
    if (error.name === 'AbortError') return;
  }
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
    nodes['share-copy'].select();
  }
}

for (const button of loadButtons) button.addEventListener('click', () => queue(button.dataset.load));
nodes.go.addEventListener('click', () => queue('go'));
nodes.dash.addEventListener('click', () => queue('dash'));
nodes.resume.addEventListener('click', resumeRun);
nodes.start.addEventListener('click', startRun);
nodes.restart.addEventListener('click', startRun);
nodes.share.addEventListener('click', shareResult);
nodes.sound.setAttribute('aria-pressed', String(sound));
nodes.motion.setAttribute('aria-pressed', String(gentle));
nodes.sound.addEventListener('click', () => {
  sound = !sound;
  nodes.sound.setAttribute('aria-pressed', String(sound));
  save('sound', sound);
  if (sound) wakeAudio();
  else if (audio?.state === 'running') audio.suspend().catch(() => {});
});
nodes.motion.addEventListener('click', () => {
  gentle = !gentle;
  nodes.motion.setAttribute('aria-pressed', String(gentle));
  save('gentle', gentle);
  if (gentle) {
    for (const node of [nodes.cue.firstChild, nodes['item-icon']]) {
      for (const animation of node?.getAnimations() ?? []) animation.cancel();
    }
  }
});
if (read('tutorial')) {
  nodes.tutorial.hidden = true;
  setText(nodes['welcome-title'], 'All the groceries. One trip.');
}
requestAnimationFrame(frame);
