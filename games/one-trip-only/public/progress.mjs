const SAVE_KEY = 'one-trip-only:progress';
const SAVE_VERSION = 1;
const DAILY_VERSION = '1';
const DAY_MS = 86_400_000;
// 30 offers, at most 21 points apiece, and a multiplier below 3.
const MAX_SCORE = 1890;
const validCount = (value, max) => Number.isSafeInteger(value) && value >= 0 && value <= max;

export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function dailyChallenge(date = localDate()) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const timestamp = Date.parse(date);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) return null;
  return { date, seed: Math.imul(timestamp / DAY_MS, 0x9e3779b1) >>> 0 };
}

export function dailyFromUrl(href) {
  const params = new URL(href).searchParams;
  return params.get('v') === DAILY_VERSION ? dailyChallenge(params.get('daily')) : null;
}

export function resultUrl(href, run) {
  const url = new URL('./', href);
  if (run.mode === 'daily') {
    url.searchParams.set('daily', run.date);
    url.searchParams.set('v', DAILY_VERSION);
  }
  return url.href;
}

export function loadProgress(getStorage, reduceMotion = false) {
  const defaults = {
    version: SAVE_VERSION, bestScore: 0, bestTrip: 0, practiceBest: 0,
    sound: false, gentle: reduceMotion, tutorialSeen: false, daily: {},
  };
  try {
    const storage = getStorage();
    const raw = storage.getItem(SAVE_KEY);
    if (raw === null) {
      const legacyScore = Number(storage.getItem('one-trip-only:best'));
      const legacyGentle = storage.getItem('one-trip-only:gentle');
      return {
        ...defaults,
        bestScore: validCount(legacyScore, MAX_SCORE) ? legacyScore : 0,
        sound: storage.getItem('one-trip-only:sound') === 'true',
        gentle: legacyGentle === 'true' || (legacyGentle !== 'false' && reduceMotion),
        tutorialSeen: storage.getItem('one-trip-only:tutorial') === 'seen',
      };
    }
    const saved = JSON.parse(raw);
    if (saved?.version !== SAVE_VERSION) return defaults;
    for (const key of ['bestScore', 'practiceBest', 'bestTrip']) {
      if (validCount(saved[key], key === 'bestTrip' ? 12 : MAX_SCORE)) defaults[key] = saved[key];
    }
    for (const key of ['sound', 'gentle', 'tutorialSeen']) {
      if (typeof saved[key] === 'boolean') defaults[key] = saved[key];
    }
    if (saved.daily && typeof saved.daily === 'object' && !Array.isArray(saved.daily)) {
      defaults.daily = Object.fromEntries(Object.entries(saved.daily).filter(([date, score]) =>
        dailyChallenge(date) && validCount(score, MAX_SCORE)));
    }
  } catch {
    // Storage can be absent, blocked, or contain invalid JSON.
  }
  return defaults;
}

export function saveProgress(getStorage, progress, { sound, gentle } = {}) {
  let merged = { ...progress, sound: sound ?? progress.sound, gentle: gentle ?? progress.gentle };
  try {
    const storage = getStorage();
    const current = loadProgress(() => storage, progress.gentle);
    const daily = { ...current.daily };
    for (const [date, score] of Object.entries(progress.daily)) {
      daily[date] = Math.max(daily[date] ?? 0, score);
    }
    merged = {
      ...merged,
      bestScore: Math.max(current.bestScore, progress.bestScore),
      bestTrip: Math.max(current.bestTrip, progress.bestTrip),
      practiceBest: Math.max(current.practiceBest, progress.practiceBest),
      sound: sound ?? current.sound,
      gentle: gentle ?? current.gentle,
      tutorialSeen: current.tutorialSeen || progress.tutorialSeen,
      daily,
    };
    storage.setItem(SAVE_KEY, JSON.stringify(merged));
  } catch { /* keep session progress */ }
  return merged;
}

export function bestFor(progress, run) {
  if (run.mode === 'daily') return progress.daily[run.date] ?? 0;
  return run.mode === 'practice' ? progress.practiceBest : progress.bestScore;
}

export function recordResult(progress, run) {
  if (run.phase !== 'results') return progress;
  const score = Math.max(bestFor(progress, run), run.score);
  const result = { ...progress, bestTrip: Math.max(progress.bestTrip, run.bestTrip) };
  if (run.mode === 'daily') {
    result.daily = { ...progress.daily, [run.date]: score };
  } else if (run.mode === 'practice') result.practiceBest = score;
  else result.bestScore = score;
  return result;
}
