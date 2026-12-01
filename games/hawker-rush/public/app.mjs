import * as E from './engine.mjs';
import * as Art from './art.mjs';
import * as F from './feel.mjs';
import * as Co from './coop.mjs';
import { arcadeServer, challengeUrl, parseChallenge, readBoard, startRankedRun, submitScore } from './competition.mjs';
import { keepUpdated } from './updates.mjs';
import { canPlay, clearDay } from './progress.mjs';
import { teamPay, teamBonus, hintBonus, HINT_LEVELS, HINT_BONUS, NO_HINT_DAYS_FOR_TITLE, dailyPay, dailyStreakNow, SPEED_MEDALS, GOLD_WEEKS_FOR_TITLE, medalFor, speedMedals, medalsThisWeek } from './rewards.mjs';
import { bonusGoal, goalProgress } from './goals.mjs';
import { ACHIEVEMENTS, MASTERY, REGULAR_HEARTS, STICKER_GOLD, collect, masteryOf, newAchievements } from './collection.mjs';
import { GIFTS, claimGift, localDay } from './gift.mjs';
import { isOwner, markOwner, sendStat, setStats, statsOn } from './stats.mjs';
import { resultPicture, sharePicture } from './share.mjs';
import * as Acct from './account.mjs';
import * as Social from './social.mjs';
import * as W from './wardrobe.mjs';
import * as Scan from './scan.mjs';
import * as Local from './local.mjs';
import { ALL_DONE_BONUS, LEVEL_DECOR, decorAt, levelAt, levelPay, missionsFor, progress, xpFor, xpForLevel } from './missions.mjs';

const $ = id => document.getElementById(id);
const SAVE_KEY = 'hawker-rush-save';
let socialNow = null; // (check in with the friends server now: set once friends start, below)
const pages = ['home', 'intro', 'shift', 'shop', 'boards', 'coop', 'collection', 'account', 'friends', 'me'];
const stationActions = { toaster: 'Toast bread', pot: 'Boil eggs', grill: 'Grill satay' };
const people = Object.fromEntries(E.PEOPLE.map(person => [person.id, person.name]));
const regulars = Object.fromEntries(E.REGULARS.map(r => [r.id, r]));
const SHORT = { huat: 'Huat', meiling: 'Mei Ling', lily: 'Lily', siti: 'Siti', rajan: 'Rajan', boon: 'Boon' }; // (seat tags)
/** What a customer is called at the counter: a regular by name, the critic, a group, or just who they are. */
const nameOf_ = c => c.regular ? regulars[c.regular]?.name ?? people[c.who]
  : c.kind === 'critic' ? 'Food critic' : c.kind === 'group' ? 'Group of friends' : people[c.who];
// (short names for the kitchen trays: about seven letters fit)
const ingredientLabels = { milk: 'Milk', soy: 'Soy', peanut: 'Peanut', evap: 'Evap', pepper: 'Pepper', ginger: 'Ginger',
  scallion: 'Onion', blackSauce: 'Black', mince: 'Mince', driedChilli: 'Chilli', fish: 'Fish', peppercorn: 'Sichuan',
  anchovy: 'Ikan bilis', rose: 'Rose', freshMilk: 'Milk', milkTea: 'Milk tea', brownSugar: 'Brown', colourSyrup: 'Rainbow',
  corn: 'Corn', beans: 'Beans', jelly: 'Jelly', coconut: 'Coconut', gula: 'Gula', sweetMilk: 'Milk', darkSauce: 'Dark',
  sprouts: 'Sprouts', sausage: 'Sausage', prawn: 'Prawns', radish: 'Chai poh', sweetSauce: 'Sweet', chilliC: 'Chilli',
  kwayteow: 'Noodles', carrotcake: 'Cake', icebowl: 'Ice bowl',
  lemak: 'Rice', sambalL: 'Sambal', nuts: 'Ikan bilis', cucumberL: 'Cucumber', rendang: 'Rendang', kangkong: 'Kangkong', leaf: 'Leaf',
  laksaGravy: 'Laksa', siamGravy: 'Siam', laksaLeaf: 'Leaf', calamansi: 'Lime', fishcake: 'Fishcake', taupok: 'Tau pok',
  cockleL: 'Cockles', prawnL: 'Prawns', taukwa: 'Tau kwa', lodeh: 'Lodeh',
  bun: 'Bun', charsiew: 'Char siew', skin: 'Skin', prawnS: 'Prawn', crystal: 'Crystal', lotus: 'Lotus', blackBean: 'Bean',
  ribs: 'Ribs', puer: 'Pu-erh', chrys: 'Flower', basket: 'Basket', eggS: 'Egg',
  riceC: 'Rice', chickenC: 'Chicken', lapcheongC: 'Sausage', saltfish: 'Salt fish', darkSoyC: 'Soy', ribsB: 'Ribs', bktSoup: 'Soup',
  garlicB: 'Garlic', shiitake: 'Shroom', youtiao: 'You tiao', claypot: 'Pot',
  coleslaw: 'Slaw', bakedBeans: 'Beans', pepperSauce: 'Pepper', mushroomSauce: 'Shroom', tartar: 'Tartar', garlicBread: 'Bread',
  hotdog: 'Sausage', ketchup: 'Ketchup', hotplate: 'Plate',
  syrupD: 'Syrup', gingko: 'Gingko', coconutD: 'Coconut', sweetPotato: 'Potato', blackRice: 'Pulut', dbowl: 'Bowl',
  chocIC: 'Choco', durianIC: 'Durian', cornIC: 'Corn' };
const cents = value => Math.round(value * 100);
const money = value => '$' + (value % 1 ? value.toFixed(2) : value.toFixed(0));
const duration = value => `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`;
const scoreText = (mode, value) => mode === 'speed' ? `${(value / 100).toFixed(2)} s` : money(value / 100);
// 💡 first-time tips: each new thing is explained the first time it happens (once per phone)
const TIPS = {
  fever: { icon: '🔥', title: 'Fever time!', text: 'You served 5 in a row: tips are doubled for 8 seconds. Keep going! If someone storms off, Fever ends.' },
  critic: { icon: '📝', title: 'A food critic!', text: 'Critics are less patient. Serve them quickly for a glowing review (worth the dishes again). If they storm off, you lose $5.' },
  group: { icon: '👥', title: 'A group of friends', text: 'Two or three friends come in together, one dish each. They wait a bit longer, and tip big.' },
  regular: { icon: '♥', title: 'A regular!', text: 'Regulars always order their favourite. Every visit you serve fills a heart: see them on the Collection page.' },
  cookdish: { icon: '🔥', title: 'Cook it whole', text: 'This dish is built first, then cooked: tap it to send it to its cooker, then tap the cooker to take it out when it’s done.' },
  flip: { icon: '🫓', title: 'Flip it!', text: 'Prata needs flipping halfway. When the griddle says Flip!, tap it, or it burns.' },
  toss: { icon: '🥢', title: 'Toss it!', text: 'Kway teow needs a toss halfway. When the big wok says Toss!, tap it, or it burns.' },
  burnt: { icon: '💨', title: 'Left too long!', text: 'Food left too long burns (and shaved ice melts, noodles go soggy). Tap the burnt food to bin it, and keep an eye on the timers.' },
  stove: { icon: '🍳', title: 'Cook it first', text: 'This order needs something from a stove (toast, eggs, fries, noodles…). Tap the stove to start cooking. When it sparkles, tap it again to add it to your dish. Don’t leave it too long, or it burns!' },
};

const starsText = count => '★'.repeat(count) + '☆'.repeat(3 - count);

function boundedInt(value, min, max, fallback = min) {
  return Number.isSafeInteger(value) ? Math.max(min, Math.min(value, max)) : fallback;
}

// 🧭 Hints: this phone's own setting (like Buzz and Screen). A shift keeps the level it began with (run.hints): a
// change mid-shift counts from the next one, so the bonus can't be had by turning hints off at the end.
const HINTS_KEY = 'hawker-rush-hints';
const HINT_OFFER_AFTER = 10; // (shifts played: then, once, the game offers Light hints)
function offerLightHints() {
  try {
    if (hintsPref() !== 'full' || (save.totals?.shifts ?? 0) < HINT_OFFER_AFTER || localStorage.getItem(HINTS_KEY + '-offered')) return;
    if (page !== 'home' || document.querySelector('dialog[open]')) return;
    localStorage.setItem(HINTS_KEY + '-offered', '1');
  } catch {
    return;
  }
  openDialog('hintOffer');
}
function hintsPref() {
  try {
    const v = localStorage.getItem(HINTS_KEY);
    return HINT_LEVELS.includes(v) ? v : 'full';
  } catch {
    return 'full';
  }
}
function setHints(level) {
  try {
    localStorage.setItem(HINTS_KEY, level);
  } catch {
    // (just for this visit)
  }
  showHints();
}
function showHints() {
  const level = hintsPref();
  for (const b of document.querySelectorAll('[data-hints]')) b.setAttribute('aria-pressed', String(b.dataset.hints === level));
  setText($('hintsNote'), (level === 'full' ? 'Full: the next button glows, its step is gold in the bubble, the customer to serve lights up.'
    : level === 'light' ? `Light: bubbles tick off what’s done and show the next step faintly. No glow. +${HINT_BONUS.light * 100}% shift pay.`
      : `Off: just the orders and their recipes. +${HINT_BONUS.off * 100}% shift pay.`) + (run && page === 'shift' ? ' (From your next shift.)' : ''));
}

function loadSave() {
  let raw;
  try {
    raw = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null');
  } catch {
    raw = null;
  }
  // V1 wallet and shop ownership carry over. V1 daily scores used different rules.
  // (the old mixed story, from before the stalls: only how far it got, so whoever passed its day 1 skips the kopi guide)
  const day = raw?.version === 2 ? boundedInt(raw?.day, 1, Number.MAX_SAFE_INTEGER - 1) : 1;
  const upgrades = {};
  for (const [id, upgrade] of Object.entries(E.UPGRADES)) {
    const level = boundedInt(raw?.upgrades?.[id], 0, upgrade.costs.length);
    if (level) upgrades[id] = level;
  }
  const decor = {};
  for (const id of Object.keys(E.DECOR)) {
    if (raw?.decor?.[id] === true) decor[id] = true;
  }
  const records = { daily: {}, speed: {} };
  for (const mode of Object.keys(records)) {
    if (raw?.version !== 2) break;
    for (const [key, value] of Object.entries(raw?.records?.[mode] ?? {})) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(key) && Number.isSafeInteger(value) && value >= 0) records[mode][key] = value;
    }
  }
  // (collections, achievements, bonus goals done and the daily gift: kept only in their checked shapes)
  const counts = raw => Object.fromEntries(Object.entries(raw && typeof raw === 'object' ? raw : {})
    .filter(([id, n]) => /^[a-zA-Z]{1,20}$/.test(id) && Number.isSafeInteger(n) && n > 0));
  const collection = { dishes: counts(raw?.collection?.dishes), people: counts(raw?.collection?.people) };
  const achievements = {};
  for (const a of ACHIEVEMENTS) if (raw?.achievements?.[a.id] === true) achievements[a.id] = true;
  // (the day's missions: only in their checked shape)
  const missionKinds = ['served', 'dish', 'fevers', 'perfect', 'combo', 'shifts', 'threeStars', 'regulars'];
  const m = raw?.missions;
  const missions = m && /^\d{4}-\d{2}-\d{2}$/.test(m.date ?? '') && Array.isArray(m.list) && m.list.length === 3 &&
    m.list.every(x => missionKinds.includes(x?.kind) && Number.isSafeInteger(x.need) && x.need >= 1 && x.need <= 100 &&
      Number.isSafeInteger(x.have) && x.have >= 0 && x.have <= x.need && typeof x.done === 'boolean' &&
      typeof x.text === 'string' && x.text.length <= 80 && Number.isSafeInteger(x.pay) && x.pay >= 0 && x.pay <= 50 &&
      (x.dish === undefined || Object.hasOwn(E.DISHES, x.dish)))
    ? { date: m.date, bonus: m.bonus === true, list: m.list.map(x => ({ kind: x.kind, need: x.need, have: x.have, done: x.done,
      text: x.text, pay: x.pay, ...(x.dish ? { dish: x.dish } : {}) })) } : null;
  const seen = {};
  for (const id of Object.keys(TIPS)) if (raw?.seen?.[id] === true) seen[id] = true;
  const regularHearts = {};
  for (const r of E.REGULARS) {
    const n = boundedInt(raw?.regulars?.[r.id], 0, REGULAR_HEARTS);
    if (n) regularHearts[r.id] = n;
  }
  // 🏪 each stall's own story: its next day, best stars, and the bonus goals done. (The mixed story from before the
  // stalls isn't carried over: its dishes are split between the stalls now, so everyone starts each stall at day 1.)
  const stalls = {};
  // (a stall this version doesn't know yet, from a newer phone's save: kept as it is, so syncing never loses it)
  const known = Object.keys(E.STALLS);
  const later = Object.keys(raw?.stalls ?? {}).filter(id => !known.includes(id) && /^[a-z][a-z0-9]{1,23}$/.test(id)).slice(0, 40);
  for (const id of [...known, ...later]) {
    const st = raw?.stalls?.[id];
    const best = {}, goals = {};
    for (const [d, stars] of Object.entries(st?.best ?? {})) {
      if (/^[1-9]\d{0,5}$/.test(d) && boundedInt(stars, 0, 3) > 0) best[d] = boundedInt(stars, 0, 3);
    }
    for (const [d, done] of Object.entries(st?.goals ?? {})) if (/^[1-9]\d{0,5}$/.test(d) && done === true) goals[d] = true;
    stalls[id] = { day: boundedInt(st?.day, 1, Number.MAX_SAFE_INTEGER - 1, 1), best, goals };
  }
  const gift = /^\d{4}-\d{2}-\d{2}$/.test(raw?.gift?.last ?? '')
    ? { last: raw.gift.last, streak: boundedInt(raw.gift.streak, 1, 100000, 1) } : null;
  // (☀ the Daily's pay streak and ⏱ this week's Speed Run medals: only in their checked shapes)
  const dailyPaid = /^\d{4}-\d{2}-\d{2}$/.test(raw?.dailyPaid?.last ?? '')
    ? { last: raw.dailyPaid.last, streak: boundedInt(raw.dailyPaid.streak, 1, 100000, 1), best: boundedInt(raw.dailyPaid.best, 1, 100000, 1) } : null;
  const medals = /^\d{4}-\d{2}-\d{2}$/.test(raw?.medals?.week ?? '') ? {
    week: raw.medals.week, got: SPEED_MEDALS.map(m => m.id).filter(id => raw.medals.got?.includes?.(id)),
    goldWeeks: boundedInt(raw.medals.goldWeeks, 0, 100000),
  } : { week: '', got: [], goldWeeks: boundedInt(raw?.medals?.goldWeeks, 0, 100000) };
  // 🛍️ the shop's looks: outfits, the cat's, festive sets, each stall's makeover (only known things, checked)
  const wardrobe = W.cleanWardrobe(raw?.wardrobe, Object.keys(E.STALLS));
  return {
    version: 2, stalls, stall: E.stallOf(raw?.stall) ?? 'kopitiam', upgrades, decor, wardrobe, records, collection, achievements, gift, dailyPaid, medals,
    noHints: boundedInt(raw?.noHints, 0, 100000),
    regulars: regularHearts, seen, missions,
    xp: boundedInt(raw?.xp, 0, Number.MAX_SAFE_INTEGER),
    wallet: Number.isFinite(raw?.wallet) && raw.wallet > 0 ? raw.wallet : 0,
    guided: raw?.guided === true || day > 1 || stalls.kopitiam.day > 1,
    nickname: typeof raw?.nickname === 'string' ? raw.nickname.slice(0, 16) : '',
    totals: Object.fromEntries(['served', 'shifts'].map(key => [
      key, boundedInt(raw?.totals?.[key], 0, Number.MAX_SAFE_INTEGER),
    ])),
  };
}

const save = loadSave();
/** A stall's story: { day, best: {day: stars}, goals: {day: true} } (the chosen stall's, without an id). */
const progOf = (id = save.stall) => save.stalls[E.stallOf(id) ?? save.stall];
// (save.day, save.best and save.goalsDone: the chosen stall's, for the code that only ever means that one; not saved)
Object.defineProperties(save, {
  day: { get: () => progOf().day, set: value => { progOf().day = value; } },
  best: { get: () => progOf().best },
  goalsDone: { get: () => progOf().goals },
});
// 🏪 the stalls, easiest first (measured: what a cook has to handle there (taps, stoves, timers, flipping and tossing,
// lookalike dishes, things that spoil), and how a steady and a clumsy player do there)
const STALL_ORDER = ['kopitiam', 'dessert', 'caifan', 'chickenrice', 'dimsum', 'claypot', 'nasilemak', 'drinks', 'western', 'banmian',
  'prata', 'laksa', 'ckt'];
const STALL_IDS = Object.keys(E.STALLS).sort((a, b) => (STALL_ORDER.indexOf(a) + 1 || 99) - (STALL_ORDER.indexOf(b) + 1 || 99));
// Open: the Kopitiam (where everyone starts: it teaches the kitchen); every other stall once the Kopitiam's day OPEN_AT
// is cleared (the player picks the food they like). A stall with progress of its own stays open (opened before, by the
// older one-after-another rule, or played with friends).
const FIRST = STALL_IDS[0];
const firstDone = () => (progOf(FIRST).best[E.OPEN_AT] ?? 0) > 0;
const stallOpen = id => id === FIRST || firstDone() || progOf(id).day > 1 || Object.keys(progOf(id).best).length > 0;
// how hard each stall's kitchen is (a tag on its card: so players can pick knowingly)
const STALL_LEVEL = { kopitiam: 'easy', dessert: 'easy', caifan: 'easy', chickenrice: 'medium', dimsum: 'medium', claypot: 'medium',
  nasilemak: 'medium', drinks: 'medium', western: 'tricky', banmian: 'tricky', prata: 'tricky', laksa: 'tricky', ckt: 'hard' };
const LEVEL_NAME = { easy: 'Easy', medium: 'Medium', tricky: 'Tricky', hard: 'Hard' };
const LEVEL_WHY = { drinks: 'drinks spoil if they wait', western: 'three stoves at once', banmian: 'long recipes, and noodles go soggy',
  prata: 'flip the prata', laksa: 'long recipes that look alike', ckt: 'flip and toss the wok, and lookalike plates' };
const goalsCount = () => STALL_IDS.reduce((n, id) => n + Object.keys(progOf(id).goals).length, 0);
let page = 'home';
let pending = null;
let run = null;
let shift = null;
let result = null;
let drag = null;
let suppressClick = null;
let hintOverride = null;
let boardMode = 'speed';
let boardRequest = 0;
let shopReturn = 'home';

function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Storage can be disabled. The current visit still retains progress.
  }
  cloudSoon(); // (and to the account, when signed in)
}

function button(label, className = '') {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  if (className) el.className = className;
  return el;
}

const BACK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6M8 12h12"/></svg>';
const ARCADE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>';

// 🧭 The bottom bar: which tab each page is under (none: no bar)
const TAB_OF = { home: 'play', coop: 'party', shop: 'shop', friends: 'friends', me: 'me', boards: 'me', collection: 'me', account: 'me' };
function show(next, title, subtitle = '') {
  page = next;
  for (const id of pages) $(id).hidden = id !== next;
  // ← steps back inside the game; only the home page's button (a grid, not an arrow) leads out to all the games
  const out = next === 'home';
  if ($('back').dataset.out !== String(out)) {
    $('back').dataset.out = String(out);
    $('back').innerHTML = out ? ARCADE_ICON : BACK_ICON;
    $('back').setAttribute('aria-label', out ? 'All games' : 'Back');
  }
  syncHistory();
  if ((next === 'shift') !== (document.body.dataset.locked === 'true')) {
    document.body.dataset.locked = String(next === 'shift');
    lockScreen(); // (a shift turns the phone the chosen way; leaving it puts the menus back upright)
  }
  document.body.classList.toggle('in-shift', next === 'shift');
  // (the bottom bar: on the menus, never in a shift or on its day's intro)
  const tab = TAB_OF[next];
  $('tabbar').hidden = !tab;
  document.body.classList.toggle('has-tabbar', Boolean(tab));
  for (const b of $('tabbar').querySelectorAll('[data-tab]')) b.setAttribute('aria-current', String(b.dataset.tab === tab));
  if (tab) renderShopDot();
  $('pause').hidden = next !== 'shift';
  $('hudTitle').textContent = title;
  $('hudSub').textContent = subtitle;
  window.scrollTo(0, 0);
}

function focusHeading(el) {
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
}

function closeDialog(id) {
  if ($(id).open) $(id).close();
}

function openDialog(id) {
  if (!$(id).open) $(id).showModal();
}

function setContent(el, html) {
  if (el.html !== html) {
    el.html = html;
    el.innerHTML = html;
  }
}

function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

function stopShift() {
  if (run) cancelAnimationFrame(run.frame);
  clearDrag();
  run = null;
  shift = null;
  $('fx').replaceChildren();
}

/** The stall's awning: what's bought for everywhere, the stall level's, and this stall's own makeover; festive sets. */
const MAKEOVER_PROPS = { hangLanterns: 'fans', flowerBoxes: 'chimes', fairyLights: 'vines', flagBunting: 'chillies' };
function stall(decor, w, at = save.stall) {
  const m = save.wardrobe.stalls[at] ?? {};
  const own = Object.fromEntries((m.props ?? []).map(id => [MAKEOVER_PROPS[id], true]));
  return Art.stallTop({ ...decor, ...decorAt(levelAt(save.xp)), ...own }, w, W.AWNINGS[m.awning] ?? null, save.wardrobe.festiveOn) +
    (decor.plants ? '<span class="plant left">🪴</span><span class="plant right">🪴</span>' : '');
}
/** 🎁 On a story day's page: the boosts you have, each tapped on or off for this shift. */
function renderIntroBoosts(allowed) {
  const box = $('introBoosts');
  const have = Object.keys(E.BOOSTS).filter(id => (save.wardrobe.boosts[id] ?? 0) > 0);
  box.hidden = !allowed || !have.length;
  if (box.hidden) return;
  const ups = pending.spec.upgrades ??= {};
  box.replaceChildren(el('span', { className: 'intro-boosts-label', textContent: 'Boosts:' }), ...have.map(id => {
    const b = button('', 'boost-chip');
    const draw = () => {
      b.textContent = `${E.BOOSTS[id].icon} ${E.BOOSTS[id].name} (${save.wardrobe.boosts[id]})${ups[id] ? ' ✓' : ''}`;
      b.setAttribute('aria-pressed', String(Boolean(ups[id])));
      b.title = E.BOOSTS[id].what;
    };
    b.addEventListener('click', () => { if (ups[id]) delete ups[id]; else ups[id] = 1; draw(); });
    draw();
    return b;
  }));
}

/** A stall's own equipment level, for a shift's upgrades. */
const gearFor = at => ({
  ...(save.wardrobe.gear[at] ? { gear: save.wardrobe.gear[at] } : {}),
  ...(save.wardrobe.tables.includes(at) ? { table: 1 } : {}),
  ...(save.wardrobe.sig[at] ? { sig: save.wardrobe.sig[at] } : {}),
});

/** The stall cat's outfit: the shop's, or the theme's own. */
const catWear = () => save.wardrobe.on.cat ?? theme;
/** Your cook's outfit (what friends see in a party). */
const myLook = () => W.lookOf(save.wardrobe, shownTitle());
/** 🏅 Whether a title is yours: bought, or earned (a stall's story done; all of them; every achievement). */
function hasTitle(id) {
  const t = W.TITLES[id];
  if (!t) return false;
  if (t.cost) return save.wardrobe.owned.includes(id);
  const done = st => (progOf(st)?.best?.[E.DAYS] ?? 0) > 0 || (progOf(st)?.day ?? 1) > E.DAYS;
  if (t.stall) return done(t.stall);
  if (id === 'tHero') return STALL_IDS.every(done);
  if (id === 'tCollector') return ACHIEVEMENTS.every(a => save.achievements[a.id]);
  if (id === 'tLightning') return (save.medals?.goldWeeks ?? 0) >= GOLD_WEEKS_FOR_TITLE;
  if (id === 'tEveryDay') return (save.dailyPaid?.best ?? 0) >= 7;
  if (id === 'tNoHints') return (save.noHints ?? 0) >= NO_HINT_DAYS_FOR_TITLE;
  const w = save.wardrobe;
  if (id === 'tDesigner') return STALL_IDS.some(st => {
    const m = w.stalls[st];
    return m && [...Object.keys(W.AWNINGS), ...Object.keys(W.SIGNS), ...Object.keys(W.STALL_PROPS)].every(x => m.owned.includes(x));
  });
  if (id === 'tFashion') return W.ALL_OUTFITS.every(x => w.owned.includes(x));
  if (id === 'tCatLover') return Object.keys(W.CAT_OUTFITS).every(x => w.owned.includes(x));
  if (id === 'tFestive') return Object.keys(W.FESTIVE).every(x => w.owned.includes(x));
  return false;
}
const shownTitle = () => (hasTitle(save.wardrobe.on.title) ? save.wardrobe.on.title : null);
/** 🎵 The tune on the menus: one bought in the shop, or the theme's. */
const menuTune = () => save.wardrobe.on.music ?? theme;
Co.setLook(myLook);

/** 🏪 The stall level and 📋 today's missions, on the home page. */
function renderToday() {
  const fresh = missionsFor(save.missions, localDay(), save.day, save.stall);
  if (fresh !== save.missions) {
    save.missions = fresh;
    persist();
  }
  const level = levelAt(save.xp), from = xpForLevel(level), to = xpForLevel(level + 1);
  const next = LEVEL_DECOR.find(d => d.level > level);
  setText($('levelNum'), String(level));
  $('xpFill').style.width = `${Math.round(100 * (save.xp - from) / (to - from))}%`;
  setText($('xpNote'), `${save.xp - from} / ${to - from} XP` + (next ? ` · ${next.name} at level ${next.level}` : ''));
  $('missionList').innerHTML = save.missions.list.map(m =>
    `<li class="${m.done ? 'done' : ''}"><span class="mission-check" aria-hidden="true">${m.done ? '✓' : '○'}</span>` +
    `<span class="mission-text">${m.text}<small>${m.done ? 'Done!' : `${m.have} / ${m.need}`} · +${money(m.pay)}</small></span>` +
    `<span class="mission-bar" aria-hidden="true"><i style="width:${Math.round(100 * m.have / m.need)}%"></i></span></li>`).join('');
  const left = save.missions.list.filter(m => !m.done).length;
  setText($('missionBonus'), save.missions.bonus ? 'All three done today: see you tomorrow! 🎉'
    : `Finish all three for +${money(ALL_DONE_BONUS)} more` + (left < 3 ? ` (${left} to go)` : ''));
}

/** 🎁 The day's gift, once a day, on the home page. */
function offerGift() {
  if (page !== 'home' || document.querySelector('dialog[open]')) return;
  if (!save.totals.shifts) return; // (a new player plays first: the gift waits for their first shift)
  const got = claimGift(save.gift, localDay());
  if (!got) return;
  save.gift = got.gift;
  save.wallet = (cents(save.wallet) + cents(got.amount)) / 100;
  const earned = newAchievements(save.achievements, { gift7: got.streak >= 7 });
  for (const a of earned) {
    save.achievements[a.id] = true;
    save.wallet = (cents(save.wallet) + cents(a.pay)) / 100;
  }
  persist();
  const at = (got.streak - 1) % GIFTS.length;
  $('giftAmount').textContent = '+' + money(got.amount);
  $('giftWeek').innerHTML = GIFTS.map((g, i) =>
    `<li class="${i < at ? 'got' : i === at ? 'today' : ''}"><small>Day ${i + 1}</small><b>${money(g)}</b></li>`).join('');
  $('giftNote').textContent = (got.streak > 1 ? `${got.streak} days in a row! ` : '') +
    `Come back tomorrow for ${money(GIFTS[got.streak % GIFTS.length])}.` +
    earned.map(a => ` 🏆 ${a.name} +${money(a.pay)}`).join('');
  $('wallet').textContent = money(save.wallet);
  F.sfx.ding();
  openDialog('gift');
}

function activeKey(mode) {
  return mode === 'speed' ? E.speedRun().key : E.dayKey();
}

function home({ focus = true } = {}) {
  if (run && shift?.phase === 'running' && page === 'shift') shiftStat(true); // (left part-way)
  // 👫 the party stays (only "Leave the party" leaves it); the leader leaving its shift hands it to the next cook (with
  // nobody else in it, it ends)
  if (run?.coop?.role === 'host' && shift?.phase === 'running') {
    hostFrame(performance.now(), true);
    Co.send({ t: 'handover' });
  }
  $('team').hidden = true;
  closeDialog('results');
  closeDialog('paused');
  closeDialog('recipes');
  stopShift();
  result = null;
  pending = null;
  if (F.musicPlaying() && !F.musicCalm()) F.musicStop();
  F.setMusicStyle(menuTune());
  F.musicStart(true);
  show('home', 'Hawker Rush');
  setTimeout(() => applyUpdate?.(), 0); // (a release that came out mid-shift goes in now)
  setTimeout(offerGift, 500);
  renderPartyBar();
  $('collectionNote').textContent = `${ACHIEVEMENTS.filter(a => save.achievements[a.id]).length} of ${ACHIEVEMENTS.length} achievements`;
  renderToday();
  renderAccountTile();
  adoptWhenSafe(); // (newer progress from another phone goes in here, never mid-shift)
  offerLightHints();
  $('homeStall').innerHTML = stall(save.decor) +
    `<div class="home-portraits">${Art.person('auntie', 'happy', myLook())}${Art.cat('cheer', catWear())}${Art.dish('cup', ['kopi', 'milk'], { face: true })}${Art.person('uncle', 'happy')}</div>`;
  renderStory();
  $('wallet').textContent = money(save.wallet);
  const today = E.daily();
  const dailyBest = save.records.daily[today.key];
  const speedBest = save.records.speed[activeKey('speed')];
  const paidToday = save.dailyPaid?.last === E.dayKey();
  const streak = dailyStreakNow(save.dailyPaid, E.dayKey());
  $('dailyBest').textContent = (paidToday ? dailyBest === undefined ? 'Paid today' : `Best ${scoreText('daily', dailyBest)}` : 'Today’s run pays 👛') +
    (streak > 1 ? ` · 🔥${streak}` : '');
  const medals = medalsThisWeek(save.medals, activeKey('speed'));
  $('speedBest').textContent = (speedBest === undefined ? 'Win 🥉🥈🥇 medals' : `Best ${scoreText('speed', speedBest)}`) +
    (medals.length ? ' ' + SPEED_MEDALS.filter(m => medals.includes(m.id)).map(m => m.icon).join('') : '');
  if (focus) focusHeading($('homeTitle'));
}

/** The chosen stall's part of the home page: the stalls, the Play button, its story days and its streets. */
function renderStory() {
  renderStalls();
  $('play').textContent = `${E.STALLS[save.stall].icon} Play day ${save.day}`;
  $('daysTitle').textContent = `${E.STALLS[save.stall].name}: story days`;
  $('days').replaceChildren(...Array.from({ length: E.DAYS }, (_, index) => dayButton(index + 1)));
  streetPage = streetOf(Math.max(E.DAYS + 1, save.day));
  renderStreet();
}

/** 🏪 The stalls on the home page: pick one (its days, streets and Play button follow); the locked ones say what opens them. */
function renderStalls() {
  const locked = STALL_IDS.filter(id => !stallOpen(id));
  const lockNote = `Clear day ${E.OPEN_AT} at the ${E.STALLS[FIRST].name} to open ${locked.length > 1 ? `all ${locked.length} other stalls` : 'it'}`;
  // (a new player sees only the stall they can play, and a line saying more open soon: not a wall of locks)
  const calm = locked.length === STALL_IDS.length - 1;
  $('stallPick').classList.toggle('calm', calm);
  $('stallPick').replaceChildren(...STALL_IDS.filter(id => !calm || stallOpen(id)).map(id => {
    const st = E.STALLS[id], open = stallOpen(id), prog = progOf(id);
    const stars = Object.values(prog.best).reduce((n, v) => n + v, 0);
    const item = button('', 'stall-card' + (open ? '' : ' locked'));
    item.setAttribute('aria-pressed', String(id === save.stall));
    const level = STALL_LEVEL[id] ?? 'medium';
    item.innerHTML = `<i class="stall-level ${level}">${LEVEL_NAME[level]}</i>` +
      `<span class="stall-icon" aria-hidden="true">${st.icon}${open ? '' : '<i class="stall-lock">🔒</i>'}</span><b>${st.name}</b>` +
      `<small>${open ? `Day ${prog.day}${stars ? ` · ${stars}★` : ''}` : `Day ${E.OPEN_AT} ${E.STALLS[FIRST].icon}`}</small>`;
    item.setAttribute('aria-label', `${st.name}, ${LEVEL_NAME[level].toLowerCase()}, ` +
      (open ? `day ${prog.day}` : `locked: clear day ${E.OPEN_AT} at the ${E.STALLS[FIRST].name}`));
    item.addEventListener('click', () => {
      if (!open) {
        F.sfx.nope();
        banner(`🔒 ${lockNote}`);
        return;
      }
      if (id === save.stall) return;
      save.stall = id;
      persist();
      F.sfx.ding();
      renderStory();
    });
    return item;
  }));
  const level = STALL_LEVEL[save.stall] ?? 'medium';
  $('stallWhat').textContent = `${LEVEL_NAME[level]}${LEVEL_WHY[save.stall] ? ` (${LEVEL_WHY[save.stall]})` : ''} · ${E.STALLS[save.stall].what}` +
    (locked.length ? ` · ${lockNote}` : '');
}

function dayButton(day) {
  const unlocked = canPlay(save, day); // (a day cleared with friends can be played again, even ahead of your own progress)
  const stars = save.best[day] ?? 0;
  const far = E.endless(day, save.stall);
  const item = button('');
  item.disabled = !unlocked;
  item.classList.toggle('next', day === save.day);
  item.classList.toggle('festival', far?.twist === 'festival');
  const icon = far ? `<i aria-hidden="true">${E.TWISTS[far.twist].icon}</i>` : '';
  item.innerHTML = `${icon}<span>${day}</span><small>${unlocked ? starsText(stars) : 'Locked'}</small>`;
  item.setAttribute('aria-label', `Day ${day}${far ? ', ' + E.TWISTS[far.twist].name : ''}, ${unlocked ? stars + ' of 3 stars' : 'locked'}`);
  item.addEventListener('click', () => prepare('day', day));
  return item;
}

// ♾️ the endless streets: ten days a street, one street at a time (up to one street past where you've got to)
let streetPage = 1;
const streetOf = day => Math.floor((day - E.DAYS - 1) / E.STREET) + 1;
const furthestStreet = () => streetOf(Math.max(E.DAYS + 1, save.day, ...Object.keys(save.best).map(Number).filter(d => d > E.DAYS))) + 1;

function renderStreet() {
  streetPage = Math.max(1, Math.min(furthestStreet(), streetPage));
  const first = E.DAYS + 1 + (streetPage - 1) * E.STREET;
  const far = E.endless(first, save.stall);
  $('streetName').textContent = far.name + (far.round > 1 ? ` ${'I'.repeat(Math.min(3, far.round))}${far.round > 3 ? '+' : ''}` : '');
  $('streetRange').textContent = `Street ${streetPage} · days ${first}–${first + E.STREET - 1}`;
  $('streetPrev').disabled = streetPage <= 1;
  $('streetNext').disabled = streetPage >= furthestStreet();
  $('streetDays').replaceChildren(...Array.from({ length: E.STREET }, (_, k) => dayButton(first + k)));
  $('streetNote').textContent = save.day <= E.DAYS
    ? `Clear day ${E.DAYS} to open 🔥 Hard mode: endless streets, a new twist every day, bigger orders, and they never run out.`
    : '🔥 Hard mode: bigger orders and less patience. Every street ends with a festival night 🏮: the busiest shift, for a double bonus.';
}

/** 🎉 Day 15 cleared at a stall: the story is done; what comes next is Hard mode (a line on the results). */
let storyDone = false;
function storyComplete() {
  storyDone = true;
}
function storyRow() {
  if (!storyDone) return;
  storyDone = false;
  const li = document.createElement('li');
  li.className = 'story-done';
  li.innerHTML = '<span>🎉 Story complete!</span><b>🔥 Hard mode is open</b>';
  $('resList').prepend(li);
}

// 🗣️ The regulars talk (a line in Singlish when they come in, and when they're served): the hawker centre's own voices
const SAYINGS = {
  huat: { hello: ['Same as usual ah, boss!', 'Wah, today very hot sia.', 'Kopi first, then can work.', 'Boss ah, still remember me?'],
    thanks: ['Shiok! See you tomorrow.', 'Power lah, boss!'] },
  meiling: { hello: ['Got exam later, need my usual!', 'Aiyo, so much homework…', 'Boss, same same please!', 'Study until blur already.'],
    thanks: ['Thank you! Can study now.', 'Yay, so nice!'] },
  lily: { hello: ['Hello! Can I have my favourite?', 'Mummy say only one okay!', 'I come again! Hehe.'],
    thanks: ['Yummy! Thank you!', 'Best one!'] },
  siti: { hello: ['Hello boss! The usual ya.', 'Wah, the queue long today ah.', 'Boss, make it extra shiok okay?'],
    thanks: ['Sedap! Thank you ya.', 'Terima kasih, boss!'] },
  rajan: { hello: ['Lunch break only 30 minutes, boss!', 'Meeting later, need my usual.', 'Boss, quick quick please!'],
    thanks: ['Steady lah, boss!', 'Perfect, back to work.'] },
  boon: { hello: ['Working since 6am, hungry already!', 'Same as last time, can?', 'Boss, need energy for work!'],
    thanks: ['Shiok! Can carry bricks now.', 'Wah, power!'] },
};
const THANKS = ['Shiok!', 'Thank you, boss!'];
const pick = list => (list?.length ? list[Math.floor(Math.random() * list.length)] : '');
function sayLine(seat, text) {
  if (!text) return;
  seat.querySelector('.say-line')?.remove();
  const line = el('span', { className: 'say-line', textContent: text });
  line.setAttribute('aria-hidden', 'true');
  seat.append(line);
  setTimeout(() => line.remove(), 2800);
}

/** 🧾 Under a customer's one dish, how it's made, step by step on tiles like the buttons (what, and how): the cup,
 * plate or bowl; each ingredient (a cooked one shows its stove in the corner); then the stove the whole dish goes into,
 * with a flame. Cai fan's ticket shows it already. (The steps, made once a dish; their ticks change as a plate fills.) */
const stepsOf = new Map();
function dishSteps(id) {
  if (!stepsOf.has(id)) {
    const dish = E.DISHES[id];
    const steps = isCaifan(dish) ? [] : [{ key: 'base', kind: 'base', art: Art.icon(dish.base) },
      ...dish.has.map(i => (E.INGREDIENTS[i].cooked
        ? { key: i, kind: 'ing', art: Art.dish(E.INGREDIENTS[i].base, [i]) + `<i class="how">${Art.station(E.INGREDIENTS[i].cooked, [])}</i>` }
        : { key: i, kind: 'ing', art: Art.icon(i) })),
      ...(dish.cook ? [{ key: 'cook', kind: 'cook', art: Art.station(dish.cook, []) + '<i class="fire">🔥</i>' }] : [])];
    stepsOf.set(id, steps);
  }
  return stepsOf.get(id);
}
/** The button a recipe step is pressed on: the cup/plate/bowl, the ingredient (or the stove that cooks it), the stove. */
const stepKey = (id, step) => step.kind === 'base' ? E.DISHES[id].base : step.kind === 'cook' ? E.DISHES[id].cook
  : E.INGREDIENTS[step.key].cooked ?? step.key;
function howItsMade(id, plate = null) {
  const steps = dishSteps(id);
  if (!steps.length) return '';
  const got = step => Boolean(plate) && (step.kind === 'base' || (step.kind === 'cook' ? plate.cooked : plate.has.includes(step.key)));
  const next = steps.findIndex(step => !got(step));
  return `<i class="order-recipe" aria-hidden="true">${steps.map((step, k) =>
    `<b class="step step-${step.kind}${got(step) ? ' got' : ''}${k === next && plate ? ' next' : ''}" data-btn="${stepKey(id, step)}">${step.art}</b>`).join('')}</i>`;
}

/** 🎫 A cai fan order as a ticket you can read: the base and the gravy as small marks, each dish big on its own. */
const isCaifan = dish => dish.base.startsWith('cf');
function orderArt(id) {
  const dish = E.DISHES[id];
  if (!isCaifan(dish)) return dishArt(id);
  const dishes = dish.has.filter(i => i !== 'cfCurry' && i !== 'cfBraise');
  const gravy = dish.has.find(i => i === 'cfCurry' || i === 'cfBraise');
  return `<i class="cf-marks">${Art.icon(dish.base)}${gravy ? Art.cfChip(gravy) : ''}</i>` +
    `<i class="cf-dishes" style="--c:${Math.min(2, dishes.length)}">${dishes.map(d => Art.cfChip(d)).join('')}</i>`;
}
const dishArt = (id, opts = {}) => Art.dish(E.DISHES[id].base, E.DISHES[id].has, { cooked: Boolean(E.DISHES[id].cook), ...opts });
const VERB = { toaster: 'Toast', grill: 'Grill', pot: 'Boil', wok: 'Fry', griddle: 'Cook', roaster: 'Roast', noodlepot: 'Boil',
  juicer: 'Press', pearlpot: 'Boil', shaver: 'Shave', bigwok: 'Fry', pan: 'Fry', eggpan: 'Fry', wingfryer: 'Fry', dipper: 'Blanch',
  steamer: 'Steam', charcoal: 'Cook', chopgrill: 'Grill', fryer: 'Fry', fishfryer: 'Fry', soypail: 'Scoop', yamsteamer: 'Steam' };
// (what an idle stove says, where two would both say Boil or Fry)
const STOVE_LABEL = { noodlepot: 'Noodles', pot: 'Eggs', pearlpot: 'Pearls', bigwok: 'Wok', pan: 'Pan', roaster: 'Roast',
  eggpan: 'Eggs', wingfryer: 'Wings', dipper: 'Bee hoon', chopgrill: 'Chops', fryer: 'Fries', fishfryer: 'Fish', yamsteamer: 'Yam' };
const FAMILY = { cup: 'cupfam', plate: 'platefam', bowl: 'bowlfam', pastry: 'pastryfam', dough: 'doughfam', glass: 'glassfam',
  icebowl: 'icebowlfam', kwayteow: 'kwayteowfam', carrotcake: 'carrotcakefam', leaf: 'leaffam', basket: 'basketfam', claypot: 'claypotfam',
  hotplate: 'hotplatefam', dbowl: 'dbowlfam', wafer: 'waferfam', cfRice: 'cfbasefam', cfBox: 'cfbasefam', cfPorridge: 'cfbasefam',
  cfBeehoon: 'cfbasefam' };
/** What a station says when its food is left too long ('Burnt!', or 'Melted!' for shaved ice...), and when to turn it. */
const spoiltWord = id => (E.STATIONS[id].spoils ? E.STATIONS[id].spoils[0].toUpperCase() + E.STATIONS[id].spoils.slice(1) : 'Burnt') + '!';
const turnWord = id => (E.STATIONS[id].toss ? 'Toss!' : 'Flip!');
// 🔊 what each stove sounds like (its start, and the soft bed of sound while it cooks)
const STOVE_SOUND = { toaster: 'crackle', grill: 'crackle', roaster: 'crackle', charcoal: 'crackle', chopgrill: 'sizzle',
  pot: 'bubble', noodlepot: 'bubble', pearlpot: 'bubble', dipper: 'bubble', steamer: 'steam', yamsteamer: 'steam',
  wok: 'fry', bigwok: 'sizzle', griddle: 'sizzle', pan: 'sizzle', eggpan: 'sizzle', wingfryer: 'fry', fryer: 'fry', fishfryer: 'fry',
  juicer: 'whirr', shaver: 'whirr', soypail: 'scoop' };
/** What's cooking now, by its sound ({ sizzle: 2, bubble: 1 }): for the kitchen's sound. */
function cookingSounds() {
  const out = {};
  for (const [id, st] of Object.entries(shift.stations)) {
    const kind = STOVE_SOUND[id] ?? 'sizzle';
    const n = st.slots.filter(slot => slot?.state === 'cooking' || slot?.state === 'flip').length;
    if (n && kind !== 'scoop') out[kind] = (out[kind] ?? 0) + n;
  }
  return out;
}
// 🎵 in a shift, the stall's own tune (or the theme's, if the player keeps that); on the menus, the theme's
const MUSIC_KEY = 'hawker-rush-music';
let musicByStall = (() => {
  try {
    return localStorage.getItem(MUSIC_KEY) !== 'theme';
  } catch {
    return true;
  }
})();
const shiftTune = () => save.wardrobe.on.music ?? (musicByStall && E.stallOf(shift?.stall) ? shift.stall : theme);

function recipeCard(id) {
  const recipe = E.DISHES[id];
  const steps = recipe.has.map(part => {
    const ing = E.INGREDIENTS[part];
    return ing.cooked ? `${ing.name} from the ${E.STATIONS[ing.cooked].name.toLowerCase()}` : ing.name;
  });
  if (recipe.cook) steps.push(`🔥 then into the ${E.STATIONS[recipe.cook].name.toLowerCase()}` + (E.STATIONS[recipe.cook].flip ? ' (flip it halfway!)' : ''));
  // (🧮 the steps as a picture sum, as on a customer's bubble: cup + kopi + milk = kopi)
  const sum = dishSteps(id);
  const picture = sum.length ? `<span class="recipe-sum" aria-hidden="true">${sum.map(step => `<b class="step step-${step.kind}">${step.art}</b>`)
    .join('<i>+</i>')}<i>=</i><b class="recipe-made">${dishArt(id)}</b></span>` : '';
  return `<article class="recipe"><span class="recipe-art">${dishArt(id)}</span>
    <div><strong>${recipe.name}</strong>${picture}<span>${E.BASES[recipe.base].name} · ${steps.join(' · ')}</span></div></article>`;
}

/** An endless day on the intro page: the street, the day's twist, its special and its menu. */
function endlessCard(far) {
  const twist = E.TWISTS[far.twist];
  return `<p class="street-line">🔥 Hard mode · 📍 ${far.name} · day ${far.place} of ${E.STREET}</p>
    <article class="twist-card${far.twist === 'festival' ? ' festival' : ''}"><span class="twist-icon" aria-hidden="true">${twist.icon}</span>
      <div><strong>${twist.name}</strong><span>${twist.what}</span></div></article>
    ${far.special.length ? `<h3>Today’s special</h3>${far.special.map(recipeCard).join('')}` : ''}
    <h3>On the menu today</h3>
    <div class="menu-row">${far.menu.map(d => `<span title="${E.DISHES[d].name}">${dishArt(d)}<small>${E.DISHES[d].name}</small></span>`).join('')}</div>`;
}

function prepare(mode, day = save.day, challenge = null, previous = null) {
  closeDialog('results');
  stopShift();
  result = null;
  const competition = mode === 'daily' ? E.daily(challenge?.key) : mode === 'speed' ? E.speedRun() : null;
  const key = challenge?.key ?? previous?.key ?? competition?.key;
  const spec = challenge?.spec ?? previous?.spec ?? competition?.spec ?? {
    day, seed: `day-${day}`, mode: 'day', upgrades: { ...save.upgrades, ...gearFor(save.stall) }, stall: save.stall,
  };
  const at = mode === 'day' ? E.stallOf(spec.stall) : null; // (the stall it's at: none for the Daily Rush and Speed Run)
  const title = mode === 'speed' ? 'Speed Run'
    : mode === 'daily' ? `Daily Rush #${E.daily(key).number}`
      : `Day ${day}`;
  pending = { mode, spec, title, day, key, challenge };
  show('intro', title, key ?? '');
  $('introTitle').textContent = title;
  const briefing = $('introChallenge');
  briefing.hidden = !challenge;
  briefing.textContent = challenge ? `Friend’s target · ${scoreText(mode, challenge.value)}` : '';
  const fresh = mode === 'day' ? E.newOn(day, at) : [];
  const bonus = mode === 'day' ? bonusGoal(day, at) : null;
  $('introBonus').hidden = !bonus;
  if (bonus) $('introBonus').textContent = `🎯 Bonus goal: ${bonus.text} · ` + (progOf(at).goals[day] ? 'done ✓' : `+${money(bonus.reward)} the first time`);
  const far = mode === 'day' ? E.endless(day, at) : null;
  renderIntroBoosts(mode === 'day' && at && !challenge);
  $('introStall').hidden = !at;
  if (at) $('introStall').textContent = `${E.STALLS[at].icon} ${E.STALLS[at].name}`;
  // (a story day's menu of the day: the new dish(es) and a few from before; the Daily Rush and Speed Run their own)
  const today = E.servedMenu(spec);
  const others = mode === 'day' && !far && day > 1 ? today.filter(d => !fresh.includes(d)) : mode !== 'day' ? today : [];
  const todayRow = others.length ? `<h3>${mode === 'day' ? 'Also on the menu today' : 'On the menu today'}</h3>` +
    `<div class="menu-row">${others.map(d => `<span title="${E.DISHES[d].name}">${dishArt(d)}<small>${E.DISHES[d].name}</small></span>`).join('')}</div>` : '';
  $('introNew').hidden = !fresh.length && !far && !todayRow;
  $('introNew').innerHTML = far ? endlessCard(far)
    : (fresh.length ? `<h3>${day === 1 ? 'Your first order' + (fresh.length > 1 ? 's' : '') : 'New on the menu'}</h3>${fresh.map(recipeCard).join('')}` : '') + todayRow;
  const orders = E.schedule(spec);
  $('introGoals').textContent = mode === 'speed'
    ? `${E.SPEED_CUSTOMERS} customers · 10 s per missed one · ` + SPEED_MEDALS.map(m => `${m.icon} under ${m.under} s`).join('  ')
    : E.createShift(spec).goal.map((goal, index) => `${'★'.repeat(index + 1)} ${money(goal)}`).join('   ·   ');
  $('introTip').textContent = mode === 'day'
    ? day === 1 ? (at && at !== 'kopitiam'
      ? `Your first day at the ${E.STALLS[at].name}! Build the ${fresh.map(id => E.DISHES[id].name.toLowerCase()).join(' and the ')} from scratch and serve your first customer.`
      : 'Build a kopi from scratch and serve it to your first customer.')
      : `${orders.length} customers in this shift. Earn one star to ${day >= E.DAYS ? 'open' : 'unlock'} the next day.`
    : mode === 'daily' ? `Two minutes, ${today.length < 10 ? 'today’s menu of ' + today.length + ' dishes' : 'the full menu'} and a standard stall. Earn as much as you can.` +
      (key !== E.dayKey() ? '' : save.dailyPaid?.last === key ? ' Today’s pay is in your wallet: this run is for the leaderboard.'
        : ` Your first run today pays what you earn into your wallet 👛${dailyStreakNow(save.dailyPaid, key) ? ` (🔥 ${dailyStreakNow(save.dailyPaid, key)} days in a row: keep it going)` : ''}.`)
      : 'Clear the orders as quickly as you can. Everyone gets the same queue this week. Each medal pays the first time you win it this week.' +
        (medalsThisWeek(save.medals, key).length ? ` Yours so far: ${SPEED_MEDALS.filter(m => medalsThisWeek(save.medals, key).includes(m.id)).map(m => m.icon).join('')}.` : '');
  focusHeading($('introTitle'));
}

function buildSeats() {
  const seats = $('seats');
  seats.replaceChildren();
  seats.style.setProperty('--seats', shift.seats.length);
  seats.classList.toggle('many', shift.seats.length >= 5); // (a busy co-op stall: orders as pictures only)
  return shift.seats.map((_, index) => {
    const el = button('', 'seat empty');
    el.dataset.seat = index;
    // (the bubble sits in a room of its own, the same size at every seat: a customer never moves when an order is longer
    // or shorter, or once it's served)
    el.innerHTML = '<span class="bubble-room"><span class="orders"></span></span><span class="portrait"></span><span class="tag" aria-hidden="true" hidden></span><span class="patience" aria-hidden="true"><span></span></span>';
    el.addEventListener('click', () => serveSeat(index));
    seats.append(el);
    return {
      el, orders: el.querySelector('.orders'), portrait: el.querySelector('.portrait'),
      patience: el.querySelector('.patience span'), tag: el.querySelector('.tag'),
    };
  });
}

function buildCounter() {
  const counter = $('counter');
  counter.replaceChildren();
  counter.style.setProperty('--spots', shift.prep.length);
  const views = shift.prep.map((_, index) => {
    const wrap = document.createElement('div');
    wrap.className = 'prep';
    wrap.dataset.prep = index;
    const el = button('', 'prep-item');
    el.innerHTML = '<span class="prep-art"></span><span class="prep-name"></span>';
    el.addEventListener('click', () => selectPrep(index));
    bindDrag(el, () => shift.prep[index] && {
      kind: 'dish', value: index, html: Art.dish(shift.prep[index].base, shift.prep[index].has, { cooked: shift.prep[index].cooked }),
      canServe: Boolean(E.dishOf(shift.prep[index])),
    });
    const tag = document.createElement('span');
    tag.className = 'prep-owner';
    tag.setAttribute('aria-hidden', 'true');
    wrap.append(tag);
    const forTag = document.createElement('span'); // (🔗 which customer this plate is on its way to)
    forTag.className = 'prep-for';
    forTag.setAttribute('aria-hidden', 'true');
    wrap.append(forTag);
    const bin = button('×', 'prep-bin');
    bin.setAttribute('aria-label', `Bin dish in spot ${index + 1}`);
    bin.title = `Bin dish (costs ${money(E.WASTE_COST)})`;
    bin.addEventListener('click', () => action('bin-dish', index));
    wrap.append(el, bin);
    counter.append(wrap);
    return { wrap, el, bin, tag, forTag, art: el.querySelector('.prep-art'), name: el.querySelector('.prep-name') };
  });
  return views;
}

function stockButton(kind, id, name) {
  const el = button('', 'stock ' + FAMILY[kind === 'base' ? id : E.INGREDIENTS[id].base] + (kind === 'base' ? ' base-stock' : ''));
  const html = Art.icon(id);
  el.dataset.stock = id;
  const label = ingredientLabels[id] ?? name;
  el.innerHTML = `${html}<span>${label}</span>`;
  el.style.setProperty('--chars', Math.max(4, label.length));
  el.setAttribute('aria-label', name);
  el.addEventListener('click', () => useStock(kind, id));
  bindDrag(el, () => ({ kind, value: id, html }));
  return el;
}

function buildStations() {
  return shift.kitchen.stations.map(id => {
    const station = E.STATIONS[id];
    const el = button('', 'station');
    el.dataset.station = id;
    el.innerHTML = `<span class="station-picture"></span><span class="station-name">${station.name}</span><span class="station-track"></span><span class="station-info"></span>`;
    // a tap acts on the place you tapped: burnt food there is binned, an empty place starts cooking, ready food goes
    // onto your dish (a tap without a place, from the keyboard: the obvious thing, burnt food first)
    el.addEventListener('click', event => stationTap(id, tappedSlot(el, id, event)));
    // (ingredient stations: drag what's ready onto a dish; the wok and griddle plate up with a tap)
    bindDrag(el, () => !station.dishes && shift.stations[id].slots.some(slot => slot?.state === 'ready') && {
      kind: 'add',
      value: station.makes,
      html: Art.dish(E.INGREDIENTS[station.makes].base, [station.makes]),
    });
    const track = el.querySelector('.station-track');
    const meters = shift.stations[id].slots.map(() => {
      const node = document.createElement('span');
      node.innerHTML = '<i></i>';
      track.append(node);
      return { node, fill: node.firstElementChild };
    });
    return { id, el, meters, info: el.querySelector('.station-info'), art: el.querySelector('.station-picture') };
  });
}

/** Which of a station's places a tap landed on (they sit side by side; the satay grill's in rows), or -1. */
function tappedSlot(el, id, event) {
  const n = shift.stations[id]?.slots.length ?? 0;
  if (!n || !event || event.detail === 0) return -1;
  const svg = el.querySelector('.station-picture svg');
  const box = svg?.getBoundingClientRect();
  if (!box?.width || !box.height) return -1;
  // (the drawing is 110 × 80, centred in its box: where in the drawing the tap is; the places span x 8–102)
  const scale = Math.min(box.width / 110, box.height / 80);
  const x = (event.clientX - box.left - (box.width - 110 * scale) / 2) / scale;
  const y = (event.clientY - box.top - (box.height - 80 * scale) / 2) / scale;
  const f = id === 'grill' ? (y - 4) / 36 : (x - 8) / 94;
  return Math.max(0, Math.min(n - 1, Math.floor(f * n)));
}

function stationTap(id, k = -1) {
  if (!playing()) return false;
  const slots = shift.stations[id].slots;
  const burnt = slots.some(slot => slot?.state === 'burnt');
  // (tapped right on burnt food: bin it; or on an empty place, while something else has burnt: cook there. Ready food
  // is taken out first, unless it's a whole dish and the counter has no room for it: then the burnt food goes)
  const takeable = slots.some(slot => slot?.state === 'flip') ||
    (slots.some(slot => slot?.state === 'ready') && (!E.STATIONS[id].dishes || shift.prep.includes(null)));
  if (burnt && (k < 0 ? !takeable : slots[k]?.state === 'burnt')) return action('bin-burnt', id, k);
  if (E.STATIONS[id].dishes) return dishStationTap(id);
  const make = E.STATIONS[id].makes;
  const base = E.INGREDIENTS[make].base;
  const ready = slots.some(slot => slot?.state === 'ready');
  if (ready) {
    // (where it goes, as for an ingredient button: the plate you chose, if you chose one; else your working plate, else
    // the one that needs it. Never quietly onto another plate while yours is outlined)
    if (shift.prep[run.selected] && run.nextKeys?.has(id) && !takes(shift.prep[run.selected], make)) run.selected = -1;
    const item = shift.prep[run.selected];
    if (item) {
      const fits = item.base === base && !item.has.includes(make) &&
        E.couldBe({ base, has: [...item.has, make] }, E.poolFor(shift.stall)).length > 0;
      if (fits) return action('add', make, run.selected);
      F.sfx.nope();
      transient(item.has.includes(make) ? `That ${E.BASES[item.base].name.toLowerCase()} has ${E.INGREDIENTS[make].name.toLowerCase()} already.`
        : `${E.INGREDIENTS[make].name} doesn't go on that ${E.BASES[item.base].name.toLowerCase()}.`);
      return false;
    }
    const spot = spotFor(make);
    if (spot >= 0) return action('add', make, spot);
  }
  if (slots.includes(null)) return action('cook', id, slots[k] === null ? k : -1);
  if (slots.some(slot => slot?.state === 'burnt')) return action('bin-burnt', id);
  F.sfx.nope();
  transient(ready ? `Put a ${E.BASES[base].name.toLowerCase()} on the counter first.` : `The ${E.STATIONS[id].name.toLowerCase()} is full. Wait for it.`);
  return false;
}

// The kitchen, one row per kind of dish (like the stations of a real stall): its cup, plate or bowl first, then what
// goes in. LINES: the mixed menu of the Daily Rush and Speed Run; STALL_LINES: each stall's.
const STALL_LINES = {
  kopitiam: [
    { label: '☕ Drinks', family: 'cupfam', base: 'cup', dishes: ['kopi', 'kopiO', 'teh', 'kopiPeng', 'kopiC', 'tehPeng', 'yuanyang', 'tehC'] },
    { label: '🍞 Toast', family: 'platefam', base: 'plate', dishes: ['toast', 'sugarToast'] },
    { label: '🥚 Eggs', family: 'bowlfam', base: 'bowl', dishes: ['eggs', 'pepperEggs'] },
  ],
  drinks: [
    { label: '🍹 Drinks', family: 'glassfam', base: 'glass', dishes: ['limeJuice', 'bandung', 'sugarcane', 'caneLime', 'bubbleTea', 'icedBoba', 'brownBoba', 'roseBoba'] },
    { label: '🍧 Shaved ice', family: 'icebowlfam', base: 'icebowl', dishes: ['iceKachang', 'chendol', 'kachangSpecial'] },
  ],
  prata: [
    { label: '🫓 Prata', family: 'doughfam', base: 'dough', dishes: ['prata', 'rotiTelur', 'rotiBawang', 'telurBawang', 'murtabak', 'cheesePrata', 'rotiTissue'] },
    { label: '🥟 Puffs', family: 'pastryfam', base: 'pastry', dishes: ['curryPuff', 'sardinePuff'] },
    { label: '☕ Teh', family: 'cupfam', base: 'cup', dishes: ['teh', 'tehPeng'] },
  ],
  chickenrice: [
    { label: '🍗 Rice', family: 'platefam', base: 'plate', dishes: ['rice', 'riceChilli', 'roastRice', 'roastChilli', 'riceSpecial', 'roastSpecial'] },
    { label: '🍢 Satay', family: 'platefam', base: 'plate', dishes: ['satay', 'satayKetupat', 'sataySet'] },
    { label: '🍲 Soup', family: 'bowlfam', base: 'bowl', dishes: ['soup', 'tofuSoup'] },
  ],
  banmian: [
    { label: '🍲 Soup noodles', family: 'bowlfam', base: 'bowl', dishes: ['banmian', 'ikanBilisMian', 'spinachMian', 'eggMian', 'fishMian'] },
    { label: '🌶️ Dry and mala', family: 'malafam', base: 'bowl', dishes: ['dryMian', 'mushroomMian', 'malaMild', 'malaHot', 'malaEgg', 'malaExtra'] },
  ],
  ckt: [
    { label: '🥢 Kway teow', family: 'kwayteowfam', base: 'kwayteow', dishes: ['ckt', 'cktEgg', 'cktSprouts', 'cktCockles', 'cktSausage', 'cktPrawn', 'cktSpecial'] },
    { label: '🥕 Carrot cake', family: 'carrotcakefam', base: 'carrotcake', dishes: ['whiteCake', 'blackCake', 'spicyWhite', 'spicyBlack'] },
  ],
  nasilemak: [
    { label: '🍛 Nasi lemak', family: 'leaffam', base: 'leaf', dishes: ['nasiLemak', 'nlEgg', 'nlWing', 'nlOtah', 'nlSet', 'nlWingEgg', 'nlRendang',
      'nlOtahEgg', 'nlKangkong', 'nlRendangEgg', 'nlDeluxe'] },
  ],
  laksa: [
    { label: '🍤 Laksa', family: 'laksafam', base: 'bowl', dishes: ['laksa', 'laksaFishcake', 'laksaCockles', 'laksaPrawn', 'laksaTaupok', 'laksaSpecial'] },
    { label: '🍋 Mee siam', family: 'malafam', base: 'bowl', dishes: ['meeSiam', 'meeSiamEgg', 'meeSiamSpecial'] },
    { label: '🍛 Lontong', family: 'lodehfam', base: 'bowl', dishes: ['lontong', 'lontongEgg'] },
  ],
  dimsum: [
    { label: '🥟 Pau', family: 'basketfam', base: 'basket', dishes: ['charSiewPau', 'lotusPau', 'custardPau', 'taiPau'] },
    { label: '🥢 Dumplings', family: 'bktfam', base: 'basket', dishes: ['siewMai', 'harGow', 'prawnSiewMai', 'paiGu', 'roeSiewMai'] },
    { label: '🍵 Tea', family: 'cupfam', base: 'cup', dishes: ['chineseTea', 'chrysTea'] },
  ],
  claypot: [
    { label: '🍚 Claypot rice', family: 'claypotfam', base: 'claypot', dishes: ['claypotRice', 'claypotSausage', 'claypotSoy', 'saltfishRice', 'claypotSpecial'] },
    { label: '🍖 Bak kut teh', family: 'bktfam', base: 'claypot', dishes: ['bkt', 'bktGarlic', 'bktSpecial', 'bktYoutiao'] },
    { label: '🍵 Tea', family: 'cupfam', base: 'cup', dishes: ['chineseTea', 'chrysTea'] },
  ],
  western: [
    { label: '🍗 Chops', family: 'hotplatefam', base: 'hotplate', dishes: ['friesKetchup', 'chickenChop', 'sausageBeans', 'pepperChop', 'mushroomChop',
      'mixedGrill', 'chopBread', 'chopSet'] },
    { label: '🐟 Fish', family: 'fishfam', base: 'hotplate', dishes: ['fishChips', 'fishSlaw', 'fishBread'] },
  ],
  dessert: [
    { label: '🥣 Warm desserts', family: 'dbowlfam', base: 'dbowl', dishes: ['tauHuay', 'orhNee', 'bubur', 'chengTng', 'orhNeeCoconut', 'pulutHitam',
      'tauHuayLongan'] },
    { label: '🍦 Ice cream', family: 'waferfam', base: 'wafer', dishes: ['chocWafer', 'durianWafer', 'cornWafer', 'doubleWafer'] },
  ],
  // (cai fan: the display, row by row like the real one; each row lists its own trays, and the first the bases)
  caifan: [
    { label: '🍚 Rice and gravy', family: 'cfbasefam', bases: ['cfRice', 'cfBox', 'cfPorridge', 'cfBeehoon'], parts: ['cfCurry', 'cfBraise'] },
    { label: '🍖 Meat', family: 'cfmeatfam', parts: ['cfPork', 'cfCurryChk', 'cfCharSiew', 'cfLuncheon'] },
    { label: '🐟 More meat and fish', family: 'cffishfam', parts: ['cfWing', 'cfFish', 'cfSambalFish', 'cfBelly'] },
    { label: '🥚 Egg and tofu', family: 'cfeggfam', parts: ['cfTomatoEgg', 'cfSteamEgg', 'cfBraisedEgg', 'cfTofu'] },
    { label: '🥬 Vegetables', family: 'cfvegfam', parts: ['cfCabbage', 'cfKangkong', 'cfBeans', 'cfBrinjal'] },
  ],
};
const linesFor = stall => STALL_LINES[stall] ?? LINES;
const LINES = [
  { label: '☕ Drinks', family: 'cupfam', base: 'cup', dishes: ['kopi', 'kopiO', 'teh', 'kopiPeng', 'tehPeng'] },
  { label: '🍞 Kaya toast', family: 'platefam', base: 'plate', dishes: ['toast'] },
  { label: '🍗 Chicken rice', family: 'platefam', base: 'plate', dishes: ['rice', 'riceChilli'] },
  { label: '🥚 Eggs', family: 'bowlfam', base: 'bowl', dishes: ['eggs'] },
  { label: '🍢 Satay', family: 'platefam', base: 'plate', dishes: ['satay'] },
  { label: '🥟 Curry puff', family: 'pastryfam', base: 'pastry', dishes: ['curryPuff'] },
  { label: '🫓 Prata', family: 'doughfam', base: 'dough', dishes: ['prata', 'rotiTelur'] },
];

// ⌨️ On a computer, every kitchen button has a key: pressing it is exactly clicking it (the same game, nothing extra).
// The keyboard mirrors the screen, top to bottom: customers on the number keys (1 is the leftmost), the counter's
// plates and then the stoves on the row below (Q W E..., as they sit left to right), the ingredients on the rows below
// that (A S D F..., then Z X C V...). Space serves your finished plate to the customer waiting for it, Backspace bins
// your plate, Esc or P pauses. The keys show on the buttons only where there's a mouse (never on a phone).
const KEY_ROWS = { seat: [...'1234567'], middle: [...'qwertyuiop'], stock: [...'asdfghjkl', ';', ...'zxcvbnm', ',', '.'] };
function assignKeys() {
  const groups = {
    seat: (run?.seats ?? []).map(v => v.el),
    middle: [...(run?.prep ?? []).map(v => v.el), ...$('kitchen').querySelectorAll('[data-station]')],
    stock: [...$('kitchen').querySelectorAll('[data-stock]')],
  };
  for (const [kind, list] of Object.entries(groups)) {
    list.forEach((el, i) => {
      const key = KEY_ROWS[kind][i];
      if (key) el.dataset.key = key.toUpperCase();
      else delete el.dataset.key;
    });
  }
}
/** Space: the customer a finished plate on the counter is for (your own plate first; whoever has least time left). */
function serveWithSpace() {
  const plates = [run.working, ...shift.prep.keys()].filter((i, k, all) => i >= 0 && all.indexOf(i) === k && E.dishOf(shift.prep[i]));
  const seats = [...shift.seats.keys()].filter(i => shift.seats[i] && !shift.seats[i].leaving)
    .sort((a, b) => shift.seats[a].left / shift.seats[a].patience - shift.seats[b].left / shift.seats[b].patience);
  for (const p of plates) {
    const dish = E.dishOf(shift.prep[p]);
    const seat = seats.find(i => E.servingFor(shift, dish, i) === i);
    if (seat !== undefined) return action('serve', p, seat);
  }
  F.sfx.nope();
}
addEventListener('keydown', event => {
  if (page !== 'shift' || !run || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '') || document.querySelector('dialog[open]')) return;
  const key = event.key.length === 1 ? event.key.toUpperCase() : event.key;
  if (key === 'Escape' || key === 'P') {
    if (!$('pause').hidden) {
      event.preventDefault();
      $('pause').click();
    }
    return;
  }
  if (!playing()) return;
  if (key === ' ' || key === 'Enter') {
    event.preventDefault(); // (not the button last clicked)
    serveWithSpace();
    return;
  }
  if (key === 'Backspace' || key === 'Delete') {
    const bin = run.working >= 0 ? run.prep[run.working]?.bin : null;
    if (bin && !bin.hidden) {
      event.preventDefault();
      bin.click();
    }
    return;
  }
  const target = $('shift').querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (!target || target.disabled) return;
  event.preventDefault();
  target.click();
  target.classList.add('key-press');
  setTimeout(() => target.classList.remove('key-press'), 120);
});

function buildKitchen() {
  const lines = $('lines');
  lines.replaceChildren();
  run.stations = buildStations();
  // the stove line: every fire and pot of the day, big, where you can see the food cooking
  const stove = $('stove');
  stove.replaceChildren();
  // (in this order where they meet; any other stove after them, in the order the day needs them)
  const ORDER = ['toaster', 'grill', 'roaster', 'noodlepot', 'pot', 'juicer', 'pearlpot', 'shaver', 'wok', 'griddle', 'bigwok', 'pan'];
  const rank = id => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);
  for (const view of [...run.stations].sort((x, y) => rank(x.id) - rank(y.id))) stove.append(view.el);
  stove.hidden = !run.stations.length;
  stove.classList.toggle('solo', run.stations.length === 1); // (a stall with one big stove: drawn bigger)
  stove.style.setProperty('--n', run.stations.length);
  // (the menu of the day: what this shift serves; the kitchen shows only what it needs)
  const menu = shift.menu ?? E.servedMenu(run.spec);
  run.menu = menu;
  let shown = 0;
  run.rowInfo = [];
  const placed = new Set(); // (cai fan's trays: each in its own row only)
  for (const line of linesFor(shift.stall)) {
    // (a row that lists its own trays (and bases) shows those the day uses; else a row is a base and its dishes' parts)
    const own = Boolean(line.parts);
    const dishes = own ? [] : line.dishes.filter(d => menu.includes(d));
    const bases = own ? (line.bases ?? []).filter(b => shift.kitchen.bases.includes(b)) : [line.base];
    const parts = own ? line.parts.filter(i => shift.kitchen.ingredients.includes(i)) : [];
    if (own ? !bases.length && !parts.length : !dishes.length) continue;
    // (each row is a recipe: an ingredient two rows' dishes share today sits in both, so every row has all it needs)
    for (const d of dishes) for (const ing of E.DISHES[d].has) if (!parts.includes(ing)) parts.push(ing);
    if (own) for (const ing of parts) placed.add(ing);
    const row = document.createElement('div');
    const raw = parts.filter(i => !E.INGREDIENTS[i].cooked).length;
    row.style.setProperty('--n', raw + bases.length);
    row.className = 'line ' + line.family + (raw + bases.length >= 4 ? ' wide' : '');
    // (the row's own name and a picture of its dish, down its side: three bowls in three rows are three different dishes)
    const rowName = line.label.slice(line.label.indexOf(' ') + 1).trim();
    const pic = dishes.length ? dishArt(dishes[0]) : Art.icon(bases[0] ?? parts[0]);
    row.innerHTML = `<span class="line-label" title="${rowName}"><span class="line-pic" aria-hidden="true">${pic}</span><span class="line-name">${rowName}</span></span>`;
    row.setAttribute('aria-label', line.label.slice(2).trim());
    const items = document.createElement('div');
    items.className = 'line-items';
    for (const b of bases) items.append(stockButton('base', b, E.BASES[b].name));
    for (const ing of parts) if (!E.INGREDIENTS[ing].cooked) items.append(stockButton('add', ing, E.INGREDIENTS[ing].name));
    row.append(items);
    lines.append(row);
    run.rowInfo.push({ row, name: rowName, dishes });
    shown++;
  }
  lines.classList.toggle('roomy', shown <= 2);
  if (run.coop) assignJobs();
}

// 🧑‍🍳 A party's jobs: the stall's rows (and the stoves, as one job) shared out between the cooks by how much work each
// is today, the same way on every phone (seats in order, the heaviest job to whoever has least so far). Yours stand out,
// the others' are dimmed but still yours to help with; each customer carries the colour of whose job their dish is.
function assignJobs() {
  run.jobs = null;
  const cooks = (Co.current()?.players ?? []).map(p => p.seat).sort((x, y) => x - y).slice(0, Math.max(1, shift.players ?? 1));
  if (cooks.length < 2) return;
  const stoveWork = run.menu.filter(d => E.DISHES[d].cook || E.DISHES[d].has.some(i => E.INGREDIENTS[i].cooked)).length;
  const units = [...run.rowInfo.map(info => ({ info, weight: Math.max(1, info.dishes.length) })),
    ...(run.stations.length && stoveWork ? [{ stove: true, weight: Math.max(1, Math.ceil(stoveWork / 2)) }] : [])];
  const load = new Map(cooks.map(c => [c, 0]));
  const owner = new Map();
  for (const unit of [...units].sort((x, y) => y.weight - x.weight)) {
    const who = cooks.reduce((best, c) => (load.get(c) < load.get(best) ? c : best), cooks[0]);
    load.set(who, load.get(who) + unit.weight);
    owner.set(unit, who);
  }
  const me = mySeat();
  const dishOwner = new Map();
  const mine = [];
  for (const unit of units) {
    const who = owner.get(unit);
    const colour = Co.COLOURS[who] ?? '#fff';
    const els = unit.stove ? run.stations.map(v => v.el) : [unit.info.row];
    for (const node of els) {
      node.classList.toggle('job-mine', who === me);
      node.classList.toggle('job-theirs', who !== me);
      node.style.setProperty('--cook', colour);
    }
    if (unit.stove) {
      if (who === me) mine.push('🔥 the stoves');
    } else {
      setText(unit.info.row.querySelector('.line-name'), `${unit.info.name} · ${who === me ? 'You' : nameOf(who)}`);
      for (const d of unit.info.dishes) if (!dishOwner.has(d)) dishOwner.set(d, who);
      if (who === me) mine.push(unit.info.name);
    }
  }
  run.jobs = { dishOwner };
  setTimeout(() => banner(mine.length ? `🧑‍🍳 Your job: ${mine.join(' + ')}` : '🧑‍🍳 You\'re the helper: jump in where it\'s busy', 'wrap', 3200), 900);
}

// 🏆 Who did what in a party's shift (from the moves every phone plays, so every phone agrees): served, at the stoves,
// served a dish from someone else's job, saved a customer at the last moment.
function teamCredit(who, kind, state, mark) {
  if (!run?.coop || !Number.isInteger(who)) return;
  const t = (run.team ??= {});
  const me = (t[who] ??= { served: 0, stove: 0, helped: 0, clutch: 0 });
  if (kind === 'cook' || kind === 'cook-dish' || kind === 'take' || kind === 'flip') me.stove++;
  for (const e of state.events.slice(mark)) {
    if (e.type !== 'serve') continue;
    me.served++;
    const c = state.seats[e.seat];
    if (c && c.patience && c.left / c.patience < .2) me.clutch++;
    const owner = run.jobs?.dishOwner.get(e.dish);
    if (owner !== undefined && owner !== who) me.helped++;
  }
}
function teamAwards() {
  // (everyone gets a moment: the most served is the real most; the other awards go to different cooks where they can,
  // each with their own count; anyone left is a team player)
  const t = run.team ?? {};
  const cooks = Object.keys(t).map(Number);
  const given = new Set();
  const out = [];
  for (const [title, key, spread] of [['🍽️ Most served', 'served', false], ['🔥 Stove hero', 'stove', true], ['🤝 Helping hand', 'helped', true],
    ['⏱️ Last-second save', 'clutch', true]]) {
    const ranked = cooks.filter(c => t[c][key] > 0).sort((x, y) => t[y][key] - t[x][key] || x - y);
    const who = spread ? ranked.find(c => !given.has(c)) ?? ranked[0] : ranked[0];
    if (who === undefined) continue;
    given.add(who);
    out.push([title, `${nameOf(who)} (${t[who][key]})`]);
  }
  for (const seat of (Co.current()?.players ?? []).map(p => p.seat)) {
    if (!given.has(seat)) out.push(['🙌 Team player', `${nameOf(seat)} (${t[seat]?.served ?? 0} served)`]);
  }
  return out;
}

/** What to press next lights up: always something useful while there's something to do, never a button that would do
 * nothing. In order: the plate you're on (the one you picked, else the one you last touched), for its customer; food
 * ready or to flip on a steamer, wok or griddle (before it burns); then the customers, most urgent first (yours first
 * in a party): their plate's next step, or a new cup, plate or bowl for them (the counter full: the bin of a plate
 * nobody wants). A step that has to wait (its stove is full and cooking) passes to the next job. Last, a plate that
 * can't be finished today, or burnt food: the bin. Only in the dish's own row, where several rows share a container. */
function renderNext() {
  $('shift').classList.toggle('hints-light', run.hints === 'light');
  $('shift').classList.toggle('hints-off', run.hints === 'off');
  if (run.hints && run.hints !== 'full') { // (Light or Off: nothing glows, no gold step, no customer lit for you)
    run.nextKeys = new Set();
    for (const old of $('shift').querySelectorAll('#kitchen .next, .prep-bin.next, .step.lead')) old.classList.remove('next', 'lead');
    return;
  }
  const next = new Set();
  let serveSeat = -1, dishNow = null, binSpot = -1;
  const links = run.links ?? { toSeat: new Map(), toPlate: new Map() };
  const waiting = s => shift.seats[s] && !shift.seats[s].leaving;
  const urgency = s => shift.seats[s].left / shift.seats[s].patience;
  const slots = id => shift.stations[id]?.slots ?? [];
  const room = shift.prep.includes(null);
  // (a tap on this stove would do something: a steamer, wok or griddle takes out ready food first, which needs room on
  // the counter; others: a free place, ready food for the plate, or burnt food to bin)
  const usable = id => {
    const sl = slots(id);
    if (!E.STATIONS[id].dishes) return sl.some(x => !x || x.state !== 'cooking');
    if (sl.some(x => x?.state === 'flip')) return true;
    if (sl.some(x => x?.state === 'ready') && room) return true;
    return sl.some(x => !x || x.state === 'burnt'); // (no room: a free place cooks, which makes room; burnt food is binned)
  };
  const stepFor = (item, seat, id) => {
    const d = E.DISHES[id];
    if (E.dishOf(item) === id) return { serve: seat };
    const missing = d.has.find(x => !item.has.includes(x));
    if (missing) { const st = E.INGREDIENTS[missing].cooked; return !st ? { key: missing } : usable(st) ? { key: st } : null; }
    return d.cook && !item.cooked && usable(d.cook) ? { key: d.cook } : null;
  };
  // (only a plate on its way to a customer is carried on: one marked 'no order' (its customer has another plate, or
  // left) would be work for nobody)
  const seatFor = p => links.toSeat.get(p);
  const plateStep = p => {
    const item = shift.prep[p], seat = item ? seatFor(p) : undefined;
    if (seat === undefined) return null;
    const c = shift.seats[seat];
    const id = c.order.find((d, i) => !c.got[i] && plateFits(item, d));
    const step = stepFor(item, seat, id);
    return step && { ...step, id, seat };
  };
  let leadSeat = -1, leadKey = null;
  const use = step => {
    dishNow = step.id;
    if (step.key && step.seat !== undefined) { leadSeat = step.seat; leadKey = step.key; }
    if (step.serve !== undefined) serveSeat = step.serve;
    else if (step.bin !== undefined) binSpot = step.bin;
    else next.add(step.key);
    return true;
  };
  const unwanted = p => shift.prep[p] && !links.toSeat.has(p);
  const deadToday = p => shift.prep[p] && !E.couldBe(shift.prep[p], run.menu ?? E.poolFor(shift.stall)).length;
  const binnable = () => { const spots = shift.prep.map((_, p) => p).filter(unwanted); return spots.find(deadToday) ?? spots[0]; };
  const focus = run.selected >= 0 && shift.prep[run.selected] ? run.selected : run.working >= 0 && shift.prep[run.working] ? run.working : -1;
  const found = (() => {
    // 1. the plate you're on
    const mine = focus >= 0 ? plateStep(focus) : null;
    if (mine) return use(mine);
    // 2. a dish on a stove, ready or to flip (no room on the counter to take it out: the bin of a plate nobody wants)
    for (const [id, st] of Object.entries(shift.stations)) {
      if (!E.STATIONS[id].dishes) continue;
      const hot = st.slots.find(x => x?.state === 'flip') ?? st.slots.find(x => x?.state === 'ready');
      if (!hot) continue;
      if (hot.state === 'flip' || room) return use({ key: id, id: E.readyToCook(hot.item) });
      const spot = binnable();
      if (spot !== undefined) return use({ bin: spot, id: null });
    }
    // 3. the customers, most urgent first (yours first in a party); dishes already on a stove cover their customers
    const onStove = new Map();
    for (const [id, st] of Object.entries(shift.stations)) {
      if (E.STATIONS[id].dishes) for (const x of st.slots) { const d = x && x.state !== 'burnt' && E.readyToCook(x.item); if (d) onStove.set(d, (onStove.get(d) ?? 0) + 1); }
    }
    const firstDish = s => shift.seats[s].order.find((d, i) => !shift.seats[s].got[i]);
    const ours = s => run.jobs?.dishOwner.get(firstDish(s)) === mySeat();
    const order = shift.seats.map((_, s) => s).filter(waiting).sort((x, y) => Number(ours(y)) - Number(ours(x)) || urgency(x) - urgency(y));
    for (const s of order) {
      const p = links.toPlate.get(s);
      if (p !== undefined) {
        const step = p === focus ? null : plateStep(p);
        if (step) return use(step);
        continue;
      }
      const id = firstDish(s);
      if (!id) continue;
      if (onStove.get(id)) { onStove.set(id, onStove.get(id) - 1); continue; }
      if (room) return use({ key: E.DISHES[id].base, id, seat: s });
      const spot = binnable();
      if (spot !== undefined) return use({ bin: spot, id: null });
    }
    // 4. tidying up: a plate that can't be finished today, burnt food on a stove
    const dead = shift.prep.findIndex((_, p) => deadToday(p));
    if (dead >= 0) return use({ bin: dead, id: null });
    // (a tap bins burnt food only where nothing is ready or to flip: that's taken out first)
    const burnt = Object.keys(shift.stations).find(id => slots(id).some(x => x?.state === 'burnt') && !slots(id).some(x => x?.state === 'ready' || x?.state === 'flip'));
    if (burnt) return use({ key: burnt, id: null });
    return false;
  })();
  run.nextKeys = next;
  const row = dishNow ? run.rowInfo?.find(r => r.dishes.includes(dishNow))?.row : null;
  for (const el of $('kitchen').querySelectorAll('[data-stock], [data-station]')) {
    const line = el.closest('.line');
    el.classList.toggle('next', found && next.has(el.dataset.stock ?? el.dataset.station) && (!row || !line || line === row));
  }
  run.prep.forEach(({ bin }, p) => bin.classList.toggle('next', p === binSpot));
  // (a seat whose customer has gone is never lit: its light could outlast them)
  run.seats.forEach((v, s) => { if (!waiting(s)) v.el.classList.remove('eligible'); });
  if (serveSeat >= 0) run.seats[serveSeat]?.el.classList.add('eligible'); // (finished: the customer it's for, lit up)
  // 🔢 the glowing button's own step, in gold, in the bubble of the customer it's for (a new cup: that customer's cup);
  // other bubbles' next steps stay faint, so the one gold step always matches the button
  for (const old of $('seats').querySelectorAll('.step.lead')) old.classList.remove('lead');
  if (found && leadSeat >= 0) {
    const steps = [...(run.seats[leadSeat]?.el.querySelectorAll('.step:not(.got)') ?? [])];
    steps.find(x => x.dataset.btn === leadKey)?.classList.add('lead'); // (data-btn, not data-key: that one is a keyboard key, shown on the button)
  }
}

function buildGoals() {
  const marks = $('goalMarks');
  marks.replaceChildren();
  $('goalbar').hidden = run.mode === 'speed';
  $('servedCount').hidden = run.mode !== 'speed';
  if (run.mode === 'speed') return;
  const top = Math.max(1, shift.goal[2]) * 1.07;
  for (const [index, value] of shift.goal.entries()) {
    const mark = document.createElement('span');
    mark.className = 'goal-mark';
    mark.style.left = 100 * value / top + '%';
    mark.textContent = '★';
    mark.title = `${index + 1} star${index === 0 ? '' : 's'} at ${money(value)}`;
    marks.append(mark);
  }
}

/** The awning and the hawker centre behind the customers, drawn as wide as the stall front (sideways it's a long one). */
function dressStall() {
  const scene = $('shift').querySelector('.scene');
  const w = scene.clientWidth, h = scene.clientHeight;
  const sideways = w > 1.8 * h && w > 500;
  const key = sideways ? `${Math.round(w / 40)}:${Math.round(h / 20)}` : 'upright';
  const dressed = key + JSON.stringify(save.decor) + JSON.stringify(save.wardrobe) + levelAt(save.xp);
  if (scene.dataset.dressed === dressed) return;
  scene.dataset.dressed = dressed;
  $('awning').innerHTML = stall(save.decor, sideways ? Math.max(400, Math.round(w * 1.55)) : 400, shift?.stall ?? save.stall);
  // (drawn no bigger than 1.2×, so on a big screen the hawker centre keeps a sensible size behind the customers)
  // (upright: drawn as tall as the scene, so the ceiling is at the top and the stalls stand at the bottom)
  $('backdrop').innerHTML = sideways ? Art.backdrop(Math.max(400, Math.round(w / Math.min(1.2, Math.max(.3, h / 240))))) : Art.backdrop(400, Math.min(900, 400 * h / Math.max(1, w)));
}
addEventListener('resize', () => { if (run) { dressStall(); requestAnimationFrame(placeWall); } });

// 🪧 The wall behind the customers (upright, where there's room): the stall's lit signboard and its menu board, today's
// dishes with their prices (the day's specials starred). It only goes where it can't cover a customer or an order.
const STALL_COLOUR = { kopitiam: '#7a4a2a', drinks: '#d84f7e', prata: '#c9781a', chickenrice: '#c03a2a', banmian: '#2b6a63',
  ckt: '#a8331f', nasilemak: '#3f8a3a', laksa: '#d9682a', dimsum: '#b03a2a', claypot: '#8a4426', western: '#34507a', dessert: '#8a5ab8',
  caifan: '#c7712a' };
function wallMarkup(fit) {
  const at = E.stallOf(shift.stall);
  const st = at ? E.STALLS[at] : null;
  const unit = `#01-${String(2 + (at ? Object.keys(E.STALLS).indexOf(at) : 0) * 3).padStart(2, '0')}`; // (a hawker centre unit number)
  const style = at ? { goldSign: ' gold', neonSign: ' neon' }[save.wardrobe.stalls[at]?.sign] ?? '' : '';
  const sign = `<div class="wall-sign${style}" style="--sign:${at ? STALL_COLOUR[at] : '#7a4a2a'}"><span aria-hidden="true">${st?.icon ?? '🏮'}</span>` +
    `<b>${(st?.name ?? 'Hawker Rush').toUpperCase()}</b><small>${unit}</small></div>`;
  if (!fit) return sign;
  const far = at ? E.endless(shift.day, at) : null;
  const specials = far?.special ?? [];
  const dishes = [...run.menu].sort((a, b) => specials.includes(b) - specials.includes(a)).slice(0, fit);
  const signature = E.sigDish(shift.upgrades, shift.stall);
  return sign + `<div class="wall-menu">${dishes.map(id => `<span class="wm-item${specials.includes(id) ? ' special' : ''}${id === signature ? ' signature' : ''}">` +
    `${dishArt(id)}<b>${money(E.DISHES[id].price)}</b></span>`).join('')}</div>`;
}
function placeWall() {
  const wall = $('wall');
  if (!wall || !run || page !== 'shift') return;
  const scene = $('shift').querySelector('.scene').getBoundingClientRect();
  const awning = $('awning').getBoundingClientRect();
  const portrait = run.seats[0]?.portrait.getBoundingClientRect();
  const sideways = document.body.classList.contains('menus-sideways') || scene.width > 1.8 * scene.height;
  // (room from under the awning and the bar over the scene, to above the customers less what a group's three-dish
  // order needs)
  const over = [awning, $('shift').querySelector('.topline').getBoundingClientRect(), $('queue').getBoundingClientRect(),
    ...(!$('team').hidden ? [$('team').getBoundingClientRect()] : [])];
  const top = Math.max(8, ...over.filter(r => r.height && r.top < scene.top + scene.height / 2).map(r => r.bottom - scene.top + 6));
  const room = portrait ? portrait.top - scene.top - 112 - top : 0;
  if (sideways || room < 46) {
    wall.hidden = true;
    return;
  }
  const cols = Math.max(1, Math.floor((scene.width - 28) / 52));
  const rows = Math.floor((room - 50) / 60);
  const fit = rows >= 1 ? Math.min(run.menu.length, cols * Math.min(rows, 2)) : 0;
  setContent(wall, wallMarkup(fit));
  wall.style.top = top + 'px';
  wall.hidden = false;
  // (in the middle of the free space, a little high: like a sign above a real stall)
  wall.style.top = top + Math.max(0, room - wall.offsetHeight) * .4 + 'px';
}

function startShift() {
  if (!pending || (page !== 'intro' && !pending.coop)) return;
  const config = pending;
  pending = null;
  // (the boosts chosen for this shift: used up now)
  if (!config.coop && config.mode === 'day' && config.spec.stall) {
    for (const id of Object.keys(E.BOOSTS)) {
      if (!config.spec.upgrades?.[id]) continue;
      const left = (save.wardrobe.boosts[id] ?? 0) - 1;
      if (left > 0) save.wardrobe.boosts[id] = left;
      else delete save.wardrobe.boosts[id];
    }
    persist();
  }
  F.unlock();
  shift = E.createShift(config.spec);
  // 👫 a friend's phone keeps the host's shift as it's confirmed (`conf`), and shows it with its own taps already on
  // (so they feel instant, a round trip sooner): see guestTick and action
  if (config.coop?.role === 'guest') {
    try {
      config.coop.conf = structuredClone(shift);
    } catch {
      config.coop.conf = null; // (then as before: taps show once the host has them)
    }
  }
  run = {
    ...config, actions: [], frame: 0, last: null, acc: 0, selected: -1, hints: hintsPref(),
    // 🧭 a stall's first day is guided, step by step, until its day 1 is cleared (the Kopitiam's: until the first kopi)
    guided: config.mode === 'day' && config.day === 1 && !config.coop && Boolean(E.stallOf(config.spec.stall)) &&
      (config.spec.stall === 'kopitiam' ? !save.guided : !((progOf(config.spec.stall).best[1] ?? 0) > 0)),
    guideDish: E.newOn(1, config.spec.stall)[0] ?? 'kopi', rushShown: false,
    ticket: config.mode !== 'day' && config.key === activeKey(config.mode)
      ? startRankedRun(config.mode, config.key) : Promise.resolve(null),
  };
  hintOverride = null;
  tipQueue.length = 0; // (a tip left waiting from a shift that was quit doesn't pop up later at a random moment)
  // (what this shift served: for the bonus goal, dish mastery and customer stickers)
  run.stats = { dishes: {}, people: {}, perfect: 0, regulars: {} };
  run.bonus = config.mode === 'day' ? bonusGoal(config.day, shift.stall) : null; // (story days, solo or with friends)
  run.openBefore = STALL_IDS.filter(stallOpen); // (to tell when this shift opens a new stall)
  run.bonusShown = false;
  $('bonusChip').hidden = !run.bonus;
  $('cat').html = null;
  $('fx').replaceChildren();
  show('shift', run.title, run.key ?? '');
  run.seats = buildSeats();
  $('team').hidden = !run.coop;
  toggleSayMenu(false);
  if (run.coop) renderTeam();
  run.prep = buildCounter();
  run.since = [];
  run.started = 0;
  // (✨ today's new dishes (or Hard mode's special): marked on a customer's bubble until you've served one)
  const farDay = shift.stall ? E.endless(shift.day, shift.stall) : null;
  run.newDishes = new Set(shift.stall ? (farDay ? farDay.special : E.newOn(shift.day, shift.stall)) : []);
  run.working = -1; // (this phone's plate: the next ingredient goes there)
  buildKitchen();
  assignKeys();
  dressStall();
  $('props').innerHTML = Art.props(shift.upgrades); // (what you bought in the shop, standing in your stall)
  buildGoals();
  F.musicStop();
  F.setMusicStyle(shiftTune());
  requestAnimationFrame(placeWall); // (once the stall is laid out)
  F.sfx.start();
  render();
  run.frame = requestAnimationFrame(tick);
  $('pause').focus({ preventScroll: true });
  setTimeout(() => socialNow?.(), 300); // (friends see you're cooking)
  const far = config.mode === 'day' ? E.endless(config.day, shift.stall) : null;
  if (far) banner(`${E.TWISTS[far.twist].icon} ${E.TWISTS[far.twist].name}`); // (an endless day: what's different today)
}

// ---------------------------------------------------------------------------------------------------- 👫 co-op
let stopListening = null;
// 👫 the party this phone is in, kept on the phone: after a reload or reopening the game it's back in the same seat
const PARTY_KEY = 'hawker-rush-party';
function saveParty(room) {
  try {
    localStorage.setItem(PARTY_KEY, JSON.stringify({ code: room.code, token: room.token }));
  } catch {
    // (just for this visit)
  }
}
function forgetParty() {
  try {
    localStorage.removeItem(PARTY_KEY);
  } catch {
    // (nothing kept)
  }
}
function savedParty() {
  try {
    const p = JSON.parse(localStorage.getItem(PARTY_KEY) ?? 'null');
    return p && /^[A-Z0-9]{5}$/.test(p.code) && typeof p.token === 'string' ? p : null;
  } catch {
    return null;
  }
}
const partyListeners = () => Co.listen({ messages: coopMessages, info: coopInfo, closed: coopClosed });
const inPartyShift = () => Boolean(run?.coop && page === 'shift' && shift?.phase === 'running');

/** The party on the home page: who's in it, and the way back in (or into its shift, when one is on). */
function renderPartyBar() {
  const room = Co.current();
  $('partyBar').hidden = !room;
  if (!room) return;
  const names = (room.players ?? []).map(p => (p.seat === Co.leader() ? '★ ' : '') + (p.away ? '⚪ ' : '') + p.name + (p.seat === room.seat ? ' (you)' : ''));
  const on = room.state === 'playing';
  setText($('partyText'), `${names.join(', ') || 'Your party'}${on ? ' · a shift is on!' : ''}`);
  setText($('partyOpen'), on && !inPartyShift() && !Co.leading() ? 'Join the shift' : 'Open');
  $('partyBar').classList.toggle('live', on);
}

/** The party's leader started a shift while this phone was elsewhere: ask (the user's choice: never pulled in). */
function partyInvite(spec) {
  if (inPartyShift()) return;
  const at = E.STALLS[E.stallOf(spec.stall) ?? 'kopitiam'];
  setText($('inviteText'), `${nameOf(Co.leader())} started ${at.icon} ${at.name}, day ${spec.day}. Join the shift?`);
  $('inviteSolo').hidden = !(page === 'shift' && run && !run.coop && shift?.phase === 'running');
  F.sfx.ding();
  openDialog('partyInvite');
}

// (a late joiner: the shift so far comes from the server; frames heard meanwhile wait here, so none is missed)
let lateJoin = null;
/** Into the party's shift in progress: everything so far replayed (quickly), then live. */
async function joinPartyShift() {
  if (lateJoin || !Co.current()) return;
  lateJoin = { buffer: [] };
  try {
    const msgs = await Co.replayShift();
    const start = msgs.find(m => m.t === 'start');
    if (!start || !Co.current()) {
      banner('That shift has just ended.');
      renderPartyBar();
      return;
    }
    if (page === 'shift' && run && !run.coop && shift?.phase === 'running') shiftStat(true); // (a solo shift, left)
    startCoopShift(start.spec);
    if (!run?.coop) return;
    for (const m of msgs) if (m.t === 'frames') takeFrames(m);
    const buffered = lateJoin.buffer;
    lateJoin = null;
    for (const m of buffered) {
      if (m.t === 'frames') takeFrames(m);
      else if (m.t === 'lead') takeLead(m); // (only one that came in while catching up: old ones are history)
    }
  } catch {
    banner('Couldn’t join that shift. Try again.');
  } finally {
    lateJoin = null;
  }
}

/** 👫 The leader is back after a reload, mid-shift: its shift is rebuilt exactly from the shift's frames (the server
 * keeps them; the rules are deterministic), and it carries on as host from there. Its friends wait a moment. */
async function resumeLeaderShift() {
  const room = Co.current();
  try {
    const msgs = await Co.replayShift();
    const start = msgs.find(m => m.t === 'start');
    const frames = msgs.filter(m => m.t === 'frames'); // (whoever led when each was sent)
    if (!start) throw new Error('no shift');
    startCoopShift(start.spec);
    if (!run?.coop || run.coop.role !== 'host') throw new Error('not leading');
    // (every move at its tick, then on to the last tick sent; what happened is counted, not shown again)
    for (const f of frames) {
      for (const [tick, kind, a, b] of f.actions) {
        while (shift.ticks < tick && shift.phase === 'running') E.step(shift);
        E.act(shift, kind, a, b);
      }
      while (shift.ticks < f.upTo && shift.phase === 'running') E.step(shift);
    }
    for (const event of shift.events.splice(0)) countEvent(event);
    run.coop.sentTicks = shift.ticks;
    run.coop.sentAt = performance.now();
    if (frames.length) Co.setAfter(frames[frames.length - 1].seq); // (friends' taps after it: played now)
    render();
    banner('Back in your shift!');
  } catch {
    // (can't rebuild it: it ends for everyone, and the party goes on)
    if (page === 'shift' && run?.coop) stopShift();
    Co.send({ t: 'lobby' });
    room.state = 'lobby';
    coopPage();
    coopNote('Your shift couldn’t be picked up again after the reload, so it ended. Your party is still here.', true);
  }
  renderPartyBar();
}

/** 👫 The leader's phone went quiet (or left) mid-shift and the server passed the lead on. The phone it went to takes
 * the shift over, exactly where the last frame left it: it plays every move it had heard, drops its guesses, plays its
 * own taps still on their way for real, and runs the shift from there. Everyone else carries on hearing frames. */
function takeLead(m) {
  const c = run?.coop;
  if (!c || !inPartyShift() || c.role !== 'guest') return;
  if (m.seat !== c.seat) {
    banner(m.why === 'away' ? `${nameOf(m.seat)} took over the shift (the leader’s phone went quiet).` : `${nameOf(m.seat)} is running the shift now.`);
    c.heard = performance.now();
    return;
  }
  const live = c.conf ?? shift;
  // (every move heard, including those on the last frame's own tick; then on to it)
  while (live.phase === 'running' && (live.ticks < c.upTo || (c.incoming.length && c.incoming[0][0] <= live.ticks))) {
    while (c.incoming.length && c.incoming[0][0] <= live.ticks) {
      const [, kind, a, b] = c.incoming.shift();
      E.act(live, kind, a, b);
    }
    if (live.ticks < c.upTo) E.step(live);
  }
  live.events.length = 0;
  shift = live;
  const own = c.pending;
  c.conf = null;
  c.pending = [];
  c.incoming = [];
  c.role = 'host';
  for (const p of own) {
    if (shift.phase === 'running' && E.act(shift, p.kind, p.a, p.b)) {
      run.actions.push([shift.ticks, p.kind, p.a, p.b]);
      c.out.push([shift.ticks, p.kind, p.a, p.b, c.seat]);
    }
  }
  shift.events.length = 0;
  run.acc = 0;
  run.last = null;
  c.sentTicks = -1;
  c.waiting = false;
  hintOverride = null;
  renderHint();
  hostFrame(performance.now(), true);
  render();
  banner(m.why === 'away' ? 'The leader’s phone went quiet: you’re running the shift now!' : 'You’re running the shift now!');
  if (shift.phase === 'over') finish();
}

/** A friend's phone: the host's frames, each once (by its number), in order. */
function takeFrames(m) {
  const c = run.coop;
  if (c.role !== 'guest' || m.seq <= (c.seenSeq ?? 0)) return;
  c.seenSeq = m.seq;
  c.incoming.push(...m.actions);
  c.upTo = Math.max(c.upTo, m.upTo);
  c.heard = performance.now();
}
let coopDay = null; // (the day the host picked, as a friend sees it)
let coopStallName = null; // (and at which stall)
const AVATARS = ['auntie', 'office', 'student', 'tourist'];
const nameOf = seat => Co.current()?.players?.find(p => p.seat === seat)?.name ?? `Cook ${seat + 1}`;

function coopPage(code = '') {
  closeDialog('results');
  closeDialog('paused');
  stopShift();
  result = null;
  pending = null;
  $('team').hidden = true;
  show('coop', 'Play with friends');
  if (!$('coopName').value) $('coopName').value = save.nickname || Acct.current()?.username || '';
  if (code) $('coopCode').value = code;
  coopNote('');
  renderRoom();
}

function coopNote(text, bad = false) {
  setText($('coopNote'), text);
  $('coopNote').classList.toggle('bad', bad);
}

function renderRoom() {
  const room = Co.current();
  $('coopStart').hidden = Boolean(room);
  $('coopRoom').hidden = !room;
  if (!room) return;
  const host = Co.leading();
  setText($('coopCodeShow'), room.code);
  // (📶 a local party: no code to send, no friends to invite over the internet; the leader pairs phones nearby)
  const local = Co.isLocal();
  $('coopCodeLine').hidden = local;
  $('coopShare').hidden = local;
  $('coopFriends').hidden = local;
  $('coopLocalLine').hidden = !local;
  $('coopLocalAdd').hidden = !(local && host);
  const list = $('coopPlayers');
  // (only redrawn when something changed: each card pops in when it's drawn)
  const st = Social.current();
  const key = JSON.stringify([room.seat, Co.leader(), room.players, Boolean(Acct.current()), st?.friends.map(f => f.name), st?.sent, st?.asked, st?.blocked]);
  if (list.dataset.key !== key) list.replaceChildren();
  for (const p of list.dataset.key === key ? [] : room.players ?? []) {
    const li = document.createElement('li');
    li.style.setProperty('--c', Co.COLOURS[p.seat]);
    li.innerHTML = Art.person(AVATARS[p.seat], 'happy', p.seat === room.seat ? myLook() : W.cleanLook(p.look));
    const label = document.createElement('span');
    label.textContent = p.name + (p.seat === Co.leader() ? ' · leader' : '') + (p.seat === room.seat ? ' (you)' : '') + (p.away ? ' · away' : '');
    li.classList.toggle('away', Boolean(p.away));
    li.append(label);
    const title = W.titleName(p.seat === room.seat ? shownTitle() : p.look?.title);
    if (title) li.append(el('small', { className: 'cook-title', textContent: `🏅 ${title}` }));
    const add = cookFriendButton(p, room);
    if (add) li.append(add);
    list.append(li);
  }
  list.dataset.key = key;
  renderPartyFriends(room);
  $('coopHost').hidden = !host;
  if (host) renderCoopTreat();
  // (the stalls and days you can play: built again whenever they change, e.g. a day just cleared opens the next one,
  // which is then picked)
  const opened = host ? JSON.stringify(STALL_IDS.filter(stallOpen).map(id => [id, progOf(id).day, Object.keys(progOf(id).best).length])) : '';
  if (host && $('coopStall').dataset.key !== opened) {
    const keep = $('coopStall').value || save.stall;
    $('coopStall').replaceChildren();
    for (const id of STALL_IDS.filter(stallOpen)) {
      const option = document.createElement('option');
      option.value = id;
      option.textContent = `${E.STALLS[id].icon} ${E.STALLS[id].name}`;
      $('coopStall').append(option);
    }
    $('coopStall').value = stallOpen(keep) ? keep : 'kopitiam';
    $('coopStall').dataset.key = opened;
    coopDays();
    coopPickSent(); // (friends see the day picked)
  }
  const n = room.players?.length ?? 1;
  setText($('coopWait'), host
    ? (n < 2 ? 'Waiting for friends to join… (send them the code)' : `${n} cooks ready. Start when everyone is here!`)
    : `Waiting for ${nameOf(Co.leader())} to start the shift…` + (coopDay ? ` (${coopStallName ? coopStallName + ', ' : ''}Day ${coopDay})` : ''));
}

/** 👋 On a cook in your party who's signed in: add them as a friend (or how you stand). */
function cookFriendButton(p, room) {
  const st = Social.current();
  if (!p.user || p.seat === room.seat || !Acct.current() || !st) return null;
  const key = p.user.toLowerCase();
  const has = list => list.some(n => n.toLowerCase() === key);
  if (has(st.blocked)) return null;
  if (st.friends.some(f => f.name.toLowerCase() === key)) return el('small', { className: 'cook-friend', textContent: '👋 Friend' });
  if (has(st.sent)) return el('small', { className: 'cook-friend', textContent: 'Asked ✓' });
  const b = el('button', { type: 'button', className: 'cook-friend add', textContent: has(st.asked) ? '✓ Say yes' : '+ Friend',
    ariaLabel: `Add ${p.name} as a friend` });
  b.addEventListener('click', async () => {
    b.disabled = true;
    try {
      const out = await Social.add(p.user);
      setText($('coopFriendNote'), out.state === 'friends' ? `You and ${out.name} are friends now!` : `Asked ${out.name} to be friends.`);
    } catch (error) {
      setText($('coopFriendNote'), error.message);
    }
    socialNow();
  });
  return b;
}

/** 👋 On the party page: your friends who are on, to invite in one tap (not the ones here already). */
const invitedAt = new Map();
/** Whether a friend is in your party now (by their account, or the name they cook under). */
function inParty(name) {
  const n = String(name).toLowerCase();
  return (Co.current()?.players ?? []).some(p => p.user?.toLowerCase() === n || p.name?.toLowerCase() === n);
}
/** A friend's invite button: 'In your party' once they're here, 'Invited ✓' for two minutes after you asked, else Invite. */
function inviteButton(name) {
  if (inParty(name)) {
    const here = btn('👫 In your party', () => {});
    here.disabled = true;
    return here;
  }
  const recently = Date.now() - (invitedAt.get(name.toLowerCase()) ?? 0) < 120000;
  const b = btn(recently ? 'Invited ✓' : 'Invite', async () => {
    b.disabled = true;
    await inviteFriend(name);
    invitedAt.set(name.toLowerCase(), Date.now());
    if (page === 'coop') renderRoom();
    if (page === 'friends') renderFriends();
  });
  b.disabled = recently;
  return b;
}

function renderPartyFriends(room) {
  const signedIn = Boolean(Acct.current());
  const st = Social.current();
  const here = new Set((room.players ?? []).flatMap(p => [p.user?.toLowerCase(), p.name?.toLowerCase()]).filter(Boolean));
  for (const name of here) invitedAt.delete(name); // (they came: if they leave again, they can be invited again)
  const on = (st?.friends ?? []).filter(f => f.online && !here.has(f.name.toLowerCase()));
  if (!signedIn) {
    $('coopFriendList').replaceChildren(friendRow('Sign in to invite friends', 'from your friends list, in one tap', btn('Sign in', accountPage)));
    return;
  }
  if (!st) {
    $('coopFriendList').replaceChildren();
    return;
  }
  const rows = on.map(f => friendRow(f.name, friendStatus(f), inviteButton(f.name)));
  $('coopFriendList').replaceChildren(...(rows.length ? rows
    : [st.friends.some(f => f.online)
      ? friendRow('Your friends who are on are all here 🎉', 'Tap “+ Friend” on a cook to add them too')
      : friendRow(st.friends.length ? 'None of your friends are on right now' : 'No friends yet', st.friends.length ? 'Send them the code instead' : 'Tap “+ Friend” on a cook here, or add friends in 👋 Friends', ...(st.friends.length ? [] : [btn('Friends', friendsPage)]))]));
}

/** The host's days to pick from, at the stall picked (the story days you can play there). */
function coopDays() {
  const at = E.stallOf($('coopStall').value) ?? 'kopitiam';
  const prog = progOf(at);
  $('coopDay').replaceChildren();
  for (let d = 1; d <= E.DAYS; d++) {
    if (!canPlay(prog, d)) continue;
    const option = document.createElement('option');
    option.value = d;
    option.textContent = `Day ${d}` + (E.newOn(d, at).length ? ` · ${E.newOn(d, at).map(id => E.DISHES[id].name).join(', ')}` : '');
    $('coopDay').append(option);
  }
  $('coopDay').value = String(Math.min(Math.max(1, prog.day), E.DAYS));
}

function coopPickSent() {
  if (Co.leading()) Co.send({ t: 'day', day: Number($('coopDay').value) || 1, stall: E.stallOf($('coopStall').value) ?? 'kopitiam' });
}

async function coopOpen(code) {
  const name = $('coopName').value.trim();
  if (code !== null && !/^[A-Za-z0-9]{5}$/.test(String(code).trim())) {
    coopNote('Type the 5-letter stall code your friend sent you.', true);
    return;
  }
  coopNote(code === null ? 'Opening your stall…' : 'Joining…');
  try {
    if (Co.current()) { // (in another party: leave it first)
      stopListening?.();
      await Co.leave();
      forgetParty();
    }
    enteredParty(code === null ? await Co.create(name) : await Co.join(code, name));
  } catch (error) {
    coopNote(error.message + (error.offline ? ' No internet? Start a local party below.' : ''), true);
  }
}

/** In a party (just opened or joined): kept for a reload (not a local one: it lives on the phones), and heard. */
function enteredParty(room) {
  if (room.local) forgetParty();
  else saveParty(room);
  save.nickname = room.players.find(p => p.seat === room.seat)?.name ?? save.nickname;
  persist();
  stopListening?.();
  stopListening = partyListeners();
  coopNote('');
  $('coopDay').replaceChildren();
  $('coopStall').replaceChildren();
  renderRoom();
  coopPickSent();
}

// ---------------------------------------------------------------------------------------------------- 📶 local party
// No internet: the leader's phone keeps the party, and friends nearby pair with it by scanning QR codes (see local.mjs)
let pairing = null; // { stopCam, cancel }
const CAMERA_NEEDED = 'Allow the camera: with no internet, phones pair by scanning each other’s codes. (Check the browser’s camera permission for this game.)';
const NO_LINK = 'Couldn’t connect. Both phones need to be on the same Wi-Fi or hotspot. Some hotspots keep phones apart: try another (e.g. a different phone’s hotspot), then pair again.';
const waitMs = ms => new Promise(done => setTimeout(done, ms));
function pairUi({ title = null, step, qr = null, cam = false, note = '' }) {
  if (title) setText($('localPairTitle'), title);
  setText($('localPairStep'), step);
  $('localPairQr').hidden = !qr;
  if (qr) $('localPairQr').innerHTML = Scan.qrSvg(qr);
  $('localPairCam').hidden = !cam;
  $('localPair').querySelector('.local-pair').classList.toggle('both', Boolean(qr && cam));
  setText($('localPairNote'), note);
}
function endPairing(close = true) {
  const p = pairing;
  pairing = null;
  p?.stopCam?.();
  p?.cancel?.();
  if (close) closeDialog('localPair');
}
const camera = found => Scan.startScanner($('localPairCam'), found).catch(() => null);
async function leaveAnyParty() {
  if (!Co.current()) return;
  stopListening?.();
  await Co.leave();
  forgetParty();
}

/** Start a local party (this phone leads it), then pair the first friend. */
async function localNew() {
  try {
    await leaveAnyParty();
    enteredParty(Co.createLocal($('coopName').value));
    renderPartyBar();
    localAdd();
  } catch (error) {
    coopNote(error.message, true);
  }
}

/** The leader pairs one more friend: shows a code to scan, then scans the friend's. */
async function localAdd() {
  if (!Co.isLocal() || !Co.leading()) return;
  endPairing(false);
  const p = pairing = {};
  const title = '📷 Add a friend nearby';
  openDialog('localPair');
  pairUi({ title, step: 'Starting the camera…' });
  let offer = null;
  let scanned = false;
  // (the camera first: it's on while the code is made, which lets phones see each other's addresses on the network)
  p.stopCam = await camera(async text => {
    if (pairing !== p || !offer || scanned || Local.codeKind(text) !== 'a') return;
    scanned = true;
    pairUi({ step: 'Connecting…', cam: true });
    const ok = await offer.accept(text).then(fine => fine && Promise.race([offer.opened, waitMs(15000).then(() => false)])).catch(() => false);
    if (pairing === p && !ok) pairUi({ step: NO_LINK });
  });
  if (pairing !== p) return p.stopCam?.();
  if (!p.stopCam) return pairUi({ step: CAMERA_NEEDED });
  try {
    offer = await Co.nearby(name => {
      if (pairing !== p) return;
      endPairing();
      banner(`👋 ${name} joined the party!`, '', 2400);
      if (page === 'coop') renderRoom();
    });
  } catch (error) {
    return pairUi({ step: error.message });
  }
  if (pairing !== p) return offer.cancel();
  p.cancel = offer.cancel;
  pairUi({ step: '1. Your friend opens Hawker Rush → Party → “Join a local party”, and scans this code.\n2. Then point your camera at the code on their phone.', qr: offer.code, cam: true });
}

/** A friend joins a local party: scans the leader's code, then shows one back for the leader to scan. */
async function localJoin() {
  const name = $('coopName').value;
  if (!$('coopName').value.trim() || $('coopName').value.trim().length < 2) {
    coopNote('Type your name first: 2 to 16 letters or numbers.', true);
    return;
  }
  endPairing(false);
  const p = pairing = {};
  const title = '📷 Join a local party';
  openDialog('localPair');
  pairUi({ title, step: 'Starting the camera…' });
  let answering = false;
  p.stopCam = await camera(async text => {
    if (pairing !== p || answering || Local.codeKind(text) !== 'o') return;
    answering = true;
    pairUi({ step: 'Got it! Making your code…', cam: true });
    let link;
    try {
      await leaveAnyParty();
      link = await Co.joinLocal(text, name);
    } catch (error) {
      answering = false;
      return pairUi({ step: error.message, cam: true });
    }
    if (pairing !== p) return link?.cancel();
    if (!link) {
      answering = false;
      return pairUi({ step: 'That’s not a party code. Scan the code on the leader’s phone.', cam: true });
    }
    p.cancel = link.cancel;
    p.stopCam?.(); // (the code's made: the camera can go)
    p.stopCam = null;
    pairUi({ step: 'Now the leader points their camera at this code.', qr: link.code });
    const out = await Promise.race([link.joined.then(room => ({ room }), error => ({ error: error.message })), waitMs(90000).then(() => ({ error: NO_LINK }))]);
    if (pairing !== p) return;
    if (!out.room) return pairUi({ step: out.error || NO_LINK });
    p.cancel = null;
    endPairing();
    enteredParty(out.room);
    renderPartyBar();
    banner('📶 You’re in the local party!', '', 2400);
  });
  if (pairing !== p) return p.stopCam?.();
  if (!p.stopCam) return pairUi({ step: CAMERA_NEEDED });
  pairUi({ step: 'Point your camera at the code on the leader’s phone.', cam: true });
}

async function coopShare() {
  const room = Co.current();
  if (!room) return;
  const url = new URL(location.href);
  url.search = new URLSearchParams({ room: room.code }).toString();
  url.hash = '';
  const text = `Come help at my hawker stall in Hawker Rush! Stall code ${room.code}\n${url.href}`;
  try {
    if (navigator.share) await navigator.share({ text });
    else {
      await navigator.clipboard.writeText(text);
      coopNote('Copied! Send it to your friends.');
    }
  } catch {
    // (share sheet closed)
  }
}

// 🎁 Treat the party: the leader picks boosts from their own in the lobby; they work for everyone in the next shift
let coopTreat = {};
function renderCoopTreat() {
  const box = $('coopTreat');
  const have = Object.keys(E.BOOSTS).filter(id => (save.wardrobe.boosts[id] ?? 0) > 0);
  for (const id of Object.keys(coopTreat)) if (!have.includes(id)) delete coopTreat[id];
  const key = JSON.stringify([have.map(id => [id, save.wardrobe.boosts[id]]), coopTreat]);
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  box.replaceChildren(el('span', { className: 'intro-boosts-label', textContent: have.length ? '🎁 Treat the party:' : '🎁 Treat the party: buy boosts in the shop, and they work for everyone' }),
    ...have.map(id => {
      const b = button(`${E.BOOSTS[id].icon} ${E.BOOSTS[id].name} (${save.wardrobe.boosts[id]})${coopTreat[id] ? ' ✓' : ''}`, 'boost-chip');
      b.setAttribute('aria-pressed', String(Boolean(coopTreat[id])));
      b.title = E.BOOSTS[id].what;
      b.addEventListener('click', () => { if (coopTreat[id]) delete coopTreat[id]; else coopTreat[id] = 1; renderCoopTreat(); });
      return b;
    }));
}

function coopGo() {
  const room = Co.current();
  if (!room || !Co.leading()) return;
  const upgrades = {};
  for (const [id, level] of Object.entries(save.upgrades)) if (level) upgrades[id] = level;
  Object.assign(upgrades, gearFor(E.stallOf($('coopStall').value) ?? 'kopitiam')); // (the leader's equipment at that stall)
  // (🎁 a party treat: the leader's boosts chosen in the lobby, for everyone's shift; used up from the leader's)
  for (const id of Object.keys(coopTreat)) {
    if (!(save.wardrobe.boosts[id] > 0)) continue;
    upgrades[id] = 1;
    const left = save.wardrobe.boosts[id] - 1;
    if (left > 0) save.wardrobe.boosts[id] = left;
    else delete save.wardrobe.boosts[id];
  }
  coopTreat = {};
  persist();
  const spec = {
    day: Number($('coopDay').value) || 1, seed: 'coop-' + Math.random().toString(36).slice(2, 10),
    mode: 'day', upgrades, players: Math.max(1, Math.min(E.MAX_PLAYERS, room.players.length)), rules: E.RULES,
    stall: E.stallOf($('coopStall').value) ?? 'kopitiam',
  };
  Co.send({ t: 'start', spec });
  startCoopShift(spec);
}

function startCoopShift(spec) {
  const room = Co.current();
  if (!room) return;
  if (spec.rules >= E.RULES && spec.stall && !E.stallOf(spec.stall)) {
    // (a stall this version doesn't have yet: the friend's game is newer)
    if (page !== 'coop') coopPage();
    coopNote('Your friend has a newer version of Hawker Rush. Close and reopen the game to update, then join again.', true);
    return;
  }
  if (spec.rules === E.RULES && !E.stallOf(spec.stall)) {
    // (these rules always name a stall: without one, the game server is still on the old version, mid-update)
    if (page !== 'coop') coopPage();
    coopNote('The game server is updating. Try again in a minute.', true);
    return;
  }
  if (spec.rules !== E.RULES) {
    // (two versions of the game would play two different shifts: the older one has to reload)
    if (page !== 'coop') coopPage();
    coopNote((spec.rules ?? 0) > E.RULES
      ? 'Your friend has a newer version of Hawker Rush. Close and reopen the game to update, then join again.'
      : 'Your friend’s Hawker Rush is out of date. Ask them to close and reopen it, then start again.', true);
    return;
  }
  closeDialog('results');
  closeDialog('paused');
  stopShift();
  result = null;
  pending = {
    mode: 'day', spec, title: `${E.STALLS[E.stallOf(spec.stall) ?? 'kopitiam'].icon} Day ${spec.day} 👫`, day: spec.day, key: null, challenge: null,
    coop: { role: Co.leading() ? 'host' : 'guest', seat: room.seat, out: [], incoming: [], remote: [],
      upTo: 0, sentAt: 0, sentTicks: -1, heard: performance.now(), conf: null, pending: [] },
  };
  startShift();
  const treats = Object.keys(E.BOOSTS).filter(id => spec.upgrades?.[id]);
  if (treats.length && page === 'shift') {
    const leader = room.players.find(p => p.seat === Co.leader())?.name;
    banner(`🎁 ${Co.leading() ? 'Your treat' : `${leader ?? 'The leader'}’s treat`}: ${treats.map(id => E.BOOSTS[id].icon + ' ' + E.BOOSTS[id].name).join(', ')}`, '', 2800);
  }
}

function coopMessages(list) {
  const room = Co.current();
  if (!room) return;
  for (const m of list) {
    if (m.t === 'emote') showEmote(m.from, m.e);
    else if (m.t === 'frames') {
      // (the shift's frames, whoever led when they were sent: a friend's phone plays them)
      if (lateJoin) lateJoin.buffer.push(m);
      else if (run?.coop?.role === 'guest') takeFrames(m);
    } else if (m.t === 'lead') {
      if (lateJoin) lateJoin.buffer.push(m);
      else takeLead(m);
    } else if (m.t === 'lobby' && m.from === -1 && m.why === 'restart') {
      // (the game server went down without a chance to keep the shift exactly: it ends for everyone, leader too)
      closeDialog('partyInvite');
      if (inPartyShift()) {
        coopPage();
        coopNote('The game server restarted, so that shift ended. Your party is still here.', true);
      }
    } else if (Co.leading()) {
      if (m.t === 'act') remoteAct(m);
    } else if (m.t === 'day') {
      coopDay = m.day;
      coopStallName = E.STALLS[E.stallOf(m.stall)]?.name ?? null;
      if (page === 'coop') renderRoom();
    } else if (m.t === 'start') {
      // (on the party page: straight in; anywhere else: asked)
      if (page === 'coop') startCoopShift(m.spec);
      else partyInvite(m.spec);
    } else if (m.t === 'lobby') {
      // (the leader left the shift: it ends here too, and the party goes on)
      closeDialog('partyInvite');
      if (inPartyShift() && run.coop.role === 'guest') {
        coopPage();
        coopNote(m.why === 'away'
          ? `The leader’s phone went quiet, so that shift ended. ${nameOf(Co.leader())} leads the party now.`
          : 'The leader left that shift, so it ended. Your party is still here.', true);
      }
    }
  }
  renderPartyBar();
}

function coopInfo() {
  // (this phone was leading a shift and was away too long: a friend took it over. Back in it as a cook, where it is now)
  if (run?.coop?.role === 'host' && inPartyShift() && Co.current() && !Co.leading()) {
    stopShift();
    banner(`${nameOf(Co.leader())} took over the shift while you were away.`);
    joinPartyShift();
  }
  if (page === 'coop') renderRoom();
  if (page === 'friends') renderFriends(); // (a friend who just joined: 'In your party', not 'Invite')
  if (run?.coop) renderTeam();
  renderPartyBar();
}

function coopClosed(reason) {
  forgetParty();
  closeDialog('partyInvite');
  renderPartyBar();
  if (page === 'shift' && shift?.phase === 'running') {
    coopPage();
    coopNote(reason || 'The stall has closed.', true);
  } else if (page === 'coop') {
    renderRoom();
    coopNote(reason || 'The stall has closed.', true);
  }
}

/** The host plays a friend's tap (and sends it on with the next frame). */
// (what each move names: a cup, plate or bowl; an ingredient; a stove. Taking a dish out and flipping name their stove
// too: missing here, every friend's take-out and flip was turned away, so their dish vanished a moment after the tap)
const OPERANDS = { base: E.BASES, add: E.INGREDIENTS, cook: E.STATIONS, 'bin-burnt': E.STATIONS, take: E.STATIONS, flip: E.STATIONS };
function remoteAct(m) {
  if (!run?.coop || run.coop.role !== 'host' || shift.phase !== 'running') return;
  // (only real kitchen things: a name like "constructor" must not reach the rules)
  if (OPERANDS[m.kind] ? !Object.hasOwn(OPERANDS[m.kind], m.a) : !Number.isInteger(m.a)) return;
  if (!playing()) {
    run.coop.remote.push(m);
    return;
  }
  const mark = shift.events.length;
  if (E.act(shift, m.kind, m.a, m.b)) {
    noteSpots(shift.events, mark, m.from);
    for (const e of shift.events.slice(mark)) if (!TEAM_MOMENTS.has(e.type)) e.mate = true; // (a friend's move: its buzz is on their phone)
    teamCredit(m.from, m.kind, shift, mark);
    run.actions.push([shift.ticks, m.kind, m.a, m.b]);
    run.coop.out.push([shift.ticks, m.kind, m.a, m.b, m.from]);
    tagMoves(m.from, mark);
    hostFrame(performance.now(), true); // (back to everyone at once: the friend sees their own move sooner)
  } else shift.events.length = mark; // (a friend's slip: no buzz on this phone)
  render();
  handleEvents();
}

function hostFrame(now, force = false) {
  const c = run.coop;
  if (!force && now - c.sentAt < 70) return; // (as often as the connection carries them: they're merged while one is on its way)
  if (!force && !c.out.length && c.sentTicks === shift.ticks) return;
  c.sentAt = now;
  c.sentTicks = shift.ticks;
  Co.send({ t: 'frames', upTo: shift.ticks, actions: c.out.splice(0) });
}

/** A friend's phone: replay the host's shift, never ahead of it (and catch up quickly when behind). With its own taps
 * shown at once: `conf` is the host's shift as confirmed so far, and what's on screen is `conf` with the taps still on
 * their way put on top. When one of them comes back from the host, it's confirmed (its effects were already shown);
 * one the host refused (a friend got there first) drops away when later ones come back, or after 3 seconds. */
function guestTick(now) {
  const c = run.coop;
  const live = c.conf ?? shift;
  const dt = run.last === null ? 0 : Math.min(.25, (now - run.last) / 1000);
  run.last = now;
  const behind = c.upTo - live.ticks;
  const quiet = behind > 60; // (far behind: jump to the present without every sound on the way)
  // (catch up briskly; and when a move has arrived, straight to it: it shows as soon as it's here)
  const keen = 6;
  const budget = quiet ? behind : c.incoming.length ? Math.max(c.incoming[0][0] - live.ticks + 1, Math.ceil(dt * 30))
    : Math.ceil(dt * 30 * (1 + Math.max(0, behind - keen) / 8));
  const target = Math.min(c.upTo, live.ticks + budget);
  const before = live.ticks;
  const confirmed = []; // (events of this phone's own moves, coming back: counted, not shown again)
  let changed = false;
  while (live.ticks < target && live.phase === 'running') {
    while (c.incoming.length && c.incoming[0][0] <= live.ticks) {
      const [, kind, a, b, who] = c.incoming.shift();
      const mark = live.events.length;
      const mine = c.conf && who === c.seat && settlePending(c, kind, a, b);
      if (E.act(live, kind, a, b)) {
        noteSpots(live.events, mark, who);
        if (who !== c.seat) for (const e of live.events.slice(mark)) if (!TEAM_MOMENTS.has(e.type)) e.mate = true;
        teamCredit(who, kind, live, mark);
        if (mine) confirmed.push(...live.events.splice(mark));
        else if (!quiet) tagMoves(who, mark, live.events);
      }
      changed = true;
    }
    E.step(live);
  }
  if (c.conf && c.pending.length && now - c.pending[0].at > 3000) {
    c.pending = c.pending.filter(p => now - p.at <= 3000); // (the host never played it: refused)
    changed = true;
  }
  if (quiet) {
    live.events.length = 0;
    confirmed.length = 0;
  }
  if (before !== live.ticks || changed) {
    if (c.conf) {
      const events = live.events.splice(0);
      shift = structuredClone(c.conf);
      for (const p of c.pending) E.act(shift, p.kind, p.a, p.b);
      shift.events = events;
    }
    render();
    handleEvents();
    if (confirmed.length) {
      shift.events = confirmed;
      handleEvents('books');
    }
  }
  const waiting = performance.now() - c.heard > 1500;
  if (waiting !== c.waiting) {
    c.waiting = waiting;
    hintOverride = waiting ? { text: '📶 Waiting for the host’s phone…', until: Infinity } : null;
    renderHint();
  }
  if (live.phase === 'over') {
    if (c.conf) shift = c.conf; // (the results are the host's, as confirmed)
    finish();
    return;
  }
  run.frame = requestAnimationFrame(tick);
}

/** One of this phone's own moves came back from the host: it's confirmed (true). Moves sent before it that never came
 * back were refused by the host (they go in order), so they're dropped. */
function settlePending(c, kind, a, b) {
  const k = c.pending.findIndex(p => p.kind === kind && p.a === a && p.b === b);
  if (k < 0) return false;
  c.pending.splice(0, k + 1);
  return true;
}

/** Show who did what: a little name tag in their colour where a friend's move landed. */
function tagMoves(who, mark, events = shift.events) {
  if (who === run.coop?.seat) return;
  for (const e of events.slice(mark)) {
    const anchor = e.spot >= 0 && run.prep[e.spot] ? run.prep[e.spot].wrap
      : e.seat >= 0 && run.seats[e.seat] ? run.seats[e.seat].el
        : e.station ? run.stations.find(view => view.id === e.station)?.el : null;
    if (anchor) {
      float(nameOf(who), anchor, `mate mate-${who}`); // (not "team": that's the team bar's class, which would pull it into the layout)
      return;
    }
  }
}

function renderTeam() {
  const room = Co.current();
  const names = $('teamNames');
  names.replaceChildren();
  const players = room?.players ?? [];
  for (const p of players) {
    const chip = document.createElement('span');
    chip.className = 'chip' + (p.seat === room.seat ? ' me' : '');
    chip.style.setProperty('--c', Co.COLOURS[p.seat]);
    chip.textContent = players.length > 2 ? p.name.slice(0, 4) : p.name;
    chip.title = p.name + (p.seat === room.seat ? ' (you)' : '');
    names.append(chip);
  }
}

let sayTimer = 0;
function showEmote(seat, e) {
  const text = Co.EMOTES[e];
  if (!text) return;
  const say = $('teamSay');
  say.textContent = `${nameOf(seat)}: ${text}`;
  say.style.setProperty('--c', Co.COLOURS[seat] ?? '#fff');
  say.classList.remove('show');
  void say.offsetWidth;
  say.classList.add('show');
  if (seat !== Co.current()?.seat) F.sfx.arrive();
  const line = document.createElement('li');
  const who = document.createElement('b');
  who.textContent = nameOf(seat) + ': ';
  line.style.setProperty('--c', Co.COLOURS[seat] ?? '#fff');
  line.append(who, text);
  $('coopLog').append(line);
  while ($('coopLog').children.length > 30) $('coopLog').firstElementChild.remove();
  $('coopLog').scrollTop = $('coopLog').scrollHeight;
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => say.classList.remove('show'), 2600);
}

/** 📊 One shift, for the anonymous stats (finished, or quit part-way). */
function shiftStat(quit = false) {
  if (!run || !shift) return;
  sendStat({
    event: 'shift', mode: run.coop ? 'coop' : run.mode, level: Math.max(1, Math.min(99999, run.day ?? E.DAYS)),
    stars: run.mode === 'speed' ? 0 : E.starsFor(shift.coins, shift.goal), served: Math.min(500, shift.served),
    lost: Math.min(500, shift.lost + shift.passed), seconds: Math.min(3600, Math.round(shift.t)), quit,
    players: shift.players ?? 1, theme, ...(E.stallOf(shift.stall) ? { stall: shift.stall } : {}), local: Boolean(run.coop && Co.isLocal()),
  });
}

/** What's true after this shift, for the achievements. */
function achievementFacts(stars) {
  const total = save.totals.served;
  return {
    first: total >= 1, stars3: run.mode === 'day' && stars === 3, combo10: shift.bestCombo >= 10,
    early: (shift.early ?? 0) > 0, spotless: shift.served >= 10 && shift.lost + shift.passed === 0,
    served100: total >= 100, served500: total >= 500, friends: Boolean(run.coop), daily: run.mode === 'daily',
    speed: run.mode === 'speed' && shift.served >= E.SPEED_CUSTOMERS, goals5: goalsCount() >= 5,
    allDays: STALL_IDS.some(id => Array.from({ length: E.DAYS }, (_, i) => i + 1).every(d => (progOf(id).best[d] ?? 0) > 0)),
    allStalls: STALL_IDS.every(id => (progOf(id).best[E.OPEN_AT] ?? 0) > 0),
    gift7: (save.gift?.streak ?? 0) >= 7, album: E.PEOPLE.every(p => (save.collection.people[p.id] ?? 0) > 0),
    fever: (shift.fevers ?? 0) > 0, critic: (shift.reviews ?? 0) > 0,
    family: Object.values(save.regulars).some(n => n >= 5), allRegulars: E.REGULARS.every(r => (save.regulars[r.id] ?? 0) > 0),
    festival: run.mode === 'day' && stars > 0 && E.endless(run.day, shift.stall)?.twist === 'festival',
    day50: STALL_IDS.some(id => progOf(id).day > 50), day100: STALL_IDS.some(id => progOf(id).day > 100),
  };
}

/** ☀ ⏱ The Daily's pay (first run today, and its streak) and the Speed Run's medals (new this week): paid into the
 * wallet. Only today's Daily and this week's Speed Run (not an old one from a friend's link). Rows for the results. */
function modePay(time) {
  const rows = [];
  const pay = amount => { save.wallet = (cents(save.wallet) + cents(amount)) / 100; };
  const titlesBefore = Object.keys(W.TITLES).filter(hasTitle);
  const hintRow = amount => {
    const extra = hintBonus(amount, run.hints);
    if (extra > 0) {
      pay(extra);
      rows.push([`🧭 ${run.hints === 'off' ? 'No hints' : 'Light hints'} bonus`, '+' + money(extra)]);
    }
  };
  if (run.mode === 'day') {
    hintRow(shift.coins);
    if (run.hints === 'off' && E.starsFor(shift.coins, shift.goal) === 3) save.noHints = Math.min(100000, (save.noHints ?? 0) + 1);
  }
  if (run.mode === 'daily' && run.key === E.dayKey() && shift.served > 0) {
    const got = dailyPay(save.dailyPaid, run.key, shift.coins);
    if (!got) rows.push(['👛 Daily pay', 'Paid on your first run today']);
    else {
      save.dailyPaid = got.state;
      pay(got.pay + got.bonus);
      rows.push(['👛 Today’s Daily pay', '+' + money(got.pay)]);
      hintRow(got.pay);
      rows.push([`🔥 ${got.streak} day${got.streak > 1 ? 's' : ''} in a row`, got.bonus ? '+' + money(got.bonus) : nextStreakText(got.streak)]);
    }
  }
  if (run.mode === 'speed' && run.key === E.speedRun().key && shift.served + shift.lost + shift.passed >= E.SPEED_CUSTOMERS) {
    const got = speedMedals(save.medals, run.key, time);
    save.medals = got.state;
    if (got.fresh.length) {
      pay(got.pay);
      rows.push([got.fresh.map(m => m.icon).join('') + ' ' + got.fresh.map(m => m.name).join(', ') + (got.fresh.length > 1 ? ' medals' : ' medal'), '+' + money(got.pay)]);
    }
    const best = SPEED_MEDALS.find(m => got.state.got.includes(m.id));
    const next = SPEED_MEDALS.filter(m => !got.state.got.includes(m.id)).at(-1);
    if (next && (!best || next.under < best.under)) rows.push([`Next: ${next.icon} ${next.name}`, `under ${next.under} s (${(time - next.under).toFixed(1)} s to go)`]);
    else if (!got.fresh.length && best) rows.push([`${best.icon} This week`, best.id === 'gold' ? 'Gold already won' : `${best.name} already won`]);
  }
  for (const id of Object.keys(W.TITLES).filter(id => hasTitle(id) && !titlesBefore.includes(id))) rows.push(['🏅 New title', W.TITLES[id].name]);
  return rows;
}
const nextStreakText = streak => { const at = [3, 7, 14].find(n => n > streak) ?? (Math.floor(streak / 7) + 1) * 7; return `bonus at ${at} days`; };

/** After a shift: the bonus goal, dish mastery, stickers and achievements (paid into the wallet). Rows for the results. */
function settle(stars) {
  const rows = [];
  const pay = amount => { save.wallet = (cents(save.wallet) + cents(amount)) / 100; };
  if (run.bonus) {
    const p = goalProgress(run.bonus, shiftStats(true));
    const goals = progOf(shift.stall).goals;
    if (p.done && !goals[run.day]) {
      goals[run.day] = true;
      pay(run.bonus.reward);
      rows.push(['🎯 Bonus goal', `${run.bonus.text} ✓ +${money(run.bonus.reward)}`]);
    } else rows.push(['🎯 Bonus goal', p.done ? `${run.bonus.text} ✓ (again)` : `${run.bonus.text} · ${p.short}`]);
  }
  const news = collect(save.collection, run.stats.dishes, run.stats.people);
  const tiers = news.filter(n => n.kind === 'mastery');
  if (tiers.length) {
    const amount = tiers.reduce((sum, t) => sum + t.tier.pay, 0);
    pay(amount);
    rows.push(['🍽 Dish mastery', tiers.map(t => `${E.DISHES[t.id].name} ${t.tier.name}`).join(', ') + ` +${money(amount)}`]);
  }
  const hearts = Object.entries(run.stats.regulars);
  if (hearts.length) {
    for (const [id, n] of hearts) save.regulars[id] = Math.min(REGULAR_HEARTS, (save.regulars[id] ?? 0) + n);
    rows.push(['♥ Regulars', hearts.map(([id]) => `${regulars[id]?.name ?? id} ${save.regulars[id]}/${REGULAR_HEARTS}♥`).join(', ')]);
  }
  const stickers = news.filter(n => n.kind === 'sticker');
  if (stickers.length) rows.push(['⭐ New stickers', stickers.map(n => people[n.id] ?? n.id).join(', ')]);
  const golds = news.filter(n => n.kind === 'gold-sticker');
  if (golds.length) {
    pay(10 * golds.length);
    rows.push(['🌟 Gold stickers', golds.map(n => people[n.id] ?? n.id).join(', ') + ` +${money(10 * golds.length)}`]);
  }
  // 📋 the day's missions
  save.missions = missionsFor(save.missions, localDay(), save.day, save.stall);
  const mission = progress(save.missions, {
    served: shift.served, dishes: run.stats.dishes, fevers: shift.fevers ?? 0, perfect: run.stats.perfect,
    bestCombo: shift.bestCombo, threeStars: run.mode === 'day' && stars === 3,
    regulars: Object.values(run.stats.regulars).reduce((n, k) => n + k, 0),
  });
  for (const m of mission.done) {
    pay(m.pay);
    rows.push(['📋 Mission done', `${m.text} +${money(m.pay)}`]);
  }
  if (mission.bonus) {
    pay(ALL_DONE_BONUS);
    rows.push(['📋 All three missions!', '+' + money(ALL_DONE_BONUS)]);
  }
  // 🏪 the stall level
  const before = levelAt(save.xp);
  save.xp += xpFor({ served: shift.served, stars: run.mode === 'speed' ? 0 : stars, missions: mission.done.length });
  const after = levelAt(save.xp);
  if (after > before) {
    let amount = 0;
    for (let n = before + 1; n <= after; n++) amount += levelPay(n);
    pay(amount);
    const unlocked = LEVEL_DECOR.filter(d => d.level > before && d.level <= after).map(d => d.name);
    rows.push([`🏪 Stall level ${after}!`, `+${money(amount)}` + (unlocked.length ? ` · ${unlocked.join(', ')} for your stall` : '')]);
  }
  // 🏪 stalls just opened (the Kopitiam's day OPEN_AT cleared: all the others at once)
  const opening = STALL_IDS.filter(id => stallOpen(id) && !run.openBefore?.includes(id));
  if (opening.length) rows.push([opening.length > 1 ? `🏪 ${opening.length} new stalls open!` : '🏪 New stall open!',
    (opening.length > 3 ? opening.map(id => E.STALLS[id].icon).join(' ') : opening.map(id => `${E.STALLS[id].icon} ${E.STALLS[id].name}`).join(', ')) +
    `: pick ${opening.length > 1 ? 'one' : 'it'} on the home page`]);
  const earned = newAchievements(save.achievements, achievementFacts(stars));
  for (const a of earned) {
    save.achievements[a.id] = true;
    pay(a.pay);
  }
  if (earned.length === 1) rows.push(['🏆 ' + earned[0].name, '+' + money(earned[0].pay)]);
  else if (earned.length) rows.push(['🏆 Achievements', earned.map(a => a.name).join(', ') + ` +${money(earned.reduce((sum, a) => sum + a.pay, 0))}`]);
  return rows;
}

function finishCoop() {
  clearDrag();
  setTimeout(showFriendInvite, 1200); // (an invite that came mid-shift: now, over the results)
  F.musicStop();
  if (run.coop.role === 'host') {
    hostFrame(performance.now(), true);
    Co.send({ t: 'over' });
  }
  const stars = E.starsFor(shift.coins, shift.goal);
  const share = teamPay(shift.coins, shift.players); // (a solo shift's pay, plus the teamwork bonus)
  const hinted = hintBonus(share, run.hints); // (🧭 each cook's own hints, on their own share)
  save.wallet = (cents(save.wallet) + cents(share) + cents(hinted)) / 100;
  const prog = progOf(shift.stall);
  const before = prog.best[run.day] ?? 0;
  const opened = clearDay(prog, run.day, stars); // (and everyone gets the day cleared on their own list, at that stall)
  if (opened === E.DAYS + 1) storyComplete();
  save.totals.served += shift.served;
  save.totals.shifts++;
  const rewards = settle(stars);
  shiftStat();
  persist();
  result = { coop: true, mode: 'day', title: run.title, day: run.day };
  F.sfx.stars(stars);
  $('resTitle').textContent = stars ? 'Great teamwork!' : 'Shift over';
  $('resStars').hidden = false;
  $('resStars').textContent = starsText(stars);
  $('resStars').setAttribute('aria-label', `${stars} out of 3 stars`);
  $('resMoney').textContent = money(shift.coins) + ' earned together';
  $('resRecord').hidden = true;
  const rows = [['Cooks', (Co.current()?.players ?? []).map(p => p.name).join(', ') || '—'], ...teamAwards(), ['Customers served', shift.served],
    ['Left or walked past', shift.lost + shift.passed], ['Tips and combos', money(shift.tips)]];
  if (shift.early) rows.push(['Closed early', `${shift.early} s early · +${money(shift.earlyBonus)}`]);
  if (shift.bestCombo > 1) rows.push(['Best combo', shift.bestCombo]);
  rows.push(['Your share', `${money(share)}` + (shift.players >= 2 ? ` (incl. +${Math.round(teamBonus(shift.players) * 100)}% teamwork bonus)` : '')]);
  if (hinted > 0) rows.push([`🧭 ${run.hints === 'off' ? 'No hints' : 'Light hints'} bonus`, '+' + money(hinted)]);
  rows.push([`Your days (${E.STALLS[shift.stall ?? 'kopitiam'].name})`, stars
    ? `Day ${run.day} ${starsText(prog.best[run.day])}${stars > before ? ' saved' : ''}` + (opened ? ` · Day ${opened} open` : '')
    : `Day ${run.day} not cleared yet`]);
  rows.push(...rewards);
  rows.push(['Your wallet', money(save.wallet)]);
  const list = $('resList');
  list.replaceChildren();
  for (const [label, value] of rows) {
    const li = document.createElement('li');
    const a = document.createElement('span');
    a.textContent = label;
    const b = document.createElement('b');
    b.textContent = value;
    li.append(a, b);
    list.append(li);
  }
  for (const id of ['resNext', 'resChallenge', 'resShop', 'saveScore', 'shareLink', 'rankNotice']) $(id).hidden = true;
  $('resRetry').textContent = 'Back to the stall';
  setText($('saveNote'), '');
  setText($('shareNote'), '');
  storyRow();
  askFeedback();
  openDialog('results');
  celebrate();
}

// ⬅ the phone's own back (gesture or button) does the same as ←: while inside the game, one extra history entry
// catches it, so it steps back a page (or pauses the shift) instead of leaving the game
let leavingByCode = false;
function syncHistory() {
  const inside = page !== 'home';
  if (inside && history.state?.hawker !== 'in') history.pushState({ hawker: 'in' }, '');
  else if (!inside && history.state?.hawker === 'in') {
    leavingByCode = true;
    history.back();
  }
}
addEventListener('popstate', () => {
  if (leavingByCode) {
    leavingByCode = false;
    if (page !== 'home') history.pushState({ hawker: 'in' }, ''); // (went back inside meanwhile)
    return;
  }
  if (page === 'home') return;
  stepBack();
  if (page !== 'home') history.pushState({ hawker: 'in' }, '');
});

// 📱 upright or sideways: the player picks (upright unless they choose sideways). Full screen holds the phone that way
// where the browser allows it; sideways players holding the phone upright get a "turn your phone" card.
const SCREEN_KEY = 'hawker-rush-screen';
let screenPref = 'upright';
try {
  if (localStorage.getItem(SCREEN_KEY) === 'sideways') screenPref = 'sideways';
} catch {
  // (no storage: upright)
}
const needsTurning = () => screenPref === 'sideways' && matchMedia('(orientation: portrait)').matches;

/** The menus are always upright; only a shift turns the chosen way round. */
async function lockScreen() {
  if (!matchMedia('(pointer: coarse)').matches) return;
  try {
    await screen.orientation?.lock?.(page === 'shift' && screenPref === 'sideways' ? 'landscape' : 'portrait');
  } catch {
    // (only allowed in full screen, and never on iPhones)
  }
}

function setScreen(pref, remember = true) {
  screenPref = pref === 'sideways' ? 'sideways' : 'upright';
  document.body.classList.toggle('want-sideways', screenPref === 'sideways');
  for (const b of document.querySelectorAll('[data-screen]')) b.setAttribute('aria-pressed', String(b.dataset.screen === screenPref));
  if (remember) {
    try {
      localStorage.setItem(SCREEN_KEY, screenPref);
    } catch {
      // (just for this visit)
    }
    if (page === 'shift' && (fsElement() || installed())) lockScreen(); // (from the pause card; menus stay upright)
  }
  if (page === 'shift') requestAnimationFrame(placeWall);
}

// 📱 Full screen, in every browser that has it: the standard way, or Safari's older one (iPads before iPadOS 16.4).
// iPhones have neither (Apple allows it only for videos): there, the way is Add to Home Screen.
const fsElement = () => document.fullscreenElement ?? document.webkitFullscreenElement ?? null;
const fsAvailable = () => Boolean((document.fullscreenEnabled || document.webkitFullscreenEnabled) &&
  (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen));
/** Ask for full screen at once (Safari only allows it straight from a tap, before anything else is awaited). */
function fsEnter() {
  const el = document.documentElement;
  try {
    return Promise.resolve(el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen?.());
  } catch (error) {
    return Promise.reject(error);
  }
}
const fsExit = () => Promise.resolve(document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen?.()).catch(() => {});
const FS_TIP_KEY = 'hawker-rush-fs-tip';

/** On phones: go full screen (held the chosen way) when a shift starts, where the browser allows it. Where it can't
 * (iPhones), the first time: how to play full screen by adding it to the home screen. */
async function goFullscreen() {
  if (!matchMedia('(pointer: coarse)').matches || installed() || fsElement()) return;
  if (!fsAvailable()) {
    // (once: in a solo shift it pauses for it; never over a co-op shift, which can't wait for one cook)
    setTimeout(() => {
      if (page === 'shift' && run?.coop) return;
      try {
        if (localStorage.getItem(FS_TIP_KEY) === '1') return;
        localStorage.setItem(FS_TIP_KEY, '1');
      } catch {
        return; // (no memory: don't keep asking)
      }
      if (page === 'shift' && shift?.phase === 'running') pause();
      openDialog('fsTip');
    }, 600);
    return;
  }
  const asked = fsEnter(); // (first, while it's still the tap)
  try {
    await asked;
  } catch {
    // (not allowed here)
  }
  await lockScreen();
  showFullscreen();
}

function playing() {
  if (run?.coop?.role === 'guest') return Boolean(shift?.phase === 'running' && !document.hidden); // (the host keeps time)
  return run && shift?.phase === 'running' && !needsTurning() && !$('paused').open && !$('recipes').open && !$('tipCard').open && !$('howTo').open && !$('partyInvite').open && !document.hidden;
}

function tutorialWaiting() {
  return run.guided && shift.next > 0 && shift.served === 0;
}
/** The guided first order: the clock waits for you, except while food is cooking (so the stove can do its work). */
function tutorialFrozen() {
  return tutorialWaiting() && !Object.values(shift.stations).some(st => st.slots.some(slot => slot?.state === 'cooking'));
}

function tick(now) {
  if (!run || shift.phase !== 'running') return;
  if (run.coop?.role === 'guest') {
    guestTick(now);
    return;
  }
  if (playing() && run.coop?.remote.length) for (const m of run.coop.remote.splice(0)) remoteAct(m);
  if (playing()) {
    const ticks = shift.ticks;
    F.musicStart(false);
    if (run.last !== null) run.acc += Math.min(0.25, (now - run.last) / 1000);
    run.last = now;
    while (run.acc >= E.TICK && shift.phase === 'running' && !tutorialFrozen()) {
      E.step(shift);
      run.acc -= E.TICK;
    }
    if (tutorialFrozen()) run.acc = 0;
    if (run.coop) hostFrame(now);
    if (ticks !== shift.ticks) {
      render();
      handleEvents();
    }
    if (shift.phase === 'over') {
      finish();
      return;
    }
  } else {
    run.last = null;
    run.acc = 0;
  }
  run.frame = requestAnimationFrame(tick);
}

function action(kind, a, b = -1) {
  if (!playing()) return false;
  if (run.coop?.role === 'guest') {
    const c = run.coop;
    if (!c.conf) {
      // a friend's tap goes to the host's phone, which plays it; it shows here a moment later
      Co.send({ t: 'act', kind, a, b });
      if ((kind === 'bin-dish' || kind === 'serve') && a === run.selected) run.selected = -1;
      render();
      return true;
    }
    // (shown here at once; the host's phone plays it too, in the place chosen here, and confirms it)
    const place = placeFor(kind, a, b);
    const marked = shift.events.length;
    const ok = E.act(shift, kind, a, place);
    if (ok) noteSpots(shift.events, marked, mySeat());
    if (ok) {
      c.pending.push({ kind, a, b: place, at: performance.now() });
      Co.send({ t: 'act', kind, a, b: place });
      if ((kind === 'bin-dish' || kind === 'serve') && a === run.selected) run.selected = -1;
    }
    render();
    handleEvents('effects'); // (its stats count once the host confirms it)
    renderHint();
    return ok;
  }
  const marked = shift.events.length;
  const ok = E.act(shift, kind, a, b);
  if (ok) {
    noteSpots(shift.events, marked, mySeat());
    if (run.coop) teamCredit(run.coop.seat, kind, shift, marked);
    run.actions.push([shift.ticks, kind, a, b]);
    if (run.coop) {
      run.coop.out.push([shift.ticks, kind, a, b, run.coop.seat]); // (whoever leads now: its own seat)
      hostFrame(performance.now(), true); // (the host's own move, out to the friends at once)
    }
    hintOverride = null;
    if (run.guided && shift.served > 0) {
      run.guided = false;
      run.acc = 0;
      run.last = null;
      save.guided = true;
      persist();
      hintOverride = { text: 'First order served! Keep an eye on the next customers.', until: shift.t + 4 };
    }
    if ((kind === 'bin-dish' || kind === 'serve') && a === run.selected) run.selected = -1;
  }
  render();
  handleEvents();
  renderHint();
  return ok;
}

/** Where a move lands, chosen now (the host's phone plays it in the same place): the spot, or the seat. A friend's new
 * dish takes the last free spot (the host's take the first), so two phones rarely reach for the same one at once. */
function placeFor(kind, a, b) {
  if (b >= 0) return b;
  if (kind === 'base' || kind === 'take') return shift.prep.lastIndexOf(null);
  if (kind === 'add') return E.autoSpot(shift, a);
  if (kind === 'serve') {
    const dish = E.dishOf(shift.prep[a]);
    return dish ? E.servingFor(shift, dish, -1) : -1;
  }
  return b;
}

function useStock(kind, id) {
  if (run.selected >= 0 && shift.prep[run.selected] && kind !== 'base' && run.nextKeys?.has(id) && !takes(shift.prep[run.selected], id)) run.selected = -1;
  const selected = run.selected;
  const canPlace = selected >= 0 && !shift.prep[selected];
  const canAdd = selected >= 0 && shift.prep[selected];
  if (kind === 'base') action('base', id, canPlace ? selected : -1);
  else if (canAdd) action('add', id, selected);
  else {
    action('add', id, spotFor(id));
  }
}

// 🍽️ Your plate: the one you last put something on gets your next ingredient (if it fits there), so quick taps don't
// scatter. Otherwise any plate it fits, whoever started it: the counter is shared (in a party, help finish anyone's
// dish). Each phone chooses for its own taps.
const mySeat = () => run.coop?.seat ?? 0;
function noteSpots(events, from, who) {
  for (const e of events.slice(from)) {
    if (!(e.spot >= 0)) continue;
    if (e.type === 'base' || e.type === 'take') (run.since ??= [])[e.spot] = ++run.started; // (when this plate began: older plates keep their customer)
    if (e.type === 'base' || e.type === 'add' || e.type === 'take') {
      if (who === mySeat()) run.working = e.spot;
    } else if ((e.type === 'serve' || e.type === 'bin-dish' || e.type === 'cook-dish') && run.working === e.spot) run.working = -1;
  }
}
/** Whether this plate can take this ingredient (and still become one of the stall's dishes). */
function takes(item, ing) {
  return Boolean(item) && !item.cooked && E.fits(ing, item.base) && !item.has.includes(ing) &&
    E.couldBe({ base: item.base, has: [...item.has, ing] }, E.poolFor(shift.stall)).length > 0;
}

function spotFor(ing) {
  const pool = E.poolFor(shift.stall);
  const options = i => { const it = shift.prep[i];
    return it && !it.cooked && E.fits(ing, it.base) && !it.has.includes(ing) ? E.couldBe({ base: it.base, has: [...it.has, ing] }, pool) : []; };
  if (run.working >= 0 && run.links?.toSeat.has(run.working) && options(run.working).length) return run.working;
  // (else any plate it fits: first one whose customer needs exactly this next, then your plate (nobody's waiting for
  // it), then one it makes a wanted dish of)
  const want = new Set(E.wanted(shift).map(w => w.dish));
  let best = -1, bestScore = -1;
  shift.prep.forEach((it, i) => {
    const o = options(i);
    if (!o.length) return;
    const seat = run.links?.toSeat.get(i);
    const c = seat === undefined ? null : shift.seats[seat];
    const id = c?.order.find((d, k) => !c.got[k] && plateFits(it, d));
    const nextHere = Boolean(id) && E.DISHES[id].has.find(x => !it.has.includes(x)) === ing;
    const score = (nextHere ? 2 : 0) + (o.some(d => want.has(d)) ? 1 : 0) + (i === run.working ? 0.5 : 0);
    if (score > bestScore) { best = i; bestScore = score; }
  });
  return best; // (-1: it fits no plate: the rules say why)
}

function selectPrep(index) {
  if (!playing()) return;
  if (E.readyToCook(shift.prep[index])) {
    action('cook-dish', index);
    return;
  }
  const dish = E.dishOf(shift.prep[index]);
  if (dish && (run.selected === index || E.servingFor(shift, dish) >= 0)) {
    action('serve', index);
    return;
  }
  run.selected = run.selected === index ? -1 : index;
  if (shift.prep[index]) run.working = index;
  hintOverride = null;
  render();
}

function serveSeat(index) {
  if (!playing()) return;
  const customer = shift.seats[index];
  if (!customer || customer.leaving) return;
  const linked = run.links?.toPlate.get(index); // (the plate on its way to them first)
  const fits = item => { const dish = E.dishOf(item); return dish && E.servingFor(shift, dish, index) === index; };
  // (the picked plate, if it's theirs; else, as if none was picked: a lit customer is served the dish lit for them)
  if (run.selected >= 0 && shift.prep[run.selected] && (fits(shift.prep[run.selected]) || !shift.prep.some(fits))) {
    action('serve', run.selected, index);
    return;
  }
  if (run.selected >= 0) run.selected = -1;
  if (linked !== undefined && fits(shift.prep[linked])) {
    action('serve', linked, index);
    return;
  }
  const match = shift.prep.findIndex(item => {
    const dish = E.dishOf(item);
    return dish && E.servingFor(shift, dish, index) === index;
  });
  if (match !== -1) action('serve', match, index);
  else showOrderRecipe(index);
}

/** 🧾 Tapping a customer with nothing to serve them: their order's recipe, step by step, for a few seconds. */
let orderCardTimer = 0;
function showOrderRecipe(index) {
  const c = shift.seats[index];
  const card = $('orderCard');
  const dishes = [...new Set(c.order.filter((_, k) => !c.got[k]))];
  const chip = (art, label, hot = false) => `<span class="oc-chip${hot ? ' hot' : ''}"><span class="oc-art">${art}</span><small>${label}</small></span>`;
  const short = i => ingredientLabels[i] ?? E.INGREDIENTS[i]?.name ?? E.BASES[i].name;
  card.innerHTML = dishes.map(id => {
    const d = E.DISHES[id];
    const steps = [chip(Art.icon(d.base), short(d.base)),
      ...d.has.map(i => (E.INGREDIENTS[i].cooked
        ? chip(Art.dish(E.INGREDIENTS[i].base, [i]), `${short(i)} 🔥`, true)
        : chip(Art.icon(i), short(i))))];
    if (d.cook) steps.push(`<span class="oc-cook">🔥 ${VERB[d.cook]}${E.STATIONS[d.cook].flip ? ` + ${turnWord(d.cook).slice(0, -1).toLowerCase()}` : ''}</span>`);
    return `<div class="oc-row"><b>${d.name}</b><div class="oc-steps">${steps.join('<i aria-hidden="true">+</i>')}</div></div>`;
  }).join('') + '<p class="oc-note">🔥 from a stove</p>';
  card.setAttribute('aria-label', dishes.map(id => `${E.DISHES[id].name}: ${[E.BASES[E.DISHES[id].base].name, ...E.DISHES[id].has.map(i => E.INGREDIENTS[i].name)].join(', ')}`).join('. '));
  card.hidden = false;
  // (above the customer's face if there's room, else just below it; always inside the screen)
  const face = run.seats[index].portrait.getBoundingClientRect();
  const box = card.getBoundingClientRect();
  const left = Math.max(6, Math.min(innerWidth - box.width - 6, face.left + face.width / 2 - box.width / 2));
  const above = face.top - box.height - 6;
  const top = Math.max(6, Math.min(innerHeight - box.height - 6, above >= 6 ? above : face.bottom + 6));
  card.style.left = left + 'px';
  card.style.top = top + 'px';
  card.classList.remove('pop');
  void card.offsetWidth;
  card.classList.add('pop');
  clearTimeout(orderCardTimer);
  orderCardTimer = setTimeout(hideOrderRecipe, 5000);
}
function hideOrderRecipe() {
  clearTimeout(orderCardTimer);
  if ($('orderCard')) $('orderCard').hidden = true;
}
addEventListener('pointerdown', event => {
  if (!$('orderCard').hidden && !event.target.closest?.('[data-seat]')) hideOrderRecipe();
}, true);

// 🔗 Each plate on the counter and the waiting customer it's on its way to (whoever has least time left), both marked
// with that customer's number and colour; a customer's ticks follow their plate (yours first).
const SEAT_COLOURS = ['#e8604a', '#3b86d6', '#3aa55a', '#a862d0', '#e09a1a', '#1fa3a0', '#d85593'];
function plateLinks() {
  // (every plate and every customer at most once: a finished dish to the customer who ordered it first; then the most
  // urgent customers, each with the most finished plate that fits (the earlier plate when level, so a tag never jumps
  // when another plate starts). A second laksa points at
  // the next laksa customer, not the same one. Worked out again every frame, so a plate whose customer leaves, or is
  // served from another plate, moves on to the next one who wants it)
  const toSeat = new Map(), toPlate = new Map();
  const pairs = [];
  const kept = run.links?.toSeat ?? new Map(); // (a plate keeps the customer it had, while it still fits: tags don't jump)
  shift.prep.forEach((it, p) => {
    if (!it) return;
    const done = it.has.length + (it.cooked ? 1 : 0);
    shift.seats.forEach((c, s) => {
      if (!c || c.leaving) return;
      c.order.forEach((id, k) => {
        if (c.got[k] || !plateFits(it, id)) return;
        pairs.push({ p, s, exact: E.dishOf(it) === id, kept: kept.get(p) === s, urgency: c.left / c.patience, done });
      });
    });
  });
  pairs.sort((x, y) => Number(y.exact) - Number(x.exact) || Number(y.kept) - Number(x.kept) || x.urgency - y.urgency || y.done - x.done || (run.since?.[x.p] ?? x.p) - (run.since?.[y.p] ?? y.p));
  for (const { p, s } of pairs) {
    if (toSeat.has(p) || toPlate.has(s)) continue;
    toSeat.set(p, s);
    toPlate.set(s, p);
  }
  return { toSeat, toPlate };
}
const plateFits = (it, id) => {
  const dish = E.DISHES[id];
  return it.base === dish.base && it.has.every(x => dish.has.includes(x)) && (!it.cooked || E.dishOf(it) === id);
};

function renderSeats() {
  run.links = plateLinks();
  run.seats.forEach(({ el, orders, portrait, patience, tag }, index) => {
    const customer = shift.seats[index];
    const waiting = Boolean(customer && !customer.leaving);
    el.disabled = !waiting;
    el.classList.toggle('empty', !customer);
    el.classList.toggle('happy', customer?.leaving === 'happy');
    el.classList.toggle('angry', customer?.leaving === 'angry');
    if (el.dataset.cid !== String(customer?.id ?? '')) {
      el.dataset.cid = String(customer?.id ?? '');
      el.classList.remove('arrive');
      if (customer) {
        void el.offsetWidth;
        el.classList.add('arrive');
        if (customer.regular) sayLine(el, pick(SAYINGS[customer.regular]?.hello));
      }
    }
    // (a regular, served: a word of thanks)
    if (customer?.regular && customer.leaving === 'happy' && el.dataset.thanked !== String(customer.id)) {
      el.dataset.thanked = String(customer.id);
      sayLine(el, pick(SAYINGS[customer.regular]?.thanks ?? THANKS));
    }
    if (!customer) {
      el.setAttribute('aria-label', `Seat ${index + 1} empty`);
      setContent(orders, '');
      setContent(portrait, '<span class="stool"></span>');
      tag.hidden = true;
      patience.style.width = '0%';
      delete el.dataset.time;
      return;
    }
    const remaining = customer.left / customer.patience;
    const mood = customer.leaving === 'happy' ? 'eating' : customer.leaving || (remaining < .35 ? 'cross' : 'ok');
    const wanted = customer.order.filter((_, i) => !customer.got[i]).map(id => E.DISHES[id].name);
    const was = `${nameOf_(customer)} · seat ${index + 1}`;
    tag.hidden = !customer.kind;
    if (customer.kind) {
      setText(tag, customer.kind === 'critic' ? '📝 Critic' : customer.kind === 'group' ? '👥 Group'
        : `♥ ${SHORT[customer.regular] ?? ''}`);
      tag.dataset.kind = customer.kind;
    }
    el.setAttribute('aria-label', `${was}: ${waiting ? wanted.join(', ') : customer.leaving === 'happy' ? 'served' : 'leaving'}`);
    const single = customer.order.length === 1; // (one dish: room for how it's made, under it)
    const linked = run.links.toPlate.get(index);
    const plate = linked === undefined ? null : shift.prep[linked];
    const served = customer.leaving === 'happy';
    setContent(orders, (linked !== undefined && waiting ? `<b class="for-dot" style="--dot:${SEAT_COLOURS[index % 7]}">${index + 1}</b>` : '') +
      (served ? '<b class="served-stamp">✓</b>' : '') +
      customer.order.map((id, i) => {
        const dish = E.DISHES[id];
        const starred = id === E.sigDish(shift.upgrades, shift.stall) ? ' signature' : ''; // (⭐ the stall's signature dish)
        const fresh = waiting && !customer.got[i] && run.newDishes?.has(id) ? '<b class="new-badge">✨ New</b>' : '';
        return `<span class="order${customer.got[i] ? ' done' : ''}${isCaifan(dish) ? ' cf-ticket' : ''}${starred}">${fresh}${orderArt(id)}<span>${dish.name}</span>` +
          `${single && !customer.got[i] ? howItsMade(id, plate) : ''}</span>`;
      }).join(''));
    orders.classList.toggle('served', served);
    const job = run.jobs?.dishOwner.get(customer.order[0]);
    orders.classList.toggle('job', job !== undefined && waiting);
    orders.classList.toggle('job-mine', job !== undefined && job === mySeat());
    if (job !== undefined) orders.style.setProperty('--cook', Co.COLOURS[job] ?? '#fff');
    setContent(portrait, Art.customer(customer, mood));
    const mark = run.selected >= 0 ? E.dishOf(shift.prep[run.selected]) : null;
    el.classList.toggle('eligible', Boolean(waiting && mark && E.servingFor(shift, mark, index) === index));
    const state = remaining < .22 ? 'urgent' : remaining < .45 ? 'low' : '';
    if (patience.dataset.state !== state) patience.dataset.state = state; // (only on a change: each write makes the browser look again)
    // (⏱️ the bubble's own timer: how much waiting is left, and its colour)
    // (on the bubble only, and only when it moves a visible step: set 30 times a second on the whole seat, it made the
    // browser re-check every drawing in it each frame, the main cost on a slow phone)
    const left = (Math.round(Math.max(0, Math.min(1, remaining)) * 50) / 50).toFixed(2);
    if (orders.dataset.left !== left) {
      orders.dataset.left = left;
      orders.style.setProperty('--left', left);
    }
    const time = waiting ? state : '';
    if (el.dataset.time !== time) el.dataset.time = time;
  });
}

function renderPrep() {
  run.prep.forEach(({ wrap, el, art, name, bin }, index) => {
    const item = shift.prep[index];
    const found = E.dishOf(item);
    const dish = found && run.menu?.includes(found) ? found : null; // (only today's dishes count as finished)
    const ready = Boolean(dish && E.servingFor(shift, dish) >= 0);
    const label = dish ? E.DISHES[dish].name : item ? E.BASES[item.base].name : 'Empty';
    const ingredients = item?.has.map(ing => E.INGREDIENTS[ing].name) ?? [];
    wrap.classList.toggle('occupied', Boolean(item));
    wrap.classList.toggle('selected', index === run.selected);
    wrap.classList.toggle('working', Boolean(item) && index === run.working && run.selected < 0);
    wrap.classList.toggle('ready', ready);
    const forSeat = run.links?.toSeat.get(index);
    // (no customer for it: ✗ if it can't become any of today's dishes (bin it), else 'no order' (keep it: one may come))
    const dead = Boolean(item) && forSeat === undefined && !E.couldBe(item, run.menu ?? E.poolFor(shift.stall)).length;
    const lost = Boolean(item) && forSeat === undefined;
    setText(run.prep[index].forTag, forSeat !== undefined ? `${ready ? '✓' : '→'} ${forSeat + 1}` : dead ? '✗ not today' : lost ? 'no order' : '');
    run.prep[index].forTag.classList.toggle('lost', lost && !dead);
    run.prep[index].forTag.classList.toggle('dead', dead);
    wrap.classList.toggle('dead', dead);
    run.prep[index].forTag.style.setProperty('--dot', forSeat === undefined ? 'transparent' : SEAT_COLOURS[forSeat % 7]);
    el.setAttribute('aria-pressed', String(index === run.selected));
    el.setAttribute('aria-label', `Prep spot ${index + 1}: ${label}${ingredients.length ? ', ' + ingredients.join(', ') : ''}${ready ? ', ready to serve' : ''}`);
    const toCook = E.readyToCook(item);
    wrap.classList.toggle('to-cook', Boolean(toCook));
    setContent(art, item ? Art.dish(item.base, item.has, { face: Boolean(dish), cooked: item.cooked }) +
      (toCook ? `<span class="cook-badge">🔥 ${VERB[E.DISHES[toCook].cook]}</span>` : '') : '<span class="prep-dash">+</span>');
    setText(name, ready ? `${label} ✓` : label);
    name.classList.toggle('long', name.textContent.length > 13); // (smaller print, so it still fits on one line)
    bin.hidden = !item;
  });
}

/** The wok and the griddle: flip what needs flipping, plate what's ready, else cook the dish you built. */
function dishStationTap(id) {
  const slots = shift.stations[id].slots;
  if (slots.some(slot => slot?.state === 'flip')) return action('flip', id);
  const ready = slots.some(slot => slot?.state === 'ready');
  if (ready && shift.prep.includes(null)) {
    const spot = run.selected >= 0 && !shift.prep[run.selected] ? run.selected : -1;
    return action('take', id, spot);
  }
  // (no room on the counter for ready food: putting a dish in to cook makes room, then the next tap takes it out)
  const mine = index => { const d = E.readyToCook(shift.prep[index]); return d && E.DISHES[d].cook === id; };
  const spot = mine(run.selected) ? run.selected : shift.prep.findIndex((_, index) => mine(index));
  if (spot >= 0 && slots.includes(null)) return action('cook-dish', spot);
  if (slots.some(slot => slot?.state === 'burnt')) return action('bin-burnt', id);
  F.sfx.nope();
  if (ready) {
    transient('No room on the counter for it: serve a dish, or bin one (×), first.');
    return false;
  }
  const names = (shift.menu ?? E.servedMenu(run.spec)).filter(d => E.DISHES[d].cook === id).map(d => E.DISHES[d]);
  transient(slots.includes(null) && names.length
    ? `Build it first: ${names.map(d => [E.BASES[d.base].name, ...d.has.map(i => E.INGREDIENTS[i].name)].join(' + ')).join(' / ')}`
    : `The ${E.STATIONS[id].name.toLowerCase()} is full. Wait for it.`);
  return false;
}

function renderStations() {
  for (const view of run.stations) {
    const { id, el, art, meters, info } = view;
    const slots = shift.stations[id].slots;
    const count = { cooking: 0, ready: 0, burnt: 0, empty: 0, flip: 0 };
    const shapes = slots.map((slot, index) => {
      const state = slot?.state ?? 'empty';
      count[state]++;
      const p = slot ? E.progress(shift, id, slot) : 0;
      meters[index].node.dataset.state = state;
      meters[index].fill.style.width = `${p * 100}%`;
      return slot ? { state, p: Math.round(p * 8) / 8, ...(slot.item ? { has: slot.item.has } : {}) } : null;
    });
    const key = JSON.stringify(shapes);
    if (key !== view.key) {
      view.key = key;
      art.innerHTML = Art.station(id, shapes, { fast: shift.upgrades.fast ?? 0 });
    }
    el.classList.toggle('has-burnt', count.burnt > 0);
    el.classList.toggle('has-ready', count.ready > 0);
    el.classList.toggle('danger', shapes.some(s => (s?.state === 'ready' || s?.state === 'flip') && s.p > .55));
    el.classList.toggle('needs-flip', count.flip > 0);
    const verb = VERB[id] ?? 'Cook';
    const dishes = E.STATIONS[id].dishes;
    const [short, text] = count.flip ? [turnWord(id), `${turnWord(id).slice(0, -1).toLowerCase()} it now: tap`]
      : count.ready ? ['Ready!', dishes ? 'ready, tap to plate it' : 'ready, tap to add it']
        : count.empty ? [STOVE_LABEL[id] ?? verb, `tap to ${verb.toLowerCase()}`]
          : count.burnt ? [spoiltWord(id), `${spoiltWord(id).slice(0, -1).toLowerCase()}, tap to bin it`] : ['Cooking…', 'cooking'];
    setText(info, short);
    el.setAttribute('aria-label', `${E.STATIONS[id].name}: ${text}`);
  }
}

function clearGuide() {
  for (const el of $('shift').querySelectorAll('.guide')) el.classList.remove('guide');
}

function tutorialHint() {
  if (!shift.next) return 'Your first customer is on the way.';
  const id = run.guideDish, d = E.DISHES[id];
  const glow = el => el?.classList.add('guide');
  const stove = st => run.stations.find(view => view.id === st)?.el;
  const stock = st => $('kitchen').querySelector(`[data-stock="${st}"]`);
  const has = (st, state) => shift.stations[st]?.slots.some(slot => slot?.state === state);
  const stoveName = st => E.STATIONS[st].name.toLowerCase();
  const ingName = i => E.INGREDIENTS[i].name.toLowerCase();
  const many = i => /s$/.test(E.INGREDIENTS[i].name); // (the noodles are, the bee hoon is)
  const baseName = E.BASES[d.base].name.toLowerCase();
  const some = { dough: 'some', pastry: 'some', kwayteow: 'some', carrotcake: 'some', icebowl: 'an' }[d.base] ?? 'a';
  const seat = shift.seats.findIndex(c => c && !c.leaving && c.order.some((o, k) => o === id && !c.got[k]));
  const done = shift.prep.findIndex(item => E.dishOf(item) === id);
  if (done >= 0) {
    glow(run.prep[done].wrap);
    if (seat >= 0) glow(run.seats[seat].el);
    return `${d.name} done! Tap it to serve (or drag it to the customer).`;
  }
  // (a dish cooking whole: flip or toss it, take it out when it's done)
  if (d.cook) {
    const name = stoveName(d.cook);
    if (has(d.cook, 'flip')) {
      glow(stove(d.cook));
      return `${turnWord(d.cook)} Tap the ${name} now, or it burns.`;
    }
    if (has(d.cook, 'ready')) {
      glow(stove(d.cook));
      return `It’s done! Tap the ${name} to take it out.`;
    }
    if (has(d.cook, 'cooking')) { // (nothing to tap while it cooks: no glow, so no stray taps)
      return E.STATIONS[d.cook].flip
        ? `Cooking… when the ${name} says ${turnWord(d.cook)} tap it (halfway through).`
        : `Cooking… tap the ${name} when it sparkles.`;
    }
  }
  const spot = shift.prep.findIndex(item => item && !item.cooked && item.base === d.base && item.has.every(i => d.has.includes(i)));
  if (spot < 0) {
    glow(stock(d.base));
    return `Start with ${some} ${baseName}. Tap ${E.BASES[d.base].name} or drag it to an empty prep spot.`;
  }
  const missing = d.has.filter(i => !shift.prep[spot].has.includes(i));
  const fromStove = missing.filter(i => E.INGREDIENTS[i].cooked);
  const ready = fromStove.find(i => has(E.INGREDIENTS[i].cooked, 'ready'));
  if (ready) {
    glow(stove(E.INGREDIENTS[ready].cooked));
    return `The ${ingName(ready)} ${many(ready) ? 'are' : 'is'} ready! Tap the ${stoveName(E.INGREDIENTS[ready].cooked)} to add ${many(ready) ? 'them' : 'it'}.`;
  }
  const idle = fromStove.find(i => !has(E.INGREDIENTS[i].cooked, 'cooking'));
  if (idle) {
    save.seen.stove = true; // (taught here: no tip card for it later)
    glow(stove(E.INGREDIENTS[idle].cooked));
    const st = E.INGREDIENTS[idle].cooked;
    const doing = { Toast: 'toasting', Boil: 'boiling', Fry: 'frying', Grill: 'grilling', Roast: 'roasting', Press: 'pressing', Shave: 'shaving',
      Blanch: 'blanching', Steam: 'steaming', Scoop: 'scooping' }[VERB[st]] ?? 'cooking';
    return `The ${ingName(idle)} ${many(idle) ? 'come' : 'comes'} from the ${stoveName(st)}. Tap it to start ${doing}.`;
  }
  const raw = missing.find(i => !E.INGREDIENTS[i].cooked);
  if (raw) {
    glow(stock(raw));
    return `Add ${ingName(raw)}. Tap it or drag it onto the ${baseName}.`;
  }
  if (fromStove.length) {
    return `Wait for the ${ingName(fromStove[0])}… tap the ${stoveName(E.INGREDIENTS[fromStove[0]].cooked)} when it sparkles.`;
  }
  if (d.cook) {
    glow(run.prep[spot].wrap); // (tapping the dish sends it to its cooker)
    return `${d.name} built! Tap it to ${VERB[d.cook].toLowerCase()} it in the ${stoveName(d.cook)} 🔥`;
  }
  return null;
}

/** Mochi the stall cat: cheers when you do well, worries when someone storms off, naps when it's quiet. */
/** 🐱 What the stall cat is doing: purring (you petted it); on alert, a paw pointing, when food on a stove is about to
 * burn (not with hints Off); dancing in Fever; cheering a great serve; worried when something burnt; asleep when
 * nobody's there; else just sitting, blinking. */
function drawCat() {
  const mood = catMood();
  setContent($('cat'), Art.cat(mood, catWear()));
  $('cat').classList.toggle('alert', mood === 'alert'); // (in front, bigger, calling out)
}

function petCat(event) {
  if (!run || !shift || !event.target.closest?.('svg')) return;
  if ((run.petAt ?? -9) > shift.t - .6) return;
  run.petAt = shift.t;
  run.petUntil = shift.t + 1.4;
  F.sfx.meow();
  burst($('cat'), '♥', 4, 'heart');
  drawCat();
}

function catMood() {
  if (shift.t < (run.petUntil ?? 0)) return 'cheer';
  if (run.hints !== 'off' && $('kitchen').querySelector('.station.danger, .station.needs-flip')) return 'alert';
  if (shift.t < (shift.feverUntil ?? 0)) return 'party';
  if (shift.t < (run.cheerUntil ?? 0)) return 'cheer';
  if (shift.t < (run.worryUntil ?? 0)) return 'worried';
  if (!shift.seats.some(c => c && !c.leaving)) return 'sleep';
  return 'idle';
}

function renderHint() {
  clearGuide();
  const guided = run.guided ? tutorialHint() : null;
  const item = shift.prep[run.selected];
  const found = E.dishOf(item);
  const dish = found && run.menu?.includes(found) ? found : null;
  const caifan = shift.stall === 'caifan';
  let message = caifan ? 'Tap the rice (or the box, porridge or bee hoon), then each dish they ask for. Tap the plate to serve it.'
    : 'Tap a cup, plate or bowl, then its ingredients. Tap a finished dish to serve it.';
  if (run.selected >= 0) {
    if (dish) message = `Tap a customer to serve ${E.DISHES[dish].name}, or tap the dish again.`;
    else message = item ? (caifan ? 'Add a dish to the selected plate.' : 'Add an ingredient to the selected dish.')
      : caifan ? 'Choose rice, a box, porridge or bee hoon for this spot.' : 'Choose a cup, plate or bowl for this spot.';
  }
  const flipping = Object.keys(shift.stations).find(id => shift.stations[id].slots.some(slot => slot?.state === 'flip'));
  const toCook = shift.prep.map(x => E.readyToCook(x)).find(Boolean);
  if (flipping) message = `Flip it! Tap the ${E.STATIONS[flipping].name.toLowerCase()} before it burns.`;
  else if (toCook) message = `${E.DISHES[toCook].name} built! Tap it to ${VERB[E.DISHES[toCook].cook].toLowerCase()} it 🔥`;
  else if (run.mode !== 'speed' && shift.next >= shift.arrivals.length) {
    message = 'Last customers! Serve them all to close early for a bonus.';
  }
  const text = hintOverride && shift.t < hintOverride.until ? hintOverride.text : guided ?? message;
  setText($('hint'), text);
  $('hint').classList.toggle('long', text.length > 76); // (still two lines upright, in smaller print)
  setText($('hudHint'), text); // (sideways, the tip rides in the top bar)
}

/** This shift so far, in the shape the bonus goal reads. */
function shiftStats(over = false) {
  return { served: shift.served, burnt: shift.burnt, lost: shift.lost, passed: shift.passed, bestCombo: shift.bestCombo,
    tips: shift.tips, early: shift.early ?? 0, dishes: run.stats.dishes, perfect: run.stats.perfect, over };
}

function renderBonus() {
  if (!run.bonus) return;
  const p = goalProgress(run.bonus, shiftStats());
  setText($('bonusChip'), '🎯 ' + p.short);
  $('bonusChip').classList.toggle('done', p.done);
  $('bonusChip').title = 'Bonus goal: ' + run.bonus.text;
  if (p.done && !run.bonusShown) {
    run.bonusShown = true;
    banner('🎯 Bonus goal done!');
    F.sfx.ding();
  }
}

function render() {
  if (playing()) F.cooking(cookingSounds()); // (the kitchen's sound: it fades by itself when this stops)
  renderBonus();
  setText($('money'), money(shift.coins));
  const time = run.mode === 'speed' ? shift.t : Math.max(0, Math.ceil(E.SHIFT - shift.t));
  setText($('clock'), duration(time));
  $('clock').classList.toggle('late', run.mode !== 'speed' && time <= 10);
  $('clock').setAttribute('aria-label', `${run.mode === 'speed' ? 'Elapsed' : 'Time left'} ${duration(time)}`);
  if (run.mode === 'speed') {
    setText($('servedCount'), `${shift.served} / ${E.SPEED_CUSTOMERS} served`);
  } else {
    $('goalFill').style.width = `${Math.min(100, 100 * shift.coins / (Math.max(1, shift.goal[2]) * 1.07))}%`;
    for (const [index, mark] of [...$('goalMarks').children].entries()) mark.classList.toggle('got', shift.coins >= shift.goal[index]);
  }
  const queued = shift.queue.length;
  const queue = queued ? `${queued} waiting` : shift.next < shift.arrivals.length ? 'Customers are on the way' : 'Last orders';
  setText($('queue'), queue + (shift.combo > 1 ? ` · ${shift.combo}× combo` : ''));
  setText($('hudQueue'), queue + (shift.combo > 1 ? ` · ${shift.combo}×` : ''));
  renderSeats();
  renderPrep();
  renderStations();
  renderNext();
  renderHint();
  drawCat();
  const wave = E.WAVES[shift.wave]?.[2];
  $('shift').classList.toggle('rush', wave === 'lunch' || wave === 'dinner');
  const fever = shift.t < shift.feverUntil;
  $('shift').classList.toggle('fever', fever);
  $('feverChip').hidden = !fever;
  if (fever) setText($('feverChip'), `🔥 ×2 · ${Math.ceil(shift.feverUntil - shift.t)}`);
  $('feverChip').title = 'Fever: double tips';
  F.musicRush(fever ? 1 : Math.max(shift.seats.filter(c => c && !c.leaving).length / shift.seats.length, run.mode !== 'speed' && time <= 10 ? 1 : 0));
}

function transient(text) {
  hintOverride = { text, until: shift.t + 3 };
  renderHint();
}

function float(text, anchor, tone = '') {
  if (!anchor || !run) return;
  const rect = anchor.getBoundingClientRect();
  const node = document.createElement('span');
  node.textContent = text;
  node.className = `pop ${tone}`;
  const up = [...$('fx').querySelectorAll('.pop:not(.mate)')]; // (a rush of words is noise: at most four at once)
  if (up.length >= 4 && !tone.includes('mate')) up[0].remove();
  node.style.left = rect.left + rect.width / 2 + 'px';
  node.style.top = rect.top + rect.height / 3 + 'px';
  $('fx').append(node);
  window.setTimeout(() => node.remove(), 1000);
}

/** Coins fly from the customer to your money. */
function coins(from, n) {
  if (!from || !run) return;
  const a = from.getBoundingClientRect(), b = $('money').getBoundingClientRect();
  for (let k = 0; k < Math.min(5, n); k++) {
    const c = document.createElement('span');
    c.className = 'coin';
    const x = a.left + a.width / 2 - 17 + (k % 3) * 8, y = a.top + a.height / 3 - Math.floor(k / 3) * 6;
    c.style.left = x + 'px';
    c.style.top = y + 'px';
    document.body.append(c);
    window.setTimeout(() => {
      c.style.transform = `translate(${b.left + 12 - x}px, ${b.top + b.height / 2 - 9 - y}px) scale(.5)`;
      c.style.opacity = '0';
    }, 30 + k * 45);
    window.setTimeout(() => c.remove(), 720 + k * 45);
  }
  // (the till jumps as the coins land)
  window.setTimeout(() => {
    $('money').classList.remove('bump');
    void $('money').offsetWidth;
    $('money').classList.add('bump');
  }, 520);
}

/** A tapped ingredient (or cup, plate, bowl) hops from its tray or stove onto the dish, and the dish bounces as it lands.
 * (Dragged ones are already there: just the bounce.) */
function landOnCounter(spot, from, html) {
  const view = run?.prep[spot];
  if (!view) return;
  const dragged = performance.now() - (run.droppedAt ?? 0) < 400;
  const source = dragged ? null : $('shift').querySelector(`.line ${from}, #stove ${from}`);
  if (source) fly(source, view.wrap, html, true);
  const art = view.el.querySelector('.prep-art');
  window.setTimeout(() => {
    art.classList.remove('plop');
    void art.offsetWidth;
    art.classList.add('plop');
  }, source ? 200 : 0);
}

/** Food flying across the kitchen (into the wok, out onto the counter; `small`: an ingredient, quickly). */
function fly(fromEl, toEl, html, small = false) {
  if (!fromEl || !toEl || !run) return;
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = 'flying' + (small ? ' small' : '');
  f.innerHTML = `<div class="fly-y">${html}</div>`;
  const half = small ? 17 : 26;
  const x0 = a.left + a.width / 2 - half, y0 = a.top + a.height / 2 - half;
  f.style.left = x0 + 'px';
  f.style.top = y0 + 'px';
  document.body.append(f);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    f.style.transform = `translateX(${b.left + b.width / 2 - half - x0}px)`;
    f.firstChild.style.transform = `translateY(${b.top + b.height / 2 - half - 4 - y0}px) scale(.8) rotate(-12deg)`;
  }));
  window.setTimeout(() => f.remove(), small ? 280 : 420);
}

/** A little burst of hearts or sparkles. */
function burst(anchor, char, n, kind) {
  if (!anchor || !run) return;
  const r = anchor.getBoundingClientRect();
  for (let k = 0; k < n; k++) {
    const p = document.createElement('span');
    p.className = 'particle ' + kind;
    p.textContent = char;
    const a = (Math.PI * 2 * k) / n + Math.random() * .7;
    p.style.left = r.left + r.width / 2 + 'px';
    p.style.top = r.top + r.height / 3 + 'px';
    p.style.setProperty('--dx', Math.cos(a) * (26 + Math.random() * 20) + 'px');
    p.style.setProperty('--dy', Math.sin(a) * (20 + Math.random() * 14) - 22 + 'px');
    document.body.append(p);
    window.setTimeout(() => p.remove(), 900);
  }
}

const tipQueue = [];
/** The first time something new happens: explain it (solo: the shift waits; co-op: a quick note, the host keeps time). */
function teach(id) {
  if (!TIPS[id] || save.seen[id] || !run) return;
  save.seen[id] = true;
  persist();
  if (run.coop) {
    banner(`${TIPS[id].icon} ${TIPS[id].title}`);
    transient(TIPS[id].text);
    return;
  }
  tipQueue.push(id);
  showTip();
}
function showTip() {
  if ($('tipCard').open || !tipQueue.length || !run || page !== 'shift') return;
  if ($('paused').open || $('recipes').open || $('results').open) return; // (after those close)
  const tip = TIPS[tipQueue.shift()];
  clearDrag();
  F.musicPause(true);
  setText($('tipIcon'), tip.icon);
  setText($('tipTitle'), tip.title);
  setText($('tipText'), tip.text);
  openDialog('tipCard');
}

// 📣 One banner at a time (two at once stacked into an unreadable pile): the next waits its turn (at most two
// waiting; the same message never twice). In a shift it shows between the customers and the kitchen, over the hint
// line, never over the order bubbles.
const bannerQueue = [];
let bannerUp = null;
function banner(text, tone = '', ms = 1300) {
  if (bannerUp) {
    if (bannerUp.textContent !== text && bannerQueue.length < 2 && !bannerQueue.some(q => q.text === text)) bannerQueue.push({ text, tone, ms });
    return;
  }
  const b = document.createElement('div');
  b.className = 'banner ' + tone;
  b.textContent = text;
  if (ms > 1300) b.style.animationDuration = ms + 'ms'; // (a longer message stays up as long as it's meant to)
  // (upright: over the hint line, under the counter. Sideways the hint is up in the top bar, so: over the stoves, or
  // the counter)
  if (page === 'shift') {
    const hint = $('hint')?.getBoundingClientRect(), scene = $('shift').querySelector('.scene')?.getBoundingClientRect();
    const spot = hint?.height && scene && hint.top > scene.bottom - 4 ? hint
      : ($('stove')?.hidden ? $('counter') : $('stove'))?.getBoundingClientRect();
    if (spot?.height) b.style.top = Math.round(spot.top + spot.height / 2) + 'px';
  }
  document.body.append(b);
  bannerUp = b;
  window.setTimeout(() => {
    b.remove();
    bannerUp = null;
    const next = bannerQueue.shift();
    if (next) banner(next.text, next.tone, next.ms);
  }, ms);
}

/** The shift's stats, from what happened (dishes served, who was served, perfect serves, regulars). */
function countEvent(event) {
  if (event.type === 'serve' && event.dish) run.stats.dishes[event.dish] = (run.stats.dishes[event.dish] ?? 0) + 1;
  if (event.type === 'paid') {
    const who = event.who ?? shift.seats[event.seat]?.who; // (still in the seat, enjoying it)
    if (who) run.stats.people[who] = (run.stats.people[who] ?? 0) + 1;
    if (event.perfect) run.stats.perfect++;
    if (event.regular) run.stats.regulars[event.regular] = (run.stats.regulars[event.regular] ?? 0) + 1;
  }
}

/** What happened, shown (sounds, effects, tips) and counted (the shift's stats). `mode`: 'effects' (a friend's phone's
 * own tap, shown at once: counted when the host confirms it), 'books' (that confirmation: counted, not shown again). */
// (what happens to the whole team buzzes everyone, whoever's move set it off)
const TEAM_MOMENTS = new Set(['fever', 'fever-end', 'review']);
function handleEvents(mode = 'all') {
  try {
    handleEach(mode);
  } finally {
    F.holdBuzz(false);
  }
}
function handleEach(mode) {
  for (const event of shift.events.splice(0)) {
    if (mode !== 'effects') countEvent(event);
    if (mode === 'books') continue;
    const seat = run.seats[event.seat]?.el;
    const station = run.stations.find(view => view.id === event.station)?.el;
    const spot = run.prep[event.spot]?.wrap;
    F.holdBuzz(Boolean(event.mate)); // (📳 only your own moves buzz, and what happens to everyone: a burn, a walk-out, Fever)
    switch (event.type) {
      case 'arrive': {
        F.sfx.arrive();
        const c = shift.seats[event.seat];
        if (c?.kind) teach(c.kind);
        // (the first order that needs a stove: how stoves work; a guided first shift teaches it as it goes)
        if (!run.guided && c?.order.some(d => E.DISHES[d].has.some(i => E.INGREDIENTS[i].cooked))) teach('stove');
        break;
      }
      case 'wave': {
        const text = { lunch: 'Lunch rush!', breather: 'Phew… a breather', dinner: 'Dinner rush!', closing: 'Last orders!' }[event.wave];
        if (text) banner(text, event.wave === 'breather' ? '' : 'bad');
        if (event.wave === 'lunch' || event.wave === 'dinner') F.sfx.start();
        break;
      }
      case 'closed-early':
        F.sfx.ding();
        banner(`Closed early! +${money(event.amount)}`);
        run.cheerUntil = shift.t + 3;
        break;
      case 'base':
        F.sfx.base();
        landOnCounter(event.spot, `[data-stock="${event.base}"]`, Art.icon(event.base));
        if (E.readyToCook(shift.prep[event.spot])) teach('cookdish');
        break;
      case 'add': {
        F.sfx.add(E.INGREDIENTS[event.ingredient]?.base === 'cup' && event.ingredient !== 'ice');
        const ing = E.INGREDIENTS[event.ingredient];
        if (ing) {
          landOnCounter(event.spot, ing.cooked ? `[data-station="${ing.cooked}"]` : `[data-stock="${event.ingredient}"]`,
            ing.cooked ? Art.dish(ing.base, [event.ingredient]) : Art.icon(event.ingredient));
        }
        if (E.readyToCook(shift.prep[event.spot])) teach('cookdish');
        if (event.dish) {
          float(E.DISHES[event.dish].name + ' ✓', spot, 'good');
          burst(spot, '✦', 6, 'spark');
        }
        break;
      }
      case 'cook': F.sfx.cook(STOVE_SOUND[event.station]); break;
      case 'cook-dish':
        F.sfx.cook(STOVE_SOUND[event.station]);
        fly(run.prep[event.spot]?.wrap, station, dishArt(event.dish, { cooked: false }).replace(/<svg/, '<svg style="opacity:.95"'));
        break;
      case 'flip-me': F.sfx.ready(); float(turnWord(event.station), station, 'bad'); teach(E.STATIONS[event.station].toss ? 'toss' : 'flip'); break;
      case 'flip': F.sfx.base(); float('Flipped!', station, 'good'); break;
      case 'take':
        F.sfx.base();
        fly(station, run.prep[event.spot]?.wrap, dishArt(event.dish));
        break;
      case 'ready': F.sfx.ready(); float('Ready!', station, 'good'); break;
      case 'serve': {
        run.newDishes?.delete(event.dish);
        F.sfx.serve();
        const to = run.seats[event.seat]?.el;
        if (event.dish && to && performance.now() - (run.droppedAt ?? 0) > 400) fly(run.prep[event.spot]?.wrap, to.querySelector('.portrait') ?? to, dishArt(event.dish));
        break;
      }
      case 'paid': {
        F.sfx.paid(event.combo);
        float('+' + money(event.amount) + (event.fever ? ' 🔥' : '') + (event.perfect ? ' · Perfect!' : ''), seat, 'good');
        if (event.review === 'great') {
          F.sfx.review();
          banner('★★★★★ A glowing review!');
          run.cheerUntil = shift.t + 3;
        }
        if (event.regular) {
          F.sfx.regular();
          window.setTimeout(() => float(`♥ ${regulars[event.regular]?.name ?? ''}`, seat, 'good'), 450);
        }
        coins(seat, Math.ceil(event.amount));
        burst(seat, '♥', 7, 'heart');
        if (event.combo >= 3 || event.perfect) run.cheerUntil = shift.t + 1.6;
        if ([5, 10, 15, 20].includes(event.combo)) banner(`Combo ×${event.combo}!`);
        break;
      }
      case 'fever':
        banner('🔥 FEVER! Double tips!');
        F.sfx.fever();
        teach('fever');
        burst($('money'), '🔥', 8, 'spark');
        break;
      case 'fever-end': float('Fever over', $('money'), 'bad'); break;
      case 'angry':
        F.sfx.angry();
        float('Left!', seat, 'bad');
        if (event.review === 'bad') banner(`📝 A bad review… −${money(event.fine)}`, 'bad');
        run.worryUntil = shift.t + 2.2;
        $('shift').classList.remove('shake');
        void $('shift').offsetWidth;
        $('shift').classList.add('shake');
        break;
      case 'burnt': F.sfx.burnt(); float(spoiltWord(event.station), station, 'bad'); run.worryUntil = shift.t + 1.5; teach('burnt'); break;
      case 'bin-burnt': F.sfx.trash(); float('Binned', station, 'bad'); break;
      case 'bin-dish': F.sfx.trash(); float('Binned', spot, 'bad'); break;
      case 'counter-full': F.sfx.nope(); transient('Pick an empty prep spot first.'); break;
      case 'station-full': F.sfx.nope(); transient('That station is full. Use or bin a finished batch.'); break;
      case 'wrong': F.sfx.nope(); transient('No matching spot. Check the base and ingredients.'); break;
      case 'not-ready': F.sfx.nope(); transient('This dish needs more ingredients.'); break;
      case 'not-wanted': F.sfx.nope(); transient('This dish does not match that order.'); break;
      case 'passed': float('Walked past', $('queue'), 'bad'); break;
      case 'over': F.sfx.bell(); break;
    }
  }
}

function bindDrag(source, getItem) {
  source.addEventListener('pointerdown', event => {
    suppressClick = null;
    if (!playing() || !event.isPrimary || event.button !== 0) return;
    const item = getItem();
    if (!item) return;
    drag = { ...item, source, pointer: event.pointerId, x: event.clientX, y: event.clientY };
    source.setPointerCapture(event.pointerId);
  });
}

function dropTarget(event) {
  const node = document.elementFromPoint(event.clientX, event.clientY);
  if (!node || !drag) return null;
  if (drag.kind === 'dish') {
    const station = node.closest('[data-station]');
    const toCook = E.readyToCook(shift.prep[drag.value]);
    if (station && toCook && E.DISHES[toCook].cook === station.dataset.station) return station;
    const seat = node.closest('[data-seat]');
    return seat && !seat.disabled && drag.canServe ? seat : null;
  }
  return node.closest('[data-prep]');
}

function clearDrag() {
  if (!drag) return;
  if (drag.source.hasPointerCapture(drag.pointer)) drag.source.releasePointerCapture(drag.pointer);
  drag.target?.classList.remove('drop-target');
  drag.ghost?.remove();
  drag = null;
}

window.addEventListener('pointermove', event => {
  if (event.pointerId !== drag?.pointer) return;
  if (!drag.ghost) {
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
    drag.ghost = document.createElement('div');
    drag.ghost.className = 'drag-ghost';
    drag.ghost.setAttribute('aria-hidden', 'true');
    drag.ghost.innerHTML = drag.html;
    document.body.append(drag.ghost);
  }
  drag.ghost.style.left = event.clientX + 'px';
  drag.ghost.style.top = event.clientY + 'px';
  const target = dropTarget(event);
  if (target !== drag.target) {
    drag.target?.classList.remove('drop-target');
    target?.classList.add('drop-target');
    drag.target = target;
  }
});
window.addEventListener('pointerup', event => {
  if (event.pointerId !== drag?.pointer) return;
  if (drag.ghost) {
    suppressClick = drag.source;
    const target = dropTarget(event);
    if (target) {
      run.droppedAt = performance.now(); // (it's already where it's going: no flying)
      if (drag.kind === 'dish' && target.dataset.station) action('cook-dish', drag.value);
      else if (drag.kind === 'dish') action('serve', drag.value, Number(target.dataset.seat));
      else action(drag.kind, drag.value, Number(target.dataset.prep));
    }
  }
  clearDrag();
});
window.addEventListener('pointercancel', event => {
  if (event.pointerId === drag?.pointer) clearDrag();
});
document.addEventListener('pointerdown', () => { suppressClick = null; }, true);
document.addEventListener('click', event => {
  if (suppressClick && event.detail > 0 && suppressClick.contains(event.target)) {
    event.preventDefault();
    event.stopImmediatePropagation();
    suppressClick = null;
  }
}, true);

function putRecord(mode, key, value) {
  const records = save.records[mode];
  const old = records[key];
  const improved = old === undefined || (mode === 'speed' ? value < old : value > old);
  if (!improved) return false;
  records[key] = value;
  const retained = Object.keys(records).sort().reverse().slice(0, 40);
  for (const period of Object.keys(records)) {
    if (!retained.includes(period)) delete records[period];
  }
  return true;
}

function finish() {
  if (run.coop) {
    finishCoop();
    return;
  }
  clearDrag();
  setTimeout(showFriendInvite, 1200); // (an invite that came mid-shift: now, over the results)
  F.musicStop();
  const stars = E.starsFor(shift.coins, shift.goal);
  const time = E.speedTime(shift);
  const value = cents(run.mode === 'speed' ? time : shift.coins);
  const newBest = run.mode !== 'day' && shift.served > 0 && value > 0 && putRecord(run.mode, run.key, value);
  const summary = {
    coins: shift.coins, tips: shift.tips, served: shift.served, lost: shift.lost,
    passed: shift.passed, burnt: shift.burnt, wasted: shift.wasted, stars, time, ticks: shift.ticks,
  };
  result = {
    mode: run.mode, title: run.title, day: run.day, key: run.key, spec: run.spec, actions: run.actions,
    ticketPromise: run.ticket, challenge: run.challenge, value, newBest, summary, stall: shift.stall ?? null, hints: run.hints,
  };
  save.totals.served += shift.served;
  save.totals.shifts++;
  if (run.mode === 'day') {
    save.wallet = (cents(save.wallet) + cents(shift.coins)) / 100;
    if (clearDay(progOf(shift.stall), run.day, stars) === E.DAYS + 1) storyComplete();
  }
  const modeRows = modePay(time);
  result.rewards = [...modeRows, ...settle(stars)];
  result.paid = modeRows.length > 0;
  persist();
  shiftStat();
  F.sfx.stars(run.mode === 'speed' ? (shift.served === E.SPEED_CUSTOMERS ? 3 : 0) : stars);
  renderResults();
  storyRow();
  askFeedback();
  openDialog('results');
  celebrate();
  updateTicket(result);
}

// 💬 Feedback from players: now and then, under a shift's results, how was it (three faces) and an optional note. It goes
// to the owner (anonymous, cleaned like chat). Asked after the first shift, the third, then at most every three days.
const FEEDBACK_KEY = 'hawker-rush-feedback';
let feedbackId = null;
function feedbackState() {
  try {
    const s = JSON.parse(localStorage.getItem(FEEDBACK_KEY) ?? 'null');
    return s && Number.isInteger(s.asks) ? s : { asks: 0, last: '' };
  } catch {
    return { asks: 0, last: '' };
  }
}
function askFeedback() {
  const st = feedbackState();
  const days = st.last ? (Date.parse(localDay()) - Date.parse(st.last)) / 86400000 : Infinity;
  const due = (st.asks === 0 && save.totals.shifts >= 1) || (st.asks === 1 && save.totals.shifts >= 3) || (st.asks >= 2 && days >= 3);
  $('feedback').hidden = !due;
  if (!due) return;
  feedbackId = Math.random().toString(36).slice(2, 12);
  try {
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify({ asks: st.asks + 1, last: localDay() }));
  } catch {
    // (asked again next time: fine)
  }
  for (const b of document.querySelectorAll('[data-rate]')) b.setAttribute('aria-pressed', 'false');
  $('feedbackMore').hidden = true;
  $('feedbackDone').hidden = true;
  $('feedbackNote').value = '';
}
let feedbackRating = 0;
async function sendFeedback(note = '') {
  try {
    const server = await arcadeServer();
    if (!server || !feedbackId) return;
    await fetch(server + '/ai/arcade/hawker-rush/feedback', {
      method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ id: feedbackDevice(), fid: feedbackId, rating: feedbackRating, note, mode: run?.coop ? 'coop' : run?.mode ?? 'day',
        ...(E.stallOf(shift?.stall) ? { stall: shift.stall } : {}), level: Math.max(1, Math.min(99999, run?.day ?? 1)),
        build: Number(document.querySelector('meta[name="hawker-rush-build"]')?.content) || 0,
        platform: ['android', 'ios', 'steam', 'desktop'].includes(globalThis.HR_PLATFORM) ? globalThis.HR_PLATFORM : 'web', ...(isOwner() ? { owner: true } : {}) }),
    });
  } catch {
    // (offline: it's only feedback)
  }
}
// (the same random id the stats use, kept on this phone; a new one if stats are off)
function feedbackDevice() {
  try {
    let id = localStorage.getItem('hawker-rush-anon-id');
    if (!/^[A-Za-z0-9_-]{16,40}$/.test(id ?? '')) {
      id = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      if (statsOn()) localStorage.setItem('hawker-rush-anon-id', id);
    }
    return id;
  } catch {
    return 'feedback-phone-0000';
  }
}
for (const b of document.querySelectorAll('[data-rate]')) b.addEventListener('click', () => {
  feedbackRating = Number(b.dataset.rate);
  for (const other of document.querySelectorAll('[data-rate]')) other.setAttribute('aria-pressed', String(other === b));
  $('feedbackMore').hidden = false;
  sendFeedback();
});
$('feedbackSend').addEventListener('click', () => {
  const note = $('feedbackNote').value.trim();
  if (note) sendFeedback(note);
  $('feedbackMore').hidden = true;
  $('feedbackDone').hidden = false;
});

/** 🎉 The results, the first time they open after a shift: the stars pop in with their chimes, the money counts up,
 * and each line slides in after the one before. (Not from the shop, and not with reduced motion.) */
/** The results' lines, sorted for the eye: plain numbers as small tiles two to a row, rewards as gold-edged cards,
 * the wallet as the total. (Only how they look: the lines and their order stay.) */
function dressResultRows() {
  for (const li of $('resList').children) {
    if (li.classList.contains('story-done')) continue;
    const label = li.firstElementChild?.textContent ?? '', value = li.lastElementChild?.textContent ?? '';
    const kind = /^(Wallet|Your wallet)$/.test(label) ? 'total' : /^(Next star|Friend’s target|Challenge)$/.test(label) ? 'wide'
      : /\+\$|^\p{Extended_Pictographic}/u.test(label + ' ' + value) || /^\p{Extended_Pictographic}/u.test(label) ? 'reward'
        : value.length <= 10 && label.length <= 22 ? 'stat' : 'wide';
    li.classList.add('row-' + kind);
  }
}

function celebrate() {
  dressResultRows();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const starsEl = $('resStars');
  if (!starsEl.hidden) {
    const text = starsEl.textContent;
    // (in time with the chimes: they start at .3 s, a note every .16 s)
    starsEl.innerHTML = [...text].map((c, i) => `<span class="${c === '★' ? 'st-on' : 'st-off'}" style="animation-delay:${(.3 + i * .16).toFixed(2)}s">${c}</span>`).join('');
  }
  const moneyEl = $('resMoney');
  const found = moneyEl.textContent.match(/\$(\d+(?:\.\d+)?)/);
  if (found) {
    const target = Number(found[1]), whole = !found[1].includes('.'), text = moneyEl.textContent;
    const t0 = performance.now(), span = 900;
    const step = now => {
      const k = Math.min(1, (now - t0) / span), v = target * (1 - (1 - k) ** 3);
      moneyEl.textContent = text.replace(found[0], '$' + (whole && k === 1 ? String(target) : v.toFixed(whole ? 0 : 2)));
      if (k < 1 && $('results').open) requestAnimationFrame(step);
      else moneyEl.textContent = text;
    };
    requestAnimationFrame(step);
  }
  const rows = [...$('resList').children];
  const gap = Math.min(.09, 1.4 / Math.max(1, rows.length)); // (all in within about two seconds)
  rows.forEach((li, i) => {
    li.style.animationDelay = `${(.75 + i * gap).toFixed(2)}s`;
    li.classList.add('slide');
  });
}

function renderResults() {
  const done = result;
  const { mode, summary, value, day } = done;
  const { stars, coins, tips, served, lost, passed, burnt, wasted } = summary;
  const story = mode === 'day';
  $('resTitle').textContent = story
    ? (day === E.DAYS && stars ? `${E.STALLS[done.stall ?? 'kopitiam'].name}: story complete!`
      : stars && E.endless(day, done.stall)?.twist === 'festival' ? `${E.endless(day, done.stall).name} complete!`
        : stars ? `${done.title} complete` : `${done.title} results`)
    : done.title;
  $('resStars').hidden = mode === 'speed';
  $('resStars').textContent = starsText(stars);
  $('resStars').setAttribute('aria-label', `${stars} out of 3 stars`);
  $('resMoney').textContent = mode === 'speed' ? scoreText(mode, value) : money(coins) + ' earned';
  $('resRecord').textContent = done.newBest ? 'New personal best' : '';
  $('resRecord').hidden = !done.newBest;
  const rows = [['Customers served', served], ['Left or walked past', lost + passed]];
  if (mode === 'speed' && lost + passed) rows.push(['Time penalty', `+${10 * (lost + passed)} s`]);
  rows.push(['Tips and combos', money(tips)]);
  if (shift.early) rows.push(['Closed early', `${shift.early} s early · +${money(shift.earlyBonus)}`]);
  if (shift.bestCombo > 1) rows.push(['Best combo', shift.bestCombo]);
  if (burnt) rows.push(['Food burnt', burnt]);
  if (wasted) rows.push(['Dishes binned', wasted]);
  rows.push(...(done.rewards ?? []));
  if (story || done.paid) rows.push(['Wallet', money(save.wallet)]);
  if (mode !== 'speed' && stars < 3) rows.push(['Next star', money(shift.goal[stars])]);
  if (done.challenge) {
    const diff = value - done.challenge.value;
    const beat = mode === 'speed' ? diff < 0 : diff > 0;
    rows.push(['Friend’s target', scoreText(mode, done.challenge.value)]);
    rows.push(['Challenge', diff === 0 ? 'Tied' : beat ? 'Target beaten!' : 'Target still open']);
  }
  $('resList').innerHTML = rows.map(([label, amount]) => `<li><span>${label}</span><b>${amount}</b></li>`).join('');
  dressResultRows();
  const next = progOf(done.stall).day;
  $('resNext').hidden = !story || day >= next;
  // (on to your next day still to clear: days you already cleared with friends are skipped)
  $('resNext').textContent = `Play day ${next}`;
  $('resChallenge').hidden = story;
  $('resShop').hidden = !story;
  $('resRetry').textContent = story ? 'Replay day' : 'Play again';
  $('saveScore').hidden = true;
  $('saveBtn').disabled = false;
  $('name').disabled = false;
  $('name').value = save.nickname || Acct.current()?.username || '';
  $('saveNote').textContent = '';
  $('shareNote').textContent = '';
  $('shareLink').hidden = true;
  $('rankNotice').textContent = '';
  $('rankNotice').hidden = true;
}

async function updateTicket(done) {
  if (done.mode === 'day') return;
  const notice = $('rankNotice');
  notice.hidden = false;
  if (!done.summary.served || !done.value) {
    notice.textContent = 'Serve at least one customer and finish with a positive score to rank.';
    return;
  }
  if (done.key !== activeKey(done.mode)) {
    notice.textContent = 'This shift’s leaderboard period has ended.';
    return;
  }
  notice.textContent = 'Checking leaderboard availability…';
  done.ranked = await done.ticketPromise;
  if (done !== result) return;
  if (!done.ranked) {
    notice.textContent = 'Leaderboard unavailable. Your personal best is saved on this device.';
    return;
  }
  notice.hidden = true;
  $('saveScore').hidden = false;
}

async function saveScore(event) {
  event.preventDefault();
  const done = result;
  if (!done?.ranked) return;
  const name = $('name').value.trim();
  if (!name) {
    $('saveNote').textContent = 'Enter a name to save this score.';
    $('name').focus();
    return;
  }
  const button = $('saveBtn');
  button.disabled = true;
  $('saveNote').textContent = 'Saving…';
  try {
    const response = await submitScore({
      ...done.ranked, name, actions: done.actions, value: done.value, assist: done.hints === 'full',
    });
    save.nickname = name;
    persist();
    if (done !== result) return;
    $('saveNote').textContent = response.saved ? 'Score saved to the leaderboard.' : 'This score did not qualify for the leaderboard.';
    $('name').disabled = true;
  } catch (error) {
    if (done !== result) return;
    $('saveNote').textContent = error.message || 'Could not save this score. Try again.';
    button.disabled = false;
  }
}

async function shareChallenge() {
  const done = result;
  if (!done || done.mode === 'day') return;
  const url = challengeUrl(done, location.href);
  const text = `Can you beat ${scoreText(done.mode, done.value)} in ${done.title}?`;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Hawker Rush', text, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    if (done === result) $('shareNote').textContent = 'Challenge link copied.';
  } catch (error) {
    if (done !== result || error.name === 'AbortError') return;
    const field = $('shareLink');
    field.value = url;
    field.hidden = false;
    field.select();
    $('shareNote').textContent = 'Copy this link to share your challenge.';
  }
}

// 🛍️ The shop, in tabs: upgrades for every shift, each stall's makeover, your cook's outfit, the stall cat's, and the
// festive sets in their season. A row: what it is, and Buy (or, once yours, use / put away).
const SHOP_TABS = [
  ['upgrades', '⚡', 'Upgrades', 'Kitchen upgrades for every stall: they help in every shift, yours for good.'],
  ['gear', '🔧', 'Equipment', 'Each stall’s own kit: its stoves cook faster and burn later (at cai fan, customers wait longer).'],
  ['boosts', '🎁', 'Boosts', 'A helping hand for one story shift: choose them on the day’s page before you open the stall. Leading a party? Treat everyone from the lobby.'],
  ['makeovers', '🏮', 'Makeovers', 'Decorations for all your stalls, and each stall’s own awning, signboard and things to hang up.'],
  ['outfits', '👕', 'Outfits', 'Your cook’s look. Friends see it in a party.'],
  ['cat', '🐱', 'Cat', 'Outfits for the stall cat (it wears one at a time).'],
  ['festive', '🎉', 'Festive', 'Festival decorations: on sale in their season, yours to hang up all year.'],
  ['titles', '🏅', 'Titles', 'A title under your name, on your party card and in your friends’ lists. Most are earned.'],
  ['music', '🎵', 'Music', 'New tunes for the menus and your shifts.'],
  ['angpao', '🧧', 'Ang pao', 'Open an ang pao for a look you don’t have yet: never one you already own.'],
];
let shopTab = 'upgrades';
let shopStall = null;

function shopRow(list, { icon = '', name, what = '', note = '', cost = null, label = null, onBuy = null, onUse = null, using = false, locked = '' }) {
  const row = document.createElement('div');
  row.className = 'shop-item' + (using ? ' using' : '');
  if (icon) {
    const pic = document.createElement('span');
    pic.className = 'shop-icon';
    pic.innerHTML = icon;
    row.append(pic);
  }
  const info = document.createElement('div');
  info.append(el('strong', { textContent: name }), ...(what ? [el('small', { textContent: what })] : []), ...(note ? [el('small', { textContent: note })] : []));
  const b = button('', 'small-btn');
  if (onBuy) {
    b.textContent = money(cost);
    b.disabled = save.wallet < cost;
    b.setAttribute('aria-label', `Buy ${name} for ${money(cost)}`);
    b.addEventListener('click', () => {
      if (save.wallet < cost) return;
      save.wallet = (cents(save.wallet) - cents(cost)) / 100;
      onBuy();
      persist();
      F.sfx.buy();
      // 📊 (what sells: the item's name as a plain slug, the shop tab and the price; anonymous, like every stat)
      const item = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'item';
      sendStat({ event: 'buy', level: Math.max(1, Math.min(99999, save.day)), item, cat: shopTab, cost: Math.round(cost), theme });
      showShopItems();
    });
  } else if (onUse) {
    b.textContent = label ?? (using ? 'In use ✓' : 'Use');
    b.classList.toggle('on', using);
    b.addEventListener('click', () => { onUse(); persist(); showShopItems(); });
  } else {
    b.textContent = label ?? locked;
    b.disabled = true;
  }
  row.append(info, b);
  list.append(row);
}

function showShopTabs() {
  $('shopTabs').replaceChildren(...SHOP_TABS.map(([id, icon, name]) => {
    const b = button('', 'shop-tab');
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(id === shopTab));
    b.innerHTML = `<span aria-hidden="true">${icon}</span>${name}`;
    b.addEventListener('click', () => { shopTab = id; showShopItems(); });
    return b;
  }));
}

const W_OWN = id => save.wardrobe.owned.includes(id);
function fillShopStalls(at) {
  const pick = $('shopStall');
  if (pick.options.length !== STALL_IDS.length) {
    pick.replaceChildren(...STALL_IDS.map(id => el('option', { value: id, textContent: `${E.STALLS[id].icon} ${E.STALLS[id].name}` })));
  }
  pick.value = at;
}
function showShopItems() {
  showShopTabs();
  $('shopWallet').textContent = money(save.wallet);
  const [, , , intro] = SHOP_TABS.find(t => t[0] === shopTab);
  setText($('shopIntro'), intro);
  const list = $('shopList');
  list.replaceChildren();
  $('shopStallRow').hidden = shopTab !== 'makeovers' && shopTab !== 'gear';
  const preview = $('shopPreview');
  preview.innerHTML = '';
  const section = text => list.append(el('h3', { className: 'shop-head', textContent: text }));
  const w = save.wardrobe;
  if (shopTab === 'upgrades') {
    for (const [id, item] of Object.entries(E.UPGRADES)) {
      const level = save.upgrades[id] ?? 0;
      const cost = E.upgradeCost(id, level);
      shopRow(list, { name: item.name, what: item.what, note: `Level ${level} of ${item.costs.length}`, cost,
        ...(cost === null ? { label: 'Max level' } : { onBuy: () => { save.upgrades[id] = level + 1; } }) });
    }
  } else if (shopTab === 'gear') {
    const at = shopStall && STALL_IDS.includes(shopStall) ? shopStall : save.stall;
    fillShopStalls(at);
    const level = w.gear[at] ?? 0;
    const cost = W.GEAR_COSTS[level] ?? null;
    const noStove = !E.kitchenFor(E.DAYS, at).stations.length;
    section(`${E.STALLS[at].icon} ${E.STALLS[at].name}`);
    shopRow(list, { icon: '<span class="shop-emoji">🔧</span>', name: W.GEAR[at],
      what: noStove ? 'Customers wait 6% longer, each level' : 'Its stoves cook 8% faster and food burns 1 s later, each level',
      note: `Level ${level} of ${W.GEAR_COSTS.length}`, cost, ...(cost === null ? { label: 'Max level' } : { onBuy: () => { w.gear[at] = level + 1; } }) });
    shopRow(list, { icon: '<span class="shop-emoji">🪑</span>', name: 'Extra table', what: 'One more seat, 15% more customers, and comfy seats: they wait 25% longer',
      cost: W.TABLE_COST, ...(w.tables.includes(at) ? { label: 'Owned ✓' } : { onBuy: () => { w.tables.push(at); } }) });
    const menu = Object.keys(E.STALLS[at].menu);
    const sig = w.sig[at] ? menu[w.sig[at] - 1] : null;
    shopRow(list, { icon: '<span class="shop-emoji">⭐</span>', name: 'Signature dish', what: 'One dish sells for 50% more, and customers order it more often, on days it’s on the menu (starred on your menu board)',
      note: sig ? `Yours: ${E.DISHES[sig].name}` : '', cost: W.SIG_COST,
      ...(w.sig[at] ? { label: 'Owned ✓' } : { onBuy: () => { w.sig[at] = 1; } }) });
    if (w.sig[at]) {
      const pickDish = el('select', { className: 'field', ariaLabel: 'Signature dish' });
      pickDish.append(...menu.map((d, i) => el('option', { value: String(i + 1), textContent: `Day ${E.STALLS[at].menu[d]}: ${E.DISHES[d].name}` })));
      pickDish.value = String(w.sig[at] ?? 1);
      pickDish.addEventListener('change', () => { w.sig[at] = Number(pickDish.value); persist(); showShopItems(); });
      list.append(el('label', { className: 'field-label', textContent: '⭐ Choose the signature dish' }), pickDish);
    }
  } else if (shopTab === 'boosts') {
    for (const [id, b] of Object.entries(E.BOOSTS)) {
      const have = w.boosts[id] ?? 0;
      shopRow(list, { icon: `<span class="shop-emoji">${b.icon}</span>`, name: b.name, what: b.what, note: have ? `You have ${have}` : '',
        cost: W.BOOST_COSTS[id], onBuy: () => { w.boosts[id] = Math.min(99, have + 1); } });
    }
  } else if (shopTab === 'makeovers') {
    const at = shopStall && STALL_IDS.includes(shopStall) ? shopStall : save.stall;
    fillShopStalls(at);
    const m = (w.stalls[at] ??= { owned: [], props: [] });
    const has = id => m.owned.includes(id);
    preview.innerHTML = `<div class="shop-awning">${stall(save.decor, 400, at)}</div>`;
    section('For every stall');
    for (const [id, item] of Object.entries(E.DECOR)) {
      shopRow(list, { name: item.name, what: 'Up at all your stalls', cost: item.cost,
        ...(save.decor[id] ? { label: 'Owned ✓' } : { onBuy: () => { save.decor[id] = true; } }) });
    }
    const only = `${E.STALLS[at].icon} ${E.STALLS[at].name} only`;
    section(`${only}: awning`);
    shopRow(list, { name: 'Classic awning', what: 'Your theme’s colours', onUse: () => { delete m.awning; }, using: !m.awning });
    for (const [id, item] of Object.entries(W.AWNINGS)) {
      const icon = `<svg viewBox="0 0 40 24" class="swatch"><path d="M0 0 h20 v12 q-10 8 -20 0 Z" fill="${item.colours[0]}"/><path d="M20 0 h20 v12 q-10 8 -20 0 Z" fill="${item.colours[1]}" stroke="#0002"/></svg>`;
      shopRow(list, has(id) ? { icon, name: item.name, onUse: () => { m.awning = id; }, using: m.awning === id }
        : { icon, name: item.name, cost: item.cost, onBuy: () => { m.owned.push(id); m.awning = id; } });
    }
    section(`${only}: signboard`);
    shopRow(list, { name: 'Plain signboard', onUse: () => { delete m.sign; }, using: !m.sign });
    for (const [id, item] of Object.entries(W.SIGNS)) {
      shopRow(list, has(id) ? { name: item.name, onUse: () => { m.sign = id; }, using: m.sign === id }
        : { name: item.name, what: 'Over the stall in a shift', cost: item.cost, onBuy: () => { m.owned.push(id); m.sign = id; } });
    }
    section(`${only}: to hang up`);
    for (const [id, item] of Object.entries(W.STALL_PROPS)) {
      const on = m.props.includes(id);
      const icon = `<span class="shop-emoji">${item.icon}</span>`;
      shopRow(list, has(id) ? { icon, name: item.name, label: on ? 'Up ✓' : 'Hang up', using: on,
        onUse: () => { m.props = on ? m.props.filter(x => x !== id) : [...m.props, id]; } }
        : { icon, name: item.name, cost: item.cost, onBuy: () => { m.owned.push(id); m.props.push(id); } });
    }
  } else if (shopTab === 'outfits') {
    preview.innerHTML = `<div class="shop-people">${['auntie', 'office', 'student', 'tourist'].map(a => Art.person(a, 'happy', myLook())).join('')}</div>`;
    for (const [slot, title] of [['hat', 'Hats'], ['apron', 'Aprons and tops'], ['extra', 'Extras']]) {
      section(title);
      for (const [id, item] of Object.entries(W.OUTFITS[slot])) {
        const wearing = w.on[slot] === id;
        const icon = Art.person(slot === 'hat' ? 'office' : 'auntie', 'happy', { [slot]: id });
        shopRow(list, W_OWN(id) ? { icon, name: item.name, label: wearing ? 'Wearing ✓' : 'Wear', using: wearing,
          onUse: () => { if (wearing) delete w.on[slot]; else w.on[slot] = id; } }
          : { icon, name: item.name, cost: item.cost, onBuy: () => { w.owned.push(id); w.on[slot] = id; } });
      }
    }
  } else if (shopTab === 'cat') {
    preview.innerHTML = `<div class="shop-people">${Art.cat('cheer', catWear())}</div>`;
    shopRow(list, { name: 'The theme’s own', what: 'Changes with your colour theme', onUse: () => { delete w.on.cat; }, using: !w.on.cat });
    for (const [id, item] of Object.entries(W.CAT_OUTFITS)) {
      const icon = Art.cat('idle', id);
      shopRow(list, W_OWN(id) ? { icon, name: item.name, onUse: () => { w.on.cat = id; }, using: w.on.cat === id, label: w.on.cat === id ? 'Wearing ✓' : 'Wear' }
        : { icon, name: item.name, cost: item.cost, onBuy: () => { w.owned.push(id); w.on.cat = id; } });
    }
  } else if (shopTab === 'titles') {
    shopRow(list, { name: 'No title', onUse: () => { delete w.on.title; }, using: !shownTitle() });
    section('Earned');
    for (const [id, t] of Object.entries(W.TITLES).filter(([, t]) => !t.cost)) {
      const yours = hasTitle(id);
      shopRow(list, { icon: `<span class="shop-emoji">${t.stall ? E.STALLS[t.stall].icon : '🏅'}</span>`, name: t.name,
        what: t.stall ? `Finish the ${E.STALLS[t.stall].name} story (all ${E.DAYS} days)` : t.earn,
        ...(yours ? { onUse: () => { w.on.title = id; }, using: shownTitle() === id, label: shownTitle() === id ? 'Showing ✓' : 'Show' } : { locked: 'Not yet' }) });
    }
    section('To buy');
    for (const [id, t] of Object.entries(W.TITLES).filter(([, t]) => t.cost)) {
      shopRow(list, { icon: '<span class="shop-emoji">🏅</span>', name: t.name,
        ...(hasTitle(id) ? { onUse: () => { w.on.title = id; }, using: shownTitle() === id, label: shownTitle() === id ? 'Showing ✓' : 'Show' }
          : { cost: t.cost, onBuy: () => { w.owned.push(id); w.on.title = id; } }) });
    }
  } else if (shopTab === 'music') {
    shopRow(list, { name: 'The usual tunes', what: 'Your theme’s on the menus, each stall’s in a shift (see Settings)', onUse: () => { delete w.on.music; applyTune(); }, using: !w.on.music });
    for (const [id, m] of Object.entries(W.MUSIC)) {
      const icon = '<span class="shop-emoji">🎵</span>';
      shopRow(list, W_OWN(id) ? { icon, name: m.name, what: m.what, onUse: () => { w.on.music = id; applyTune(); }, using: w.on.music === id, label: w.on.music === id ? 'Playing ✓' : 'Play' }
        : { icon, name: m.name, what: m.what, cost: m.cost, onBuy: () => { w.owned.push(id); w.on.music = id; applyTune(); } });
    }
  } else if (shopTab === 'angpao') {
    const left = W.ANGPAO_POOL.filter(id => !W_OWN(id));
    preview.innerHTML = `<div class="angpao-machine"><span class="angpao-big" aria-hidden="true">🧧</span><b>${left.length} of ${W.ANGPAO_POOL.length} left to win</b></div>`;
    shopRow(list, { icon: '<span class="shop-emoji">🧧</span>', name: 'Open an ang pao', what: 'A hat, an apron, an extra, a cat outfit or a title you don’t have yet',
      ...(left.length ? { cost: W.ANGPAO_COST, onBuy: () => openAngpao(left) } : { label: 'All won! 🎉' }) });
    section('Still inside');
    list.append(el('p', { className: 'note', textContent: left.map(id => angpaoName(id)).join(' · ') || 'Nothing: you have them all.' }));
  } else if (shopTab === 'festive') {
    const today = localDay();
    const now = W.seasonOn(today), next = W.nextSeason(today);
    const when = d => new Date(d + 'T00:00:00').toLocaleDateString('en-SG', { day: 'numeric', month: 'short' });
    setText($('shopIntro'), now ? `On sale now: ${W.FESTIVE[now.set].icon} ${W.FESTIVE[now.set].name}, until ${when(now.to)}. Once yours, hang it up any time.`
      : `Nothing in season right now${next ? `: ${W.FESTIVE[next.set].icon} ${W.FESTIVE[next.set].name} from ${when(next.from)}` : ''}. Sets you own can go up any time.`);
    preview.innerHTML = `<div class="shop-awning">${stall(save.decor, 400, save.stall)}</div>`;
    for (const [id, item] of Object.entries(W.FESTIVE)) {
      const up = w.festiveOn.includes(id);
      const season = W.SEASONS.find(x => x.set === id && x.to >= today);
      const icon = `<span class="shop-emoji">${item.icon}</span>`;
      shopRow(list, W_OWN(id) ? { icon, name: item.name, label: up ? 'Up ✓' : 'Hang up', using: up,
        onUse: () => { w.festiveOn = up ? w.festiveOn.filter(x => x !== id) : [...w.festiveOn, id]; } }
        : now?.set === id ? { icon, name: item.name, what: 'Up at all your stalls', cost: item.cost, onBuy: () => { w.owned.push(id); w.festiveOn.push(id); } }
          : { icon, name: item.name, what: 'Up at all your stalls', locked: season ? `From ${when(season.from)}` : 'Next year' });
    }
  }
  markShopSeen();
}

// (a dot on the Shop tab: something became affordable since you last looked in)
const SHOP_SEEN_KEY = 'hawker-rush-shop-seen';
function affordableNew() {
  let seen = 0;
  try {
    seen = Number(localStorage.getItem(SHOP_SEEN_KEY) ?? 0) || 0;
  } catch {
    // (no memory)
  }
  const costs = [
    ...Object.entries(E.UPGRADES).map(([id]) => E.upgradeCost(id, save.upgrades[id] ?? 0)),
    ...Object.entries(E.DECOR).filter(([id]) => !save.decor[id]).map(([, d]) => d.cost),
    ...Object.values(W.OUTFITS).flatMap(slot => Object.entries(slot)).filter(([id]) => !W_OWN(id)).map(([, d]) => d.cost),
    ...Object.entries(W.CAT_OUTFITS).filter(([id]) => !W_OWN(id)).map(([, d]) => d.cost),
  ].filter(c => c !== null);
  return costs.some(c => c <= save.wallet && c > seen);
}
function markShopSeen() {
  try {
    localStorage.setItem(SHOP_SEEN_KEY, String(save.wallet));
  } catch {
    // (no memory)
  }
  renderShopDot();
}
function renderShopDot() {
  $('shopDot').hidden = page === 'shop' || !affordableNew();
}

// 🧧 What an ang pao gave, by name; and opening one (the prize is yours, and put on)
function angpaoName(id) {
  for (const slot of Object.keys(W.OUTFITS)) if (W.OUTFITS[slot][id]) return W.OUTFITS[slot][id].name;
  return W.CAT_OUTFITS[id]?.name ?? (W.TITLES[id] ? `Title: ${W.TITLES[id].name}` : id);
}
function openAngpao(left) {
  const w = save.wardrobe;
  const id = left[Math.floor(Math.random() * left.length)];
  w.owned.push(id);
  const slot = W.slotOf(id);
  if (slot) w.on[slot] = id;
  else if (W.CAT_OUTFITS[id]) w.on.cat = id;
  else if (W.TITLES[id]) w.on.title = id;
  const art = slot ? Art.person('auntie', 'happy', { [slot]: id }) : W.CAT_OUTFITS[id] ? Art.cat('cheer', id) : '<span class="angpao-title">🏅</span>';
  $('angpaoPrize').innerHTML = art;
  setText($('angpaoName'), angpaoName(id));
  $('angpaoCard').classList.remove('opened');
  openDialog('angpao');
  F.sfx.buy();
  setTimeout(() => { $('angpaoCard').classList.add('opened'); F.sfx.stars?.(3); }, 450);
}
/** The tune playing now follows the shop's choice. */
function applyTune() {
  F.setMusicStyle(page === 'shift' ? shiftTune() : menuTune());
}

/** 📒 Me: your cook and the cat, your account, collection, leaderboards and settings. */
function mePage() {
  show('me', 'Me');
  $('meCook').innerHTML = Art.person('auntie', 'happy', myLook()) + Art.cat('cheer', catWear());
  setText($('meTitleBadge'), shownTitle() ? `🏅 ${W.titleName(shownTitle())}` : 'No title yet: earn one by finishing a stall’s story');
  $('collectionNote').textContent = `${ACHIEVEMENTS.filter(a => save.achievements[a.id]).length} of ${ACHIEVEMENTS.length} achievements`;
  renderAccountTile();
  focusHeading($('meTitle'));
}

function shop(from = 'home', tab = null) {
  shopReturn = from;
  if (tab) shopTab = tab;
  closeDialog('results');
  show('shop', 'Shop');
  showShopItems();
  focusHeading($('shopTitle'));
}

async function boards(mode = boardMode) {
  if (page !== 'boards') {
    show('boards', 'Leaderboards');
    focusHeading($('boardsTitle'));
  }
  boardMode = mode;
  const key = activeKey(mode);
  const request = ++boardRequest;
  for (const tab of $('boards').querySelectorAll('[data-board]')) {
    tab.setAttribute('aria-pressed', String(tab.dataset.board === mode));
  }
  const list = $('boardList');
  list.replaceChildren();
  $('boardInfo').textContent = mode === 'speed' ? `Week of ${key} · fastest time` : `${key} · most earned`;
  $('boardNote').textContent = 'Loading…';
  try {
    const board = await readBoard(mode, key);
    if (request !== boardRequest || page !== 'boards') return;
    for (const entry of board.entries) {
      const node = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = entry.name + (entry.assist ? ' 🧭' : '');
      if (entry.assist) name.title = 'Played with Full hints';
      const score = document.createElement('b');
      score.textContent = scoreText(mode, entry.value);
      node.append(name, score);
      list.append(node);
    }
    $('boardNote').textContent = board.entries.length ? '' : 'No scores yet.';
  } catch (error) {
    if (request === boardRequest && page === 'boards') {
      const personal = save.records[mode][key];
      $('boardNote').textContent = (error.message || 'Leaderboard unavailable.') +
        (personal === undefined ? '' : ` Your best here is ${scoreText(mode, personal)}.`);
    }
  }
}

// ❓ How to play: five little cards (from the home page, or the pause menu)
const HOW_TO = [
  { title: 'Build each order', text: 'A customer shows what they want. Tap a cup, plate or bowl, then each ingredient. Not sure what goes in? Tap the customer to see the recipe.',
    art: () => [Art.icon('cup'), Art.icon('kopi'), Art.icon('milk'), Art.dish('cup', ['kopi', 'milk'], { face: true })].map(x => `<span>${x}</span>`).join('<i>→</i>') },
  { title: 'Cook on the stoves', text: 'Some things come from a stove. Tap it to start; when it sparkles, tap again to add it to your dish. Some dishes cook whole: build them, then tap them to cook. Tap burnt food to bin it.',
    art: () => `<span class="wide">${Art.station('toaster', [{ state: 'cooking', p: .55 }, { state: 'ready', p: .2 }])}</span>` },
  { title: 'Serve them quickly', text: 'Tap a finished dish to serve it (or drag it to the customer). The bar under each customer is their patience: serve them before it runs out, or they storm off.',
    art: () => `<span>${Art.dish('plate', ['toast', 'kaya', 'butter'], { face: true })}</span><i>→</i><span class="person">${Art.person('auntie', 'happy')}</span>` },
  { title: 'Earn your stars', text: 'Make money to reach ★, ★★ and ★★★. One star opens the next day. Quick serves earn tips, and 5 serves in a row start Fever: double tips!',
    art: () => '<span class="how-stars">★★★</span>' },
  { title: 'Open more stalls', text: 'Clear day 5 at the Kopitiam to open every other stall: drinks, prata, laksa, dim sum and more. Each has 15 days, then endless streets.',
    art: () => `<span class="how-icons">${Object.values(E.STALLS).map(st => st.icon).join(' ')}</span>` },
];
let howStep = 0;
function openHowTo() {
  if ($('results').open) return;
  clearDrag();
  hideOrderRecipe();
  showHowTo(0);
  openDialog('howTo');
}
function showHowTo(k) {
  howStep = Math.max(0, Math.min(HOW_TO.length - 1, k));
  const step = HOW_TO[howStep];
  $('howArt').innerHTML = step.art();
  setText($('howTitle'), step.title);
  setText($('howText'), step.text);
  $('howDots').innerHTML = HOW_TO.map((_, i) => `<i class="${i === howStep ? 'on' : ''}"></i>`).join('');
  setText($('howCount'), `${howStep + 1} of ${HOW_TO.length}`);
  $('howBack').hidden = howStep === 0;
  setText($('howNext'), howStep === HOW_TO.length - 1 ? 'Let’s cook!' : 'Next');
}

function openBook() {
  if ($('results').open) return;
  // (in a shift: its menu; before one: the coming shift's; on the home page: the chosen stall's whole menu)
  const [showDay, at] = page === 'shift' ? [shift.day, shift.stall] : page === 'intro' ? [pending.spec.day, pending.mode === 'day' ? pending.spec.stall : null]
    : [E.DAYS, save.stall];
  $('recipeList').innerHTML = E.menuFor(showDay, E.stallOf(at)).map(recipeCard).join('');
  clearDrag();
  if (page === 'shift') F.musicPause(true);
  openDialog('recipes');
}

function pause() {
  if (page !== 'shift' || shift?.phase !== 'running' || $('paused').open || $('recipes').open) return;
  clearDrag();
  hideOrderRecipe();
  F.musicPause(true);
  openDialog('paused');
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
// 📐 the height the phone really shows (some browsers count the address bar in 100vh, so the stall came out one bar
// too tall and the page scrolled): measured, and measured again whenever the bars, the size or the way round change
function measureScreen() {
  const h = Math.round(window.innerHeight);
  if (h > 0) {
    document.documentElement.style.setProperty('--app-h', h + 'px');
    document.documentElement.dataset.appH = '';
  }
}
for (const type of ['resize', 'orientationchange']) addEventListener(type, measureScreen);
// 📱 in a shift, a finger sliding on the stall never scrolls or bounces the page (older iPhones ignore the CSS for it):
// otherwise Safari's and Chrome's toolbars slide in and out, the screen's height changes and the customers jump
for (const el of [$('shift'), document.querySelector('.hud')]) {
  el?.addEventListener('touchmove', event => {
    if (page === 'shift' && event.cancelable) event.preventDefault();
  }, { passive: false });
}
window.visualViewport?.addEventListener('resize', measureScreen);
document.addEventListener('fullscreenchange', () => setTimeout(measureScreen, 150));
document.addEventListener('webkitfullscreenchange', () => setTimeout(measureScreen, 150));
measureScreen();
// 📊 the game closed mid-shift (the tab, or the app swiped away): counted as a shift left part-way
addEventListener('pagehide', () => {
  if (run && shift?.phase === 'running' && page === 'shift') shiftStat(true);
});
$('recipes').addEventListener('close', () => {
  if (!$('paused').open && page === 'shift') F.musicPause(false);
});
$('paused').addEventListener('close', () => {
  if (!$('recipes').open) F.musicPause(false);
  showTip();
});
$('tipOk').addEventListener('click', () => closeDialog('tipCard'));
$('cat').addEventListener('click', petCat);
$('tipCard').addEventListener('close', () => {
  if (tipQueue.length) showTip();
  else if (!$('paused').open && !$('recipes').open && page === 'shift') F.musicPause(false);
});
$('resetTips').addEventListener('click', () => {
  save.seen = {};
  persist();
  $('resetTips').textContent = 'Done: you’ll see them again';
});
// 📳 the phone's buzz, on or off
function showBuzz() {
  for (const b of document.querySelectorAll('[data-buzz]')) b.setAttribute('aria-pressed', String((b.dataset.buzz === 'on') === F.isBuzzOn()));
}
for (const b of document.querySelectorAll('[data-buzz]')) b.addEventListener('click', () => { F.setBuzz(b.dataset.buzz === 'on'); showBuzz(); });
for (const b of document.querySelectorAll('[data-hints]')) b.addEventListener('click', () => setHints(b.dataset.hints));
showHints();
$('hintTryLight').addEventListener('click', () => { closeDialog('hintOffer'); setHints('light'); banner('🧭 Light hints on: +10% shift pay. Change it any time on the Me page.'); });
$('hintKeepFull').addEventListener('click', () => closeDialog('hintOffer'));
function showMusicPick() {
  for (const b of document.querySelectorAll('[data-music]')) b.setAttribute('aria-pressed', String((b.dataset.music === 'stall') === musicByStall));
}
for (const b of document.querySelectorAll('[data-music]')) b.addEventListener('click', () => {
  musicByStall = b.dataset.music === 'stall';
  try {
    localStorage.setItem(MUSIC_KEY, musicByStall ? 'stall' : 'theme');
  } catch {
    // (just for this visit)
  }
  showMusicPick();
});
showMusicPick();
showBuzz();
function showStats() {
  for (const b of document.querySelectorAll('[data-stats]')) b.setAttribute('aria-pressed', String((b.dataset.stats === 'on') === statsOn()));
  $('ownerNote').hidden = !isOwner();
}
// 👑 ?owner=1 marks this phone as the game owner's (its play left out of the owner page's numbers); ?owner=0 unmarks
{
  const url = new URL(location.href);
  const mark = url.searchParams.get('owner');
  if (mark === '1' || mark === '0') {
    markOwner(mark === '1');
    url.searchParams.delete('owner');
    history.replaceState(history.state, '', url.href);
    setTimeout(() => banner(mark === '1' ? '👑 This device is marked as yours: left out of the stats' : 'This device is no longer marked as yours', '', 3000), 1200);
  }
}
for (const b of document.querySelectorAll('[data-stats]')) b.addEventListener('click', () => { setStats(b.dataset.stats === 'on'); showStats(); });
showStats();
$('results').addEventListener('cancel', event => {
  event.preventDefault();
  home();
});

$('play').addEventListener('click', () => prepare('day', save.day));
$('streetPrev').addEventListener('click', () => { streetPage--; renderStreet(); });
$('streetNext').addEventListener('click', () => { streetPage++; renderStreet(); });
$('openDaily').addEventListener('click', () => prepare('daily'));
$('openSpeed').addEventListener('click', () => prepare('speed'));
// (the bar's tabs)
const TABS = { play: () => home(), party: () => coopPage(), shop: () => shop(), friends: () => friendsPage(), me: () => mePage() };
for (const b of document.querySelectorAll('#tabbar [data-tab]')) b.addEventListener('click', () => TABS[b.dataset.tab]());
$('meShop').addEventListener('click', () => shop('me', 'outfits'));
$('meBack').addEventListener('click', () => home());
$('angpaoClose').addEventListener('click', () => closeDialog('angpao'));
$('openBoards').addEventListener('click', () => boards());
$('startShift').addEventListener('click', startShift);
$('introBack').addEventListener('click', () => home());
$('resNext').addEventListener('click', () => {
  if (E.stallOf(result?.stall)) save.stall = result.stall; // (the next day at the stall just played)
  prepare('day', save.day);
});
$('resRetry').addEventListener('click', () => result?.coop ? coopPage() : prepare(result.mode, result.day, result.challenge, result.mode === 'day' ? null : result));
$('resShop').addEventListener('click', () => shop('results'));
$('resHome').addEventListener('click', () => home());
$('resChallenge').addEventListener('click', shareChallenge);
$('resPicture').addEventListener('click', async () => {
  // 📸 a picture of this result, in the player's theme
  const css = getComputedStyle(document.documentElement);
  const v = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  const colours = { ground: v('--ground', '#241d15'), panel: v('--panel', '#372820'), ink: v('--ink', '#fff2de'),
    muted: v('--muted', '#ccbba0'), accent: v('--accent', v('--gold', '#ffcc6f')), line: v('--line', '#78583c'), glow: v('--glow', '#6a442b') };
  const lines = [['Customers served', shift?.served ?? 0]];
  if ((shift?.tips ?? 0) > 0) lines.push(['Tips and combos', money(shift.tips)]);
  if ((shift?.bestCombo ?? 0) > 1) lines.push(['Best combo', `×${shift.bestCombo}`]);
  if ((shift?.fevers ?? 0) > 0) lines.push(['Fever times', shift.fevers]);
  if ((shift?.reviews ?? 0) > 0) lines.push(['Glowing reviews', shift.reviews]);
  const title = (result?.title ?? run?.title ?? 'Hawker Rush').replace(/\s*👫/, ' with friends');
  const big = $('resMoney').textContent.replace(/ earned( together)?$/, '');
  $('resPicture').disabled = true;
  setText($('shareNote'), 'Making your picture…');
  const at = E.stallOf(result?.stall);
  const blob = await resultPicture({ title, subtitle: at ? `${E.STALLS[at].icon} ${E.STALLS[at].name}` : null,
    stars: $('resStars').hidden ? null : $('resStars').textContent, big, lines,
    cat: Art.cat('cheer', catWear()), colours, link: 'caspar5911.github.io/caspars-arcade',
    dishes: Object.entries(run?.stats?.dishes ?? {}).sort((a, b) => b[1] - a[1]).map(([id]) => dishArt(id, { face: true })) });
  const how = await sharePicture(blob, `I got ${big} on ${title} in Hawker Rush! 🍜 Can you beat it? ${location.origin + location.pathname}`);
  $('resPicture').disabled = false;
  setText($('shareNote'), how === 'saved' ? 'Picture saved: share it from your photos or downloads.' : how === 'shared' ? 'Shared! 🎉' : '');
});
$('saveScore').addEventListener('submit', saveScore);
$('shopStall').addEventListener('change', event => { shopStall = event.target.value; showShopItems(); });
$('shopBack').addEventListener('click', () => {
  if (shopReturn === 'me') {
    mePage();
    return;
  }
  if (shopReturn === 'results') {
    show('shift', result.title, result.key ?? '');
    renderResults();
    openDialog('results');
  } else {
    home();
  }
});
$('pause').addEventListener('click', pause);

function collectionPage() {
  show('collection', 'Collection');
  const earned = ACHIEVEMENTS.filter(a => save.achievements[a.id]).length;
  const met = E.PEOPLE.filter(p => (save.collection.people[p.id] ?? 0) > 0).length;
  $('collectionIntro').textContent = `${earned} of ${ACHIEVEMENTS.length} achievements · ${met} of ${E.PEOPLE.length} stickers`;
  $('achievementList').innerHTML = ACHIEVEMENTS.map(a => {
    const got = save.achievements[a.id];
    return `<li class="${got ? 'got' : ''}"><span class="ach-icon" aria-hidden="true">${got ? '🏆' : '🔒'}</span>` +
      `<span><b>${a.name}</b><small>${a.what}</small></span><em>${got ? 'Done' : '+' + money(a.pay)}</em></li>`;
  }).join('');
  // (every stall's dishes in turn: the ones on a menu you've reached, or ever served, are shown)
  const known = STALL_IDS.flatMap(id => E.menuFor(Math.min(E.DAYS, Math.max(progOf(id).day, ...Object.keys(progOf(id).best).map(Number))), id));
  const order = [...new Set([...STALL_IDS.flatMap(id => Object.keys(E.STALLS[id].menu)), ...Object.keys(E.DISHES)])];
  $('dishList').innerHTML = order.map(id => {
    const n = save.collection.dishes[id] ?? 0;
    if (!known.includes(id) && !n) return `<li class="unknown"><span class="mastery-art">?</span><b>???</b><small>Not on your menu yet</small></li>`;
    const tier = masteryOf(n);
    const next = MASTERY[tier];
    return `<li class="tier-${tier}"><span class="mastery-art">${dishArt(id)}</span><b>${E.DISHES[id].name}</b>` +
      `<small>${n} served${next ? ` · ${next.name} at ${next.at}` : ' · Gold!'}</small>` +
      `<span class="medal" aria-label="${tier ? MASTERY[tier - 1].name : 'No medal yet'}">${['', '🥉', '🥈', '🥇'][tier]}</span></li>`;
  }).join('');
  $('regularList').innerHTML = E.REGULARS.map(r => {
    const n = save.regulars[r.id] ?? 0;
    return `<li class="${n ? 'got' : ''}">` + (n ? Art.customer({ who: r.who, kind: 'regular' }, 'happy') : '<span class="unknown-face" aria-hidden="true">?</span>') +
      `<b>${n ? r.name : '???'}</b><small>${n ? `${E.STALLS[save.stall].icon} Loves ${E.DISHES[E.favOf(r, save.stall)].name}` : 'Not met yet'}</small>` +
      `<span class="hearts" aria-label="${n} of ${REGULAR_HEARTS} hearts">${'♥'.repeat(n)}<i>${'♥'.repeat(REGULAR_HEARTS - n)}</i></span></li>`;
  }).join('');
  $('stickerList').innerHTML = E.PEOPLE.map(p => {
    const n = save.collection.people[p.id] ?? 0;
    return `<li class="${n ? 'got' : ''}${n >= STICKER_GOLD ? ' gold' : ''}">` +
      (n ? Art.person(p.id, 'happy') : '<span class="unknown-face" aria-hidden="true">?</span>') +
      `<b>${n ? p.name : '???'}</b><small>${n ? `${n} served` : 'Not met yet'}</small></li>`;
  }).join('');
  focusHeading($('collectionTitle'));
}

/** One step back inside the game: a page goes back the way its own Back button does; a shift pauses (quit from there). */
function stepBack() {
  if (page === 'shift') {
    if (shift?.phase === 'running') pause();
    else if (!$('results').open) home();
    return;
  }
  const backs = { intro: 'introBack', shop: 'shopBack', boards: 'boardsBack', coop: 'coopBack', collection: 'collectionBack', account: 'accountBack', friends: 'friendsBack', me: 'meBack' };
  if (backs[page]) $(backs[page]).click();
}
$('back').addEventListener('click', event => {
  if (page === 'home') return; // (out to all the games)
  event.preventDefault();
  stepBack();
});
$('resume').addEventListener('click', () => closeDialog('paused'));
$('quit').addEventListener('click', () => home());
$('book').addEventListener('click', openBook);
$('pausedRecipes').addEventListener('click', openBook);
$('howToOpen').addEventListener('click', () => openHowTo());
$('pausedHowTo').addEventListener('click', () => openHowTo());
$('howBack').addEventListener('click', () => showHowTo(howStep - 1));
$('howNext').addEventListener('click', () => (howStep >= HOW_TO.length - 1 ? closeDialog('howTo') : showHowTo(howStep + 1)));
$('recipesClose').addEventListener('click', () => closeDialog('recipes'));
$('boardsBack').addEventListener('click', () => home());
$('openCollection').addEventListener('click', collectionPage);
$('collectionBack').addEventListener('click', () => home());
$('giftClose').addEventListener('click', () => closeDialog('gift'));
$('boardRefresh').addEventListener('click', () => boards());
for (const tab of $('boards').querySelectorAll('[data-board]')) tab.addEventListener('click', () => boards(tab.dataset.board));

function showSound() {
  const muted = F.isMuted();
  $('sound').textContent = muted ? '🔇' : '🔊';
  $('sound').setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
}

for (const type of ['pointerup', 'click', 'keydown']) {
  window.addEventListener(type, () => {
    F.unlock();
    if (page !== 'shift') {
      F.setMusicStyle(menuTune());
      F.musicStart(true);
    }
  }, { capture: true, passive: true });
}
$('sound').addEventListener('click', () => {
  F.setMuted(!F.isMuted());
  showSound();
});
showSound();

// ⛶ full screen: on Android (and computers) straight away, and sideways on phones; on iPhone, how to install it
// (opened from the home screen: already full screen. Note: page full screen also reports display-mode fullscreen)
const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches ||
  (matchMedia('(display-mode: fullscreen)').matches && !fsElement());
function showFullscreen() {
  const on = Boolean(fsElement());
  $('fullscreen').hidden = installed();
  $('fullscreen').setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen');
  $('fullscreen').innerHTML = on
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
}
$('fullscreen').addEventListener('click', async () => {
  F.unlock();
  if (fsElement()) {
    await fsExit();
  } else if (fsAvailable()) {
    const asked = fsEnter(); // (straight from the tap: Safari wants that)
    try {
      await asked;
      await lockScreen();
    } catch {
      openDialog('fsTip'); // (refused: the other way to play full screen, rather than nothing happening)
    }
  } else openDialog('fsTip');
  showFullscreen();
});
$('fsTipClose').addEventListener('click', () => closeDialog('fsTip'));
document.addEventListener('fullscreenchange', showFullscreen);
document.addEventListener('webkitfullscreenchange', showFullscreen);
showFullscreen();
$('startShift').addEventListener('click', goFullscreen);
$('coopGo').addEventListener('click', goFullscreen);
$('coopJoin').addEventListener('click', goFullscreen);
$('upright').addEventListener('click', () => setScreen('upright'));

// 🎨 colour themes: bright, cute pastels (and the classic dark kopi), each with its own pattern, drifting petals/leaves/
// bubbles/stars, awning colours and an outfit for Mochi the cat. The food and the people stay as they are.
const THEMES = ['latte', 'pandan', 'ocean', 'sakura', 'lavender', 'classic'];
let theme = 'latte';
function setTheme(pick, remember = true) {
  theme = THEMES.includes(pick) ? pick : 'latte';
  const root = document.documentElement;
  if (theme === 'classic') {
    delete root.dataset.theme;
    delete root.dataset.tone;
  } else Object.assign(root.dataset, { theme, tone: 'light' });
  for (const b of document.querySelectorAll('[data-theme-pick]')) b.setAttribute('aria-pressed', String(b.dataset.themePick === theme));
  F.setMusicStyle(menuTune()); // (each theme has its own tune, unless one's bought in the shop)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--ground').trim());
  // the drifting things behind the menus: a dozen, each with its own place, size and pace
  const sky = $('ambience');
  if (!sky.children.length) {
    for (let k = 0; k < 12; k++) {
      const p = document.createElement('span');
      p.style.cssText = `--x:${(k * 37 + 11) % 100}%;--y:${(k * 53 + 7) % 90}vh;--size:${14 + (k * 7) % 12}px;` +
        `--dur:${9 + (k * 5) % 9}s;--delay:-${(k * 2.3).toFixed(1)}s`;
      sky.append(p);
    }
  }
  if (remember && page === 'home') home({ focus: false }); // (Mochi on the home page changes outfit)
  if (remember) {
    try {
      localStorage.setItem('hawker-rush-theme', theme);
    } catch {
      // (just for this visit)
    }
  }
}
for (const b of document.querySelectorAll('[data-theme-pick]')) b.addEventListener('click', () => setTheme(b.dataset.themePick));
try {
  const saved = localStorage.getItem('hawker-rush-theme');
  setTheme({ kopi: 'latte', night: 'lavender' }[saved] ?? saved ?? 'latte', false);
} catch {
  setTheme('latte', false);
}
// (menus held sideways where the phone can't be held upright for us: ask, but it can be waved away for this visit)
$('keepSideways').addEventListener('click', () => document.body.classList.add('menus-sideways'));
if (installed()) lockScreen(); // (the installed app opens on the menus: upright)
for (const b of document.querySelectorAll('[data-screen]')) b.addEventListener('click', () => setScreen(b.dataset.screen));
setScreen(screenPref, false);
$('coopCreate').addEventListener('click', () => coopOpen(null));
$('coopJoin').addEventListener('click', () => coopOpen($('coopCode').value));
$('coopCode').addEventListener('keydown', event => { if (event.key === 'Enter') coopOpen($('coopCode').value); });
$('coopShare').addEventListener('click', coopShare);
$('coopLocalNew').addEventListener('click', localNew);
$('coopLocalJoin').addEventListener('click', localJoin);
$('coopLocalAdd').addEventListener('click', localAdd);
$('localPairClose').addEventListener('click', () => endPairing());
$('localPair').addEventListener('close', () => { if (pairing) endPairing(false); });
$('coopGo').addEventListener('click', coopGo);
$('coopLeave').addEventListener('click', async () => {
  stopListening?.();
  await Co.leave();
  forgetParty();
  renderPartyBar();
  coopPage();
});
$('partyOpen').addEventListener('click', () => {
  const room = Co.current();
  if (room?.state === 'playing' && !Co.leading() && !inPartyShift()) joinPartyShift();
  else coopPage();
});
$('inviteJoin').addEventListener('click', () => {
  closeDialog('partyInvite');
  joinPartyShift();
});
$('inviteLater').addEventListener('click', () => closeDialog('partyInvite'));
$('coopBack').addEventListener('click', () => home());
$('coopDay').addEventListener('change', coopPickSent);
$('coopStall').addEventListener('change', () => { coopDays(); coopPickSent(); });
// 💬 party quick-chat: set phrases only (no typing with people met by a code)
function sayToParty(e) {
  if (!Co.current()) return;
  Co.send({ t: 'emote', e });
  showEmote(Co.current().seat, e);
}
for (const box of [$('coopSay'), $('sayMenu')]) {
  for (const e of Co.SAY_ORDER) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = Co.EMOTES[e];
    b.title = Co.EMOTES[e];
    b.setAttribute('aria-label', Co.EMOTES[e]);
    b.addEventListener('click', () => {
      sayToParty(e);
      if (box === $('sayMenu')) toggleSayMenu(false);
    });
    box.append(b);
  }
}
function toggleSayMenu(open = $('sayMenu').hidden) {
  $('sayMenu').hidden = !open;
  $('sayMore').setAttribute('aria-expanded', String(open));
}
for (const b of $('team').querySelectorAll('[data-emote]')) b.addEventListener('click', () => sayToParty(b.dataset.emote));
$('sayMore').addEventListener('click', () => toggleSayMenu());
document.addEventListener('pointerdown', event => {
  if (!$('sayMenu').hidden && !event.target.closest?.('#sayMenu, #sayMore')) toggleSayMenu(false);
});

const challenge = parseChallenge(location.href);
// (a newer release reloads itself in, but only from the home page with no co-op stall open)
// (a reload loses nothing on the home page now: a party comes straight back, the same seat; so it updates there too)
// (any of the menus, now that there are tabs: a player may sit on the Shop or Friends tab)
// 📴 offline: a released game keeps a copy of itself on the phone, to open and play without internet (see sw.js)
if ('serviceWorker' in navigator && /^\d+$/.test(document.querySelector('meta[name="hawker-rush-build"]')?.content ?? '')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
const applyUpdate = keepUpdated(() => Boolean(TAB_OF[page]) && !inPartyShift() && !document.querySelector('dialog[open]'));
// ---------------------------------------------------------------------------------------------------- 🏪 the account
// Signed in, the progress is also kept on the server: uploaded a moment after every change (and when back online),
// checked when the game opens. If another phone saved newer progress, this phone takes it, on the home page only.
let cloudTimer = null, cloudBusy = false, cloudNewer = null, edits = 0;
let cloudPick = false; // (both phones have new progress: ask which to keep, don't just take the other's)
/** A save's furthest story day, at any stall (or in the old mixed story, for a save from before the stalls). */
function storyOf(s) {
  const stalls = s?.stalls && typeof s.stalls === 'object' ? Object.entries(s.stalls).filter(([id]) => Object.hasOwn(E.STALLS, id)) : [];
  if (!stalls.length) return { day: Math.max(1, Number(s?.day) || 1), stall: null };
  const [id, p] = stalls.reduce((a, b) => ((Number(b[1]?.day) || 1) > (Number(a[1]?.day) || 1) ? b : a));
  return { day: Math.max(1, Number(p?.day) || 1), stall: id, open: stalls.filter(([, q]) => (Number(q?.day) || 1) > 1).length };
}
const hasProgress = s => storyOf(s).day > 1 || (s?.wallet ?? 0) > 0 || (s?.totals?.shifts ?? 0) > 0 || (s?.xp ?? 0) > 0;
function describe(s) {
  const story = storyOf(s);
  return `${story.stall ? `${E.STALLS[story.stall].name} day` : 'Day'} ${story.day} · ${money(Number(s?.wallet) || 0)} · stall level ${levelAt(Number(s?.xp) || 0)}`;
}
function setSync(text) {
  setText($('acctSync'), text);
}

function cloudSoon() {
  const a = Acct.current();
  if (!a) return;
  edits++;
  if (!a.dirty) Acct.remember({ ...a, dirty: true });
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(cloudSave, 1500);
}

async function cloudSave() {
  const a = Acct.current();
  if (!a || !a.dirty || cloudBusy) return;
  cloudBusy = true;
  const at = edits;
  setSync('Saving to your account…');
  try {
    const data = localStorage.getItem(SAVE_KEY) ?? JSON.stringify(save);
    const r = await Acct.store(a.token, data, a.rev);
    const now = Acct.current();
    if (now?.token === a.token) Acct.remember({ ...now, rev: r.rev, dirty: edits !== at });
    setSync('✓ Your progress is saved to your account.');
    if (edits !== at) cloudTimer = setTimeout(cloudSave, 1500); // (changed again while saving)
  } catch (error) {
    if (error.status === 409) {
      // (another phone saved newer progress, and this one has its own since: e.g. a shift played on each. Taking the
      // other phone's quietly lost this one's shift: the player picks, back on the home page)
      const cloud = await Acct.load(a.token).catch(() => null);
      if (cloud?.data) {
        cloudNewer = cloud;
        cloudPick = hasProgress(save);
        setSync(cloudPick ? 'Your other phone saved progress too: pick which to keep on the home page.' : 'Newer progress from your other phone: it loads on the home page.');
        adoptWhenSafe();
      }
    } else if (error.status === 401) {
      Acct.remember(null);
      setSync('');
      renderAccountTile();
      banner('You were signed out. Sign in again to keep saving.');
    } else setSync('Offline: your progress will be saved when you’re back online.');
  } finally {
    cloudBusy = false;
  }
}

/** Take the account's progress (reloads the game with it). */
function adopt(cloud, message = 'Progress loaded from your account ✓') {
  const a = Acct.current();
  if (!a || !cloud?.data) return;
  try {
    localStorage.setItem(SAVE_KEY, cloud.data);
    Acct.remember({ ...a, rev: cloud.rev, dirty: false });
    sessionStorage.setItem('hawker-rush-synced', message);
  } catch {
    return;
  }
  location.reload();
}

function adoptWhenSafe() {
  if (cloudNewer && page === 'home' && !document.querySelector('dialog[open]')) {
    const cloud = cloudNewer;
    cloudNewer = null;
    if (cloudPick) {
      cloudPick = false;
      askWhich(cloud);
    } else adopt(cloud, 'Progress loaded from your other phone ✓');
  }
}

/** When the game opens: is the account's progress newer than this phone's? */
async function cloudCheck() {
  const a = Acct.current();
  if (!a) return;
  try {
    const cloud = await Acct.load(a.token);
    if (!cloud.data) {
      Acct.remember({ ...a, rev: cloud.rev, dirty: true }); // (an empty account: this phone's progress goes up)
      cloudSave();
    } else if (cloud.rev > a.rev) {
      if (a.dirty && hasProgress(save)) askWhich(cloud);   // (both changed: the player picks)
      else {
        cloudNewer = cloud;
        adoptWhenSafe();
      }
    } else if (a.dirty) cloudSave();
    else setSync('✓ Your progress is saved to your account.');
  } catch (error) {
    if (error.status === 401) {
      Acct.remember(null);
      renderAccountTile();
    } else setSync('Offline: your progress will be saved when you’re back online.');
  }
}

/** Both the account and this phone have progress: which one to keep? */
function askWhich(cloud) {
  let theirs = null;
  try {
    theirs = JSON.parse(cloud.data);
  } catch {
    // (unreadable: it just shows as day 1)
  }
  setText($('pickAccount'), `☁️ My account: ${describe(theirs)}`);
  setText($('pickPhone'), `📱 This phone: ${describe(save)}`);
  $('pickAccount').onclick = () => { closeDialog('pickSave'); adopt(cloud); };
  $('pickPhone').onclick = () => {
    closeDialog('pickSave');
    const a = Acct.current();
    if (a) Acct.remember({ ...a, rev: cloud.rev, dirty: true });
    cloudSave();
    renderAccount();
  };
  openDialog('pickSave');
}

/** Just signed in (or up): bring the progress together. */
async function signedIn(result, fresh) {
  Acct.keepGuestCopy(localStorage.getItem(SAVE_KEY)); // (this phone's own progress, back on logging out)
  const cloud = fresh ? { data: null, rev: 0 } : await Acct.load(result.token);
  Acct.remember({ token: result.token, username: result.username, rev: cloud.rev, dirty: !cloud.data });
  if (!cloud.data) await cloudSave();                // (a new or empty account: this phone's progress goes up)
  else if (!hasProgress(save)) return adopt(cloud);   // (a new phone: the account's progress comes down)
  else askWhich(cloud);
  renderAccount();
}

function renderAccountTile() {
  socialNow?.(); // (signed in or out: friends follow)
  const a = Acct.current();
  $('accountTileText').firstChild.textContent = a ? `Signed in as ${a.username}` : 'Sign in';
  setText($('accountTileNote'), a ? 'Your progress is kept on any phone' : 'Keep your progress on any phone');
}

let accountTab = 'login';
function renderAccount() {
  const a = Acct.current();
  $('accountOut').hidden = Boolean(a);
  $('accountIn').hidden = !a;
  if (a) setText($('acctName'), a.username);
  for (const b of document.querySelectorAll('[data-acct-tab]')) b.setAttribute('aria-pressed', String(b.dataset.acctTab === accountTab));
  setText($('acctGo'), accountTab === 'signup' ? 'Create my account' : 'Sign in');
  $('acctPass').autocomplete = accountTab === 'signup' ? 'new-password' : 'current-password';
  renderAccountTile();
}

function accountPage() {
  show('account', 'Account');
  setText($('acctNote'), '');
  renderAccount();
  focusHeading($('accountTitle'));
}

$('openAccount').addEventListener('click', accountPage);
$('accountBack').addEventListener('click', () => home());
for (const b of document.querySelectorAll('[data-acct-tab]')) b.addEventListener('click', () => { accountTab = b.dataset.acctTab; setText($('acctNote'), ''); renderAccount(); });
$('accountForm').addEventListener('submit', async event => {
  event.preventDefault();
  const username = $('acctUser').value.trim(), password = $('acctPass').value;
  $('acctGo').disabled = true;
  setText($('acctNote'), accountTab === 'signup' ? 'Creating your account…' : 'Signing in…');
  try {
    const result = accountTab === 'signup' ? await Acct.signup(username, password) : await Acct.login(username, password);
    $('acctPass').value = '';
    setText($('acctNote'), '');
    await signedIn(result, accountTab === 'signup');
  } catch (error) {
    setText($('acctNote'), error.message);
  } finally {
    $('acctGo').disabled = false;
  }
});
$('acctLogout').addEventListener('click', async () => {
  const a = Acct.current();
  if (!a) return;
  if (a.dirty) await cloudSave(); // (the last changes go up first)
  await Acct.logout(a.token);
  Acct.remember(null);
  // the account's progress leaves this phone; the phone's own (from before signing in) comes back
  const guest = Acct.takeGuestCopy();
  try {
    if (guest) localStorage.setItem(SAVE_KEY, guest);
    else localStorage.removeItem(SAVE_KEY);
    sessionStorage.setItem('hawker-rush-synced', 'Logged out. Your progress is safe in your account.');
  } catch {
    // (nothing to change)
  }
  location.reload();
});
$('acctChange').addEventListener('click', async () => {
  const a = Acct.current();
  if (!a) return;
  try {
    await Acct.changePassword(a.token, $('acctOld').value, $('acctNew').value);
    $('acctOld').value = $('acctNew').value = '';
    setText($('acctNote'), '✓ Password changed. Other phones will need to sign in again.');
  } catch (error) {
    setText($('acctNote'), error.message);
  }
});
$('acctDelete').addEventListener('click', async () => {
  const a = Acct.current();
  if (!a) return;
  try {
    await Acct.deleteAccount(a.token, $('acctDelPass').value);
    Acct.remember(null);
    Acct.takeGuestCopy(); // (this phone keeps the progress it has now)
    $('acctDelPass').value = '';
    renderAccount();
    setText($('acctNote'), 'Your account is deleted. The progress on this phone stays.');
  } catch (error) {
    setText($('acctNote'), error.message);
  }
});
addEventListener('online', () => cloudSave());
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && Acct.current()?.dirty) cloudSave();
});
try {
  const synced = sessionStorage.getItem('hawker-rush-synced');
  sessionStorage.removeItem('hawker-rush-synced');
  if (synced) setTimeout(() => banner(synced), 700);
} catch {
  // (no message)
}
cloudCheck();

sendStat({ event: 'open', level: Math.max(1, Math.min(99999, save.day)), theme }); // 📊 (anonymous; see stats.mjs)

// 👋 Friends: who's on (and what they're cooking), party invites, chat. For signed-in players.
let chatWith = null;
let friendInvite = null; // (an invite that came mid-shift: shown once the shift is over)
const STATUS_ICON = { home: '🟢', party: '👫', shift: '🍳' };
function friendStatus(f) {
  if (!f?.online) return '⚪ Offline';
  if (f.state === 'shift') {
    const stall = E.STALLS[f.stall];
    return `🍳 ${stall ? stall.icon + ' ' + stall.name : 'Cooking'}${f.day ? ', day ' + f.day : ''}${f.together ? ' with friends' : ''}`;
  }
  return f.state === 'party' ? '👫 In a party' : '🟢 Online';
}
function myStatus() {
  const title = shownTitle() ? { title: shownTitle() } : {};
  if (page === 'shift' && run && shift?.phase === 'running') {
    return { state: 'shift', stall: shift.stall, ...(Number.isInteger(run.day) ? { day: run.day } : {}), together: Boolean(run.coop), ...title };
  }
  return { state: Co.current() ? 'party' : 'home', ...title };
}
function friendsPage() {
  show('friends', 'Friends');
  setText($('friendsNoteLine'), '');
  renderFriends();
  socialNow();
  focusHeading($('friendsTitle'));
}
function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids.filter(k => k !== null && k !== undefined));
  return node;
}
function friendRow(name, sub, ...buttons) {
  return el('li', {}, el('span', { className: 'who' }, el('b', { textContent: name }), sub ? el('small', { textContent: sub }) : null), ...buttons);
}
function btn(text, onclick, className = 'small-btn') {
  return el('button', { type: 'button', className, textContent: text, onclick });
}
async function friendDo(fn, done) {
  try {
    const out = await fn();
    if (done) setText($('friendsNoteLine'), typeof done === 'function' ? done(out) : done);
  } catch (error) {
    setText($('friendsNoteLine'), error.message);
  }
  socialNow();
}
function renderFriends() {
  const signedIn = Boolean(Acct.current());
  const st = Social.current();
  $('friendsOut').hidden = signedIn;
  $('friendsIn').hidden = !signedIn;
  renderFriendsTile();
  if (!signedIn || page !== 'friends') return;
  const friends = [...(st?.friends ?? [])].sort((a, b) => Number(b.online) - Number(a.online) || a.name.localeCompare(b.name));
  setText($('friendCount'), friends.length ? `(${friends.filter(f => f.online).length} on)` : '');
  $('friendList').replaceChildren(...friends.map(f => {
    const n = Social.unread(f.name);
    const chat = btn('💬 Chat', () => openChat(f.name));
    if (n) chat.append(el('b', { className: 'count-badge', textContent: String(n) }));
    const title = W.titleName(f.title);
    const li = friendRow(f.name + (title ? ` · 🏅 ${title}` : ''), friendStatus(f), ...(Co.current() && f.online ? [inviteButton(f.name)] : []), chat);
    li.classList.toggle('off', !f.online);
    return li;
  }));
  $('friendNone').hidden = Boolean(friends.length) || !st;
  $('friendAsked').hidden = !st?.asked.length;
  $('friendAskedList').replaceChildren(...(st?.asked ?? []).map(name => friendRow(name, 'wants to be friends',
    btn('Yes', () => friendDo(() => Social.accept(name), `You and ${name} are friends now!`)),
    btn('No', () => friendDo(() => Social.remove(name))))));
  $('friendSent').hidden = !st?.sent.length;
  $('friendSentList').replaceChildren(...(st?.sent ?? []).map(name => friendRow(name, '', btn('Cancel', () => friendDo(() => Social.remove(name))))));
  $('friendBlocked').hidden = !st?.blocked.length;
  $('friendBlockedList').replaceChildren(...(st?.blocked ?? []).map(name => friendRow(name, '', btn('Unblock', () => friendDo(() => Social.unblock(name), `${name} is unblocked. Add them again to be friends.`)))));
}
function renderFriendsTile() {
  const st = Social.current();
  const signedIn = Boolean(Acct.current());
  const waiting = (st?.asked.length ?? 0) + Social.unreadAll();
  $('friendsBadge').hidden = !signedIn || !waiting;
  setText($('friendsBadge'), String(waiting));
  const on = st?.friends.filter(f => f.online).length ?? 0;
  $('tabbar').querySelector('[data-tab="friends"]').title = !signedIn ? 'Sign in to add friends and chat'
    : st ? (on ? `${on} friend${on === 1 ? '' : 's'} on now` : 'Friends') : 'Friends';
}
async function inviteFriend(name) {
  const room = Co.current();
  if (!room) return;
  try {
    await Social.invite(name, room);
    const msg = `Invited ${name} to your party.`;
    if (page === 'friends') setText($('friendsNoteLine'), msg);
    if (page === 'coop') setText($('coopFriendNote'), msg);
    if ($('chat').open) setText($('chatNote'), msg);
  } catch (error) {
    if (page === 'friends') setText($('friendsNoteLine'), error.message);
    if (page === 'coop') setText($('coopFriendNote'), error.message);
    if ($('chat').open) setText($('chatNote'), error.message);
  }
}
function openChat(name) {
  chatWith = name;
  Social.chatting(name);
  setText($('chatTitle'), name);
  setText($('chatNote'), '');
  $('chatText').value = '';
  openDialog('chat');
  renderChat();
  socialNow();
}
function renderChat() {
  if (!chatWith || !$('chat').open) return;
  const st = Social.current();
  const f = st?.friends.find(x => x.name.toLowerCase() === chatWith.toLowerCase());
  setText($('chatStatus'), f ? friendStatus(f) : 'not your friend any more');
  $('chatForm').hidden = !f;
  $('chatQuick').hidden = !f;
  $('chatInvite').hidden = !(f?.online && Co.current());
  const log = $('chatLog');
  const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
  const list = Social.thread(chatWith);
  const ids = list.map(m => m.id).join();
  if (log.dataset.ids !== ids) {
    log.dataset.ids = ids;
    log.replaceChildren(...(list.length ? list.map(m => el('li', { className: m.from === st?.me ? 'mine' : '', textContent: m.text }))
      : [el('li', { className: 'empty', textContent: 'Say hi! Messages are kept for 7 days.' })]));
    if (atEnd || list.length) log.scrollTop = log.scrollHeight;
  }
}
function closeChat() {
  chatWith = null;
  Social.chatting(null);
  closeDialog('chat');
  renderFriends();
}
async function sendChat(text) {
  if (!chatWith || !text.trim()) return;
  try {
    await Social.say(chatWith, text);
    $('chatText').value = '';
    setText($('chatNote'), '');
  } catch (error) {
    setText($('chatNote'), error.message);
  }
  renderChat();
}
for (const text of ['👋 Hi!', 'Play together?', 'Join my party!', 'Good game! 🎉', '😂', '👍']) {
  $('chatQuick').append(btn(text, () => sendChat(text), ''));
}
$('chatForm').addEventListener('submit', event => {
  event.preventDefault();
  sendChat($('chatText').value);
});
$('chatClose').addEventListener('click', closeChat);
$('chat').addEventListener('close', () => { if (chatWith) closeChat(); });
$('chatInvite').addEventListener('click', () => chatWith && inviteFriend(chatWith));
$('chatRemove').addEventListener('click', async () => {
  const name = chatWith;
  if (!name || !confirm(`Remove ${name} from your friends?`)) return;
  await Social.remove(name).catch(() => {});
  closeChat();
  socialNow();
});
$('chatBlock').addEventListener('click', async () => {
  const name = chatWith;
  if (!name || !confirm(`Block ${name}? They won’t be able to message you, invite you or see when you’re on. They aren’t told.`)) return;
  await Social.block(name).catch(() => {});
  closeChat();
  setText($('friendsNoteLine'), `${name} is blocked.`);
  socialNow();
});
$('chatReport').addEventListener('click', async () => {
  const name = chatWith;
  if (!name || !confirm(`Report ${name}? A copy of your chat goes to the game’s owner to check, and ${name} is blocked.`)) return;
  try {
    await Social.report(name);
    await Social.block(name);
    closeChat();
    setText($('friendsNoteLine'), `Thanks. ${name} is reported and blocked.`);
  } catch (error) {
    setText($('chatNote'), error.message);
  }
  socialNow();
});
$('friendAdd').addEventListener('submit', event => {
  event.preventDefault();
  const name = $('friendName').value.trim();
  if (!name) return;
  friendDo(() => Social.add(name), out => {
    $('friendName').value = '';
    return out.state === 'friends' ? `You and ${out.name} are friends now!` : `Asked ${out.name}. You’ll be friends once they say yes.`;
  });
});
$('friendsBack').addEventListener('click', () => home());
$('friendsSignIn').addEventListener('click', accountPage);
function showFriendInvite() {
  const i = friendInvite;
  // (anywhere but mid-shift: over the results, a menu or another page too; one invite at a time)
  if (!i || (page === 'shift' && shift?.phase === 'running') || $('friendInvite').open || $('partyInvite').open) return;
  friendInvite = null;
  if (Co.current()?.code === i.code) return; // (already in it)
  $('fInviteJoin').dataset.code = i.code;
  setText($('fInviteText'), `${i.from} invites you to their party.`);
  $('fInviteLeave').hidden = !Co.current();
  openDialog('friendInvite');
}
$('fInviteJoin').addEventListener('click', () => {
  for (const d of document.querySelectorAll('dialog[open]')) d.close(); // (whatever was open under the invite too)
  const code = $('fInviteJoin').dataset.code;
  coopPage(code);
  coopOpen(code);
});
$('fInviteLater').addEventListener('click', () => closeDialog('friendInvite'));
socialNow = Social.start({
  update() {
    renderFriends();
    if (page === 'coop') renderRoom();
    renderChat();
    showFriendInvite();
  },
  message(m) {
    if ($('chat').open && chatWith?.toLowerCase() === m.from.toLowerCase()) return;
    if (page !== 'shift') banner(`💬 ${m.from}: ${m.text.length > 40 ? m.text.slice(0, 40) + '…' : m.text}`);
  },
  invite(i) {
    friendInvite = i;
    if (page === 'shift') banner(`👋 ${i.from} invites you to their party: after this shift`);
  },
}, myStatus);
// 👫 back in the party this phone was in (same seat): into its shift if one is on (a friend reloading mid-shift); the
// leader's own shift was lost with the reload, so it's ended for everyone
const party = savedParty();
if (party) {
  Co.resume(party).then(async room => {
    // (the leader rebuilds its shift before hearing anyone: then it hears its friends from its last frame on)
    if (room.state === 'playing' && Co.leading()) await resumeLeaderShift();
    stopListening?.();
    stopListening = partyListeners();
    renderPartyBar();
    if (page === 'coop') renderRoom();
    if (room.state === 'playing' && !Co.leading()) joinPartyShift();
  }).catch(error => {
    if (error.status === 404 || error.status === 403) {
      forgetParty();
      banner('Your party has closed.');
    }
  });
}
const roomLink = new URL(location.href).searchParams.get('room');
if (challenge) prepare(challenge.mode, challenge.spec.day, challenge);
else if (roomLink && /^[A-Za-z0-9]{5}$/.test(roomLink)) coopPage(roomLink.toUpperCase());
else home({ focus: false });
