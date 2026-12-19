import { PHOTO_COUNT, REEL_WIDTH, riverSchedule } from './engine.mjs';

export const SAVE_KEY = 'wah-so-looooong';
export const GALLERY_KEY = SAVE_KEY + '-gallery';
export const SAVE_VERSION = 1;
export const GALLERY_LIMIT = 6;
const DAILY_LIMIT = 28;
const MAX_IMAGE_LENGTH = 250_000;
const MAX_TOTAL = PHOTO_COUNT * Math.round(REEL_WIDTH * 1.25);
const DAY = 86_400_000;

export function todayLocal(now = new Date()) {
  const year = String(now.getFullYear()).padStart(4, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

export function dailyRiver(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const time = Date.parse(date + 'T00:00:00Z');
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== date) return null;
  const sequence = ((time / DAY) % 54 + 54) % 54;
  return { date, seed: Number(date.replaceAll('-', '')), schedule: riverSchedule(sequence) };
}

function scoreValue(value, max = MAX_TOTAL) {
  return Number.isSafeInteger(value) && value >= 0 && value <= max ? value : 0;
}

function read(storage, key) {
  try {
    const value = JSON.parse(storage?.getItem(key));
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function write(storage, key, value) {
  try {
    if (!storage) return false;
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function dailyScores(entries) {
  if (!entries || typeof entries !== 'object' || Array.isArray(entries)) return {};
  return Object.fromEntries(Object.entries(entries)
    .filter(([date, value]) => dailyRiver(date) && scoreValue(value) === value)
    .sort(([a], [b]) => b.localeCompare(a)).slice(0, DAILY_LIMIT));
}

export function loadProgress(storage, reducedDefault = false) {
  const saved = read(storage, SAVE_KEY);
  const valid = saved.version === SAVE_VERSION || saved.version === undefined ? saved : {};
  return {
    version: SAVE_VERSION,
    seen: valid.seen === true,
    sound: valid.sound === true,
    reduced: typeof valid.reduced === 'boolean' ? valid.reduced : reducedDefault,
    best: scoreValue(valid.version ? valid.best : valid.bestV2),
    legacyBest: scoreValue(valid.version ? valid.legacyBest : valid.best),
    longest: scoreValue(valid.longest, REEL_WIDTH),
    daily: dailyScores(valid.daily),
  };
}

export function recordRun(progress, run) {
  progress.best = Math.max(progress.best, run.total);
  progress.longest = Math.max(progress.longest, ...run.photos.map(photo => photo.score.length));
  if (run.mode === 'daily') {
    progress.daily[run.date] = Math.max(progress.daily[run.date] ?? 0, run.total);
    progress.daily = dailyScores(progress.daily);
  }
}

export function saveProgress(storage, progress, settingChanges = {}) {
  const stored = loadProgress(storage, progress.reduced);
  const daily = { ...stored.daily };
  for (const [date, score] of Object.entries(progress.daily)) {
    daily[date] = Math.max(daily[date] ?? 0, score);
  }
  const merged = {
    ...stored,
    ...settingChanges,
    seen: stored.seen || progress.seen,
    best: Math.max(stored.best, progress.best),
    legacyBest: Math.max(stored.legacyBest, progress.legacyBest),
    longest: Math.max(stored.longest, progress.longest),
    daily: dailyScores(daily),
  };
  const saved = write(storage, SAVE_KEY, merged);
  Object.assign(progress, saved ? merged : settingChanges);
  return saved;
}

function validFavorite(item) {
  return item && typeof item === 'object'
    && typeof item.image === 'string' && item.image.length <= MAX_IMAGE_LENGTH
    && /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/.test(item.image)
    && typeof item.label === 'string' && item.label.length > 0 && item.label.length <= 200;
}

export function loadGallery(storage) {
  const saved = read(storage, GALLERY_KEY);
  return saved.version === SAVE_VERSION && Array.isArray(saved.photos)
    ? saved.photos.filter(validFavorite).slice(0, GALLERY_LIMIT) : [];
}

export function saveGallery(storage, photos) {
  return photos.length <= GALLERY_LIMIT && photos.every(validFavorite)
    && write(storage, GALLERY_KEY, { version: SAVE_VERSION, photos });
}

export function metres(tenths) {
  return (tenths / 10).toFixed(1) + ' m';
}

export function bestPhotoIndex(photos) {
  return photos.reduce((best, photo, i) => photo.score.points > photos[best].score.points ? i : best, 0);
}

export function photoCaption({ score, location }) {
  let joke = 'Camera shy, lah.';
  if (score.length) {
    if (score.heads > 1) joke = score.heads + ' heads, all looking for fish!';
    else if (score.bombs) joke = 'Got tourist in the middle, hor.';
    else if (score.bonus) joke = 'One head, one tail. Everything in between, extra.';
    else joke = 'So long, the fish had time to go home.';
  }
  return (score.length ? metres(score.length) + ' of otter. ' : 'No otter measured. ') + joke + ' ' + location + '.';
}

export function riverLink(page, date) {
  const url = new URL(page);
  url.search = '';
  url.hash = '';
  if (dailyRiver(date)) url.searchParams.set('river', 'v1-' + date);
  return url.href;
}

export function linkedRiver(page) {
  const value = new URL(page).searchParams.get('river');
  return value?.startsWith('v1-') ? dailyRiver(value.slice(3)) : null;
}

export function shareLine(run, page) {
  const best = run.photos[bestPhotoIndex(run.photos)];
  const mode = run.mode === 'daily' ? 'Daily River ' + run.date : 'Random Practice';
  return 'Wah, So Looooong! · ' + mode + ' · ' + metres(run.total) + ' total score\n'
    + 'Best photo · ' + metres(best.score.points) + ' scored · ' + photoCaption(best) + '\n'
    + riverLink(page, run.mode === 'daily' ? run.date : null);
}
