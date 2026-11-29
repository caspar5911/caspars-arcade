import * as E from './engine.mjs';
import * as C from './campaign.mjs';
import { dailyDeparture } from './daily.mjs';

export const MAX_PROGRESS_BYTES = 256 * 1024;
const MAX_RECORDS = 2000;
const BACKUP_FORMAT = 'will-it-fit-backup';
const BACKUP_VERSION = 1;
const PROGRESS_VERSION = 2;
const encoder = new TextEncoder();
const progressFields = ['version', 'completed', 'trip', 'level', 'muted', 'active', 'coachDismissed'];
const activeFields = ['mode', 'index', 'date', 'id', 'placements', 'moves', 'hints'];
const placementFields = ['x', 'y', 'rotation'];
const recordFields = ['moves', 'hints', 'seconds', 'stars'];
const fixedPuzzles = new Map([...E.LEVELS, ...C.TRIPS].map(puzzle => [puzzle.id, puzzle]));
const dailyRatings = new Map();

const plainObject = value => value !== null && typeof value === 'object' &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value));
const counter = value => Number.isSafeInteger(value) && value >= 0;
const indexIn = (value, list) => counter(value) && value < list.length;
const onlyFields = (object, allowed) => Object.keys(object).every(key => allowed.includes(key));
const sameActive = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function dailyPuzzle(mode, date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  try {
    return mode === 'daily3' ? dailyDeparture(date) : mode === 'daily2' ? C.dailyTrip(date) : E.dailyPuzzle(date);
  } catch {
    return null;
  }
}

function ratingPuzzle(id) {
  if (fixedPuzzles.has(id)) return fixedPuzzles.get(id);
  if (dailyRatings.has(id)) return dailyRatings.get(id);
  const match = /^(daily[23]?)-(\d{4}-\d{2}-\d{2})$/.exec(id);
  if (!match) return null;
  const puzzle = dailyPuzzle(match[1], match[2]);
  if (!puzzle || puzzle.id !== id) return null;
  if (dailyRatings.size === MAX_RECORDS) dailyRatings.delete(dailyRatings.keys().next().value);
  const rating = { par: puzzle.par ?? puzzle.pieces.length };
  dailyRatings.set(id, rating);
  return rating;
}

function activePuzzle(active) {
  const { mode, index, date } = active;
  if (mode === 'legacy') return indexIn(index, E.LEVELS) && date === undefined ? E.LEVELS[index] : null;
  if (!indexIn(index, C.TRIPS)) return null;
  if (mode === 'campaign') return date === undefined ? C.TRIPS[index] : null;
  if (['daily', 'daily2', 'daily3'].includes(mode)) return dailyPuzzle(mode, date);
  return null;
}

/** Replay a saved layout through the packing rules, with only this visit's undo history. */
export function restoreActive(active) {
  if (!plainObject(active) || !plainObject(active.placements) || !counter(active.moves) || !counter(active.hints)) return null;
  const puzzle = activePuzzle(active);
  if (!puzzle || puzzle.id !== active.id) return null;
  const savedIds = Object.keys(active.placements);
  if (savedIds.length > puzzle.pieces.length) return null;
  const game = E.createGame(puzzle);
  for (const { id } of puzzle.pieces) {
    if (!Object.hasOwn(active.placements, id)) continue;
    const placement = active.placements[id];
    if (!plainObject(placement)) return null;
    const { x, y, rotation } = placement;
    if (!counter(x) || !counter(y) || !counter(rotation) || rotation > 3 || !E.place(game, id, x, y, rotation)) return null;
  }
  if (game.moves !== savedIds.length || active.moves < game.moves) return null;
  game.moves = active.moves;
  game.hints = active.hints;
  game.history = [];
  return game;
}

export function normalizeActive(active) {
  const game = restoreActive(active);
  if (!game) return null;
  return {
    mode: active.mode,
    index: active.index,
    ...(active.date === undefined ? {} : { date: active.date }),
    id: game.puzzle.id,
    placements: game.placements,
    moves: game.moves,
    hints: game.hints,
  };
}

function validActiveFields(active) {
  return plainObject(active) && onlyFields(active, activeFields) &&
    plainObject(active.placements) && Object.values(active.placements).every(
      placement => plainObject(placement) && onlyFields(placement, placementFields),
    );
}

function normalizeCompleted(value, strict, legacy) {
  const completed = {};
  if (!plainObject(value)) {
    if (strict && (!legacy || value !== undefined)) throw new Error('Invalid completion records.');
    return completed;
  }

  let ids = Object.keys(value);
  if (ids.length > MAX_RECORDS) {
    if (strict) throw new Error('Too many completion records.');
    // Keep all fixed trips and prioritise recent daily records at the storage limit.
    ids = ids.sort((a, b) => Number(fixedPuzzles.has(b)) - Number(fixedPuzzles.has(a)) ||
      b.slice(-10).localeCompare(a.slice(-10))).slice(0, MAX_RECORDS);
  }
  for (const id of ids.sort()) {
    const record = value[id];
    const puzzle = ratingPuzzle(id);
    if (!puzzle || !plainObject(record) || !counter(record.moves) || !counter(record.hints)) {
      if (strict) throw new Error('Invalid completion record.');
      continue;
    }
    const hasTime = Number.isFinite(record.seconds) && record.seconds >= 0;
    if (strict && (!onlyFields(record, recordFields) ||
        (!hasTime && (!legacy || record.seconds !== undefined)) ||
        (!(counter(record.stars) && record.stars >= 1 && record.stars <= 3) &&
          (!legacy || record.stars !== undefined)))) {
      throw new Error('Invalid completion result.');
    }
    completed[id] = {
      moves: record.moves,
      hints: record.hints,
      seconds: hasTime ? record.seconds : 0,
      stars: C.rating(puzzle, record.moves, record.hints),
    };
  }
  return completed;
}

function canonical(value, { strict = false, legacy = false } = {}) {
  const input = plainObject(value) ? value : {};
  const { trip, level, muted, coachDismissed } = input;
  const active = normalizeActive(input.active);
  if (strict) {
    const versionOk = input.version === PROGRESS_VERSION ||
      (legacy && (input.version === undefined || input.version === 1));
    if (!plainObject(value) || !versionOk || !onlyFields(input, progressFields) ||
        (!indexIn(trip, C.TRIPS) && (!legacy || trip !== undefined)) ||
        (!indexIn(level, E.LEVELS) && (!legacy || level !== undefined)) ||
        (typeof muted !== 'boolean' && (!legacy || muted !== undefined)) ||
        (typeof coachDismissed !== 'boolean' && (!legacy || coachDismissed !== undefined)) ||
        (input.active !== null && (input.active !== undefined || !legacy) &&
          (!active || !validActiveFields(input.active)))) {
      throw new Error('Invalid saved progress.');
    }
  }
  return {
    version: PROGRESS_VERSION,
    completed: normalizeCompleted(input.completed, strict, legacy),
    trip: indexIn(trip, C.TRIPS) ? trip : 0,
    level: indexIn(level, E.LEVELS) ? level : 0,
    muted: muted === true,
    active,
    coachDismissed: coachDismissed === true,
  };
}

export function normalizeProgress(value) {
  return canonical(value);
}

export function parseBoundedJson(text, limit = MAX_PROGRESS_BYTES) {
  if (typeof text !== 'string') throw new Error('Invalid save data.');
  if (text.length > limit || encoder.encode(text).byteLength > limit) throw new Error('Save data is too large.');
  return JSON.parse(text);
}

export function parseProgress(text, { legacy = false } = {}) {
  return canonical(parseBoundedJson(text), { strict: true, legacy });
}

export function exportBackup(progress, savedAt = new Date()) {
  return JSON.stringify({
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    savedAt: savedAt.toISOString(),
    progress: normalizeProgress(progress),
  });
}

export function importBackup(text) {
  let value;
  try {
    value = parseBoundedJson(text, MAX_PROGRESS_BYTES + 256);
  } catch (error) {
    if (error.message === 'Save data is too large.') throw new Error('This backup is too large.');
    throw new Error('This file is not a valid Will It Fit backup.');
  }
  try {
    const { format, version, savedAt, progress } = value;
    if (!plainObject(value) || !onlyFields(value, ['format', 'version', 'savedAt', 'progress']) ||
        format !== BACKUP_FORMAT || version !== BACKUP_VERSION || typeof savedAt !== 'string' ||
        new Date(savedAt).toISOString() !== savedAt) throw new Error();
    return { savedAt, progress: canonical(progress, { strict: true }) };
  } catch {
    throw new Error('This file is not a valid Will It Fit backup.');
  }
}

function betterRecord(a, b) {
  if (!a) return b;
  if (a.stars !== b.stars) return a.stars > b.stars ? a : b;
  if (a.moves !== b.moves) return a.moves < b.moves ? a : b;
  if (a.hints !== b.hints) return a.hints < b.hints ? a : b;
  return (a.seconds || Infinity) <= (b.seconds || Infinity) ? a : b;
}

export const hasPartialBag = active => Boolean(active && (active.moves || active.hints));
export { sameActive };

/** Merge rated records. An explicit choice also preserves a deliberately empty bag. */
export function mergeProgress(localValue, cloudValue, { activeChoice, prefer = 'local' } = {}) {
  const local = normalizeProgress(localValue);
  const cloud = normalizeProgress(cloudValue);
  const selected = prefer === 'cloud' ? cloud : local;
  const other = prefer === 'cloud' ? local : cloud;
  const completed = { ...local.completed };
  for (const [id, record] of Object.entries(cloud.completed)) {
    completed[id] = betterRecord(completed[id], record);
  }
  const conflict = !activeChoice && hasPartialBag(local.active) && hasPartialBag(cloud.active) &&
    !sameActive(local.active, cloud.active) ? { local, cloud } : null;
  const active = activeChoice === 'local' ? local.active : activeChoice === 'cloud' ? cloud.active
    : hasPartialBag(other.active) && !hasPartialBag(selected.active) ? other.active
      : selected.active ?? other.active;
  return {
    progress: normalizeProgress({
      ...selected,
      completed,
      active,
      coachDismissed: local.coachDismissed || cloud.coachDismissed,
    }),
    conflict,
  };
}
