import { autopilot, createRun, drop, FLOOR, heistPoints, MAX_REPLAY_TICKS, nextDishWithin, nextHeistMultiplier, obstacleAt, obstacleEdge, PIGEON_X, PILOT_TICKS, RADIUS, RESTART_DELAY, RUSH_DURATION, rushCountdown, rushRemaining, SLIPPER_CHIRP_TIME, step, stepReplay, tap, TICK, WIDTH, launch } from './engine.mjs';
import { createRenderer, slipperThreat } from './render.mjs';
import { createDemo, dropLesson } from './tutorial.mjs';
import * as sound from './sound.mjs';
import * as lb from './leaderboard.mjs';
import { dailyGhost, rememberGhost, validateReplay } from './ghost.mjs';
import { activeMissions, completeMissions, cosmetics, loadProgress, missionProgress, saveProgress, unlocked } from './missions.mjs';

const $ = id => document.getElementById(id);
const board = $('board');
const score = $('score');
const streak = $('streak');
const wanted = $('wanted');
const wantedLabel = $('wantedLabel');
const wantedBar = $('wantedBar');
const WANTED_LABELS = ['', '', 'WANTED ×2', 'WANTED ×3'];
const prankKey = 'shoo-drop-head-done';
// The old shoo-drop-lesson only recorded seeing the tip.
const dropLessonKey = 'shoo-dropped-present';
const demoOffersKey = 'shoo-drop-demo-offers';
const blockLessonKey = 'shoo-drop-slipper-done';
const tableLessonKey = 'shoo-table-lesson';
const stealLessonKey = 'shoo-steal-lesson';
const shieldLessonKey = 'shoo-shield-lesson';
const tipsKey = 'shoo-tips-seen';
const flightsKey = 'shoo-flights';
const courseKey = 'shoo-course'; // (today's course seed from the last ticket, so offline flights fly it too)
const belly = $('belly');
const bellyStops = belly.querySelectorAll('stop');
const flightStatus = belly.parentElement;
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
const dailyStatus = $('dailyStatus');
const localOnly = $('localOnly');
const flightNote = $('flightNote');
const dropButton = $('dropButton');
const dropCount = $('dropCount');
const hud = $('hud');
const dropPlacement = $('dropPlacement');
const moveDrop = $('moveDrop');
const dropDone = $('dropDone');
const lessonPanel = $('dropLesson');
const watchHow = $('watchHow');
const demo = createDemo($('demoCanvas'), $('demoCaption'), $('demoToggle'));
const bellyMultiplier = $('bellyMultiplier');
const shieldIcon = $('shieldIcon');
const share = $('share');
const chase = $('chase');
const target = $('target');
const rushBanner = $('rushBanner');
const rushLabel = $('rushLabel');
const rushBar = $('rushBar');
const progress = loadProgress();
const formatScore = new Intl.NumberFormat('en-SG');
const soundButton = $('sound');
const pauseButton = $('pause');
const fullscreenButton = $('fullscreen');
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
const settingsPanel = $('settings');
// New players see how to play until they have flown a few times; it stays one tap away after that.
$('howto').open = Math.max(0, Math.trunc(Number(read('shoo-flights'))) || 0) < 3;
const settingsKey = 'shoo-settings';
const STREAK_LABELS = ['', '', 'x2', 'x3'];
const BELLY_OFFSETS = Array.from({ length: 11 }, (_, half) => `${100 - half * 10}%`);
const RUSH_LABELS = ['', 'LUNCH RUSH IN 1', 'LUNCH RUSH IN 2', 'LUNCH RUSH IN 3'];
const renderer = createRenderer(board);

const MILESTONE_STEP = 100;
const MILESTONES = ['Steady lah!', 'Power!', 'Wah, not bad!', 'Siao liao!', 'Pigeon king!'];
const QUIPS = {
  broom: ['Aunty says this table is reserved.', 'Aunty swept the floor with you.', 'Broom service!'],
  fan: ['That fan had a bone to pick.', 'Wrong kind of fan club.', 'One pigeon, extra spin.'],
  lamp: ['Bright idea. Poor landing.', 'Lights out, birdie.', 'A very short light show.'],
  sign: ['Today’s special is pigeon.', 'Should have read the sign.', 'Free delivery to the signboard.'],
  table: ['Table for one?', 'You forgot to book a table.', 'Dining in, head first.'],
  tray: ['Please return your pigeon.', 'A full tray and an empty belly.', 'Tray return is for trays, leh.'],
  slipper: ['KENA! Caught by a flying slipper.', 'Aunty never misses twice.', 'Special delivery from the footwear department.'],
  floor: ['Found the crumbs the hard way.', 'Five-second rule, can?', 'The floor ate first.'],
};
const TIPS = [
  'Swoop just above the first plate to steal the wing.',
  'Food makes you heavier but worth more. Drop presents to fly lighter.',
];
// Advice for the first few crashes, by what the pigeon hit.
const HIGH_CAUSES = new Set(['lamp', 'fan', 'sign']);
const CAUSE_TIPS = {
  high: 'Let the pigeon fall a little between flaps. Don’t flap too fast!',
  low: 'Flap a bit sooner. Keep the pigeon off the floor!',
  slipper: 'Slipper coming? Watch the orange arrows. Flap over it, or drop a present on it to block it!',
};
const causeTip = cause => CAUSE_TIPS[cause === 'slipper' ? 'slipper' : HIGH_CAUSES.has(cause) ? 'high' : 'low'];
const CAUSE_TIP_FLIGHTS = 10;
const OPENING_TIP_FLIGHTS = 3;
const OPENING_TIP = 'Let it fall between flaps';
const FULL_BELLY_TIP = 'FULL BELLY ×2.25! Drop a present to fly lighter';
function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function save(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Storage can be unavailable. */ }
}

const query = new URLSearchParams(location.search);
const fps = $('fps');
const frameTimes = query.get('fps') === '1' ? new Float64Array(120) : null;
let frameSample = 0;
let sampleCount = 0;
let sampleTotal = 0;
let lastFpsUpdate = -Infinity;
if (frameTimes) fps.hidden = false;

const settings = { reduceMotion: null, vibration: true, largeText: false, music: true, ghost: true };
const fraction = value => Math.max(0, Math.min(1, value));
let legacyDrop;
try {
  const stored = JSON.parse(read(settingsKey));
  for (const name of Object.keys(settings)) {
    if (typeof stored?.[name] === 'boolean') settings[name] = stored[name];
  }
  if (stored && Object.hasOwn(stored, 'dropPos')) {
    const { x, y } = stored.dropPos ?? {};
    if (Number.isFinite(x) && Number.isFinite(y)) settings.dropPos = { x: fraction(x), y: fraction(y) };
  } else if (stored && (Object.hasOwn(stored, 'dropSide') || Object.hasOwn(stored, 'dropHeight'))) {
    legacyDrop = {
      side: stored.dropSide === 'right' ? 'right' : 'left',
      height: ['middle', 'high'].includes(stored.dropHeight) ? stored.dropHeight : 'low',
    };
  }
} catch { /* Use defaults if the saved settings are invalid. */ }
let placingDrop = false;
let draftDrop;
let dropDrag;
let reducedMotion;
let statusTop = 0;
let statusBottom = 0;
let nearPigeon = false;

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
let shownWanted = -1;
const learned = {
  dropped: read(dropLessonKey) === 'true',
  // Honour successful hits from before the interactive lessons, too.
  blocked: read(blockLessonKey) === 'true' || read('shoo-blocked-slipper') === 'true',
  landed: read(prankKey) === 'true' || read('shoo-landed-present') === 'true',
};
let lesson = null;
let interactiveLessons = false;
const waitingForDrop = () => Boolean(lesson?.target);
let bellyTime = 0;
let sawBelly = false;
let lessonBottom = 0;
let lessonLimit = 0;
let demoOffers = Math.max(0, Math.trunc(Number(read(demoOffersKey))) || 0);
let taughtTable = read(tableLessonKey) === 'true';
let taughtSteal = read(stealLessonKey) === 'true';
let taughtShield = read(shieldLessonKey) === 'true';
let tipsSeen = Math.min(TIPS.length, Math.max(0, Math.trunc(Number(read(tipsKey))) || 0));
let fullBellyUntil = 0;
let fullBellyShown = false;
let warnedSlipper = 0;
let shownDropCharges = -1;
let flights = Math.max(0, Math.trunc(Number(read(flightsKey))) || 0);
let touchFlight = matchMedia('(pointer: coarse)').matches;
let paused = false;
let resumeTimer = 0; // (after a pause: a 3-2-1 countdown, then the flight continues)
let resumeAt = 0;
const RESUME_COUNTDOWN = 3000;
let shownWeight = -1;
let previousY = run.y;
let previousDistance = run.distance;
let previousFrame;
let availableTime = 0;
let raf = 0;
const tickets = { endless: [], daily: [] };
const fetchingTickets = new Set();
const ticketRetries = {};
const ticketFailures = {}; // (failed fetches in a row per mode: each waits twice as long, up to 5 minutes)
let connecting = false;
let dailyRollover;
let mode = 'endless';
let dailyDay;
let ghost;
let ghostY;
let ghostScore;
let flightStats;
let countdown = 0;
let weeklyRank;
let currentTicket = null;
let ticks = 0;
let taps = [];
let drops = [];
let queuedDrops = 0;
let finishedRun = null;
let toSave = null;
let retryTimer;
const saving = new Set();
let boardData = null;
let boardTab = 'week';
let boardRequest = 0;
let boardSequence = 0;
let cachedSequence = 0;
let hudBoard;
let hudTab;
let hudFlight;
let hudWarning = -1;
let hudRemaining = -1;
let hudShort = 0;
let hudCutoff = 0;
let hudNext;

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
  }
  // Only promise a bigger steal when another dish can still be reached before the chase ends.
  if (shownHeat) setHUDText(wantedLabel, nextDishWithin(run, run.wanted) ? WANTED_LABELS[nextHeistMultiplier(run)] : 'WANTED');
  if (run.wanted !== shownWanted) {
    shownWanted = run.wanted;
    wantedBar.value = shownWanted ? shownWanted / run.wantedDuration : 0;
  }
  if (run.weight !== shownWeight) {
    shownWeight = run.weight;
    belly.classList.toggle('present-ready', shownWeight >= 1);
    for (let i = 0; i < bellyStops.length; i++) bellyStops[i].setAttribute('offset', BELLY_OFFSETS[shownWeight * 2]);
    belly.setAttribute('aria-valuenow', String(shownWeight));
    bellyMultiplier.hidden = shownWeight === 0;
    bellyMultiplier.textContent = `×${+(1 + .25 * shownWeight).toFixed(2)}`;
  }
  const scoreChanged = run.score !== shownScore;
  if (scoreChanged) {
    shownScore = run.score;
    score.textContent = shownScore;
  }
  const flying = run.phase === 'playing';
  const hideShield = !flying || !run.shield;
  if (shieldIcon.hidden !== hideShield) shieldIcon.hidden = hideShield;
  const showDrop = flying && (touchFlight || waitingForDrop());
  const dropCharges = showDrop ? Math.floor(run.weight) : -1; // (fries add half a present; -1: no button)
  if (dropCharges !== shownDropCharges) {
    shownDropCharges = dropCharges;
    // With nothing to drop the button stays put, greyed out, so its spot never turns into a flap.
    dropButton.hidden = !showDrop;
    dropButton.classList.toggle('empty', dropCharges === 0);
    dropButton.setAttribute('aria-disabled', String(dropCharges === 0));
    dropCount.textContent = Math.max(0, dropCharges);
  }
  const hideStreak = run.streak === 1;
  if (streak.hidden !== hideStreak) streak.hidden = hideStreak;
  if (run.streak !== shownStreak) {
    shownStreak = run.streak;
    streak.dataset.level = shownStreak;
    streak.textContent = STREAK_LABELS[shownStreak];
  }
  const tab = mode === 'daily' ? 'daily' : boardTab === 'all' ? 'all' : 'week';
  const board = tab === 'daily' && boardData?.day !== dailyDay ? null : boardData;
  if (scoreChanged || board !== hudBoard || tab !== hudTab || flying !== hudFlight) {
    const remainingBest = bestAtStart + 1 - run.score;
    const short = flying && bestAtStart > 0 && remainingBest > 0 && run.score >= bestAtStart * .75 ? remainingBest : 0;
    if (short !== hudShort) {
      setHUDText(chase, short ? `${formatScore.format(short)} to beat BEST` : '');
      hudShort = short;
    }
    const threshold = board?.cutoff?.[tab] ?? 0;
    const cutoff = flying && threshold > run.score ? threshold : 0;
    const rows = board?.[tab];
    let next;
    if (flying && !cutoff && rows) {
      for (let i = rows.length - 1; i >= 0; i--) {
        if (rows[i].score <= run.score) continue;
        next = rows[i];
        break;
      }
    }
    if (cutoff !== hudCutoff || next !== hudNext) {
      setHUDText(target, cutoff ? `Top 10: ${formatScore.format(cutoff)}` :
        next ? `Next: ${next.name} ${formatScore.format(next.score)}` : '');
      hudCutoff = cutoff;
      hudNext = next;
    }
    hudBoard = board;
    hudTab = tab;
    hudFlight = flying;
  }
  const remaining = flying ? rushRemaining(run.time) : 0;
  const warning = flying ? rushCountdown(run.time) : 0;
  if (warning !== hudWarning || Boolean(remaining) !== Boolean(hudRemaining)) {
    rushBanner.hidden = !remaining && !warning;
    rushLabel.textContent = remaining ? 'DOUBLE FRIES!' : RUSH_LABELS[warning];
    rushBar.hidden = !remaining;
    hudWarning = warning;
  }
  if (remaining && remaining !== hudRemaining) rushBar.value = remaining / RUSH_DURATION;
  hudRemaining = remaining;
  if (best !== shownBest) {
    shownBest = best;
    bestScore.textContent = shownBest;
  }
}

function setHUDText(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

function updateFlightNote() {
  const playing = run.phase === 'playing';
  const active = paused ? null : lesson;
  const kind = active?.kind ?? '';
  if (lessonPanel.dataset.kind !== kind) {
    lessonPanel.dataset.kind = kind;
    lessonPanel.hidden = !active;
    setHUDText($('dropCaption'), active?.caption ?? '');
    dropButton.classList.toggle('teaching', !!active);
    dropButton.classList.remove('clear-target');
    lessonPanel.classList.toggle('interactive', waitingForDrop());
    lessonPanel.classList.toggle('below', waitingForDrop() && Math.min(run.y, lesson.target.y) < 155);
    if (waitingForDrop()) dropButton.focus({ preventScroll: true });
    else if (document.activeElement === dropButton) dropButton.blur();
  }
  if (active && $('dropKeys').hidden !== touchFlight) $('dropKeys').hidden = touchFlight;
  const message = active ? '' : paused ? (resumeTimer ? `Get ready… ${Math.max(1, Math.ceil((resumeAt - performance.now()) / 1000))}` : 'Tap to continue') :
    playing && run.time < fullBellyUntil ? FULL_BELLY_TIP :
    playing && flights <= OPENING_TIP_FLIGHTS && run.time >= 1 && run.time < 2.5 ? OPENING_TIP : '';
  setHUDText(flightNote, message);
  if (flightNote.hidden !== !message) flightNote.hidden = !message;
  if (flightNote.dataset.paused !== String(paused)) flightNote.dataset.paused = String(paused);
  const hidePause = !playing || paused || waitingForDrop();
  if (pauseButton.hidden !== hidePause) pauseButton.hidden = hidePause;
}

function showProgress() {
  const list = $('missionList');
  list.replaceChildren();
  for (const { label } of activeMissions(progress)) {
    const row = document.createElement('li');
    row.textContent = label;
    list.append(row);
  }
  for (const select of $('cosmetics').querySelectorAll('select')) {
    const category = select.name;
    select.replaceChildren(...unlocked(progress, category).map(value => new Option(cosmetics[category][value], value)));
    select.value = progress.selected[category];
  }
}

function showResults() {
  overlay.dataset.result = '';
  result.hidden = false;
  watchHow.hidden = !sawBelly || demoOffers >= 3;
  if (!watchHow.hidden) save(demoOffersKey, ++demoOffers);
  badge.hidden = run.score <= bestAtStart;
  resultScore.textContent = run.score;
  resultBest.textContent = best;
  const short = bestAtStart + 1 - run.score;
  $('shortNote').textContent = short > 0 && run.score >= bestAtStart * .85 ? `Just ${formatScore.format(short)} short!` : '';
  share.hidden = !dailyDay;
  $('shareNote').textContent = '';
  showProgress();
  $('unlocks').textContent = flightStats.rewards.length ? `Unlocked ${flightStats.rewards.join(', ')}!` : '';
  $('missionProgress').textContent = missionProgress(progress, run, flightStats);
  resultStats.textContent = `${run.nearMisses} close calls · Best fries streak ${run.longestStreak} · ${run.heists} heists · ${run.presentsLanded} presents landed${run.shieldSaves ? ` · ${run.shieldSaves} shield save${run.shieldSaves === 1 ? "" : "s"}` : ""}`;
  title.hidden = true;
  status.hidden = true;
  const quips = QUIPS[run.cause];
  quip.textContent = quips[Math.floor(Math.random() * quips.length)];
  let tip = '';
  if (run.cause !== 'slipper' && flights > OPENING_TIP_FLIGHTS && tipsSeen < TIPS.length) {
    tip = TIPS[tipsSeen];
    save(tipsKey, ++tipsSeen);
  } else if (run.cause === 'slipper' || flights <= CAUSE_TIP_FLIGHTS) tip = causeTip(run.cause);
  $('resultTip').textContent = tip;
  play.setAttribute('aria-describedby', 'quip');
  play.textContent = 'Again';
  overlay.hidden = false;
  offerSave();
}

function takeInput(requestedMode = mode) {
  if (placingDrop || frozen || waitingForDrop() || document.hidden) return;
  sound.unlock();
  const starting = run.phase !== 'playing';
  if (starting && run.phase === 'dead' && run.deadFor < RESTART_DELAY) return;
  if (starting && requestedMode === 'daily') {
    discardOldDailyTickets();
    if (!tickets.daily.length) {
      if (lb.available()) refillTickets('daily');
      else connectLeaderboard();
      updateDailyStatus();
      return;
    }
  }
  if (paused && run.phase === 'playing') {
    if (!resumeTimer) startResume();
    return;
  }
  if (!(starting ? launch(run) : tap(run))) return; // (engine 8: the starting tap only launches; no flap)
  paused = false;
  if (starting) {
    mode = requestedMode;
    currentTicket = tickets[mode].shift() ?? null;
    dailyDay = currentTicket?.day;
    localOnly.hidden = Boolean(currentTicket);
    lesson = null;
    bellyTime = 0;
    sawBelly = false;
    watchHow.hidden = true;
    fullBellyUntil = 0;
    fullBellyShown = false;
    warnedSlipper = 0;
    if (!fastForward) save(flightsKey, ++flights);
    ghost = dailyDay && settings.ghost ? dailyGhost(dailyDay, currentTicket.seed) : null; // (Settings → Show ghost)
    // (Lessons freeze even with a ghost: every flight is on today's course, so a ghost is there from the second flight.)
    interactiveLessons = !frozen && !debugSeed && !frameTimes && !query.has('debug');
    ghostY = ghost?.run.y;
    ghostScore = ghost?.finalScore;
    countdown = 0;
    flightStats = { rewards: [], survivedRush: false, hitAunty: false, daily: Boolean(dailyDay) }; // (today's course)
    if (currentTicket) run.seed = currentTicket.seed;
    else if (!debugSeed) {
      let course = null;
      try { course = JSON.parse(read(courseKey)); } catch { /* No saved course. */ }
      if (course?.day === lb.singaporeDay() && Number.isInteger(course.seed) && course.seed >= 0 && course.seed <= 0xffffffff) {
        run.seed = course.seed;
      }
    }
    ticks = 0;
    taps = [];
    drops = [];
    queuedDrops = 0;
    finishedRun = null;
    toSave = null;
    clearTimeout(retryTimer);
    saveForm.hidden = true;
    boardPanel.hidden = true;
    resetBoardRequest();
    showNote('');
    refillTickets(mode);
    bestAtStart = best;
    renderer.clear();
    score.classList.remove('bump-a', 'bump-b');
    shownStreak = -1;
    previousY = run.y;
    previousDistance = run.distance;
    previousFrame = undefined;
    availableTime = 0;
    overlay.hidden = true;
    updateHUD();
    // Every flight starts with a 3-2-1, then the pigeon glides off; the first flap is the next tap.
    if (!fastForward && !frozen && query.get('countdown') !== '0') { // (?countdown=0: tests and debugging)
      paused = true;
      startResume();
      draw(); // (show the new flight's starting line during the count, not the last flight's crash)
    }
  } else if (currentTicket) {
    taps.push(ticks);
  }
  updateFlightNote();
  if (starting) return;
  renderer.emit('flap', run.distance + PIGEON_X - 19, run.y + 5, run.time);
  sound.play('flap');
}

function impact() {
  const effect = run.cause === 'lamp' || run.cause === 'sign' ? 'bonk' : run.cause;
  if (effect === 'broom' || effect === 'fan' || effect === 'bonk' || effect === 'floor' || effect === 'slipper') {
    renderer.emit(effect, run.distance + PIGEON_X, run.y, run.time);
  }
}

function settleCrash(flight, stats) {
  const checked = validateReplay(flight);
  if (!checked) return;
  if (flight.day) rememberGhost(flight.day, checked);
  if (flight.score <= 0 || flight.score !== checked.score) return;
  lb.keepPending(checked);
  if (flightStats !== stats) return;
  finishedRun = checked;
  if (!overlay.hidden && !saving.has(toSave?.ticket)) offerSave();
}

function tick() {
  previousY = run.y;
  previousDistance = run.distance;
  const wasPlaying = run.phase === 'playing';
  const wasRush = run.rush;
  const previousScore = run.score;
  const previousThrower = run.thrower;
  const previousThrows = run.throws;
  // Flaps stay immediate. Defer presents to the tick so any flaps at that tick apply first.
  for (; queuedDrops > 0; queuedDrops--) {
    if (!drop(run)) {
      if (wasPlaying) {
        renderer.emit('emptyBelly', run.distance + PIGEON_X, run.y, run.time);
        sound.play('emptyBelly');
      }
      break;
    }
    if (waitingForDrop()) {
      // Don't ask for a second present while the guided one is still falling.
      if (lesson.kind === 'slipper') learned.blocking = run.blobs.at(-1);
      else learned.landing = run.blobs.at(-1);
    }
    if (!learned.dropped) {
      learned.dropped = true;
      save(dropLessonKey, 'true');
    }
    if (currentTicket) drops.push(ticks);
    sound.play('drop');
  }
  queuedDrops = 0;
  step(run);
  if (wasPlaying && ghost) {
    ghostY = ghost.run.y;
    if (!stepReplay(ghost) || ghost.run.phase === 'dead') ghost = null;
  }
  const beatGhost = wasPlaying && ghostScore !== undefined && run.score > ghostScore;
  if (beatGhost) {
    renderer.emit('ghostBeaten', run.distance + PIGEON_X, run.y, run.time);
    ghostScore = undefined;
  }
  if (run.phase === 'playing') {
    const worldX = run.distance + PIGEON_X;
    const before = previousDistance + PIGEON_X;
    const gate = obstacleAt(run.seed, run.gateIndex);
    if (!taughtTable && run.gateIndex <= 2) {
      const table = obstacleAt(run.seed, 2);
      if (table.x - run.distance <= WIDTH - 26) {
        const food = table.items.find(item => item.type === 'wing');
        if (food) renderer.emit('lesson', WIDTH - 98, food.y, run.time, `Swoop for +${heistPoints(run, food.type)}!`);
        taughtTable = true;
        save(tableLessonKey, 'true');
      }
    }
    if (!lesson && !taughtShield) {
      for (let i = run.gateIndex; ; i++) {
        const visible = i === run.gateIndex ? gate : obstacleAt(run.seed, i);
        if (visible.x - run.distance > WIDTH + 12) break;
        if (!visible.items.some(item => item.type === 'shield' && !run.collected.has(item.key))) continue;
        renderer.emit('lesson', WIDTH / 2, 270, run.time, 'Grab the helmet: it saves you once!');
        taughtShield = true;
        save(shieldLessonKey, 'true');
        break;
      }
    }
    if (gate.pattern && before < gate.x && worldX >= gate.x) {
      if (gate.pattern === 'broom brigade') {
        renderer.emit('oi', gate.x, obstacleEdge(gate.bottom, run.time) - 3, run.time);
        sound.play('oi');
      } else if (gate.pattern === 'fan alley') {
        renderer.emit('fanFeathers', worldX - 14, run.y, run.time);
        sound.play('fanFeathers');
      } else if (gate.pattern === 'lamp staircase') {
        sound.play('lampStep', gate.patternStep);
      }
    }
  }
  const warning = run.phase === 'playing' ? rushCountdown(run.time) : 0;
  if (warning && warning !== countdown) sound.play('bell');
  countdown = warning;
  if (run.phase === 'playing' && run.thrower !== previousThrower && run.thrower?.release > run.time) {
    sound.play('slipperWindup');
  }
  if (run.throws !== previousThrows) sound.play('throw');
  if (wasPlaying) ticks++;
  if (run.rush && !wasRush) sound.play('rush');
  const milestone = Math.floor(run.score / MILESTONE_STEP);
  if (milestone > Math.floor(previousScore / MILESTONE_STEP)) {
    renderer.celebrate(MILESTONES[(milestone - 1) % MILESTONES.length], run.time);
    sound.play('milestone');
  }
  const newBest = bestAtStart > 0 && previousScore <= bestAtStart && run.score > bestAtStart;
  if (newBest) renderer.newBest(run.time);
  if (run.score > best) best = run.score;
  let bumpScore = false;
  for (let i = 0; i < run.pickups.length; i++) {
    const item = run.pickups[i];
    if (item.points > 0) bumpScore = true;
    renderer.emit(item.type, item.x, item.y, run.time, item);
    sound.play(item.type, item.crumbChain ?? item.multiplier);
    if (item.type === 'shieldSaved' && settings.vibration) navigator.vibrate?.(25);
    if (!lesson && item.type === 'heist' && !taughtSteal && run.phase === 'playing') {
      renderer.emit('lesson', WIDTH / 2, 325, run.time, `WANTED! Next steal ×${nextHeistMultiplier(run)}`);
      taughtSteal = true;
      save(stealLessonKey, 'true');
    }
    if (item.type === 'rushSurvived') flightStats.survivedRush = true;
    if (item.type === 'splatBlock' && !learned.blocked) {
      learned.blocked = true;
      save(blockLessonKey, 'true');
    }
    if (item.type === 'splat' && item.target) {
      if (item.target === 'aunty') flightStats.hitAunty = true;
      if (!learned.landed) {
        learned.landed = true;
        save(prankKey, 'true');
      }
    }
  }
  // The state after step is the input boundary for the next replay tick.
  lesson = dropLesson(run, learned, bellyTime, interactiveLessons);
  if (lesson?.kind === 'belly') bellyTime += TICK;
  if (run.phase === 'playing') {
    if (run.weight >= 5 && !fullBellyShown) {
      fullBellyShown = true;
      fullBellyUntil = run.time + 1.8;
    }
    for (let i = 0; i < run.slippers.length; i++) {
      const shoe = run.slippers[i];
      if (shoe.number <= warnedSlipper) continue;
      const threat = slipperThreat(shoe, run.time);
      if (threat && threat.time <= SLIPPER_CHIRP_TIME && Math.abs(threat.y - (run.y + run.vy * Math.min(.12, threat.time))) <= 40) {
        warnedSlipper = shoe.number;
        sound.play('slipperWarning');
      }
    }
  }
  if (bumpScore && !reducedMotion) {
    const alternate = score.classList.contains('bump-a');
    score.classList.toggle('bump-a', !alternate);
    score.classList.toggle('bump-b', alternate);
  }
  if (wasPlaying && run.phase === 'dead') {
    sound.play(run.cause === 'broom' || run.cause === 'slipper' ? run.cause : 'crash');
    if (settings.vibration) navigator.vibrate?.(35);
    impact();
    localOnly.hidden = true;
    flightStats.rewards = completeMissions(progress, run, flightStats);
    const flight = currentTicket && (dailyDay || run.score > 0) && ticks <= MAX_REPLAY_TICKS
      ? { mode, day: dailyDay, ticket: currentTicket.ticket, seed: run.seed, taps, drops, score: run.score }
      : null;
    const stats = flightStats;
    currentTicket = null;
    setTimeout(() => {
      rememberBest();
      if (flight) settleCrash(flight, stats);
    }, 0);
  }
  if (run.phase === 'dead' && run.deadFor >= RESTART_DELAY && overlay.hidden) showResults();
  sound.setMood(run.phase !== 'playing' ? 'calm' : run.rush ? 'rush' : 'play');
  return beatGhost || newBest;
}

function draw() {
  const alpha = frozen || waitingForDrop() ? 1 : availableTime / TICK;
  const time = run.phase === 'ready' ? run.readyFor :
    run.phase === 'dead' ? run.time + run.deadFor : Math.max(0, run.time - (1 - alpha) * TICK);
  const y = previousY + (run.y - previousY) * alpha;
  const screenY = renderer.screenY(y);
  const near = screenY >= statusTop - 60 && screenY <= statusBottom + 60;
  if (near !== nearPigeon) {
    nearPigeon = near;
    flightStatus.classList.toggle('near-pigeon', near);
  }
  let button;
  if (waitingForDrop()) {
    dropButton.classList.remove('clear-target');
    button = dropButton.getBoundingClientRect();
    if (renderer.coversTarget(button, lesson.target, run.distance, y)) {
      dropButton.dataset.clearSide = settings.dropPos && (button.left + button.right) / 2 > board.clientWidth / 2
        ? 'left' : 'right';
      dropButton.classList.add('clear-target');
      button = dropButton.getBoundingClientRect();
    }
  }
  lessonLimit = renderer.draw(run, previousDistance + (run.distance - previousDistance) * alpha,
    y, time, progress.selected,
    run.phase === 'playing' && ghost?.run, ghost ? ghostY + (ghost.run.y - ghostY) * alpha : 0, paused ? null : lesson, button);
  updateLessonVisibility();
}

function updateLessonVisibility() {
  if (lessonPanel.hidden) return;
  const fits = waitingForDrop() || (lessonBottom > 0 && lessonBottom <= lessonLimit);
  lessonPanel.classList.toggle('obstructed', !fits);
  if (fits && lesson?.kind === 'belly') sawBelly = true;
}

function startResume() {
  resumeAt = performance.now() + RESUME_COUNTDOWN;
  resumeTimer = setInterval(() => {
    if (performance.now() < resumeAt) { updateFlightNote(); return; }
    stopResume();
    paused = false;
    previousFrame = undefined;
    availableTime = 0;
    updateFlightNote();
    scheduleFrame();
  }, 100);
  updateFlightNote();
}

function pauseFlight() {
  if (run.phase !== 'playing' || paused || placingDrop || frozen || waitingForDrop()) return;
  paused = true;
  queuedDrops = 0;
  stopResume();
  rememberBest();
  cancelAnimationFrame(raf);
  raf = 0;
  updateFlightNote();
  draw();
}

function stopResume() {
  clearInterval(resumeTimer);
  resumeTimer = 0;
}

function frame(now) {
  raf = 0;
  if (placingDrop || document.hidden || paused) return;
  if (frameTimes && previousFrame !== undefined) recordFrameTime(now, now - previousFrame);
  availableTime += Math.min(.05, (now - (previousFrame ?? now)) / 1000);
  previousFrame = now;
  let playBest = false;
  while (availableTime >= TICK && !waitingForDrop()) {
    playBest = tick() || playBest;
    availableTime -= TICK;
  }
  if (playBest) sound.play('best');
  updateHUD();
  updateFlightNote();
  draw();
  scheduleFrame();
}

function recordFrameTime(now, elapsed) {
  sampleTotal += elapsed - frameTimes[frameSample];
  frameTimes[frameSample] = elapsed;
  frameSample = (frameSample + 1) % frameTimes.length;
  sampleCount = Math.min(sampleCount + 1, frameTimes.length);
  if (now - lastFpsUpdate < 500) return;
  let max = 0;
  for (let i = 0; i < sampleCount; i++) max = Math.max(max, frameTimes[i]);
  setHUDText(fps, `Frame ${(sampleTotal / sampleCount).toFixed(1)} avg / ${max.toFixed(1)} max ms`);
  lastFpsUpdate = now;
}

function scheduleFrame() {
  if (!raf && !placingDrop && !frozen && !waitingForDrop() && !paused && !document.hidden && (run.phase !== 'dead' || renderer.hasActiveEffects(run))) {
    raf = requestAnimationFrame(frame);
  }
}

function measureFlightStatus() {
  const rect = flightStatus.getBoundingClientRect();
  statusTop = rect.top;
  statusBottom = rect.bottom;
  lessonBottom = lessonPanel.getBoundingClientRect().bottom;
  updateLessonVisibility();
}

function resize() {
  renderer.resize();
  measureFlightStatus();
  measureDropClearance();
  draw();
}

// One course a day: every flight flies today's course (the server's Endless tickets carry today's seed and day), so
// a ticket from before midnight is for yesterday's course.
function discardOldDailyTickets() {
  const day = lb.singaporeDay();
  // (An undated Endless ticket is from an older server: it keeps its own random course.)
  for (const kind of ['endless', 'daily']) {
    tickets[kind] = tickets[kind].filter(ticket => ticket.day === day || (kind === 'endless' && ticket.day === undefined));
  }
}

function updateDailyStatus() {
  const loading = connecting || fetchingTickets.has('endless');
  setHUDText(dailyStatus, loading && !tickets.endless.length ? "Loading today's course…" : 'Same course for everyone today');
  dailyStatus.dataset.bad = 'false';
}

async function refillTickets(forMode) {
  discardOldDailyTickets();
  if (!lb.available() || fetchingTickets.has(forMode)) return;
  const capacity = forMode === 'daily' ? 2 : 1;
  if (tickets[forMode].length >= capacity) return;
  clearTimeout(ticketRetries[forMode]);
  fetchingTickets.add(forMode);
  updateDailyStatus();
  const ticket = await lb.ticket(forMode);
  fetchingTickets.delete(forMode);
  // A ticket for another day (this device's clock disagrees with the server's) counts as a failure, so the retry
  // backs off instead of fetching again at once.
  if (ticket && (ticket.day === undefined || ticket.day === lb.singaporeDay())) {
    ticketFailures[forMode] = 0;
    tickets[forMode].push(ticket);
    if (ticket.day) save(courseKey, JSON.stringify({ day: ticket.day, seed: ticket.seed })); // (for offline flights)
    refillTickets(forMode);
  } else {
    const failures = ticketFailures[forMode] = (ticketFailures[forMode] ?? 0) + 1;
    ticketRetries[forMode] = setTimeout(() => refillTickets(forMode), Math.min(8000 * 2 ** (failures - 1), 300000));
  }
  updateDailyStatus();
}

function refreshDailyTickets() {
  refillTickets('endless');
  clearTimeout(dailyRollover);
  const day = lb.singaporeDay();
  refreshCachedBoard();
  const tomorrow = Date.parse(day + 'T16:00:00Z');
  dailyRollover = setTimeout(refreshDailyTickets, Math.max(0, tomorrow - Date.now()) + 100);
}

function showNote(message, bad = false) {
  saveNote.textContent = message;
  saveNote.dataset.bad = String(bad);
}

function offerSave() {
  const tooLong = run.phase === 'dead' && ticks > MAX_REPLAY_TICKS;
  const lengthNote = tooLong ? 'Too long to check: amazing!' : '';
  if (lengthNote) showNote(lengthNote);
  if (showBoardButton.hidden) return;
  const waiting = lb.pending(mode) ?? (run.phase === 'ready' ? lb.pending('daily') : null);
  toSave = waiting && (!finishedRun || waiting.score >= finishedRun.score) ? waiting : finishedRun;
  if (!toSave) {
    if (!tooLong && run.phase === 'dead' && run.score > 0) showNote("This run started without a leaderboard ticket and can't be saved.");
    return;
  }
  saveForm.hidden = false;
  saveButton.disabled = saving.has(toSave.ticket);
  saveButton.textContent = 'Save';
  nameInput.value = lb.savedName();
  if (saveButton.disabled) showNote('Saving…');
  else if (toSave.ticket !== finishedRun?.ticket) showNote(`${lengthNote ? lengthNote + ' ' : ''}You have an unsaved score of ${toSave.score} from earlier. Save it now?`);
}

async function saveNow(retry) {
  const { entry, name } = retry ?? { entry: toSave, name: nameInput.value.trim() };
  if (!entry || saving.has(entry.ticket)) return;
  if (name.length < 2 || name.length > 16) {
    showNote('Type a name (2 to 16 characters).', true);
    nameInput.focus();
    return;
  }
  clearTimeout(retryTimer);
  lb.rememberName(name);
  saving.add(entry.ticket);
  saveButton.disabled = true;
  showNote(retry ? 'Trying again…' : 'Saving…');
  const saveDay = lb.singaporeDay();
  const stillShowing = () => !overlay.hidden && toSave?.ticket === entry.ticket;
  try {
    let data;
    try {
      data = await lb.save({ ...entry, name });
    } catch (error) {
      // The server may have saved the score before the connection dropped.
      if (!/already saved/i.test(error.message)) throw error;
      const top = await lb.top(name);
      data = { ...top, saved: true, name, rank: Object.fromEntries(['week', 'all', 'daily']
        .map(tab => [tab, top[tab]?.find(row => row.you)?.place ?? null])) };
    }
    if (!data?.saved) {
      const error = new Error("Couldn't confirm that the score was saved.");
      error.offline = true;
      throw error;
    }
    lb.clearPending(entry);
    if (lb.savedName() === name) lb.rememberName(data.name ?? name);
    const dailySave = entry.mode === 'daily' || Boolean(entry.day); // (a run on today's course: show today's rank)
    const mine = data.rank?.[dailySave ? 'daily' : 'week'];
    const week = data.week_from ?? boardData?.week_from;
    const previous = weeklyRank?.week === week ? weeklyRank?.place : null;
    const up = !dailySave && previous && mine && previous - mine;
    const updatedBoard = { week_from: week, day: saveDay, ...data };
    const cached = cacheBoard(updatedBoard, ++boardSequence);
    if (cached && week && data.rank?.week) weeklyRank = { week, place: data.rank.week };
    if (!cached || updatedBoard.day !== lb.singaporeDay()) refreshCachedBoard();
    if (!stillShowing()) return;
    resetBoardRequest();
    toSave = null;
    saveForm.hidden = true;
    showNote(mine ? `You're #${mine} ${dailySave ? 'today' : 'this week'}${up > 0 ? ` (up ${up})` : ''}.` : 'Saved!');
    if (cached) showBoard(boardData, dailySave ? 'daily' : 'week');
  } catch (error) {
    if (!error.offline && !/name/i.test(error.message)) lb.clearPending(entry);
    if (!stillShowing()) return;
    saveButton.disabled = false;
    if (error.offline) {
      saveButton.textContent = 'Try again';
      showNote("Your score is waiting to be saved. Tap Try again or wait for an automatic retry.", true);
      retryTimer = setTimeout(() => {
        if (stillShowing()) saveNow({ entry, name });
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

const BOARD_TABS = ['week', 'all', 'daily'];

function cacheBoard(data, sequence) {
  if (sequence < cachedSequence || !BOARD_TABS.every(tab =>
    Array.isArray(data?.[tab]) && data[tab].every(row =>
      Number.isSafeInteger(row?.score) && row.score >= 0 && Number.isSafeInteger(row.place) && typeof row.name === 'string'))) return false;
  const currentDay = lb.singaporeDay();
  // Keep current Daily data if an older or undated save response arrives after rollover.
  const currentDaily = data.day !== currentDay && boardData?.day === currentDay;
  const cutoff = Object.fromEntries(BOARD_TABS.map(tab => {
    const value = data.cutoff?.[tab];
    return [tab, Number.isSafeInteger(value) && value >= 0 ? value : data[tab][9]?.score ?? 0];
  }));
  if (currentDaily) cutoff.daily = boardData.cutoff.daily;
  boardData = { ...data, cutoff, day: currentDaily ? boardData.day : data.day,
    daily: currentDaily ? boardData.daily : data.daily };
  cachedSequence = sequence;
  const place = data.week?.find(row => row.you)?.place;
  if (place) weeklyRank = { week: data.week_from, place };
  else if (weeklyRank?.week !== data.week_from) weeklyRank = null;
  return true;
}

function showBoard(data, tab = boardTab) {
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
  const sequence = ++boardSequence;
  showBoardButton.disabled = true;
  refreshBoardButton.disabled = true;
  boardNote.textContent = '';
  try {
    const data = await lb.top(lb.savedName());
    const cached = cacheBoard(data, sequence);
    if (request === boardRequest) {
      if (cached || (sequence < cachedSequence && boardData)) showBoard(boardData);
      else throw new Error('Could not read the leaderboard. Tap Refresh to try again.');
    }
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

async function refreshCachedBoard() {
  const sequence = ++boardSequence;
  try {
    if (cacheBoard(await lb.top(lb.savedName()), sequence) && !overlay.hidden && !boardPanel.hidden) {
      showBoard(boardData);
    }
  } catch { /* Keep the cached board when offline. */ }
}

async function connectLeaderboard() {
  if (frozen || debugSeed || connecting) return;
  connecting = true;
  updateDailyStatus();
  try {
    if (!lb.available() && !await lb.connect()) return;
    showBoardButton.hidden = false;
    if (!overlay.hidden && !toSave) offerSave();
    refreshDailyTickets();
  } catch { /* The game and cached board can still be used. */ }
  finally {
    connecting = false;
    updateDailyStatus();
  }
}

watchHow.addEventListener('click', () => {
  if (overlay.hidden || watchHow.hidden) return;
  $('howto').open = true;
  demo.restart();
  $('demoToggle').focus({ preventScroll: true });
  $('dropDemo').scrollIntoView({ block: 'center' });
});

function positionDrop(position) {
  if (position) {
    dropButton.style.setProperty('--drop-x', `${position.x * 100}vw`);
    dropButton.style.setProperty('--saved-drop-y', `${position.y * 100}dvh`);
  } else {
    dropButton.style.removeProperty('--drop-x');
    dropButton.style.removeProperty('--saved-drop-y');
  }
}

function dropCoordinates(x, y) {
  return { x: fraction(x / board.clientWidth), y: fraction(y / board.clientHeight) };
}

function measuredDropPosition() {
  const { left, right, top, bottom } = dropButton.getBoundingClientRect();
  return dropCoordinates((left + right) / 2, (top + bottom) / 2);
}

function migrateDropPosition() {
  if (!legacyDrop) return;
  // Measure the original CSS anchors at the current viewport, including safe areas.
  dropButton.dataset.legacySide = legacyDrop.side;
  dropButton.dataset.legacyHeight = legacyDrop.height;
  dropButton.hidden = false;
  settings.dropPos = measuredDropPosition();
  dropButton.hidden = true;
  delete dropButton.dataset.legacySide;
  delete dropButton.dataset.legacyHeight;
  save(settingsKey, JSON.stringify(settings));
}

function measureDropClearance() {
  const { bottom } = (placingDrop ? dropPlacement : hud).getBoundingClientRect();
  dropButton.style.setProperty('--drop-hud-bottom', `${bottom}px`);
}

moveDrop.addEventListener('click', () => {
  if (placingDrop || overlay.hidden || run.phase === 'playing') return;
  placingDrop = true;
  draftDrop = settings.dropPos;
  cancelAnimationFrame(raf);
  raf = 0;
  overlay.inert = true;
  dropPlacement.hidden = false;
  dropButton.hidden = false;
  dropButton.classList.toggle('placing', true);
  dropButton.setAttribute('aria-label', 'Move DROP button');
  measureDropClearance();
  dropDone.focus();
});
$('dropReset').addEventListener('click', () => {
  if (!placingDrop) return;
  draftDrop = undefined;
  dropDrag = undefined;
  positionDrop(draftDrop);
});
dropDone.addEventListener('click', () => {
  if (!placingDrop) return;
  if (draftDrop) settings.dropPos = draftDrop;
  else delete settings.dropPos;
  save(settingsKey, JSON.stringify(settings));
  placingDrop = false;
  dropDrag = undefined;
  dropButton.hidden = true;
  dropButton.classList.toggle('placing', false);
  dropButton.setAttribute('aria-label', 'Drop a present');
  dropPlacement.hidden = true;
  overlay.inert = false;
  measureDropClearance();
  moveDrop.focus();
  previousFrame = undefined;
  availableTime = 0;
  scheduleFrame();
});

const controls = 'a, button, input, select, #save, #leaderboard, #missions, #settings, #howto, #dropButton';
function queueDrop() {
  if (placingDrop || frozen || paused || document.hidden || run.phase !== 'playing') return;
  sound.unlock();
  queuedDrops++;
  if (waitingForDrop()) {
    // Consume this input now, before another flap or visibility change can
    // intervene. Discard both the interrupted frame's backlog and the wait.
    previousFrame = undefined;
    availableTime = 0;
    if (tick()) sound.play('best');
    updateHUD();
    updateFlightNote();
    draw();
  }
  scheduleFrame();
}

// Keyboard and assistive activation arrive as a click with no pointer press.
dropButton.addEventListener('click', event => {
  if (event.detail === 0) queueDrop();
});
dropButton.addEventListener('pointerdown', event => {
  event.stopPropagation();
  if (!event.isPrimary) return;
  event.preventDefault();
  if (!placingDrop) {
    if (!dropButton.classList.contains('empty')) queueDrop();
    return;
  }
  if (event.button !== 0) return;
  const { left, right, top, bottom } = dropButton.getBoundingClientRect();
  dropDrag = {
    id: event.pointerId,
    offsetX: event.clientX - (left + right) / 2,
    offsetY: event.clientY - (top + bottom) / 2,
  };
  dropButton.setPointerCapture(event.pointerId);
});
dropButton.addEventListener('pointermove', event => {
  if (!dropDrag || dropDrag.id !== event.pointerId) return;
  positionDrop(dropCoordinates(event.clientX - dropDrag.offsetX, event.clientY - dropDrag.offsetY));
  draftDrop = measuredDropPosition();
  positionDrop(draftDrop);
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  dropButton.addEventListener(type, event => {
    if (dropDrag?.id === event.pointerId) dropDrag = undefined;
  });
}
document.addEventListener('pointerdown', event => {
  if (placingDrop || !event.isPrimary || event.target.closest(controls) || event.target.closest('.card')) return;
  if (event.pointerType === 'mouse' && event.button === 2) {
    event.preventDefault();
    queueDrop();
    return;
  }
  if (event.button !== 0 || waitingForDrop()) return;
  event.preventDefault();
  touchFlight = event.pointerType === 'touch';
  takeInput();
  scheduleFrame();
});
document.addEventListener('contextmenu', event => {
  if (!event.target.closest(controls)) event.preventDefault();
});
for (const type of ['pointerup', 'touchend', 'click', 'keydown']) {
  window.addEventListener(type, () => { if (!frozen) sound.unlock(); }, { capture: true, passive: true });
}
$('cosmetics').addEventListener('change', event => {
  const { name, value } = event.target;
  if (!Object.hasOwn(cosmetics, name) || !unlocked(progress, name).includes(value)) return;
  progress.selected[name] = value;
  saveProgress(progress);
  draw();
});

export function shareStats(run) {
  const fries = run.longestStreak > 0 ? `🍟x${Math.min(3, run.longestStreak)} ` : '';
  return `${fries}🥷${run.heists} heists 💩${run.presentsLanded} ✨${run.nearMisses} CLOSE`;
}

share.addEventListener('click', async () => {
  const url = new URL(location.href);
  url.search = '';
  url.hash = '';
  const text = `Shoo! ${dailyDay} 🐦 ${formatScore.format(run.score)}
${shareStats(run)}
${url.href}`;
  const status = $('shareNote');
  try {
    if (navigator.share) {
      try { await navigator.share({ text }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    await navigator.clipboard.writeText(text);
    status.textContent = "Copied today's result."
  } catch {
    status.textContent = "Could not share today's result."
  }
});
play.addEventListener('click', () => {
  takeInput('endless');
  scheduleFrame();
});
window.addEventListener('keydown', event => {
  if ((event.code === 'KeyP' || event.code === 'Escape') && run.phase === 'playing' && !paused &&
      !event.altKey && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
    pauseFlight();
    return;
  }
  const present = event.code === 'ArrowDown' || event.code === 'KeyS';
  if (placingDrop || (!present && event.code !== 'Space' && event.code !== 'ArrowUp') ||
      (!waitingForDrop() && event.target.closest(controls)) || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  if (event.repeat) return;
  if (present) queueDrop();
  else takeInput();
  scheduleFrame();
});
pauseButton.addEventListener('click', () => pauseFlight());
// Full screen where the browser allows it (not iPhone Safari): the same button enters and exits.
function syncFullscreen() {
  const on = Boolean(document.fullscreenElement);
  fullscreenButton.setAttribute('aria-pressed', String(on));
  fullscreenButton.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
}
if (document.fullscreenEnabled && document.documentElement?.requestFullscreen) {
  fullscreenButton.hidden = false;
  syncFullscreen();
  document.addEventListener('fullscreenchange', syncFullscreen);
  fullscreenButton.addEventListener('click', () => {
    const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    change?.catch?.(() => {}); // (refused, e.g. not from a tap: the button simply stays as it was)
    fullscreenButton.blur();
  });
}
soundButton.addEventListener('click', () => {
  muted = !muted;
  save('shoo-muted', muted);
  syncSound();
  sound.unlock();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    queuedDrops = 0;
    if (!frozen && !waitingForDrop() && run.phase === 'playing') paused = true;
    stopResume();
    rememberBest();
  }
  if (!document.hidden && lb.available()) refreshDailyTickets();
  cancelAnimationFrame(raf);
  raf = 0;
  previousFrame = undefined;
  availableTime = 0;
  previousY = run.y;
  previousDistance = run.distance;
  updateFlightNote();
  scheduleFrame();
});
window.addEventListener('pagehide', rememberBest);
window.addEventListener('resize', resize);
function applySettings() {
  reducedMotion = settings.reduceMotion ?? motion.matches;
  settingsPanel.querySelector('[name="reduceMotion"]').checked = reducedMotion;
  settingsPanel.querySelector('[name="vibration"]').checked = settings.vibration;
  settingsPanel.querySelector('[name="largeText"]').checked = settings.largeText;
  settingsPanel.querySelector('[name="music"]').checked = settings.music;
  settingsPanel.querySelector('[name="ghost"]').checked = settings.ghost;
  demo.setReducedMotion(reducedMotion);
  sound.setMusic(settings.music);
  document.documentElement.classList.toggle('reduce-motion', reducedMotion);
  document.documentElement.classList.toggle('large-text', settings.largeText);
  renderer.setReducedMotion(reducedMotion);
}

settingsPanel.addEventListener('change', event => {
  const { name, checked } = event.target;
  if (name === 'dropPos' || !Object.hasOwn(settings, name) || typeof checked !== 'boolean') return;
  settings[name] = checked;
  if (name === 'ghost' && !checked) { ghost = null; ghostScore = undefined; }
  save(settingsKey, JSON.stringify(settings));
  applySettings();
  measureFlightStatus();
  draw();
});
motion.addEventListener('change', () => {
  if (settings.reduceMotion !== null) return;
  applySettings();
  draw();
});
const hudObserver = new ResizeObserver(() => {
  measureFlightStatus();
  measureDropClearance();
});
hudObserver.observe(flightStatus);
hudObserver.observe(hud);
hudObserver.observe(lessonPanel);
hudObserver.observe(dropPlacement);
applySettings();
migrateDropPosition();
if (settings.dropPos) positionDrop(settings.dropPos);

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

showProgress();
syncSound();
updateHUD();
resize();
scheduleFrame();

if (!frozen && !debugSeed) {
  connectLeaderboard();
  window.addEventListener('online', connectLeaderboard);
} else updateDailyStatus();
