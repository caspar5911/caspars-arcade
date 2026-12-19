import { autopilot, createRun, drop, FLOOR, obstacleAt, PIGEON_X, PILOT_TICKS, RADIUS, RESTART_DELAY, step, tap, TICK } from './engine.mjs';
import { createRenderer, REACTION_TIME } from './render.mjs';
import * as sound from './sound.mjs';
import * as lb from './leaderboard.mjs';

const $ = id => document.getElementById(id);
const board = $('board');
const score = $('score');
const streak = $('streak');
const wanted = $('wanted');
const belly = $('belly');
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
const saveForm = $('save');
const nameInput = $('name');
const saveButton = $('saveButton');
const saveNote = $('saveNote');
const boardPanel = $('leaderboard');
const boardList = $('boardList');
const boardNote = $('boardNote');
const showBoardButton = $('showBoard');
const refreshBoardButton = $('refreshBoard');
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
  slipper: 'KENA! Caught by a flying slipper.',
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
const debugSeed = seed !== null && /^-?\d+$/.test(seed);
const run = createRun(debugSeed ? Number(seed) : Math.floor(Math.random() * 2 ** 32));
let best = storedBest();
let savedBest = best;
let bestAtStart = best;
let muted = read('shoo-muted') === 'true';
let shownScore = -1;
let shownBest = -1;
let shownStreak = -1;
let shownHeat = -1;
let shownWeight = -1;
let previousY = run.y;
let previousDistance = run.distance;
let previousFrame;
let availableTime = 0;
let raf = 0;
let nextTicket = null;
let fetchingTicket = false;
let ticketRetry;
let currentTicket = null;
let ticks = 0;
let taps = [];
let drops = [];
let queuedDrops = 0;
let swipe = null;
let finishedRun = null;
let toSave = null;
let retryTimer;
const saving = new Set();
let boardData = null;
let boardTab = 'week';
let boardRequest = 0;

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
  if (run.heat !== shownHeat) {
    shownHeat = run.heat;
    wanted.hidden = shownHeat === 0;
    wanted.textContent = shownHeat === 3 ? 'WANTED ×3' : 'WANTED ×2';
  }
  if (run.weight !== shownWeight) {
    shownWeight = run.weight;
    belly.value = shownWeight;
  }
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
  resultStats.textContent = `${run.nearMisses} close calls · Best fries streak ${run.longestStreak} · ${run.heists} heists · ${run.presents} presents`;
  title.hidden = true;
  status.hidden = true;
  $('dropHint').hidden = true;
  quip.textContent = QUIPS[run.cause];
  play.setAttribute('aria-describedby', 'quip');
  play.textContent = 'Again';
  overlay.hidden = false;
  offerSave();
}

function takeInput() {
  if (frozen || document.hidden) return;
  sound.unlock();
  const starting = run.phase !== 'playing';
  if (!tap(run)) return;
  if (starting) {
    currentTicket = nextTicket;
    nextTicket = null;
    if (currentTicket) run.seed = currentTicket.seed;
    ticks = 0;
    taps = [];
    drops = [];
    queuedDrops = 0;
    swipe = null;
    finishedRun = null;
    toSave = null;
    clearTimeout(retryTimer);
    saveForm.hidden = true;
    boardPanel.hidden = true;
    resetBoardRequest();
    showNote('');
    refillTicket();
    bestAtStart = best;
    renderer.clear();
    score.classList.remove('bump-a', 'bump-b');
    previousY = run.y;
    previousDistance = run.distance;
    previousFrame = undefined;
    availableTime = 0;
    overlay.hidden = true;
    updateHUD();
  } else if (currentTicket) {
    taps.push(ticks);
  }
  renderer.emit('flap', run.distance + PIGEON_X - 19, run.y + 5, run.time);
  sound.play('flap');
}

function impact() {
  const effect = run.cause === 'lamp' || run.cause === 'sign' ? 'bonk' : run.cause;
  if (effect === 'broom' || effect === 'fan' || effect === 'bonk' || effect === 'floor' || effect === 'slipper') {
    renderer.emit(effect, run.distance + PIGEON_X, run.y, run.time);
  }
}

function tick() {
  previousY = run.y;
  previousDistance = run.distance;
  const wasPlaying = run.phase === 'playing';
  const wasRush = run.rush;
  const previousScore = run.score;
  const previousThrows = run.throws;
  // Flaps stay immediate. Defer presents to the tick so any flaps at that tick apply first.
  for (; queuedDrops > 0; queuedDrops--) {
    if (!drop(run)) break;
    if (currentTicket) drops.push(ticks);
    sound.play('drop');
  }
  queuedDrops = 0;
  step(run);
  if (run.throws !== previousThrows) sound.play('throw');
  if (wasPlaying && currentTicket) ticks++;
  if (run.rush && !wasRush) sound.play('rush');
  const milestone = Math.floor(run.score / MILESTONE_STEP);
  if (milestone > Math.floor(previousScore / MILESTONE_STEP)) {
    renderer.celebrate(MILESTONES[(milestone - 1) % MILESTONES.length], run.time);
    sound.play('milestone');
  }
  if (run.pickups.some(item => item.points > 0)) {
    const alternate = score.classList.contains('bump-a');
    score.classList.toggle('bump-a', !alternate);
    score.classList.toggle('bump-b', alternate);
  }
  if (run.score > best) best = run.score;
  for (const item of run.pickups) {
    renderer.emit(item.type, item.x, item.y, run.time, item);
    sound.play(item.type);
  }
  if (wasPlaying && run.phase === 'dead') {
    if (currentTicket && run.score > 0) {
      finishedRun = { ticket: currentTicket.ticket, seed: run.seed, taps, drops, score: run.score };
      lb.keepPending(finishedRun);
    }
    currentTicket = null;
    rememberBest();
    impact();
    sound.play(run.cause === 'broom' || run.cause === 'slipper' ? run.cause : 'crash');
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

async function refillTicket() {
  if (nextTicket || fetchingTicket || !lb.available()) return;
  clearTimeout(ticketRetry);
  fetchingTicket = true;
  nextTicket = await lb.ticket();
  fetchingTicket = false;
  if (!nextTicket) {
    ticketRetry = setTimeout(refillTicket, 8000);
  } else if (showBoardButton.hidden) {
    showBoardButton.hidden = false;
    if (!overlay.hidden) offerSave();
  }
}

function showNote(message, bad = false) {
  saveNote.textContent = message;
  saveNote.dataset.bad = String(bad);
}

function offerSave() {
  if (showBoardButton.hidden) return;
  const waiting = lb.pending();
  toSave = waiting && (!finishedRun || waiting.score > finishedRun.score) ? waiting : finishedRun;
  if (!toSave) {
    if (run.phase === 'dead' && run.score > 0) showNote("This run started without a leaderboard ticket and can't be saved.");
    return;
  }
  saveForm.hidden = false;
  saveButton.disabled = saving.has(toSave.ticket);
  saveButton.textContent = 'Save';
  nameInput.value = lb.savedName();
  if (saveButton.disabled) showNote('Saving…');
  else if (toSave !== finishedRun) showNote(`You have an unsaved score of ${toSave.score} from earlier. Save it now?`);
}

async function saveNow(byItself = false) {
  const entry = toSave;
  if (!entry || saving.has(entry.ticket)) return;
  const name = nameInput.value.trim();
  if (name.length < 2 || name.length > 16) {
    if (!byItself) {
      showNote('Type a name (2 to 16 characters).', true);
      nameInput.focus();
    }
    return;
  }
  clearTimeout(retryTimer);
  lb.rememberName(name);
  saving.add(entry.ticket);
  saveButton.disabled = true;
  showNote(byItself ? 'Trying again…' : 'Saving…');
  const stillShowing = () => !overlay.hidden && toSave?.ticket === entry.ticket;
  try {
    let data;
    try {
      data = await lb.save({ ...entry, name });
    } catch (error) {
      // The server may have saved the score before the connection dropped.
      if (!/already saved/i.test(error.message)) throw error;
      data = { ...(await lb.top(name)), saved: true, name };
    }
    if (!data?.saved) {
      const error = new Error("Couldn't confirm that the score was saved.");
      error.offline = true;
      throw error;
    }
    lb.clearPending(entry);
    if (lb.savedName() === name) lb.rememberName(data.name ?? name);
    if (!stillShowing()) return;
    resetBoardRequest();
    toSave = null;
    saveForm.hidden = true;
    const mine = (data.week ?? []).find(row => row.you);
    showNote(mine ? `Saved! You're #${mine.place} this week.` : 'Saved!');
    showBoard(data, 'week');
  } catch (error) {
    if (!error.offline && !/name/i.test(error.message)) lb.clearPending(entry);
    if (!stillShowing()) return;
    saveButton.disabled = false;
    if (error.offline) {
      saveButton.textContent = 'Try again';
      showNote("Your score is waiting to be saved. Tap Try again or wait for an automatic retry.", true);
      retryTimer = setTimeout(() => {
        if (stillShowing()) saveNow(true);
      }, 20000);
    } else {
      if (!/name/i.test(error.message)) {
        toSave = null;
        saveForm.hidden = true;
      }
      showNote(error.message, true);
    }
  } finally {
    saving.delete(entry.ticket);
  }
}

function showBoard(data, tab = boardTab) {
  boardData = data;
  boardTab = tab;
  boardPanel.hidden = false;
  boardNote.textContent = '';
  for (const button of boardPanel.querySelectorAll('[data-tab]')) {
    button.setAttribute('aria-pressed', String(button.dataset.tab === tab));
  }
  const rows = data[tab] ?? [];
  boardList.replaceChildren();
  if (!rows.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = tab === 'week' ? 'No one yet this week. Be the first!' : 'No scores yet. Be the first!';
    boardList.append(li);
  }
  for (const row of rows) {
    const li = document.createElement('li');
    if (row.you) li.dataset.you = 'true';
    for (const [className, value] of [['place', row.place + '.'], ['who', row.name], ['points', row.score]]) {
      const span = document.createElement('span');
      span.className = className;
      span.textContent = value;
      li.append(span);
    }
    boardList.append(li);
  }
}

function resetBoardRequest() {
  boardRequest++;
  showBoardButton.disabled = false;
  refreshBoardButton.disabled = false;
}

async function loadBoard() {
  const request = ++boardRequest;
  showBoardButton.disabled = true;
  refreshBoardButton.disabled = true;
  boardNote.textContent = '';
  try {
    const data = await lb.top(lb.savedName());
    if (request === boardRequest) showBoard(data);
  } catch (error) {
    if (request !== boardRequest) return;
    boardNote.textContent = error.offline ? "Can't reach the leaderboard. Tap Refresh to try again." : error.message;
    boardPanel.hidden = false;
  } finally {
    if (request === boardRequest) resetBoardRequest();
  }
}

saveForm.addEventListener('submit', event => {
  event.preventDefault();
  saveNow();
});
for (const button of boardPanel.querySelectorAll('[data-tab]')) {
  button.addEventListener('click', () => boardData && showBoard(boardData, button.dataset.tab));
}
showBoardButton.addEventListener('click', loadBoard);
refreshBoardButton.addEventListener('click', loadBoard);

async function connectLeaderboard() {
  if (lb.available() || await lb.connect()) refillTicket();
}

const controls = 'a, button, #save, #leaderboard';
function queueDrop() {
  if (frozen || document.hidden || run.phase !== 'playing' || run.weight < queuedDrops + 1) return;
  sound.unlock();
  queuedDrops++;
  scheduleFrame();
}

document.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.target.closest(controls)) return;
  if (event.pointerType === 'mouse' && event.button === 2) {
    event.preventDefault();
    queueDrop();
    return;
  }
  if (event.button !== 0) return;
  event.preventDefault();
  takeInput();
  if (event.pointerType === 'touch' && run.phase === 'playing') {
    swipe = { id: event.pointerId, y: event.clientY, time: event.timeStamp };
  }
  scheduleFrame();
});
document.addEventListener('contextmenu', event => {
  if (!event.target.closest(controls)) event.preventDefault();
});
document.addEventListener('pointermove', event => {
  if (swipe?.id !== event.pointerId) return;
  if (event.timeStamp - swipe.time > 250) swipe = null;
  else if (event.clientY - swipe.y >= 30) {
    swipe = null;
    queueDrop();
  }
});
for (const type of ['pointerup', 'pointercancel']) {
  document.addEventListener(type, event => { if (swipe?.id === event.pointerId) swipe = null; });
}
for (const type of ['pointerup', 'touchend', 'click', 'keydown']) {
  window.addEventListener(type, () => { if (!frozen) sound.unlock(); }, { capture: true, passive: true });
}
play.addEventListener('click', () => {
  takeInput();
  scheduleFrame();
});
window.addEventListener('keydown', event => {
  const present = event.code === 'ArrowDown' || event.code === 'KeyS';
  if ((!present && event.code !== 'Space' && event.code !== 'ArrowUp') || event.target.closest(controls) ||
      event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  if (event.repeat) return;
  if (present) queueDrop();
  else takeInput();
  scheduleFrame();
});
soundButton.addEventListener('click', () => {
  muted = !muted;
  save('shoo-muted', muted);
  syncSound();
  sound.unlock();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    swipe = null;
    rememberBest();
  }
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

if (!frozen && !debugSeed) {
  connectLeaderboard();
  window.addEventListener('online', connectLeaderboard);
}
