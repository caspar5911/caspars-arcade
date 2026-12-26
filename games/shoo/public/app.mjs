import { autopilot, createRun, distanceAt, FLOOR, heistPoints, hitRadius, MAX_REPLAY_TICKS, nextDishWithin, nextHeistMultiplier, obstacleAt, obstacleEdge, PIGEON_X, PILOT_TICKS, RADIUS, RESTART_DELAY, RUSH_DURATION, rushCountdown, rushRemaining, SLIPPER_CHIRP_TIME, SLIPPER_ORIGIN_X, SLIPPER_ORIGIN_Y, SLIPPER_RADIUS, step, stepReplay, tap, TICK, WIDTH, launch } from './engine.mjs';
import { SLIPPER_COUNTS } from './engine.mjs';
import { createRenderer, drawRivalPreview, slipperThreat } from './render.mjs';
import { createDemo } from './tutorial.mjs';
import { createStall, ICONS } from './stall.mjs';
import './update.mjs'; // (offers a refresh when a newer release is live)
import { CRASH_TIME, hasCrash } from './crashes.mjs';
import './install.mjs'; // (Install as an app)
import * as sound from './sound.mjs';
import * as lb from './leaderboard.mjs';
import { createStandings } from './standings.mjs';
import { createSkillGuide } from './skillguide.mjs';
import { addSkillPlace } from './skillplace.mjs';
import { addVolume } from './volume.mjs';
import { TRIAL } from './trial.mjs';
import { createIdeas } from './ideas.mjs';
import { createThemes } from './themes.mjs';
import { createWardrobe, goalText, POINTS_A_COIN, itemOf, nameOf, HOME_COINS, RACE_COINS, titleOf, WIN_COINS } from './wardrobe.mjs';
import { createMyPigeon, progressText } from './mypigeon.mjs';
import { dailyGhost, rememberGhost, validateReplay } from './ghost.mjs';
import { BOTS, MODES, PRACTICE_BOTS, sharedLuck, createBot, createRacer, flap, GRACE_TIME, ONE_RACE, progress as raceProgress, raceCourse, raceOver, flownTo, shown, standings, standingsNow, startRacer, stepBot, stepRacer } from './race.mjs';
import { CROW_LOCK, CROW_SIZE, createChaos, FIRST_KINDS, GHOST_ENDING, KINDS, looksAt } from './chaos.mjs';
import { countRival, createRival, gateAfter, hearRival, newsOf, settleRival, viewRival } from './rivals.mjs';
import { createLobby, onMode, showMode } from './lobby.mjs';
import { BAG, coasts, createFlight, isBoss, progressOf, READY, sights, stageCourse, startFlight, STAGES_A_PLACE, stepFlight } from './stages.mjs';
import { createProgress as createStageProgress } from './stageprogress.mjs';
import { createStageMap } from './stagemap.mjs';
import { dressOf, stagePainter } from './stageart.mjs';
import { againText, chaseText, endText, LAST_GATES, lastGates, nearest, shortName } from './duel.mjs';
import { SCENES } from './scenes.mjs';
import { PLACES } from './places.mjs';
import { CODE, tidyCode } from './party.mjs';
import { activeMissions, completeMissions, cosmetics, loadProgress, missionProgress, saveProgress, unlocked } from './missions.mjs';

const $ = id => document.getElementById(id);
const board = $('board');
const score = $('score');
const combo = $('combo');
const wanted = $('wanted');
const wantedLabel = $('wantedLabel');
const wantedBar = $('wantedBar');
const wantedShoes = $('wantedShoes');
const WANTED_LABELS = ['', '', 'WANTED ×2', 'WANTED ×3'];
const tableLessonKey = 'shoo-table-lesson';
const stealLessonKey = 'shoo-steal-lesson';
const shieldLessonKey = 'shoo-shield-lesson';
const tipsKey = 'shoo-tips-seen';
const flightsKey = 'shoo-flights';
const courseKey = 'shoo-course'; // (today's course seed from the last ticket, so offline flights fly it too)
const bestGateKey = 'shoo-best-gate';
const lastDeathKey = 'shoo-last-death';
const challengeKey = 'shoo-friend-challenge';
const more = $('more');
const friendNote = $('friendNote');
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
const resultGate = $('resultGate');
const resultStats = $('resultStats');
const status = $('status');
const play = $('play');
const dailyStatus = $('dailyStatus');
const localOnly = $('localOnly');
const flightNote = $('flightNote');
const demo = createDemo($('demoCanvas'), $('demoCaption'), $('demoToggle'), $('demoFinger'), $('demoSpot'));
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
const backButton = $('back');
const hud = $('hud');
const pauseButton = $('pause');
const fullscreenButton = $('fullscreen');
const saveForm = $('save');
const nameInput = $('pigeonTag'); // (not "name": phones offered card autofill for it)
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
const COMBO_LABELS = ['', '', 'Combo x2', 'Combo x3'];
const SLOW_MOTION_HOLD = 220;
const SLOW_MOTION_RECOVERY = 120;
const SLOW_MOTION_COOLDOWN = 1500;
const SLOW_MOTION_SCALE = .35;
const BELLY_OFFSETS = Array.from({ length: 11 }, (_, half) => `${100 - half * 10}%`);
const RUSH_LABELS = ['', 'LUNCH RUSH IN 1', 'LUNCH RUSH IN 2', 'LUNCH RUSH IN 3'];
const renderer = createRenderer(board);

const MILESTONE_STEP = 500;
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
// (in a place of your own a lamp may be a coconut and a table a beach umbrella)
const QUIPS_ELSEWHERE = { high: ['Bonk! Right on the beak.', 'Look up, birdie!', 'Wah, never see meh?'], low: ['Who put that there?', 'A bit too low, lah.', 'Up, up… too late.'] };
const TIPS = [
  'Swoop just above the first plate to steal the wing.',
  'Food makes you heavier but worth more. Skim a tray return stand to fly lighter.',
];
// Advice for the first few crashes, by what the pigeon hit.
const HIGH_CAUSES = new Set(['lamp', 'fan', 'sign']);
const CAUSE_TIPS = {
  high: 'Let the pigeon fall a little between flaps. Don’t flap too fast!',
  low: 'Flap a bit sooner. Keep the pigeon off the floor!',
  slipper: 'Slipper coming? Watch the orange arrows. Change height to dodge!',
};
const causeTip = cause => CAUSE_TIPS[cause === 'slipper' ? 'slipper' : HIGH_CAUSES.has(cause) ? 'high' : 'low'];
const CAUSE_TIP_FLIGHTS = 10;
const OPENING_TIP_FLIGHTS = 3;
const OPENING_TIP = 'Let it fall between flaps';
const FULL_BELLY_TIP = 'FULL BELLY ×2.25! Skim a tray return stand to fly lighter';
function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function save(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Storage can be unavailable. */ }
}

function parseChallenge(hash) {
  const match = /^#c=(\d{4})(\d{2})(\d{2})\.(0|[1-9]\d{0,7})\.([1-9]\d{0,4})$/.exec(hash);
  if (!match || match[0] !== hash) return null;
  const [, year, month, date, score, gate] = match;
  const day = `${year}-${month}-${date}`;
  const midnight = new Date(`${day}T00:00:00Z`);
  if (!Number.isFinite(+midnight) || midnight.toISOString().slice(0, 10) !== day) return null;
  return { day, score: Number(score), gate: Number(gate) };
}

function loadChallenge() {
  const hash = location.hash;
  if (hash?.startsWith('#party=')) invitedTo = tidyCode(hash.slice(7)); // (a friend's race party: see the lobby)
  if (hash) history.replaceState(history.state, '', location.pathname + location.search);
  let stored;
  try { stored = sessionStorage.getItem(challengeKey); } catch { /* Keep the challenge in memory. */ }
  const challenge = parseChallenge(hash?.startsWith('#c=') ? hash : stored);
  const active = challenge?.day === lb.singaporeDay();
  try {
    if (active && hash?.startsWith('#c=')) sessionStorage.setItem(challengeKey, hash);
    if (!active) sessionStorage.removeItem(challengeKey);
  } catch { /* Keep the challenge in memory. */ }
  if (active) {
    friendNote.textContent = `A friend scored ${formatScore.format(challenge.score)} (gate ${challenge.gate}) today. Beat it!`;
    return challenge;
  }
  if (challenge && hash?.startsWith('#c=')) {
    friendNote.textContent = "That challenge was yesterday's course. Set a new score today!";
  }
  return null;
}

function loadLastDeath() {
  let marker;
  try { marker = JSON.parse(read(lastDeathKey)); } catch { /* Ignore invalid storage. */ }
  if (marker?.day === lb.singaporeDay() &&
      Number.isInteger(marker.seed) && marker.seed >= 0 && marker.seed <= 0xffffffff &&
      Number.isFinite(marker.distance) && marker.distance >= 0 &&
      Number.isFinite(marker.y) && marker.y >= 0 && marker.y <= FLOOR) return marker;
  try { localStorage.removeItem(lastDeathKey); } catch { /* Storage can be unavailable. */ }
  return null;
}

let invitedTo = '';
const challenge = loadChallenge();
let challengeBeaten = false;
let lastDeath = loadLastDeath();
let feather;
let featherPassedAt;
const todaysChallenge = () => challenge?.day === lb.singaporeDay() ? challenge : null;

const query = new URLSearchParams(location.search);
const fps = $('fps');
const frameTimes = query.get('fps') === '1' ? new Float64Array(120) : null;
let frameSample = 0;
let sampleCount = 0;
let sampleTotal = 0;
let lastFpsUpdate = -Infinity;
if (frameTimes) fps.hidden = false;

// (ghost: off for new players; saved settings keep their choice. Owner's call, 2026-12-21)
const settings = { reduceMotion: null, vibration: true, largeText: false, music: true, ghost: false };
try {
  const stored = JSON.parse(read(settingsKey));
  for (const name of Object.keys(settings)) {
    if (typeof stored?.[name] === 'boolean') settings[name] = stored[name];
  }
} catch { /* Use defaults if the saved settings are invalid. */ }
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
// One-time reset of each phone's own best (owner's call, 2026-12-21, when the boards were cleared): best score,
// furthest gate, today's ghost and any unsaved run go once; settings, name, missions and cosmetics stay.
const BEST_RESET = '2026-12-21';
if (read('shoo-best-reset') !== BEST_RESET) {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key === 'shoo-best' || key === 'shoo-best-gate' || key === 'shoo-daily-ghost' || key.startsWith('shoo-pending-')) {
        localStorage.removeItem(key);
      }
    }
  } catch { /* No storage: nothing kept to reset. */ }
  save('shoo-best-reset', BEST_RESET);
}
let best = storedBest();
let savedBest = best;
let bestAtStart = best;
let muted = read('shoo-muted') === 'true';
let volume = null; // (its sliders in Settings)
let shownScore = -1;
let shownBest = -1;
let shownCombo = -1;
let shownHeat = -1;
let shownWanted = -1;
let taughtTable = read(tableLessonKey) === 'true';
let taughtSteal = read(stealLessonKey) === 'true';
let taughtShield = read(shieldLessonKey) === 'true';
let tipsSeen = Math.min(TIPS.length, Math.max(0, Math.trunc(Number(read(tipsKey))) || 0));
let fullBellyUntil = 0;
let fullBellyShown = false;
let warnedSlipper = 0;
let flights = Math.max(0, Math.trunc(Number(read(flightsKey))) || 0);
let paused = false;
let resumeTimer = 0; // (after a pause: a 3-2-1 countdown, then the flight continues)
let resumeAt = 0;
const RESUME_COUNTDOWN = 3000;
let shownWeight = -1;
let previousY = run.y;
let previousDistance = run.distance;
let previousFrame;
let availableTime = 0;
let lastSlowMotion = -Infinity;
let slowMotion = false;
let raf = 0;
const tickets = { endless: [], daily: [] };
const fetchingTickets = new Set();
const ticketRetries = {};
const ticketFailures = {}; // (failed fetches in a row per mode: each waits twice as long, up to 5 minutes)
let connecting = false;
let dailyRollover;
let mode = 'endless';
let dailyDay;
let courseDay;
let ghost;
let ghostY;
let ghostScore;
let ghostBeaten = false;
let escapePoints = 0;
let flightStats;
let eaten = 0; // (food points in this flight or race)
let countdown = 0;
let weeklyRank;
let currentTicket = null;
let ticks = 0;
let taps = [];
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
let hudFlight;
let hudWarning = -1;
let hudRemaining = -1;
let hudShort = 0;
let topTodayUntil;
let aboveEveryone = false;
let targetText = '';

// 🏁 Race mode, in its own tab next to Endless: null while flying Endless. A race never touches scores, tickets, missions or bests.
// Solo is a practice race against bots; in a party everyone flies their own pigeon and hears where the others are.
// (New things are tried behind ?race=1 first, the owner's test link, and come out when they say so.)
const stagesOffered = !frozen;
const tabs = { endless: $('tabEndless'), ...stagesOffered ? { stages: $('tabStages') } : {}, race: $('tabRace') };
const raceTrack = $('raceTrack');
const raceCount = $('raceCount');
const raceOffered = !frozen;
// (the leaderboard and My pigeon have screens of their own; a frozen preview keeps the plain card)
const rooms = !frozen;
const standingsScreen = rooms ? createStandings($) : null;
const skillGuide = rooms ? createSkillGuide() : null;
const wardrobe = rooms ? createWardrobe(undefined, { stars: true }) : null;
const myPigeon = rooms ? createMyPigeon($, {
  wardrobe, server: lb.pigeon, online: lb.available, device: lb.device, name: lb.savedName, rememberName: lb.rememberName,
  still: () => reducedMotion, onLearn: () => learnStages(), onChange: () => { if (goldRun && !stage) stageMap?.refresh(); showGoal(); stall?.paint(); draw(); scheduleFrame(); }, cheer: () => sound.play('best'), hear: sound.play,
}) : null;
let lastStage = 0; // (flown since the page was opened: a note about a problem can say which)
const ideas = rooms ? createIdeas({ send: lb.idea, read, save, stage: () => lastStage, look: () => wardrobe.look(), play: event => sound.play(event) }) : null;
// 🎨 The place Endless is flown in, chosen on the start card; the whole flight stays there.
const themes = rooms ? createThemes({ read, save, day: lb.singaporeDay, onChange: () => {
  if (race || stage || run.phase === 'playing') return; // (never under a flight: the next one starts there)
  showPlace(); draw(); scheduleFrame();
}, play: event => sound.play(event) }) : null;
let place = null; // (the one that is on)
function showPlace() {
  place = themes?.now() ?? null;
  renderer.setScene(place?.scene ?? null, place?.dress ?? null);
  sound.setSong(place?.id);
}
showPlace();
let stall = null; // (the look of the cards; a frozen preview has none)
const onCard = parts => stall ? parts.filter(part => !part.closest('dialog')) : parts;
const look = () => wardrobe ? wardrobe.look() : progress.selected;
const RACE_COUNTDOWN = 3000;
const RACE_CATCH_UP = 30; // (ticks a frame at most: after a stall the race catches up quickly, and never loses time)
const RACE_CARD_DELAY = .7;
const RACE_FLAPS = 20; // (fewer, and nobody was really flying: it doesn't count towards anything)
const RACE_LATE = 1500; // (ms: hearing of a race later than this after GO, e.g. after a reload, you sit it out)
const RIVAL_COLOURS = ['blue', 'pink', 'green', 'orange', 'purple', 'teal', 'red', 'lemon'];
const RIVAL_DOTS = ['#4f9be6', '#ee7fae', '#66bd78', '#ef8a3c', '#9a72d6', '#3fb3ac', '#d9534a', '#d8c437'];
const OWN_DOT = '#f8bb56';
const AI_DOT = '#f7f5ee';
// (in a party a player has the same colour on everyone else's phone)
const partyColour = id => (id - 1) % RIVAL_COLOURS.length;
const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
// How solid the others are drawn, 0 to 1: the player's choice.
const rivalShownKey = 'shoo-race-others';
function savedRivalShown() {
  const saved = read(rivalShownKey);
  return saved !== null && saved !== '' && saved >= 0 && saved <= 100 ? saved / 100 : .4;
}
let rivalShown = savedRivalShown();
const raceModeKey = 'shoo-race-mode';
const savedMode = () => ONE_RACE ? 'pure' : MODES.includes(read(raceModeKey)) ? read(raceModeKey) : MODES[0];
const rememberMode = mode => save(raceModeKey, mode);
let race = null;
// 🗺️ The stage being flown, or null: { n, flight, crashes, … } (see stages.mjs). Like a race, it never touches scores, tickets or bests.
let stage = null;
let stageMap = null; // (made with the card's look: see the end)
const stageProgress = stagesOffered ? createStageProgress({ read, save }, READY) : null;
let lobby = null;
const skill = $('skill');
const SKILLS = {
  uncle: ['🩴', 'Uncle'], crow: ['🐦‍⬛', 'Crow'], ghost: ['👻', 'Ghost'], rice: ['🍚', 'Rice'], mynah: ['🐦', 'Mynah'],
  blackout: ['💡', 'Blackout'], chope: ['🧻', 'Chope!'], buffet: ['🍛', 'Buffet'], monsoon: ['🌧️', 'Monsoon'], otter: ['🦦', 'Otters'],
};
const nextSkill = skill.querySelector('small');
let skillFinger = null;
skill.dataset.kind = '';
let invitePending = false;
const gateAt = index => (race?.course.gateAt ?? stage?.course.gateAt ?? obstacleAt)(run.seed, index);
let shownShoeCount = 0;
let shownShoesSpent = 0;

function todaysRows() {
  return navigator.onLine !== false && boardData?.day === lb.singaporeDay() ? boardData.daily : null;
}

function nextRival(rows, score) {
  let next;
  for (const row of rows ?? []) {
    if (!row.you && row.score > score && (!next || row.score < next.score)) next = row;
  }
  return next;
}

function updateTarget(flying, previousScore, scoreChanged) {
  const friend = flying && todaysChallenge();
  const chasingFriend = friend && !challengeBeaten;
  const rows = flying ? todaysRows() : null;
  if (scoreChanged || rows !== hudBoard) {
    const next = nextRival(rows, run.score);
    let passed;
    let highest = -1;
    for (const row of rows ?? []) {
      if (row.you) continue;
      highest = Math.max(highest, row.score);
      if (rows === hudBoard && scoreChanged && row.score >= previousScore && row.score < run.score &&
          (!passed || row.score < passed.score)) passed = row;
    }
    aboveEveryone = highest >= 0 && run.score > highest;
    if (passed && !chasingFriend) renderer.emit('passedName', WIDTH / 2, 145, run.time, `Passed ${passed.name}!`, previousFrame / 1000);
    if (aboveEveryone && topTodayUntil === undefined) topTodayUntil = run.time + 1.5;
    targetText = next ? `Next: ${next.name} ${formatScore.format(next.score)}` : '';
    hudBoard = rows;
  }
  setHUDText(target, chasingFriend ? `Friend: ${formatScore.format(friend.score)}` :
    targetText || (aboveEveryone && run.time < topTodayUntil ? 'Top of today!' : ''));
}

function updateWantedShoes() {
  const count = run.phase === 'playing' && run.wanted ? SLIPPER_COUNTS[run.heat] : 0;
  const thrown = count ? count - run.throwsLeft : 0;
  const firstThrow = run.throws - thrown;
  let spent = thrown;
  if (thrown) {
    for (const shoe of run.slippers) {
      if (shoe.number > firstThrow && shoe.arrives > run.time) spent--;
    }
  }
  if (count === shownShoeCount && spent === shownShoesSpent) return;
  shownShoeCount = count;
  shownShoesSpent = spent;
  wantedShoes.replaceChildren(...Array.from({ length: count }, (_, i) => {
    const icon = document.createElement('span');
    icon.textContent = '🩴';
    icon.className = i < spent ? 'spent' : '';
    return icon;
  }));
}

function recordResultGate() {
  const gate = run.gateIndex + 1;
  const day = lb.singaporeDay();
  let message = '';
  if (courseDay === day) {
    let best;
    try { best = JSON.parse(read(bestGateKey)); } catch { /* Ignore invalid storage. */ }
    const previous = best?.day === day && Number.isSafeInteger(best.gate) && best.gate > 0 ? best.gate : 0;
    if (gate > previous) {
      save(bestGateKey, JSON.stringify({ day, gate }));
      message = 'your furthest today!';
    } else message = `your best today: gate ${previous}`;
  }
  resultGate.textContent = `Gate ${gate}`;
  $('resultGateBest').textContent = message;
}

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
  volume?.paint();
}

function updateHUD() {
  lobby?.party.busy(busy());
  if (run.heat !== shownHeat) {
    shownHeat = run.heat;
    wanted.hidden = shownHeat === 0;
  }
  // Only promise a bigger steal when another dish can still be reached before the chase ends.
  if (shownHeat) setHUDText(wantedLabel, nextDishWithin(run, run.wanted, race?.course.gateAt ?? stage?.course.gateAt) ? WANTED_LABELS[nextHeistMultiplier(run)] : 'WANTED');
  if (run.wanted !== shownWanted) {
    shownWanted = run.wanted;
    wantedBar.value = shownWanted ? shownWanted / run.wantedDuration : 0;
  }
  updateWantedShoes();
  if (run.weight !== shownWeight) {
    shownWeight = run.weight;
    belly.classList.toggle('tray-ready', shownWeight >= 1);
    for (let i = 0; i < bellyStops.length; i++) bellyStops[i].setAttribute('offset', BELLY_OFFSETS[shownWeight * 2]);
    belly.setAttribute('aria-valuenow', String(shownWeight));
    bellyMultiplier.hidden = shownWeight === 0;
    bellyMultiplier.textContent = `×${+(1 + .25 * shownWeight).toFixed(2)}`;
  }
  const previousScore = shownScore;
  const counted = race?.coins ? coinsSoFar() : run.score;
  const scoreChanged = counted !== previousScore;
  if (scoreChanged) {
    shownScore = counted;
    score.textContent = shownScore;
  }
  const flying = run.phase === 'playing';
  const hideShield = !flying || !run.shield;
  if (shieldIcon.hidden !== hideShield) shieldIcon.hidden = hideShield;
  const multiplier = Math.min(3, run.combo);
  const hideCombo = multiplier < 2;
  if (combo.hidden !== hideCombo) combo.hidden = hideCombo;
  if (multiplier !== shownCombo) {
    shownCombo = multiplier;
    combo.dataset.level = shownCombo;
    combo.textContent = COMBO_LABELS[shownCombo];
  }
  if (race) updateRaceHUD();
  else if (stage) updateStageHUD();
  else updateTarget(flying, previousScore, scoreChanged);
  if (scoreChanged || flying !== hudFlight) {
    const remainingBest = bestAtStart + 1 - run.score;
    const short = !race && !stage && flying && bestAtStart > 0 && remainingBest > 0 && run.score >= bestAtStart * .75 ? remainingBest : 0;
    if (short !== hudShort) {
      setHUDText(chase, short ? `${formatScore.format(short)} to beat BEST` : '');
      hudShort = short;
    }
    hudFlight = flying;
  }
  const rushes = flying && !noRush();
  const remaining = rushes ? rushRemaining(run.time) : 0;
  const warning = rushes ? rushCountdown(run.time) : 0;
  if (warning !== hudWarning || Boolean(remaining) !== Boolean(hudRemaining)) {
    rushBanner.hidden = !remaining && !warning;
    rushLabel.textContent = stage ? remaining ? 'EXPRESS!' : `EXPRESS IN ${warning}` : remaining ? 'DOUBLE FRIES!' : RUSH_LABELS[warning];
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
  const message = race?.first ? raceDeadline() :
    paused ? (resumeTimer ? `Get ready… ${Math.max(1, Math.ceil((resumeAt - performance.now()) / 1000))}` : 'Tap to continue') :
    stage ? stageNote() :
    playing && run.time < fullBellyUntil ? FULL_BELLY_TIP :
    playing && flights <= OPENING_TIP_FLIGHTS && run.time >= 1 && run.time < 2.5 ? OPENING_TIP : '';
  setHUDText(flightNote, message);
  if (flightNote.hidden !== !message) flightNote.hidden = !message;
  if (flightNote.dataset.paused !== String(paused)) flightNote.dataset.paused = String(paused);
  const hidePause = !playing || paused || Boolean(race);
  if (pauseButton.hidden !== hidePause) pauseButton.hidden = hidePause;
}

/** The way to the leaderboard and My pigeon: right under Play, on the start card and on the result. */
function placeRooms() {
  if (!rooms) return;
  (more.hidden ? dailyStatus : saveNote).after($('goalLine'), $('rooms'));
  $('missions').hidden = true;
  $('showPigeon').hidden = $('racePigeon').hidden = $('raceSkills').hidden = false;
}

function showGoal() {
  const goal = wardrobe?.goal();
  if (wardrobe) $('showPigeon').dataset.news = $('racePigeon').dataset.news = String(wardrobe.kept.news > 0 || wardrobe.hasNew());
  $('goalLine').hidden = !goal || !more.hidden;
  if (stall) stall.showGoal(goal);
  else if (goal) $('goalLine').textContent = `🎯 ${nameOf(goal, false)}: ${goalText(goal)} (${progressText(wardrobe.progress(goal))})`;
}

/** 🪙 In the one Race food is worth coins, and those are counted instead of points. */
const coinsSoFar = () => Math.floor((race.food + eaten) / POINTS_A_COIN);
/** What a pickup says there: only what it's worth in coins (`before`: what had been counted before it). */
function coinLabel(type, before) {
  const more = coinsSoFar() - before;
  return type === 'heist' || type === 'fries' ? more ? `+${more} 🪙` : '' : type === 'close' ? 'CLOSE!' : type === 'trickShot' ? 'TRICK SHOT!' :
    type === 'shieldSaved' ? undefined : '';
}

/** 🪙 What it earned. */
function showCoins(line, earned) {
  line.hidden = !wardrobe.shop || !earned;
  const title = titleOf(wardrobe.look());
  line.textContent = `🪙 +${formatScore.format(earned)}${title ? ` · ✨ ${title}` : ''}`;
}

/** On a result: what it unlocked, ready to wear, or else how far the goal is. */
function showUnlocked(line, items) {
  const goal = wardrobe.goal();
  const button = document.createElement('button');
  button.type = 'button';
  button.className = items.length ? 'wear' : 'aim';
  if (items.length) {
    const item = items.find(({ egg }) => egg) ?? items.find(({ after }) => after) ?? items[0];
    line.textContent = item.egg ? '🥚 Your Mystery Egg is hatching! ' : item.after ? `🌱 Your ${itemOf(item.after).name} is growing! ` : items.length === 1 ? `🎁 ${item.name} unlocked! ` : `🎁 ${items.length} new things unlocked! `;
    button.textContent = item.egg ? 'Watch it hatch' : item.after ? 'Watch it grow' : items.length === 1 ? 'Wear it' : 'See them';
    button.addEventListener('click', () => {
      if (items.length > 1 || item.egg || item.after) { myPigeon.open(item); return; }
      wardrobe.wear(item.slot, item.id);
      stall?.paint();
      line.textContent = `Wearing your ${item.name}.`;
      showGoal();
      draw();
      scheduleFrame();
    });
  } else if (goal) {
    line.textContent = '';
    button.textContent = `🎯 ${nameOf(goal, false)}: ${progressText(wardrobe.progress(goal))}`;
    button.addEventListener('click', () => myPigeon.open(goal));
  } else line.textContent = '';
  if (items.length || goal) line.append(button);
}

/** A race you flew counts too (once, when it's decided or you leave after the line): what it adds up to, not the
 *  one-flight goals, since a crash doesn't end a race. */
function settleRace() {
  if (!wardrobe || !race || race.settled || !race.started) return;
  const { me } = race;
  const home = me.finished !== null;
  race.settled = true;
  if (me.out || race.flaps < RACE_FLAPS || !home && !race.over) return;
  const win = home && (!race.party || race.table !== null) && race.racers.length > 1 && won();
  showCoins($('raceCoins'), wardrobe.earn(eaten, home ? (ONE_RACE ? HOME_COINS : race.mode === 'pure' ? RACE_COINS : 0) + (win ? WIN_COINS : 0) : 0));
  const items = wardrobe.settle({ day: lb.singaporeDay(), adds: {
    gates: run.gateIndex, meals: run.heists, trays: run.trayReturns, closes: run.nearMisses,
    races: Number(home), wins: Number(win),
  } });
  showUnlocked($('raceUnlocks'), items);
  myPigeon.keep(items.length > 0);
}

function showProgress() {
  placeRooms();
  showGoal();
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
  if (more.hidden) {
    play.parentElement.after(saveForm, saveNote);
    more.append(...onCard([dailyStatus, $('install'), $('installNote'), $('howto'), $('missions'),
      settingsPanel, $('goalLine'), $('rooms'), boardPanel]));
    more.hidden = false;
    placeRooms(); // (one tap from the result too)
  }
  more.open = false;
  overlay.dataset.result = '';
  result.hidden = false;
  const newBest = run.score > bestAtStart;
  badge.hidden = !newBest;
  stall?.feel(newBest ? 'happy' : 'ouch');
  if (ghostBeaten || (newBest && bestAtStart > 0)) sound.play('best');
  resultScore.textContent = formatScore.format(run.score);
  resultBest.textContent = `Best ${formatScore.format(best)}`;
  const short = bestAtStart + 1 - run.score;
  $('shortNote').textContent = short > 0 && run.score >= bestAtStart * .85 ? `Just ${formatScore.format(short)} short!` : '';
  const friend = todaysChallenge();
  const next = nextRival(todaysRows(), run.score);
  const sent = Math.max(run.score, todaysBest()?.finalScore ?? 0);
  $('resultTarget').textContent = friend
    ? challengeBeaten || sent > friend.score
      ? `You beat your friend's ${formatScore.format(friend.score)}! Send it back`
      : `Beat ${formatScore.format(friend.score)} to win the challenge!`
    : next ? `Just ${formatScore.format(next.score - run.score)} behind ${next.name}!` : '';
  share.hidden = courseDay !== lb.singaporeDay();
  share.textContent = sent > 0 ? `Challenge a friend: beat my ${formatScore.format(sent)}` : 'Challenge a friend';
  $('shareNote').textContent = '';
  showProgress();
  if (wardrobe) {
    showCoins($('resultCoins'), flightStats.coins ?? 0);
    showUnlocked($('unlocks'), flightStats.items ?? []);
  }
  else {
    $('unlocks').textContent = flightStats.rewards.length ? `Unlocked ${flightStats.rewards.join(', ')}!` : '';
    $('missionProgress').textContent = missionProgress(progress, run, flightStats);
  }
  resultStats.textContent = `Best combo ${run.bestCombo} · ${run.nearMisses} close calls · ${run.heists} heists · ${run.trayReturns} trays returned${run.shieldSaves ? ` · ${run.shieldSaves} shield save${run.shieldSaves === 1 ? "" : "s"}` : ""}${ghostBeaten ? " · Ghost beaten!" : ""}`;
  title.hidden = true;
  status.hidden = true;
  friendNote.hidden = true;
  const quips = place?.dress && ['broom', 'table', ...HIGH_CAUSES].includes(run.cause) ? QUIPS_ELSEWHERE[HIGH_CAUSES.has(run.cause) ? 'high' : 'low'] : QUIPS[run.cause];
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
  stall?.top();
  offerSave();
}

function takeInput(requestedMode = mode) {
  if (frozen || document.hidden) return;
  sound.unlock();
  if (race) {
    if (race.started && !race.me.out && flap(race.me)) {
      race.sent.flapped = true;
      race.flaps++;
      showFlap();
    }
    return;
  }
  if (!overlay.hidden && ['race', 'stages'].includes(overlay.dataset.tab)) return; // (choosing a race or a stage: a stray tap starts nothing)
  if (stage && !paused) { tapStage(); return; }
  const starting = run.phase !== 'playing';
  if (starting && run.phase === 'dead' && run.deadFor < RESTART_DELAY) return;
  if (starting && run.phase === 'dead' && overlay.hidden) showResults(); // (still crashing prettily: its result counts all the same)
  if (starting) discardOldDailyTickets();
  if (starting && requestedMode === 'daily') {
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
    showPlace(); // (past midnight: today's place is another one)
    mode = requestedMode;
    currentTicket = tickets[mode].shift() ?? null;
    dailyDay = currentTicket?.day;
    courseDay = dailyDay;
    topTodayUntil = undefined;
    localOnly.hidden = Boolean(currentTicket);
    fullBellyUntil = 0;
    fullBellyShown = false;
    warnedSlipper = 0;
    if (!fastForward) save(flightsKey, ++flights);
    ghost = dailyDay && settings.ghost ? dailyGhost(dailyDay, currentTicket.seed) : null; // (Settings → Show ghost)
    ghostY = ghost?.run.y;
    ghostScore = ghost?.finalScore;
    ghostBeaten = false;
    challengeBeaten = false;
    escapePoints = 0;
    countdown = 0;
    flightStats = { rewards: [], survivedRush: false, daily: Boolean(dailyDay) }; // (today's course)
    eaten = 0;
    if (currentTicket) run.seed = currentTicket.seed;
    else if (!debugSeed) {
      let course = null;
      try { course = JSON.parse(read(courseKey)); } catch { /* No saved course. */ }
      if (course?.day === lb.singaporeDay() && Number.isInteger(course.seed) && course.seed >= 0 && course.seed <= 0xffffffff) {
        run.seed = course.seed;
        courseDay = course.day;
      }
    }
    discardOldFeather();
    feather = lastDeath?.day === courseDay && lastDeath?.seed === run.seed ? lastDeath : null;
    featherPassedAt = undefined;
    ticks = 0;
    taps = [];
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
    score.classList.remove('bump-a', 'bump-b', 'heist-pop');
    shownCombo = -1;
    previousY = run.y;
    previousDistance = run.distance;
    previousFrame = undefined;
    availableTime = 0;
    slowMotion = false;
    overlay.hidden = true;
    delete hud.dataset.home;
    updateHUD();
    // A new flight starts at once: the tap that starts it is also its first flap (a tap at tick 0).
    // (Only resuming after a pause counts 3-2-1.)
    tap(run);
    if (currentTicket) taps.push(ticks);
  } else if (currentTicket) {
    taps.push(ticks);
  }
  updateFlightNote();
  showFlap();
}

function showFlap() {
  renderer.emit('flap', run.distance + PIGEON_X - 19, run.y + 5, run.time);
  sound.play('flap');
}

// 📍 Every race is somewhere in Singapore, the same place for everyone in it: only how it looks.
const placeOfRace = seed => PLACES[Math.floor(sharedLuck(seed, 3000)() * PLACES.length)];
let lastPlace = null;
// 😤 Who was nearest to you in the last race: { key, name, won } (they get a mark in the next one).
let rivalry = null;
const rivalKey = racer => race.party ? `${lobby.party.seat?.code} ${racer.id}` : racer.name;

function startRace() {
  if (frozen || document.hidden) return;
  sound.unlock();
  let luck = debugSeed ? Number(query.get('seed')) >>> 0 : Math.floor(Math.random() * 2 ** 32);
  while (!debugSeed && placeOfRace(luck) === lastPlace) luck = Math.floor(Math.random() * 2 ** 32); // (somewhere else each time)
  const course = raceCourse(luck, savedMode(), { powers: true, kopi: true, wind: true });
  const bots = BOTS.slice(0, PRACTICE_BOTS).map((config, i) => createBot(course, config, i, sharedLuck(course.seed, i)));
  beginRace(course, bots, performance.now() + RACE_COUNTDOWN, savedMode());
}

/** Flying on your own: the party's next race goes without you. */
const busy = () => race ? !race.party && !race.over : run.phase === 'playing';

/** The party's news about a race: a new one to fly, someone finishing or dropping out, the end. */
function partyRace(news) {
  const { party } = lobby;
  if (race?.party && !race.over && race.party !== news?.id) { // (it went on, and ended, while this phone was away)
    race.over = true;
    goHome('race');
  }
  if (!news || party.now() === null) return; // (told again once the clocks agree)
  const mine = news.racers.find(({ id }) => id === party.seat.you);
  if (race?.party !== news.id) {
    if (news.over || mine?.status !== 'flying' || party.declined(news.id) || !party.synced) return;
    if (document.hidden || busy() || party.now() - news.at > RACE_LATE) {
      party.quit(news.id);
      return;
    }
    goHome('race');
    const course = raceCourse(news.seed, news.mode, { powers: news.powers === true, kopi: news.kopi === true, wind: news.wind === true });
    // (ids below 0 are the computer's: every phone flies those itself, with the same luck)
    const rivals = news.racers.filter(racer => racer !== mine).sort((a, b) => b.id - a.id).map(racer => {
      if (racer.id > 0) return createRival(course, racer, RIVAL_COLOURS[partyColour(racer.id)]);
      const i = -racer.id - 1;
      return Object.assign(createBot(course, BOTS[i], i, sharedLuck(news.seed, i)), { id: racer.id, name: `${BOTS[i].name} 🤖` });
    });
    beginRace(course, rivals, party.local(news.at), news.mode, news);
    return;
  }
  race.cutoff = news.cutoff;
  for (const rival of race.rivals) {
    const told = news.racers.find(({ id }) => id === rival.id);
    if (!told || told.status === 'flying') continue;
    if (!rival.remote) { // (flown here as well: the server's word only matters if this phone got it wrong)
      if (told.status === 'finished' || news.over) rival.finished = told.status === 'finished' ? told.k : null;
      continue;
    }
    settleRival(rival, told, race.ticks);
  }
  if (mine.status === 'out') race.me.out = true;
  race.first = race.racers.filter(racer => racer.finished !== null).sort((a, b) => a.finished - b.finished)[0] ?? null;
  if (news.over && !race.over) {
    race.over = true;
    if (mine.status !== 'finished') race.me.finished = null; // (over the line, but after time)
    race.table = news.racers.map(told =>
      ({ place: told.place, bonus: told.bonus, told, racer: told.id === party.seat.you ? race.me : race.rivals.find(rival => rival.id === told.id) }));
    if (!overlay.hidden) {
      fillRaceResults();
      if (won()) sound.play('best');
    }
  }
  race.hudTick = -1;
  scheduleFrame();
}

function partyPositions({ r, p }) {
  if (race?.party !== r || race.over) return;
  for (const news of p) {
    const rival = race.rivals.find(({ id }) => id === news[0]);
    if (rival) hearRival(rival, news, race.ticks);
  }
}

/** Everyone's power-ups in a party race. In the order of their ids, so that every phone gives them the same. */
function partyChaos(kinds) {
  const { party } = lobby;
  const { party: r } = race;
  race.me.id = party.seat.you;
  return createChaos(race.course, [...race.racers].sort((a, b) => a.id - b.id), {
    me: race.me, send: message => party.power({ ...message, r }), late: () => document.hidden || race.due - race.ticks > .5 / TICK,
  }, { hold: true, kinds });
}

function sendPosition() {
  const { party } = lobby;
  const { me, sent, hz } = race;
  if (me.finished !== null || me.out) return;
  const since = race.ticks - sent.ticks;
  // (a flap is told right away: it's what the others can't guess)
  if (since < 1 / TICK / hz && !(sent.flapped && since >= .4 / TICK / hz)) return;
  race.sent = { ticks: race.ticks, flapped: false };
  party.position({ r: race.party, ...newsOf(me) });
}

/** How the computer's pigeons are doing, now and then and whenever one is over the line. Everyone in the race says the same. */
function sendAI() {
  const ai = race.rivals.filter(rival => !rival.remote);
  if (!ai.length) return;
  const home = ai.filter(({ finished }) => finished !== null).length;
  const last = race.ticks >= race.cutoff;
  if (race.ticks - race.toldAI.ticks < 1 / TICK && home === race.toldAI.home && last === race.toldAI.last) return;
  race.toldAI = { ticks: race.ticks, home, last };
  lobby.party.aiPositions({ r: race.party, p: ai.map(bot => {
    const { k, f, score: points, g } = newsOf(bot);
    return [-bot.id, k, f, points, bot.finished !== null, ...g === undefined ? [] : [g]];
  }) });
}

/** `news`: the party's race, or nothing for a practice race. */
function beginRace(course, rivals, startAt, mode, news) {
  Object.assign(run, createRun(course.seed));
  const me = createRacer(course, 'You', run);
  race = { mode, course, me, rivals, racers: [me, ...rivals], ticks: 0, started: false, over: false, first: null, table: null,
    startAt, at: news?.at, count: 0, hudTick: -1, dots: [], view: rivals.map((rival, i) => rival.view ?? {
      name: rival.name, colour: news ? 'ai' : RIVAL_COLOURS[i], distance: 0, y: run.y, vy: 0, radius: RADIUS, crashed: 0 }),
    party: news?.id ?? 0, hz: news?.hz, cutoff: news?.cutoff ?? Infinity, cardAt: Infinity,
    sent: { ticks: -Infinity, flapped: false }, toldAI: { ticks: 0, home: 0, last: false }, flaps: 0, settled: false, due: 0,
    chaos: null, say: null, outcomes: null, place: placeOfRace(course.seed), dress: null, last: false,
    coins: ONE_RACE && Boolean(wardrobe?.shop), food: wardrobe?.kept.food ?? 0, sips: 0, cups: course.cups?.slice(), fakes: null };
  if (race.coins) score.previousSibling.data = '🪙 ';
  const kinds = !news || news.kinds === KINDS.length ? KINDS : FIRST_KINDS; // (a server that doesn't know them all yet)
  race.chaos = !news ? createChaos(course, race.racers, null, { hold: true, kinds }) : news.powers ? partyChaos(kinds) : null;
  flightStats = { rewards: [], survivedRush: false, daily: false };
  eaten = 0;
  ghost = feather = null;
  featherPassedAt = ghostY = ghostScore = undefined;
  paused = slowMotion = false;
  stopResume();
  escapePoints = countdown = fullBellyUntil = warnedSlipper = 0;
  fullBellyShown = false;
  availableTime = 0;
  previousY = run.y;
  previousDistance = run.distance;
  previousFrame = undefined;
  shownCombo = -1;
  renderer.clear();
  score.classList.remove('bump-a', 'bump-b', 'heist-pop');
  localOnly.hidden = true;
  overlay.hidden = true;
  delete hud.dataset.home;
  document.documentElement.classList.toggle('racing', true);
  document.documentElement.classList.toggle('pure-race', mode !== 'score' && !race.coins);
  document.documentElement.classList.toggle('race-done', false);
  race.dots = race.racers.map((racer, i) => {
    const dot = document.createElement('i');
    if (i) dot.style.background = !race.party ? RIVAL_DOTS[i - 1] : racer.remote ? RIVAL_DOTS[partyColour(racer.id)] : AI_DOT;
    else {
      dot.style.background = OWN_DOT;
      dot.dataset.you = 'true';
    }
    return dot;
  });
  sound.setSong();
  if (race.place) setPlace();
  raceTrack.replaceChildren(...race.dots);
  raceTrack.hidden = false;
  updateHUD();
  updateFlightNote();
  scheduleFrame();
}

/** 📍 Where it is, said until GO, and who to get even with if they're in it again. */
function setPlace() {
  const { place } = race;
  lastPlace = place;
  race.dress = dressOf(SCENES[place.id]);
  renderer.setScene(SCENES[place.id]);
  const again = rivalry ? race.rivals.findIndex(rival => rivalKey(rival) === rivalry.key) : -1;
  if (again >= 0) {
    race.view[again].name = `😤 ${race.view[again].name}`;
    race.dots[again + 1].dataset.rival = 'true';
  }
  const [name, line] = $('racePlace').children;
  name.textContent = `${place.icon} ${place.name}`;
  line.textContent = again >= 0 ? againText(rivalry) : race.course.cups ? race.course.winds ? 'Look for ☕ and 🌀 to go faster!' : 'Grab the ☕ to fly faster!' : '';
  rivalry = null; // (this race makes the next one)
  $('racePlace').hidden = false;
}

/** How it stands (or ended) between you and whoever is nearest, or null while that can still change. */
function duelNow() {
  if (race.me.out || !race.started) return null;
  // (in a pure race whoever is home stays where they are; points wait for the end, and a party for the server's word)
  const settled = race.over || race.mode !== 'score' && !race.party && race.me.finished !== null;
  if (!settled) return null;
  const duel = nearest(raceTable(), race.me, race.mode, null);
  return duel && (race.over || duel.other.racer.finished !== null) ? duel : null;
}

/** Back to Endless, exactly as it was before the race. */
function leaveRace() {
  settleRace();
  $('racePlace').hidden = true;
  showPlace();
  if (race.coins) score.previousSibling.data = 'Score ';
  if (race.party && !race.over) lobby.party.quit(race.party);
  race = null;
  showSkill();
  Object.assign(run, createRun(debugSeed ? Number(seed) : Math.floor(Math.random() * 2 ** 32)));
  renderer.clear();
  availableTime = 0;
  hudBoard = undefined;
  raceTrack.hidden = raceCount.hidden = true;
  $('raceResult').hidden = true;
  document.documentElement.classList.toggle('racing', false);
  document.documentElement.classList.toggle('pure-race', false);
  document.documentElement.classList.toggle('race-done', false);
}

function showRivalLook() {
  const percent = Math.round(rivalShown * 100);
  $('rivalShown').value = String(percent);
  $('rivalShown').setAttribute('aria-valuetext', percent ? `${percent}%` : 'Hidden');
  $('rivalShownValue').textContent = percent ? `${percent}%` : 'Hidden';
  drawRivalPreview($('rivalPreview'), rivalShown);
}

function showTab(tab) {
  overlay.dataset.tab = tab;
  for (const [name, button] of Object.entries(tabs)) button.setAttribute('aria-current', name === tab ? 'page' : 'false');
  $('raceMenu').hidden = tab !== 'race' || !$('raceResult').hidden;
  if (tab === 'stages' && !stageMap.showing) stageMap.open();
  if (tab === 'race') showMode('race', savedMode());
  $('rivalLook').hidden = tab !== 'race';
  if (tab === 'race') showRivalLook();
  lobby?.show(tab === 'race', !$('raceResult').hidden);
}

/** The top-left button and the tabs: stop whatever is going on and show a tab's start screen (by default the one you
 *  were in). An unfinished flight isn't a result. */
function goHome(tab = race ? 'race' : stage ? 'stages' : 'endless') {
  if (frozen) return;
  standingsScreen?.close();
  skillGuide?.close();
  ideas?.close();
  themes?.close();
  myPigeon?.close();
  stall?.close();
  if (stage) leaveStage();
  showPlace(); // (another day, another place of the day)
  if (race) leaveRace();
  else Object.assign(run, createRun(debugSeed ? Number(seed) : Math.floor(Math.random() * 2 ** 32)));
  rememberBest();
  currentTicket = ghost = feather = finishedRun = toSave = flightStats = null;
  paused = slowMotion = fullBellyShown = false;
  stopResume();
  clearTimeout(retryTimer);
  fullBellyUntil = countdown = availableTime = 0;
  previousY = run.y;
  previousDistance = run.distance;
  previousFrame = undefined;
  shownCombo = -1;
  renderer.clear();
  score.classList.remove('bump-a', 'bump-b', 'heist-pop');
  sound.setMood('calm');
  if (!more.hidden) { // (the result card had tucked these away: back in the start card's order)
    play.parentElement.after(...onCard([dailyStatus, share, $('install'), $('installNote'), $('shareNote'), $('howto'), $('missions'),
      settingsPanel, $('goalLine'), $('rooms'), saveForm, saveNote, boardPanel]));
    more.hidden = true;
  }
  delete overlay.dataset.result;
  stall?.feel('');
  hud.dataset.home = '';
  result.hidden = share.hidden = localOnly.hidden = saveForm.hidden = boardPanel.hidden = true;
  title.hidden = status.hidden = friendNote.hidden = false;
  $('shareNote').textContent = '';
  play.setAttribute('aria-describedby', 'status');
  play.textContent = 'Play';
  showTab(tab);
  resetBoardRequest();
  showNote('');
  showProgress();
  overlay.hidden = false;
  stall?.top();
  offerSave(); // (a crash that wasn't saved yet can still be)
  updateHUD();
  updateFlightNote();
  draw();
  scheduleFrame();
}

const raceTimeLeft = () => Math.max(0, Math.ceil(GRACE_TIME - (race.ticks - race.first.finished) * TICK));

function raceDeadline() {
  if (race.over || race.me.out || !overlay.hidden) return ''; // (on the result card it's a line of its own)
  const left = raceTimeLeft();
  return `${race.first === race.me ? 'You' : race.first.name} finished! ${left} s left`;
}

function updateRaceHUD() {
  if (race.hudTick >= 0 && race.ticks - race.hudTick < 12 && !race.over) return; // (ten times a second)
  race.hudTick = race.ticks;
  for (const rival of race.rivals) if (rival.remote) countRival(rival, race.ticks);
  race.racers.forEach((racer, i) => { race.dots[i].style.left = `${(raceProgress(racer) * 94).toFixed(1)}%`; });
  const { place, bonus } = standingsNow(race.racers, race.mode, race.ticks).find(entry => entry.racer === race.me);
  const last = !race.over && lastGates(race.me);
  if (last && !race.last && !race.say) { // (a warning goes first)
    race.last = true;
    race.say = { text: `LAST ${LAST_GATES}!`, colour: '#ffdc65', until: race.ticks + SAY_TIME / TICK };
    sound.play('bell');
  }
  const duel = last && nearest(standingsNow(race.racers, race.mode, race.ticks), race.me, race.mode, race.ticks);
  setHUDText(target, duel ? `${ordinal(place)} · ${chaseText(duel)}` : race.started ? `${ordinal(place)} of ${race.racers.length}${race.mode === 'score' ? ` · bonus ${bonus}` : ''}` : '');
  if (!overlay.hidden) fillRaceResults();
}

// (nobody has won while others can still have more points, or, in a party, before the server's final word)
const raceTable = () => race.table ?? standings(race.racers, race.mode);
/** In a pure race points don't count, so there's no Lunch Rush: no banner, bell, orange air or fast music. */
const noRush = () => stage ? !stage.course.extra.rush || stage.flight.done : Boolean(race) && race.mode !== 'score';
const decided = () => race.over || !race.party && race.mode !== 'score';
const won = () => race.me.finished !== null && decided() && raceTable().some(({ racer, place }) => racer === race.me && place === 1);

function fillRaceResults() {
  const table = raceTable();
  const mine = table.find(entry => entry.racer === race.me);
  const waiting = !race.over && race.racers.some(racer => racer.finished === null);
  $('raceTitle').textContent = race.me.out ? 'You dropped out' : race.me.finished === null ? 'Time’s up!' :
    !decided() ? 'You’re over the line!' : won() ? 'You won! 🏆' : `You came ${ordinal(mine.place)}`;
  $('raceList').replaceChildren(...table.map(({ racer, place, bonus, told }) => {
    // (once it's decided, everyone's card says what the server says)
    const points = told ? told.score : racer.run.score;
    const gate = 1 + (told ? gateAfter(race.course, flownTo(race.course, told.f)) : racer.run.gateIndex);
    const li = document.createElement('li');
    if (racer === race.me) li.dataset.you = 'true';
    const time = racer.finished !== null ? `${(racer.finished * TICK).toFixed(1)} s` : racer.out ? 'out' :
      waiting && !(racer === race.me && race.party) ? 'flying…' : `gate ${gate}`;
    for (const [className, value] of [['place', `${place}.`], ['who', racer.name], ['time', time],
      ...race.mode === 'score' ? [['points', formatScore.format(points + bonus)]] : []]) {
      const span = document.createElement('span');
      span.className = className;
      span.textContent = value;
      li.append(span);
    }
    return li;
  }));
  const points = mine.told ? mine.told.score : run.score;
  $('raceBig').hidden = !stall || race.me.finished === null;
  $('raceBigNumber').textContent = race.mode === 'score' ? formatScore.format(points + mine.bonus) : `${((race.me.finished ?? 0) * TICK).toFixed(1)} s`;
  $('raceBigPlace').textContent = decided() ? `· ${ordinal(mine.place)} of ${table.length}` : '';
  $('raceStamp').hidden = !won();
  if (stall && !overlay.hidden) feelRace();
  $('raceSum').textContent = race.mode !== 'score' || race.me.finished === null ? '' :
    `${formatScore.format(points)} points + ${formatScore.format(mine.bonus)} finish bonus`; // (the sum is right above)
  const duel = duelNow();
  $('raceDuel').textContent = duel ? endText(duel) : '';
  if (duel) rivalry = { key: rivalKey(duel.other.racer), name: shortName(duel.other.racer), won: duel.gap < 0 };
  $('raceNote').textContent = waiting && race.first ? `${raceTimeLeft()} s left for the others` : !duel && race.mode !== 'score' && race.me.finished !== null &&
    table.some(({ racer }) => racer !== race.me && racer.finished === race.me.finished) ? 'Level finish: you share the place.' : '';
}

/** The pigeon beside the result: glad when you won, sore when you didn't make it. */
function feelRace() {
  const mood = won() ? 'happy' : race.me.finished === null ? 'ouch' : '';
  if (race.mood === mood) return;
  race.mood = mood;
  stall.feel(mood);
}

function showRaceResults() {
  if (!race.settled) {
    $('raceUnlocks').textContent = '';
    $('raceCoins').hidden = true;
  }
  fillRaceResults();
  if (won()) sound.play('best');
  $('raceResult').hidden = false;
  document.documentElement.classList.toggle('race-done', true);
  $('raceAgain').hidden = Boolean(race.party); // (the party's leader has a button of their own)
  showTab('race');
  overlay.hidden = false;
  const list = $('raceList');
  const place = raceTable().findIndex(({ racer }) => racer === race.me);
  list.scrollTop = place / race.racers.length * list.scrollHeight - list.clientHeight / 2; // (your own row is in sight)
  if (stall) {
    feelRace();
    stall.top();
  }
}

function raceFrame(now) {
  previousFrame = now;
  // (in a party by the server's clock: a phone's own may stand still while it sleeps)
  const elapsed = (now - (race.party ? lobby.party.local(race.at) : race.startAt)) / 1000;
  if (elapsed < 0) {
    const left = Math.ceil(-elapsed);
    if (left !== race.count) {
      race.count = left;
      raceCount.textContent = left > 3 ? '' : String(left);
      raceCount.hidden = false;
      if (left <= 3) sound.play('bell');
    }
    run.readyFor = RACE_COUNTDOWN / 1000 + elapsed; // (hovering until GO)
  } else {
    if (!race.started) {
      race.started = true;
      for (const racer of race.racers) startRacer(racer);
      showFlap();
      sound.play('milestone');
      raceCount.textContent = 'GO!';
      $('racePlace').hidden = true;
    }
    if (!raceCount.hidden && elapsed > .7) raceCount.hidden = true;
    const due = race.due = elapsed / TICK;
    for (let i = 0; i < RACE_CATCH_UP && race.ticks < Math.floor(due) && !race.over; i++) tick();
    availableTime = Math.max(0, Math.min(1, due - race.ticks)) * TICK;
    if (race.party) {
      sendPosition();
      sendAI();
      if (race.me.finished !== null) race.cardAt = Math.min(race.cardAt, now + RACE_CARD_DELAY * 1000);
      const stopped = race.me.finished === null && (race.over || race.me.out || race.ticks >= race.cutoff);
      if (overlay.hidden && (stopped || now >= race.cardAt)) showRaceResults();
    } else if (overlay.hidden && (race.over || race.me.finished !== null &&
        (race.ticks - race.me.finished) * TICK >= RACE_CARD_DELAY)) showRaceResults();
    if ((race.over || ONE_RACE && decided() && race.me.finished !== null) && !overlay.hidden) settleRace();
  }
  showSkill();
  updateHUD();
  updateFlightNote();
  draw();
  scheduleFrame();
}

const SAY_TIME = 1.4; // seconds
const OWN_SKILL = {
  uncle: 'UNCLE GOES CRAZY!', ghost: 'GHOST PIGEON!', rice: 'EXTRA RICE PACKED!', mynah: 'MYNAH MAFIA!',
  blackout: 'LIGHTS OUT!', chope: 'CHOPE!', buffet: 'FREE BUFFET!', monsoon: 'MONSOON!', otter: 'OTTERS GOT YOU 2 MORE!',
};
const TIMED_SKILLS = new Set(['mynah', 'blackout', 'buffet', 'monsoon']);
const OUTCOMES = new Set(['hit', 'dodge', 'through', 'saved']);
const riceSaved = 'EXTRA RICE SAVED YOU!';
const racerName = racer => racer.name.replace(/ 🤖$/, '');

/** What the power-ups did this tick, as far as it's about you: a line at the top, and a sound. */
function stepChaos() {
  race.chaos.step();
  const { me } = race;
  let ateRice = false;
  let warning = null;
  const say = (text, colour, hits) => { race.say = { text, colour, hits, until: race.ticks + SAY_TIME / TICK }; };
  for (const { type, kind, by, to, asked } of race.chaos.events) {
    const name = racer => racerName(racer).toUpperCase();
    if (OUTCOMES.has(type) && by === me && to && to !== me) {
      const born = performance.now() / 1000;
      race.outcomes = (race.outcomes ?? []).filter(outcome => born - outcome.born < SAY_TIME);
      race.outcomes.push({ type, name: racerName(to), colour: race.view[race.rivals.indexOf(to)]?.colour, born });
    }
    if ((type === 'launch' || type === 'ask') && by === me) { // (in a party: at once, before the server has said who)
      say(OWN_SKILL[kind] ?? (to ? `CROW AFTER ${name(to)}!` : 'ANGRY CROW!'), '#7dff2a');
      if (!asked) sound.play(kind === 'ghost' || kind === 'rice' ? 'shield' : 'bell');
    } else if (type === 'launch' && to === me) {
      const side = kind === 'chope' && race.chaos.view(me).chope?.side;
      const what = {
        uncle: 'CALLED UNCLE!', crow: 'SENT A CROW!', mynah: 'SENT THE MYNAHS!',
        blackout: 'CUT THE LIGHTS!', chope: `CHOPED! FLY ${side === 'top' ? 'LOW' : 'HIGH'}!`,
        buffet: 'MADE YOU FAT!', monsoon: 'SENT RAIN! FLY HIGH!',
      }[kind];
      if (what) warning = `${name(by)} ${what}`;
      sound.play(kind === 'uncle' ? 'oi' : 'slipperWarning');
    } else if (type === 'rice' && !to.remote) {
      renderer.emit('rice', to.run.distance + PIGEON_X - 10, to === me ? previousY : to.run.y, run.time);
      ateRice ||= to === me;
    } else if (type === 'hit' && by === me) {
      const hits = [...race.say?.hits ?? [], name(to)];
      say(`YOU GOT ${hits.length > 2 ? hits.length : hits.join(' & ')}!`, '#7dff2a', hits);
      if (hits.length < 4) sound.play('milestone');
    } else if (to === me && OUTCOMES.has(type) && type !== 'hit') {
      say({ dodge: TIMED_SKILLS.has(kind) ? 'SURVIVED!' : 'DODGED!', through: 'RIGHT THROUGH!', saved: 'HELMET SAVED YOU!' }[type], '#7dff2a');
      if (kind === 'crow') sound.play('slipperWhizz');
    } else if (type === 'held' && by === me) sound.play('shield');
    else if (type === 'nobody' && by === me) say(kind === 'rice' ? 'ALREADY GOT RICE!' : 'NOBODY TO HIT YET!', '#fff6df');
    else if (OUTCOMES.has(type) && by === me && to && !race.say?.hits) {
      say(type === 'dodge' ? `${name(to)} DODGED!` : type === 'through' ? `RIGHT THROUGH ${name(to)}!` : `${name(to)} WAS SAVED!`, '#fff6df');
    }
  }
  const { fakes } = race.chaos.view(me);
  if (fakes && race.fakes !== fakes.from && run.time > fakes.from - TICK / 2) { // (☕ two ticks at once may pass that moment)
    race.fakes = fakes.from;
    if (run.time < fakes.from + 1.5 * TICK) say('WHICH ONE IS YOU?', '#ff8a7a');
  }
  if (ateRice) {
    say(riceSaved, '#7dff2a');
    sound.play('shield');
  }
  if (warning) say(warning, '#ff8a7a'); // (before anything else there is to say)
  if (race.say?.until <= race.ticks) race.say = null;
}

/** The whole field moves one tick; your own flight then goes through the same effects as in Endless. */
function stepRace() {
  race.ticks++;
  if (!race.me.out && race.ticks <= race.cutoff) stepRacer(race.me);
  if (race.ticks <= race.cutoff) for (const rival of race.rivals) if (!rival.remote) stepBot(rival, race.chaos && (() => race.chaos.pilot(rival)) || undefined);
  if (race.chaos && race.ticks <= race.cutoff) stepChaos();
  if (noRush()) run.rush = false;
  if (race.me.sips > race.sips) { // ☕
    race.sips = race.me.sips;
    race.cups = race.cups.filter(cup => cup !== race.course.cups[race.me.cup - 1]);
    race.say = { text: 'KOPI BOOST!', colour: '#ffdc65', until: race.ticks + SAY_TIME / TICK };
    sound.play('kopi');
  }
  if (race.me.wind > .25) { // 🌀 (once for each)
    const fan = race.course.winds.findLast(({ from }) => run.distance + PIGEON_X >= from);
    if (fan !== race.fan) {
      race.fan = fan;
      race.say = { text: 'FAN WIND!', colour: '#8fe3ff', until: race.ticks + SAY_TIME / TICK };
      sound.play('wind');
    }
  }
  for (const racer of race.racers) if (racer.finished === race.ticks) race.first ??= racer;
  if (race.me.finished === race.ticks) {
    Object.assign(run, { slippers: [], thrower: null, nextThrow: null, wanted: 0, heat: 0 });
    sound.setMood('calm');
    if (race.party) {
      const { k, f, score: points, g } = newsOf(race.me);
      lobby.party.finish({ r: race.party, k, f, score: points, ...g === undefined ? {} : { g } });
    }
  }
  if (race.party || !raceOver(race.racers, race.ticks)) return; // (a party's race ends when the server says so)
  race.over = true;
  if (race.mode === 'score' && !overlay.hidden && won()) sound.play('best');
}

// ---- 🗺️ stages
const CARD_AFTER = .95; // seconds after the finish line (a boss is worth a longer look)
const BOSS_CARD_AFTER = 2.6;
const HELMET_AFTER = 3; // crashes in a row
const goldRun = Boolean(wardrobe?.shop); // ⭐ prizes for the golden hoops, and 🪙 after each (see BAG in stages.mjs)
/** What the record knows of the stages made on another phone. */
function learnStages() {
  if (!goldRun || !stageMap || !stageProgress.learn(wardrobe.stage)) return;
  wardrobe.keepStages(stageProgress.how);
  if (!stage) stageMap.refresh();
}
const SKIP_AFTER = 5;

function showStage(n) {
  if (frozen || document.hidden) return;
  sound.unlock();
  const crashes = stage?.n === n ? stage.crashes : 0;
  if (stage) leaveStage();
  stageProgress.visit(n);
  lastStage = n;
  const course = stageCourse(n);
  stage = { n, course, flight: null, crashes, wonAt: 0, hoopAt: 0, trail: [], say: null, helmet: false, paint: null, items: stage?.items ?? [], coins: 0,
    scene: SCENES[PLACES[course.place].id], settled: false };
  ghost = feather = null;
  featherPassedAt = ghostY = ghostScore = undefined;
  stopResume();
  overlay.hidden = true;
  localOnly.hidden = true;
  delete hud.dataset.home;
  const { classList } = document.documentElement;
  classList.toggle('staging', true);
  classList.toggle('stage-eats', Boolean(course.extra.weight) || course.words.includes('m '));
  const dot = document.createElement('i');
  dot.dataset.you = 'true';
  raceTrack.replaceChildren(dot);
  raceTrack.hidden = false;
  renderer.setScene(stage.scene);
  sound.setSong();
  readyStage();
}

/** At the start of it, hovering until the first tap. */
function readyStage() {
  const { course } = stage;
  document.documentElement.classList.toggle('stage-won', false);
  stage.flight = createFlight(course, run, { helmet: stage.helmet, gold: goldRun && wardrobe.bag(stage.n) < BAG });
  Object.assign(stage, { wonAt: 0, hoopAt: 0, trail: [], say: null, settled: false, bag: null });
  const flock = [];
  for (let n = 1; n <= READY; n++) if (stageProgress.how(n)) flock.push([n, stageProgress.how(n) === 2]);
  stage.paint = stagePainter(Object.assign(stage.sight = { won: null, hoopAt: null, trail: stage.trail, flock }, { flight: stage.flight, scene: stage.scene }));
  flightStats = { rewards: [], survivedRush: false, daily: false };
  eaten = ticks = 0;
  paused = slowMotion = fullBellyShown = false;
  escapePoints = countdown = fullBellyUntil = warnedSlipper = availableTime = 0;
  previousY = run.y;
  previousDistance = run.distance;
  previousFrame = undefined;
  shownCombo = -1;
  renderer.clear();
  const intro = $('stageIntro');
  const [number, name, about] = intro.children;
  number.textContent = isBoss(stage.n) ? `Stage ${stage.n} · Boss` : `Stage ${stage.n}`;
  name.textContent = course.name;
  about.textContent = course.about;
  if (goldRun) {
    const best = wardrobe.bag(stage.n);
    const hint = intro.children[3] ?? intro.appendChild(document.createElement('small'));
    hint.textContent = stageProgress.how(stage.n) === 2 ? best === BAG ? '⭐ Got it! Bag full!' : `⭐ Got it! 🪙\u00a0${BAG - best} left to win` :
      stageProgress.golden() ? `⭐ Golden hoop: a star + up to 🪙\u00a0${BAG}` : '⭐ Fly through the golden hoop, then finish: stars win you special friends!';
  }
  intro.hidden = false;
  $('stageHelp').hidden = true;
  updateHUD();
  updateFlightNote();
  draw();
  scheduleFrame();
}

function tapStage() {
  if (stage.flight.done || !overlay.hidden) return;
  if (run.phase === 'dead') {
    if (run.deadFor < RESTART_DELAY) return;
    readyStage(); // (and off at once: the tap is the first flap, as in Endless)
  }
  if (run.phase === 'ready') {
    $('stageIntro').hidden = true;
    startFlight(stage.flight);
    previousY = run.y;
    const { boss } = stage.course.extra;
    if (boss?.lines[0]) shout(boss.lines[0]);
  } else tap(run);
  showFlap();
}

const shout = (text, colour = '#ffb3a1', seconds = 1.5) => { stage.say = { text, colour, until: run.time + seconds }; };

function stepStage() {
  const { flight, course } = stage;
  const gate = run.gateIndex;
  if (flight.done && coasts(flight)) tap(run);
  stepFlight(flight);
  if (noRush()) run.rush = false;
  stage.trail.push(run.y);
  if (stage.trail.length > 90) stage.trail.shift();
  for (const event of flight.events) {
    if (event === 'hoop') {
      stage.hoopAt = run.time;
      sound.play('best');
      renderer.emit('lesson', WIDTH / 2, 205, run.time, '⭐ GOLDEN!');
      if (settings.vibration) navigator.vibrate?.(20);
    } else if (event === 'coin') sound.play('crumb', flight.caught.size);
    else if (event === 'crow') {
      sound.play('oi');
      shout('A CROW! IT DIVES WHEN IT TURNS RED', '#fff6df', 1.6);
    } else if (event === 'finish') winStage();
  }
  if (run.gateIndex !== gate && !flight.done) {
    const line = course.extra.boss?.lines[run.gateIndex];
    if (line) {
      shout(line);
      sound.play('oi');
    }
  }
  if (run.phase === 'dead' && flight.bag && !flight.dropped) {
    flight.dropped = true;
    renderer.emit('lesson', WIDTH / 2, 205, run.time, 'Dropped the bag!');
  }
  if (stage.say?.until < run.time) stage.say = null;
  const { sight } = stage;
  sight.won = stage.wonAt ? run.time - stage.wonAt : null;
  sight.hoopAt = stage.hoopAt ? run.time - stage.hoopAt : null;
  if (stage.wonAt && overlay.hidden && sight.won >= (course.extra.boss ? BOSS_CARD_AFTER : CARD_AFTER)) showStageResult();
}

/** What it adds up to: the gates (your bird grows), the food, the days. No scores and no one-flight goals. */
function settleStage() {
  if (stage.settled || !wardrobe) return;
  stage.settled = true;
  const gates = Math.min(run.gateIndex, stage.course.count);
  stage.coins += wardrobe.earn(eaten);
  stage.items.push(...wardrobe.settle({ day: gates ? lb.singaporeDay() : '', adds: { gates, meals: run.heists, trays: run.trayReturns, closes: run.nearMisses } }));
  setTimeout(() => myPigeon?.keep(), 0);
}

function crashedOnStage() {
  stage.crashes++;
  settleStage();
  const { crashes, n } = stage;
  const help = crashes >= HELMET_AFTER;
  $('stageHelp').hidden = !help;
  $('stageHelmet').hidden = stage.helmet;
  $('stageSkip').hidden = crashes < SKIP_AFTER || n >= READY || stageProgress.how(n) > 0;
}

function winStage() {
  const { n, flight, course } = stage;
  stage.wonAt = run.time;
  stage.got = stageProgress.clear(n, Boolean(flight.hoop));
  stage.crashes = 0;
  if (flight.gold && flight.hoop) {
    stage.bag = { bag: flight.bag, best: wardrobe.bag(n) };
    stage.coins += wardrobe.bank(n, flight.bag);
  }
  if (goldRun) stage.items.push(...wardrobe.keepStages(stageProgress.how));
  settleStage();
  const flock = [[n, stageProgress.how(n) === 2]];
  // (after a boss everyone comes: all twenty of the place, or at the very end the whole flock)
  const from = n === 200 ? 1 : isBoss(n) ? course.place * STAGES_A_PLACE + 1 : n - 6;
  for (let other = n - 1; other >= Math.max(1, from); other--) if (stageProgress.how(other)) flock.push([other, stageProgress.how(other) === 2]);
  stage.sight.flock = flock;
  if (course.extra.boss) {
    shout(course.extra.boss.end, '#ffdc65', 2.4);
    sound.play('rushSurvived');
  }
  sound.play('best');
  document.documentElement.classList.toggle('stage-won', true);
}

function showStageResult() {
  const { n, flight, got } = stage;
  stageMap.showResult(n, { ...got, hoop: Boolean(flight.hoop), bag: stage.bag, last: n % STAGES_A_PLACE === 0 });
  stageMap.coins.hidden = true;
  if (wardrobe) {
    showCoins(stageMap.coins, stage.coins);
    const items = stage.items.splice(0);
    if (items.length) showUnlocked(stageMap.unlocks, items);
    const prize = items.findLast(({ what }) => what === 'stars');
    if (prize) stageMap.showPrize(prize);
  }
  stage.coins = 0;
  overlay.dataset.result = '';
  showTab('stages');
  overlay.hidden = false;
  stall?.feel('happy');
  stall?.top();
}

function stageNote() {
  if (!overlay.hidden || stage.flight.done) return '';
  return run.phase === 'ready' ? 'Tap to fly!' : run.phase === 'dead' && run.deadFor > .3 ? 'Tap to try again' : '';
}

function updateStageHUD() {
  setHUDText(target, `Stage ${stage.n} · ${stage.course.name}`);
  raceTrack.firstChild.style.left = `${((stage.flight.done ? 1 : progressOf(stage.flight)) * 94).toFixed(1)}%`;
}

function stageView(time) {
  const { course, flight, paint, say } = stage;
  const { finishX, gateAt } = course;
  return { gateAt, finishX, rivals: [], stage: paint,
    chaos: { ...sights(flight, run.phase === 'ready' ? run.time : time), say: say?.text, sayColour: say?.colour } };
}

/** Back to Endless, exactly as it was. */
function leaveStage() {
  stage = null;
  stageMap.hideResult();
  $('stageIntro').hidden = $('stageHelp').hidden = raceTrack.hidden = true;
  for (const name of ['staging', 'stage-eats', 'stage-won']) document.documentElement.classList.toggle(name, false);
  showPlace();
  renderer.clear();
  hudBoard = undefined;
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

function startSlowMotion() {
  if (race || reducedMotion || paused || resumeTimer || frozen || run.phase !== 'playing' ||
      previousFrame - lastSlowMotion < SLOW_MOTION_COOLDOWN) return;
  lastSlowMotion = previousFrame;
  slowMotion = true;
}

function flightTimeScale(now) {
  if (!slowMotion || run.phase !== 'playing') return 1;
  const recovery = Math.max(0, (now - lastSlowMotion - SLOW_MOTION_HOLD) / SLOW_MOTION_RECOVERY);
  if (recovery >= 1) {
    slowMotion = false;
    return 1;
  }
  return SLOW_MOTION_SCALE + (1 - SLOW_MOTION_SCALE) * recovery * (2 - recovery);
}

function tick() {
  if (race && race.me.finished !== null) { // (over the line: only the others still fly)
    run.pickups.length = 0;
    previousY = run.y;
    previousDistance = run.distance;
    stepRace();
    return;
  }
  previousY = run.y;
  previousDistance = run.distance;
  const wasPlaying = run.phase === 'playing';
  const wasRush = run.rush;
  const previousScore = run.score;
  const previousThrower = run.thrower;
  const previousThrows = run.throws;
  const previousGained = race?.me.gained;
  const slipperHitRange = hitRadius(run) + SLIPPER_RADIUS;
  let comboMultiplier = Math.min(3, run.combo);
  if (race) {
    stepRace();
    previousY = race.me.previousY; // (put back in the gap after a crash: no gliding there)
  } else if (stage) stepStage();
  else step(run);
  renderer.updateSlipperWarning(run);
  if (wasPlaying && ghost) {
    ghostY = ghost.run.y;
    if (!stepReplay(ghost) || ghost.run.phase === 'dead') ghost = null;
  }
  if (wasPlaying && ghostScore !== undefined && run.score > ghostScore) {
    ghostBeaten = true;
    ghostScore = undefined;
  }
  if (run.phase === 'playing') {
    const worldX = run.distance + PIGEON_X;
    const before = previousDistance + PIGEON_X;
    if (feather) discardOldFeather();
    if (feather && featherPassedAt === undefined && run.distance > feather.distance) {
      featherPassedAt = run.time;
      sound.play('feather');
    }
    const gate = gateAt(run.gateIndex);
    if (!stage && !taughtTable && run.gateIndex <= 2) {
      const table = gateAt(2);
      if (table.x - run.distance <= WIDTH - 26) {
        const food = table.items.find(item => item.type === 'wing');
        if (food) renderer.emit('lesson', WIDTH - 98, food.y, run.time, race?.coins ? 'Swoop for coins!' : `Swoop for +${heistPoints(run, food.type)}!`);
        taughtTable = true;
        save(tableLessonKey, 'true');
      }
    }
    if (!taughtShield) {
      for (let i = run.gateIndex; ; i++) {
        const visible = i === run.gateIndex ? gate : gateAt(i);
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
  const warning = run.phase === 'playing' && !noRush() ? rushCountdown(run.time) : 0;
  if (warning && warning !== countdown) sound.play('bell');
  countdown = warning;
  if (run.phase === 'playing' && run.thrower !== previousThrower && run.thrower?.release > run.time) {
    sound.play('slipperWindup');
  }
  if (run.throws !== previousThrows) sound.play('throw');
  if (wasPlaying) ticks++;
  if (run.rush && !wasRush) sound.play('rush');
  const milestone = Math.floor(run.score / MILESTONE_STEP);
  const reachedMilestone = milestone > Math.floor(previousScore / MILESTONE_STEP);
  const wallTime = previousFrame / 1000;
  if (reachedMilestone && !stage) {
    renderer.emit('milestone', WIDTH / 2, 145, run.time, MILESTONES[(milestone - 1) % MILESTONES.length], wallTime);
    sound.play('milestone');
  }
  if (!race && !stage && run.score > best) best = run.score;
  let bumpScore = reachedMilestone && !stage;
  let heistPop = false;
  let vibration = 0;
  for (let i = 0; i < run.pickups.length; i++) {
    const item = run.pickups[i];
    const before = race?.coins ? coinsSoFar() : 0;
    if (item.type === 'heist' || item.type === 'fries' || item.type === 'crumb') eaten += item.points;
    if (item.type === 'heist' || item.type === 'trayReturn') bumpScore = true;
    if (item.type === 'trayReturn') renderer.rememberTrayReturns(run);
    if (item.type === 'escapeBonus') escapePoints += item.points;
    else if (item.type === 'escape') {
      renderer.emit('escape', item.x, item.y, run.time, race?.coins ? 0 : escapePoints, wallTime);
      escapePoints = 0;
    } else renderer.emit(item.type, item.x, item.y, run.time, race?.coins ? { ...item, label: coinLabel(item.type, before) } : item, wallTime);
    if (!(stage?.flight.gold && stage.flight.hoop && (item.type === 'crumb' || item.type === 'crumbJingle'))) sound.play(item.type, item.crumbChain ?? item.multiplier); // (coins have their own ding)
    if (item.type === 'comboBroken') comboMultiplier = 0;
    if (item.type === 'close' || item.type === 'fries') {
      if (item.multiplier > comboMultiplier && item.multiplier > 1) {
        if (item.multiplier === 3) bumpScore = true;
        sound.play('combo', item.multiplier);
      }
      comboMultiplier = item.multiplier;
    }
    if (item.type === 'close') vibration = Math.max(vibration, 12);
    if (item.type === 'heist') {
      heistPop = true;
      vibration = 25;
      if (run.heists === 1 && !race) { // (in a race nobody is chased for it)
        const uncle = gateAt(Number(item.key.slice(6))).uncle;
        const throwerX = run.distance + PIGEON_X + distanceAt(run.nextThrow) - distanceAt(run.time) + SLIPPER_ORIGIN_X;
        renderer.emit('oi', (uncle?.x ?? throwerX) + 30, (uncle?.y ?? SLIPPER_ORIGIN_Y) - 76,
          run.time, 'OI! My satay!', wallTime);
      }
    }
    if (item.type === 'shieldSaved') vibration = 25;
    if (item.type === 'heist' && !race && !taughtSteal && run.phase === 'playing') {
      renderer.emit('lesson', WIDTH / 2, 325, run.time, `WANTED! Next steal ×${nextHeistMultiplier(run)}`);
      taughtSteal = true;
      save(stealLessonKey, 'true');
    }
    if (item.type === 'rushSurvived') flightStats.survivedRush = true;
  }
  const friend = !race && !stage && wasPlaying && todaysChallenge();
  if (friend && !challengeBeaten && run.score > friend.score) {
    challengeBeaten = true;
    if (run.phase === 'playing') {
      renderer.emit('challengeBeaten', WIDTH / 2, 145, run.time, undefined, wallTime);
    }
  }
  if (run.phase === 'playing') {
    if (run.weight >= 5 && !fullBellyShown) {
      fullBellyShown = true;
      fullBellyUntil = run.time + 1.8;
    }
    for (let i = 0; i < run.slippers.length; i++) {
      const shoe = run.slippers[i];
      // Use the same crossing tick as the engine, after it has resolved contact.
      const past = run.time - shoe.arrives;
      if (past > -TICK / 2 && past < (race && race.me.gained !== previousGained ? 1.5 : .5) * TICK) {
        const clearance = Math.abs(shoe.y - run.y) - slipperHitRange - (shoe.size ?? SLIPPER_RADIUS) + SLIPPER_RADIUS;
        if (clearance > 0 && clearance <= 14) {
          startSlowMotion();
          renderer.whizz(wallTime);
          sound.play('slipperWhizz');
        }
      }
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
    score.classList.toggle('heist-pop', heistPop);
  }
  if ((race || stage) && wasPlaying && run.phase === 'dead') {
    sound.play(run.cause === 'broom' || run.cause === 'slipper' ? run.cause : 'crash');
    if (hasCrash(wardrobe?.look().crash)) sound.play(wardrobe.look().crash);
    vibration = 40;
    impact();
    if (stage) crashedOnStage();
  } else if (wasPlaying && run.phase === 'dead') {
    recordResultGate();
    if (courseDay === lb.singaporeDay()) {
      lastDeath = { day: courseDay, seed: run.seed, distance: run.distance, y: run.y };
      save(lastDeathKey, JSON.stringify(lastDeath));
    }
    sound.play(run.cause === 'broom' || run.cause === 'slipper' ? run.cause : 'crash');
    if (hasCrash(wardrobe?.look().crash)) sound.play(wardrobe.look().crash);
    vibration = 40;
    impact();
    localOnly.hidden = true;
    if (wardrobe) {
      flightStats.coins = wardrobe.earn(eaten);
      flightStats.items = wardrobe.settle({ day: run.gateIndex > 0 ? lb.singaporeDay() : '', adds: {
        flights: 1, gates: run.gateIndex, meals: run.heists, trays: run.trayReturns, closes: run.nearMisses,
      }, bests: {
        score: run.score, gate: run.gateIndex + 1, combo: run.bestCombo, meals: run.heists, trays: run.trayReturns,
        closes: run.nearMisses, rush: Number(flightStats.survivedRush), daily: Number(flightStats.daily),
      } });
    } else flightStats.rewards = completeMissions(progress, run, flightStats);
    const flight = currentTicket && (dailyDay || run.score > 0) && ticks <= MAX_REPLAY_TICKS
      ? { mode, day: dailyDay, ticket: currentTicket.ticket, seed: run.seed, taps, drops: [], score: run.score }
      : null;
    const stats = flightStats;
    currentTicket = null;
    setTimeout(() => {
      rememberBest();
      if (flight) settleCrash(flight, stats);
      myPigeon?.keep(stats.items?.length > 0);
    }, 0);
  }
  if (vibration && settings.vibration) navigator.vibrate?.(vibration);
  if (!race && !stage && run.phase === 'dead' && run.deadFor >= (hasCrash(wardrobe?.look().crash) ? CRASH_TIME : RESTART_DELAY) && overlay.hidden) showResults(); // (a tap doesn't wait for the picture)
  sound.setMood(run.phase !== 'playing' ? 'calm' : run.rush ? 'rush' : 'play');
}

/** Where someone in a race with kopi is seen now: they may fly two ticks in one. */
const seenNow = (racer, alpha) => shown(racer, racer.finished !== null && racer.finished < race.ticks ? 1 : alpha);

function draw() {
  const alpha = frozen ? 1 : availableTime / TICK;
  const seen = race?.course.cups && race.started ? seenNow(race.me, alpha) : null;
  const time = run.phase === 'ready' ? run.time + run.readyFor - (run.time && !stage && RACE_COUNTDOWN / 1000) : // (a race with a short run-up: 3-2-1 up to then)
    run.phase === 'dead' ? run.time + run.deadFor : Math.max(0, run.time - (seen ? seen.back : 1 - alpha) * TICK);
  const y = seen ? seen.y : previousY + (run.y - previousY) * alpha;
  const screenY = renderer.screenY(y);
  const near = screenY >= statusTop - 60 && screenY <= statusBottom + 60;
  if (near !== nearPigeon) {
    nearPigeon = near;
    flightStatus.classList.toggle('near-pigeon', near);
  }
  renderer.draw(run, seen ? seen.distance : previousDistance + (run.distance - previousDistance) * alpha,
    y, time, look(),
    run.phase === 'playing' && ghost?.run, ghost ? ghostY + (ghost.run.y - ghostY) * alpha : 0,
    performance.now() / 1000, run.phase === 'playing' && feather, featherPassedAt, race ? raceView(alpha, seen) : stage && stageView(time));
}

/** The power-ups around one racer, in seconds left, for drawing. */
function chaosView(racer, time) {
  const { crow, chased, ghostUntil, ...view } = race.chaos.view(racer);
  const left = crow && crow.lands * TICK - time;
  return { ...view, ghostLeft: ghostUntil - time, ghostEnding: GHOST_ENDING,
    crow: crow && left > (chased ? -Infinity : -.6) ? { y: crow.y, left, age: time - crow.since * TICK, locked: chased && left <= CROW_LOCK * TICK, size: CROW_SIZE } : null };
}

function raceView(alpha, seen) {
  race.rivals.forEach((rival, i) => {
    if (rival.remote) {
      viewRival(rival, Math.max(0, race.ticks - 1 + alpha));
      const seen = race.chaos?.view(rival);
      rival.view.ghost = seen?.ghostUntil > rival.run.time;
      rival.view.size = looksAt(seen?.heavy, rival.run.time);
      return;
    }
    const { run: flight } = rival;
    const between = rival.finished === null ? alpha : 1;
    Object.assign(race.view[i], {
      distance: rival.previousDistance + (flight.distance - rival.previousDistance) * between,
      y: rival.previousY + (flight.y - rival.previousY) * between,
      vy: flight.vy, radius: hitRadius(flight), crashed: flight.phase === 'dead' ? flight.deadFor : 0,
    }, race.course.cups && race.started ? { ...seenNow(rival, alpha), boosted: rival.boost > 0, wind: rival.finished === null ? rival.wind : 0 } : {});
    if (race.chaos) {
      const { ghostLeft, crow, heavy, fell, rice, by } = chaosView(rival, flight.time);
      Object.assign(race.view[i], { ghost: ghostLeft > 0, crow, size: flight.phase === 'dead' ? fell : looksAt(heavy, flight.time),
        rice, yours: by === race.me, shoes: flight.slippers, time: flight.time });
    }
  });
  return { gateAt: race.course.gateAt, finishX: race.course.finishX, dress: race.dress, shown: rivalShown, rivals: race.started ? race.view : [],
    cups: race.cups, boosted: race.me.boost > 0, winds: race.course.winds, wind: race.me.finished === null ? race.me.wind : 0, late: seen ? Math.max(0, seen.back - 1 + alpha) * TICK : 0,
    purse: race.coins ? (race.food + eaten) % POINTS_A_COIN : undefined,
    chaos: race.chaos && { ...chaosView(race.me, run.time), say: race.say?.text, sayColour: race.say?.colour, outcomes: race.outcomes } };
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
  if (race || run.phase !== 'playing' || paused || frozen) return; // (a race waits for nobody)
  paused = true;
  slowMotion = false;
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
  if (document.hidden || paused) return;
  if (race) {
    raceFrame(now);
    return;
  }
  if (frameTimes && previousFrame !== undefined) recordFrameTime(now, now - previousFrame);
  availableTime += Math.min(.05, (now - (previousFrame ?? now)) / 1000) * flightTimeScale(now);
  previousFrame = now;
  while (availableTime >= TICK) {
    tick();
    availableTime -= TICK;
  }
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
  if (!raf && !frozen && !paused && !document.hidden &&
      (stage?.wonAt ? overlay.hidden || run.time - stage.wonAt < 9 : race ? !race.over || overlay.hidden : run.phase !== 'dead' || renderer.hasActiveEffects(run, wardrobe?.look()))) {
    raf = requestAnimationFrame(frame);
  }
}

function measureFlightStatus() {
  const rect = flightStatus.getBoundingClientRect();
  statusTop = rect.top;
  statusBottom = rect.bottom;
}

function resize() {
  renderer.resize();
  measureFlightStatus();
  draw();
}

function discardOldFeather() {
  const day = lb.singaporeDay();
  if (feather && feather.day !== day) feather = null;
  if (lastDeath && lastDeath.day !== day) {
    lastDeath = loadLastDeath();
  }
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
  setHUDText(dailyStatus, loading && !tickets.endless.length ? "Loading today's course…" : stall ? '' : 'Same course for everyone today');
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
  discardOldFeather();
  if (challenge && !todaysChallenge()) friendNote.textContent = '';
  refillTickets('endless');
  clearTimeout(dailyRollover);
  const day = lb.singaporeDay();
  refreshCachedBoard();
  standingsScreen?.refresh();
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
  // Once the phone knows your name, every new best of the day saves itself. (A score from an earlier day still asks:
  // it would count for today.)
  if (toSave.day === lb.singaporeDay()) {
    const kept = savedToday();
    if (toSave.score <= kept) {
      const { score: less } = toSave;
      lb.clearPending(toSave);
      toSave = null;
      saveForm.hidden = true;
      if (less < kept && !lengthNote) showNote(`Your best today: ${formatScore.format(kept)}`);
      return;
    }
    if (lb.savedName()) {
      saveForm.hidden = true;
      if (saving.has(toSave.ticket)) showNote('Saving…');
      else saveNow({ entry: toSave, name: lb.savedName() });
      return;
    }
  }
  saveForm.hidden = false;
  saveButton.disabled = saving.has(toSave.ticket);
  saveButton.textContent = 'Save';
  nameInput.value = lb.savedName();
  if (saveButton.disabled) showNote('Saving…');
  else if (toSave.ticket !== finishedRun?.ticket) showNote(`${lengthNote ? lengthNote + ' ' : ''}You have an unsaved score of ${toSave.score} from earlier. Save it now?`);
}

const savedTodayKey = 'shoo-saved-today';
let todaysSaved = null;
/** This phone's best score that's on today's leaderboard already. */
function savedToday() {
  try { todaysSaved = JSON.parse(read(savedTodayKey)) ?? todaysSaved; } catch { /* Keep this visit's. */ }
  return todaysSaved?.day === lb.singaporeDay() && Number.isSafeInteger(todaysSaved.score) ? todaysSaved.score : 0;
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
    if (saveDay === lb.singaporeDay() && entry.score > savedToday()) {
      todaysSaved = { day: saveDay, score: entry.score };
      save(savedTodayKey, JSON.stringify(todaysSaved));
    }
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
    showNote(mine ? `✓ Saved. You're #${mine} ${dailySave ? 'today' : 'this week'}${up > 0 ? ` (up ${up})` : ''}.` : 'Saved!');
    if (cached && !standingsScreen) showBoard(boardData, dailySave ? 'daily' : 'week');
  } catch (error) {
    if (!error.offline && !/name/i.test(error.message)) lb.clearPending(entry);
    if (!stillShowing()) return;
    saveButton.disabled = false;
    if (error.offline) {
      saveButton.textContent = 'Try again';
      showNote(saveForm.hidden ? 'Not saved yet: no connection. It saves itself once you’re back online.' :
        "Your score is waiting to be saved. Tap Try again or wait for an automatic retry.", true);
      retryTimer = setTimeout(() => {
        if (stillShowing()) saveNow({ entry, name });
      }, 20000);
    } else {
      if (!/name/i.test(error.message)) {
        toSave = null;
        saveForm.hidden = true;
      } else saveForm.hidden = false; // (the name won't do: another one)
      showNote(error.message, true);
    }
  } finally {
    saving.delete(entry.ticket);
  }
}

// ---- your name: asked for once, with your first score (or party), then changed in Settings
const nameWaitingKey = 'shoo-name-waiting'; // (changed while the server couldn't be reached)
const nameSetting = $('nameSetting');
function nameNote(text, bad = false) {
  $('nameNote').textContent = text;
  $('nameNote').dataset.bad = String(bad);
}

/** Tells the server, so the scores already saved show the new name. */
async function sendName(name, before = '') {
  save(nameWaitingKey, 'true');
  try {
    if (!lb.available() && !await lb.connect()) throw Object.assign(new Error('offline'), { offline: true });
    const { name: clean } = await lb.rename(name);
    if (lb.savedName() !== name) return; // (changed again meanwhile)
    lb.rememberName(clean);
    save(nameWaitingKey, 'false');
    $('playerName').value = clean;
    nameNote(`✓ Your scores now show “${clean}”.`);
    refreshCachedBoard();
  } catch (error) {
    if (lb.savedName() !== name) return;
    if (error.offline && !/too many times/.test(error.message)) {
      nameNote('Saved on this phone. Your scores change once you’re back online.');
      return;
    }
    save(nameWaitingKey, 'false');
    if (before) lb.rememberName(before);
    nameNote(error.message, true);
  }
}

nameSetting.addEventListener('submit', event => {
  event.preventDefault();
  const name = $('playerName').value.trim();
  const before = lb.savedName();
  if (name.length < 2 || name.length > 16) { nameNote('Type a name (2 to 16 characters).', true); return; }
  if (name === before && read(nameWaitingKey) !== 'true') { nameNote(`Your name is “${name}”.`); return; }
  lb.rememberName(name);
  $('playerName').blur?.();
  nameNote('Changing…');
  sendName(name, before).then(() => {
    if (wardrobe) wardrobe.kept.dirty = true; // (the name on your pigeon's record too)
    myPigeon?.keep(true);
  });
});
function showName() {
  $('playerName').value = lb.savedName();
  nameNote('');
}
settingsPanel.addEventListener('toggle', showName);

const BOARD_TABS = ['week', 'all', 'daily'];

function cacheBoard(data, sequence) {
  if (sequence < cachedSequence || !BOARD_TABS.every(tab =>
    Array.isArray(data?.[tab]) && data[tab].every(row =>
      Number.isSafeInteger(row?.score) && row.score >= 0 && Number.isSafeInteger(row.place) && typeof row.name === 'string'))) return false;
  const currentDay = lb.singaporeDay();
  // Keep current Daily data if an older or undated save response arrives after rollover.
  const currentDaily = data.day !== currentDay && boardData?.day === currentDay;
  boardData = { ...data, day: currentDaily ? boardData.day : data.day,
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
    // (gate: how far the run got on that day's course; older scores have none)
    const gate = Number.isSafeInteger(row.gate) && row.gate > 0 ? 'gate ' + row.gate : '';
    for (const [className, value] of [['place', row.place + '.'], ['who', row.name], ['gate', gate], ['points', row.score]]) {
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
showBoardButton.addEventListener('click', standingsScreen ? standingsScreen.open : loadBoard);
if (skillGuide) $('raceSkills').addEventListener('click', skillGuide.open);
if (myPigeon) {
  for (const name of ['showPigeon', 'racePigeon']) $(name).addEventListener('click', () => myPigeon.open());
  $('goalLine').addEventListener('click', () => myPigeon.open(wardrobe.goal()));
}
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
    if (wardrobe && !wardrobe.kept.code && flights) wardrobe.kept.dirty = true; // (what you did before it had a record counts)
    myPigeon?.keep();
    if (read(nameWaitingKey) === 'true' && lb.savedName()) sendName(lb.savedName());
    if (!overlay.hidden && !toSave) offerSave();
    refreshDailyTickets();
  } catch { /* The game and cached board can still be used. */ }
  finally {
    connecting = false;
    updateDailyStatus();
  }
}

/** The power-up in your hand: a button of its own, so any other tap still flaps. */
function showSkill() {
  const kind = race?.started && !race.over && race.me.finished === null && !race.me.out && race.chaos?.held || null;
  const next = kind && race.chaos.next || '';
  if (skill.dataset.kind === (kind ?? '') && skill.dataset.next === next) return;
  skill.dataset.kind = kind ?? '';
  skill.dataset.next = next;
  skill.hidden = !kind;
  nextSkill.hidden = !next;
  if (!kind) return;
  const [icon, name] = SKILLS[kind];
  skill.querySelector('span').textContent = icon;
  skill.querySelector('b').textContent = name;
  nextSkill.textContent = next ? SKILLS[next][0] : '';
  skill.setAttribute('aria-label', next ? `Use ${name}. Next: ${SKILLS[next][1]}` : `Use ${name}`);
}
skill.addEventListener('pointerdown', event => {
  event.preventDefault();
  skillFinger = event.pointerId;
  race?.chaos?.fire();
});
for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, event => {
  if (event.pointerId === skillFinger) skillFinger = null;
});

const controls = 'a, button, input, select, label, summary, details, #save, #leaderboard, #missions, dialog';
document.addEventListener('pointerdown', event => {
  if (!event.isPrimary && skillFinger === null || event.target.closest(controls)) return; // (the other thumb still flaps)
  if (event.target.closest('.card') && run.phase !== 'dead') return;
  if (event.button !== 0) return;
  event.preventDefault();
  takeInput();
  scheduleFrame();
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

const crashLines = {
  broom: 'Swept away by a broom.', fan: 'Caught in a fan.', lamp: 'Bonked a lamp.',
  sign: 'Flew into a sign.', table: 'Face-planted on a table.', tray: 'Crashed into tray return.',
  slipper: 'Taken out by a slipper.', floor: 'Met the floor.',
};

/** Your best flight on the course you just flew (kept for the ghost), ready to be flown again; null if there is none. */
function todaysBest() {
  return courseDay ? dailyGhost(courseDay, run.seed) : null;
}

/** The flight a challenge sends: today's best, which can be an earlier one than the crash on the card. */
function challengeFlight() {
  const kept = todaysBest();
  if (!kept || kept.finalScore <= run.score) return run;
  while (stepReplay(kept)) { /* Fly it to its end: that gives its gate, meals and crash too. */ }
  return kept.run;
}

share.addEventListener('click', async () => {
  const day = lb.singaporeDay();
  if (run.phase !== 'dead' || courseDay !== day) return;
  const flight = challengeFlight();
  const gate = flight.gateIndex + 1;
  const url = new URL(location.href);
  url.search = '';
  url.hash = `c=${day.replaceAll('-', '')}.${flight.score}.${gate}`;
  const meals = flight.heists === 1 ? 'meal' : 'meals';
  const text = `🐦 Shoo! ${formatScore.format(flight.score)} · Gate ${gate}
Stole ${flight.heists} ${meals}. ${crashLines[flight.cause]}
Can you beat me?
${url.href}`;
  const status = $('shareNote');
  try {
    if (navigator.share) {
      try { await navigator.share({ text }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    await navigator.clipboard.writeText(text);
    status.textContent = 'Copied!';
  } catch {
    status.textContent = 'Could not share the challenge.';
  }
});
// (With the tabs, the top-left button goes back to the start screen. Without them it is still the link to the arcade.)
if (raceOffered) {
  backButton.setAttribute('aria-label', 'Back to the start screen');
  backButton.addEventListener('click', event => {
    event.preventDefault();
    goHome();
  });
}
if (stagesOffered) tabs.stages.hidden = false;
$('tabs').hidden = !raceOffered;
document.documentElement.classList.toggle('with-tabs', raceOffered);
for (const [name, button] of Object.entries(tabs)) button.addEventListener('click', () => {
  goHome(name);
  if (name !== 'race' || !invitePending) return; // (a friend's link that came during a flight or race)
  invitePending = false;
  delete tabs.race.dataset.invited;
  lobby.open(invitedTo);
});
onMode('race', mode => {
  rememberMode(mode);
  showMode('race', mode);
});
$('rivalShown').addEventListener('input', event => {
  rivalShown = Number(event.target.value) / 100;
  save(rivalShownKey, event.target.value);
  showRivalLook();
});
$('raceSolo').addEventListener('click', startRace);
$('raceAgain').addEventListener('click', startRace);
function openInvite() {
  goHome('race');
  lobby.open(invitedTo);
}
if (raceOffered) {
  lobby = createLobby({
    showSkills: () => skillGuide?.open(),
    address: async () => lb.address() ?? (await lb.connect(), lb.address()),
    savedName: lb.savedName,
    rememberName: lb.rememberName,
    savedMode,
    rememberMode,
    colour: id => id === lobby.party.seat?.you ? OWN_DOT : RIVAL_DOTS[partyColour(id)],
    onRace: state => partyRace(state.race),
    onSnap: partyPositions,
    onSkill: message => { if (race?.party === message.r) race.chaos?.hear(message); },
    onEnd: () => { if (race?.party) goHome('race'); },
  });
  window.addEventListener('hashchange', () => { // (a friend's link, with the game already open)
    if (!location.hash.startsWith('#party=')) return;
    invitedTo = tidyCode(location.hash.slice(7));
    history.replaceState(history.state, '', location.pathname + location.search);
    if (!CODE.test(invitedTo)) return;
    if (run.phase !== 'playing' && !race) openInvite();
    else { // (not in the middle of a flight or race: the Race tab shows a mark, and opens it)
      invitePending = true;
      tabs.race.dataset.invited = 'true';
    }
  });
}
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
  if (event.code === 'KeyX' && race?.chaos?.held && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey) {
    race.chaos.fire();
    return;
  }
  if ((event.code !== 'Space' && event.code !== 'ArrowUp' && !(event.code === 'Enter' && run.phase === 'dead')) ||
      event.target.closest(controls) || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  if (event.repeat) return;
  takeInput();
  scheduleFrame();
});
pauseButton.addEventListener('click', () => pauseFlight());
$('stageHelmet').addEventListener('click', () => {
  if (run.phase !== 'dead' || !stage) return;
  stage.helmet = true;
  sound.play('shield');
  readyStage();
});
$('stageSkip').addEventListener('click', () => {
  if (run.phase !== 'dead' || !stage) return;
  const { n } = stage;
  stageProgress.skip(n);
  showStage(n + 1);
});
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
function toggleSound() {
  muted = !muted;
  save('shoo-muted', muted);
  syncSound();
  sound.unlock();
}
soundButton.addEventListener('click', toggleSound);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (!frozen && !race && run.phase === 'playing') paused = true;
    stopResume();
    rememberBest();
    myPigeon?.keep(true);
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
  if (reducedMotion) slowMotion = false;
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
  if (!Object.hasOwn(settings, name) || typeof checked !== 'boolean') return;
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
const hudObserver = new ResizeObserver(measureFlightStatus);
hudObserver.observe(flightStatus);
applySettings();
if (TRIAL) volume = addVolume(settingsPanel.querySelector('[name="music"]').closest('label'), {
  read, save, icons: ICONS, sound: { on: () => !muted, volume: sound.setVolume, play: sound.play },
  music: { on: () => settings.music, set(on) { settings.music = on; save(settingsKey, JSON.stringify(settings)); applySettings(); } },
});
if (raceOffered) addSkillPlace(settingsPanel.querySelector('.rows') ?? settingsPanel, { read, save, tick: () => sound.play('crumb'), pigeonAt: () => renderer.screenX(PIGEON_X) });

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

if (wardrobe) {
  stall = createStall($, {
    wardrobe, onSettings: showName, newHere: flights < 3, onIdeas: ideas?.open, onThemes: themes?.open,
    sound: { on: () => !muted, toggle: toggleSound, play: sound.play },
  });
}
if (stagesOffered) stageMap = createStageMap($, { progress: stageProgress, fly: showStage, sound: sound.play, stars: goldRun ? { wardrobe, show(item) { wardrobe.wear(item.slot, item.id); myPigeon.open(item); } } : null });
if (goldRun && stagesOffered) {
  const golden = Array.from({ length: READY }, (_, i) => i + 1).filter(n => stageProgress.how(n) === 2);
  const paid = wardrobe.payStars(golden, BAG);
  const won = wardrobe.keepStages(stageProgress.how);
  const gifts = won.length ? `${won.length === 1 ? won[0].name : `${won.length} prizes`}` : '';
  if (paid || gifts) stageMap.tell(`🎁 ${[paid && `🪙\u00a0${formatScore.format(paid)}`, gifts].filter(Boolean).join(' and ')} for your stars!`);
  learnStages(); // (after this phone's own stars were paid)
}
showProgress();
syncSound();
updateHUD();
resize();
scheduleFrame();
if (lobby && (lobby.party.resume() || CODE.test(invitedTo))) openInvite();

if (!frozen && !debugSeed) {
  connectLeaderboard();
  window.addEventListener('online', connectLeaderboard);
} else updateDailyStatus();
