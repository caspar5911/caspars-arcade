import { COMPLAINT_LIMIT, CONTRACTS, renovationPercent } from './engine.mjs';

export const SAVE_KEY = 'sorry-ah-renovating';
const VERSION = 1;
const DAY_MS = 86_400_000;
const uint = (n, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= 0 && n <= max;

export function dailySeed(date) {
  if (!/^\d{4}-\d\d-\d\d$/.test(date)) return null;
  const time = Date.parse(date + 'T00:00:00Z');
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== date) return null;
  return Math.imul(time / DAY_MS, 0x9e3779b9) >>> 0;
}

export function modeFromLink(href) {
  const query = new URL(href).searchParams;
  if (query.get('v') !== '1') return 'practice';
  const daily = query.get('daily');
  const contract = query.get('contract');
  if (dailySeed(daily) !== null && !query.has('contract')) return 'daily:' + daily;
  if (!query.has('daily') && CONTRACTS.some(({ id }) => id === contract)) return contract;
  return 'practice';
}

export function gameLink(href, mode) {
  const url = new URL(href);
  url.search = url.hash = '';
  if (mode !== 'practice') {
    url.searchParams.set('v', '1');
    if (mode.startsWith('daily:')) url.searchParams.set('daily', mode.slice(6));
    else url.searchParams.set('contract', mode);
  }
  return url.href;
}

function validMode(key) {
  return key === 'practice' || CONTRACTS.some(({ id }) => id === key)
    || (key.startsWith('daily:') && dailySeed(key.slice(6)) !== null);
}

export function loadProgress(storage) {
  const data = { version: VERSION, sound: false, effects: null, played: false, records: {} };
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (raw === null) {
      data.sound = storage.getItem('sorry-ah-sound') === 'on';
      const motion = storage.getItem('sorry-ah-effects');
      if (motion === 'on' || motion === 'off') data.effects = motion === 'on';
      data.played = storage.getItem('sorry-ah-played') === '1';
      const score = Number(storage.getItem('sorry-ah-best'));
      if (uint(score) && score > 0) data.records.practice = { score, percent: 0, streak: 0, clean: null, medals: 0 };
      return data;
    }
    const saved = JSON.parse(raw);
    if (saved?.version !== VERSION) return data;
    data.sound = saved.sound === true;
    data.effects = typeof saved.effects === 'boolean' ? saved.effects : null;
    data.played = saved.played === true;
    for (const [key, record] of Object.entries(saved.records ?? {})) {
      if (!validMode(key) || !record || typeof record !== 'object') continue;
      data.records[key] = {
        score: uint(record.score) ? record.score : 0,
        percent: uint(record.percent, 100) ? record.percent : 0,
        streak: uint(record.streak) ? record.streak : 0,
        clean: uint(record.clean, COMPLAINT_LIMIT) && record.percent === 100 ? record.clean : null,
        medals: uint(record.medals, 3) && CONTRACTS.some(({ id }) => id === key) ? record.medals : 0,
      };
    }
  } catch { /* A blocked or invalid save leaves a playable guest session. */ }
  return data;
}

export function saveProgress(storage, data, settings = {}) {
  try {
    const latest = loadProgress(storage);
    for (const [mode, record] of Object.entries(latest.records)) {
      data.records[mode] = mergeRecords(record, data.records[mode]);
    }
    data.played ||= latest.played;
    storage.setItem(SAVE_KEY, JSON.stringify({
      ...data, sound: latest.sound, effects: latest.effects, ...settings,
    }));
  } catch { /* Keep in-memory progress. */ }
}

const EMPTY_RECORD = { score: 0, percent: 0, streak: 0, clean: null, medals: 0 };

function mergeRecords(first, second = EMPTY_RECORD) {
  return {
    score: Math.max(first.score, second.score),
    percent: Math.max(first.percent, second.percent),
    streak: Math.max(first.streak, second.streak),
    clean: first.clean === null ? second.clean : Math.min(first.clean, second.clean ?? COMPLAINT_LIMIT),
    medals: Math.max(first.medals, second.medals),
  };
}

export function runResult(run) {
  const percent = renovationPercent(run);
  const complete = percent === 100 && run.tileJobs >= (run.contract?.tileJobs ?? 0);
  let medals = 0;
  if (run.contract && run.reason === 'time') {
    if (percent >= 75) medals = 1;
    if (complete) medals = 2;
    if (complete && run.complaints === 0 && run.longestStreak >= 10) medals = 3;
  }
  return { percent, complete, medals };
}

export function recordRun(data, mode, run) {
  const { percent, medals } = runResult(run);
  const prior = data.records[mode] ?? EMPTY_RECORD;
  const record = mergeRecords(prior, {
    score: run.points, percent, streak: run.longestStreak,
    clean: percent === 100 ? run.complaints : null, medals,
  });
  data.records[mode] = record;
  return { record, improved: run.points > prior.score };
}
