export const STEP_MS = 10;
export const RUN_TICKS = 9000;
export const OFFER_TICKS = 600;
export const RECOVERY_TICKS = 35;
export const COMPLAINT_LIMIT = 3;
export const RENOVATION_GOAL = 115;
export const NEIGHBOURS = ['Left', 'Below', 'Right'];
export const STAGE_TICKS = RUN_TICKS / 3;
export const STAGES = ['Warm-up', 'Rush hour', 'Last chance'];

export const CONTRACTS = [
  { id: 'handover', name: 'Key Collection', brief: 'Finish a larger flat.', seed: 147, goal: 135 },
  { id: 'scarce', name: 'Track Maintenance', brief: 'Fewer trains after the opener.', seed: 237, scarce: true, goal: 100 },
  { id: 'short', name: 'Quick Bursts', brief: 'Cover sounds end sooner after the opener.', seed: 387, durationScale: 0.9, goal: 110 },
  { id: 'tiles', name: 'Tile Overhaul', brief: 'Finish the flat and complete at least four tile jobs.', seed: 473, tileJobs: 4 },
  { id: 'sensitive', name: 'Light Sleeper', brief: 'The downstairs neighbour reacts twice as strongly.', seed: 592, sensitive: true },
  { id: 'gaps', name: 'Quiet Estate', brief: 'Longer silences separate the cover sounds.', seed: 638, extraGap: 35 },
];

const PATTERNS = [
  ['train', 'bike'], ['train', 'thunder'], ['train', 'karaoke'],
  ['bike', 'train'], ['bike', 'dog'], ['bike', 'thunder'],
  ['thunder', 'train'], ['thunder', 'karaoke'], ['thunder', 'dog'],
  ['dog', 'train'], ['dog', 'karaoke'], ['dog', 'bike'],
  ['karaoke', 'dog'], ['karaoke', 'thunder'], ['karaoke', 'bike'],
];

export const JOBS = {
  hammer: { name: 'Hammer', icon: '🔨', points: 1, hits: [0], duration: 0, suspicion: 36 },
  triple: { name: 'Triple hammer', icon: '🔨', points: 5, hits: [0, 25, 90], duration: 90, suspicion: 30 },
  drill: { name: 'Drill', icon: '🛠️', points: 8, continuous: true, duration: 140, suspicion: 0.7 },
  tiles: { name: 'Hack wall tiles', icon: '🧱', points: 12, hits: [0, 65, 130, 200], duration: 200, suspicion: 32 },
};

export const SOUNDS = {
  train: { name: 'MRT', icon: '🚆', duration: 265, loudness: 4, color: '#74d9c0', share: ['MRT train', 'MRT trains'] },
  bike: { name: 'Bike', icon: '🏍️', duration: 120, loudness: 3, color: '#ffb777', share: ['motorbike', 'motorbikes'] },
  thunder: { name: 'Thunder', icon: '⚡', duration: 68, loudness: 5, color: '#c4aafa', share: ['thunderstorm', 'thunderstorms'] },
  dog: { name: 'Bark', icon: '🐕', duration: 50, loudness: 2, color: '#f6d478', share: ['dog bark', 'dog barks'] },
  karaoke: { name: 'Karaoke', icon: '🎤', duration: 80, loudness: 3, color: '#ffa6ca', share: ['karaoke high note', 'karaoke high notes'] },
};

function random(source) {
  source.seed = (Math.imul(1664525, source.seed) + 1013904223) >>> 0;
  return source.seed / 2 ** 32;
}

export function difficulty(tick) {
  const stage = Math.min(2, Math.floor(tick / STAGE_TICKS));
  const fraction = Math.min(1, tick / STAGE_TICKS - stage);
  const ramp = [0, 0.31, 0.65, 1];
  const progress = ramp[stage] + fraction * (ramp[stage + 1] - ramp[stage]);
  return {
    stage,
    durationScale: 1 - 0.37 * progress,
    minGap: 45 + 80 * progress,
    gapSpread: 85 + 85 * progress,
    heavyChance: 0.15 + 0.78 * progress,
  };
}

function schedule(seed, contract) {
  const source = { seed };
  const covers = [];
  let pending;
  let start = 220;
  while (start < RUN_TICKS) {
    const opening = covers.length === 0;
    let kind = 'train';
    if (!opening) {
      if (pending) {
        kind = pending;
        pending = null;
      } else {
        [kind, pending] = PATTERNS[Math.floor(random(source) * PATTERNS.length)];
      }
      if (kind === 'train' && contract?.scarce && random(source) < 0.55) kind = 'bike';
    }
    const settings = difficulty(start);
    const duration = opening ? 290
      : Math.round(SOUNDS[kind].duration * settings.durationScale * (contract?.durationScale ?? 1));
    const end = start + duration;
    covers.push({ kind, start, end });
    start = end + Math.round(settings.minGap + random(source) * settings.gapSpread) + (contract?.extraGap ?? 0);
  }
  return covers;
}

function refreshOffers(run, offeredAt = run.tick) {
  const { heavyChance } = difficulty(offeredAt);
  const ready = Math.max(offeredAt, run.readyAt);
  const window = run.covers.find(({ start, end }) =>
    end - Math.max(start, ready) > JOBS.triple.duration);
  const duration = window ? window.end - Math.max(window.start, ready) : 0;
  let second = 'triple';
  if (offeredAt > 0 && run.contract?.tileJobs && duration > JOBS.tiles.duration) {
    second = 'tiles';
  } else if (offeredAt > 0 && random(run) < heavyChance) {
    second = duration > JOBS.tiles.duration && random(run) < 0.65 ? 'tiles' : 'drill';
  }
  run.offers = ['hammer', second].map((kind) => ({
    kind,
    neighbour: Math.floor(random(run) * NEIGHBOURS.length),
  }));
  run.offerVersion++;
  run.offerUntil = offeredAt + OFFER_TICKS;
}

export function createRun(seed, contract = null) {
  const run = {
    seed: seed >>> 0, covers: schedule(seed ^ 0xa157ca, contract), contract,
    tick: 0, offerVersion: 0, readyAt: 0, active: null, reason: null,
    suspicion: [0, 0, 0], complaints: 0, points: 0, progress: 0, combo: 0,
    usedCovers: new Set(), longestStreak: 0, tileJobs: 0,
  };
  refreshOffers(run);
  return run;
}

export function coverAt(run, tick) {
  let low = 0;
  let high = run.covers.length - 1;
  while (low <= high) {
    const mid = (low + high) >>> 1;
    const cover = run.covers[mid];
    if (tick < cover.start) high = mid - 1;
    else if (tick >= cover.end) low = mid + 1;
    else return cover;
  }
}

export function hiddenAt(run, kind, start) {
  const job = JOBS[kind];
  if (!job.continuous) return job.hits.every((hit) => coverAt(run, start + hit));
  let tick = start;
  const end = start + job.duration;
  while (tick < end) {
    const cover = coverAt(run, tick);
    if (!cover) return false;
    tick = cover.end;
  }
  return true;
}

export function canStart(run, slot) {
  const offer = Number.isInteger(slot) ? run.offers[slot] : undefined;
  return Boolean(offer && !run.reason && !run.active && run.tick >= run.readyAt && run.tick + JOBS[offer.kind].duration < RUN_TICKS);
}

export function step(run, slot) {
  const events = [];
  if (run.reason) return events;

  if (canStart(run, slot)) {
    run.active = { ...run.offers[slot], start: run.tick, hidden: true };
    events.push({ type: 'start', kind: run.active.kind });
  }

  for (let i = 0; i < run.suspicion.length; i++) {
    run.suspicion[i] = Math.max(0, run.suspicion[i] - 0.048);
  }

  const cover = coverAt(run, run.tick);
  if (cover?.start === run.tick) events.push({ type: 'cover', kind: cover.kind, duration: cover.end - cover.start });

  if (run.active) {
    const { kind, start, neighbour } = run.active;
    const job = JOBS[kind];
    const age = run.tick - start;
    const impact = job.continuous ? age < job.duration : job.hits.includes(age);

    if (impact) {
      if (!job.continuous || age % 12 === 0 || cover !== coverAt(run, run.tick - 1)) {
        events.push({ type: 'impact', kind, hidden: Boolean(cover), neighbour });
      }
      if (cover) {
        run.usedCovers.add(cover);
      } else {
        run.active.hidden = false;
        run.combo = 0;
        run.suspicion[neighbour] += job.suspicion * (run.contract?.sensitive && neighbour === 1 ? 2 : 1);
        if (run.suspicion[neighbour] >= 100) {
          run.suspicion[neighbour] = 0;
          run.complaints++;
          events.push({ type: 'complaint', neighbour });
          if (run.complaints === COMPLAINT_LIMIT) run.reason = 'complaints';
        }
      }
    }

    if (age === job.duration && !run.reason) {
      const { hidden } = run.active;
      run.combo = hidden ? run.combo + 1 : 0;
      run.longestStreak = Math.max(run.longestStreak, run.combo);
      if (kind === 'tiles') run.tileJobs++;
      const bonus = Math.floor(job.points * Math.min(4, Math.max(0, run.combo - 1)) / 5);
      run.progress += job.points;
      run.points += job.points + bonus;
      events.push({ type: 'finish', hidden, points: job.points + bonus, bonus });
      run.active = null;
      run.readyAt = run.tick + RECOVERY_TICKS + 1;
      refreshOffers(run, run.tick + 1);
    }
  }

  run.tick++;
  if (!run.reason && run.tick === RUN_TICKS) {
    run.reason = 'time';
  } else if (!run.active && run.tick === run.offerUntil) {
    refreshOffers(run);
    events.push({ type: 'expired' });
  }
  return events;
}

export function renovationPercent(run) {
  return Math.min(100, Math.floor(100 * run.progress / (run.contract?.goal ?? RENOVATION_GOAL)));
}

export function shareText(run, link = '', challenge = '') {
  const sounds = Object.entries(SOUNDS).flatMap(([kind, sound]) => {
    const count = [...run.usedCovers].filter((cover) => cover.kind === kind).length;
    return count ? [`${count} ${sound.share[count === 1 ? 0 : 1]}`] : [];
  });
  const cover = sounds.length ? new Intl.ListFormat('en').format(sounds) : 'none';
  return `Renovated ${renovationPercent(run)}% of my flat${challenge ? ` · ${challenge}` : ''}. Score ${run.points}. Complaints: ${run.complaints}. Covers used: ${cover}. Sorry ah, just one more hole!${link ? `\n${link}` : ''}`;
}
