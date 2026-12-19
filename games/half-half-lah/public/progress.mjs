import { DISH_COUNT, dailySeed } from './engine.mjs';

const PREFIX = 'half-half-lah.';
export const SAVE_KEY = PREFIX + 'progress';
const VERSION = 1;
const DAY_MS = 86400000;

export function dayKey(date = new Date()) {
  return String(dailySeed(date.getFullYear(), date.getMonth() + 1, date.getDate()));
}

function seedForDay(key) {
  if (typeof key !== 'string' || !/^\d{8}$/.test(key)) return null;
  return dailySeed(Number(key.slice(0, 4)), Number(key.slice(4, 6)), Number(key.slice(6)));
}

export function linkedDay(href) {
  const params = new URL(href).searchParams;
  const day = params.get('daily');
  return params.getAll('daily').length === 1 && params.getAll('v').length === 1
    && params.get('v') === '1' && seedForDay(day) !== null ? day : null;
}

export function dateLabel(key) {
  return `${key.slice(0, 4)}-${key.slice(4, 6)}-${key.slice(6)}`;
}

function previousDay(key) {
  const date = new Date(Date.parse(dateLabel(key)) - DAY_MS);
  return String(dailySeed(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()));
}

const validAverage = value => Number.isFinite(value) && value >= 0 && value <= 50;
const validPerfect = value => Number.isInteger(value) && value >= 0 && value <= DISH_COUNT;

function validDaily(result) {
  return validAverage(result?.average) && validPerfect(result.perfect)
    && Number.isInteger(result.bonus) && result.bonus >= 0 && result.bonus <= 100
    && typeof result.squares === 'string'
    && [...result.squares].length === DISH_COUNT && /^(?:🟩|🟨|🟧|🟥)+$/u.test(result.squares);
}

function read(storage, key) {
  try { return JSON.parse(storage().getItem(key)); }
  catch { return null; }
}

export function loadProgress(storage = () => localStorage) {
  const saved = read(storage, SAVE_KEY);
  const current = saved?.version === VERSION ? saved : null;
  const bool = (value, fallback = null) => typeof value === 'boolean' ? value : fallback;
  return {
    version: VERSION,
    seen: bool(current?.seen, read(storage, PREFIX + 'seen') === true),
    sound: bool(current?.sound, read(storage, PREFIX + 'sound') === true),
    motion: bool(current?.motion, bool(read(storage, PREFIX + 'motion'))),
    bestAverage: validAverage(current?.bestAverage) ? current.bestAverage : null,
    bestPerfect: validPerfect(current?.bestPerfect) ? current.bestPerfect : 0,
    daily: Object.fromEntries(Object.entries(current?.daily ?? {}).filter(([key, result]) =>
      seedForDay(key) !== null && validDaily(result))),
  };
}

export function saveProgress(progress, storage = () => localStorage, settings = {}) {
  Object.assign(progress, settings);
  try {
    const target = storage();
    const latest = loadProgress(() => target);
    latest.seen ||= progress.seen;
    if (progress.bestAverage !== null) {
      latest.bestAverage = Math.min(latest.bestAverage ?? Infinity, progress.bestAverage);
    }
    latest.bestPerfect = Math.max(latest.bestPerfect, progress.bestPerfect);
    for (const [day, result] of Object.entries(progress.daily)) recordResult(latest, result, day);
    progress.seen = latest.seen;
    progress.bestAverage = latest.bestAverage;
    progress.bestPerfect = latest.bestPerfect;
    progress.daily = latest.daily;
    target.setItem(SAVE_KEY, JSON.stringify({ ...latest, ...settings }));
  } catch { /* Keep progress in memory for this visit. */ }
}

export function recordResult(progress, { average, perfect, squares, bonus }, day) {
  progress.bestAverage = Math.min(progress.bestAverage ?? Infinity, average);
  progress.bestPerfect = Math.max(progress.bestPerfect, perfect);
  if (seedForDay(day) === null) return;
  const previous = progress.daily[day];
  if (!previous || average < previous.average || (average === previous.average && bonus > previous.bonus)) {
    progress.daily[day] = { average, perfect, squares, bonus };
  }
}

export function currentStreak(daily, today) {
  let day = daily[today] ? today : previousDay(today);
  let count = 0;
  while (daily[day]) {
    count++;
    day = previousDay(day);
  }
  return count;
}

export function shareResult({ squares, average, perfect, total, bonus }, href, day) {
  const url = new URL(href);
  url.search = '';
  url.hash = '';
  const isDaily = seedForDay(day) !== null;
  if (isDaily) {
    url.searchParams.set('daily', day);
    url.searchParams.set('v', '1');
  }
  const title = isDaily ? `Daily Plate ${dateLabel(day)}` : 'Random Practice';
  return [
    `Half Half Lah! · ${title}`,
    squares,
    `${total - bonus}/500 · ${average.toFixed(1)} pp off on average · ${perfect}/5 Perfect`,
    `Three-way bonus ${bonus}/100`,
    url.href,
  ].join('\n');
}
