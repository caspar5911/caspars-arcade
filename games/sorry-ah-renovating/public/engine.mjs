export const STEP_MS = 10;
export const RUN_TICKS = 9000;
export const OFFER_TICKS = 600;
export const RECOVERY_TICKS = 35;
export const COMPLAINT_LIMIT = 3;
export const RENOVATION_GOAL = 100;
export const NEIGHBOURS = ['Left', 'Below', 'Right'];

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
  const progress = Math.min(1, tick / RUN_TICKS);
  return {
    durationScale: 1 - 0.37 * progress,
    minGap: 45 + 80 * progress,
    gapSpread: 85 + 85 * progress,
    heavyChance: 0.15 + 0.78 * progress,
  };
}

function schedule(seed) {
  const source = { seed };
  const covers = [];
  const kinds = Object.keys(SOUNDS);
  let start = 220;
  while (start < RUN_TICKS) {
    const kind = covers.length === 0 ? 'train' : kinds[Math.floor(random(source) * kinds.length)];
    const settings = difficulty(start);
    const end = start + Math.round(SOUNDS[kind].duration * settings.durationScale);
    covers.push({ kind, start, end });
    start = end + Math.round(settings.minGap + random(source) * settings.gapSpread);
  }
  return covers;
}

function refreshOffers(run, offeredAt = run.tick) {
  const { heavyChance } = difficulty(offeredAt);
  const first = random(run) < heavyChance * 0.65 ? 'triple' : 'hammer';
  const heavy = random(run) < heavyChance;
  let second = first === 'hammer' ? 'triple' : 'hammer';
  if (heavy) second = random(run) < 0.6 ? 'drill' : 'tiles';
  run.offers = [first, second].map((kind) => ({
    kind,
    neighbour: Math.floor(random(run) * NEIGHBOURS.length),
  }));
  run.offerVersion++;
  run.offerUntil = offeredAt + OFFER_TICKS;
}

export function createRun(seed) {
  const run = {
    seed: seed >>> 0, covers: schedule(seed ^ 0xa157ca),
    tick: 0, offerVersion: 0, readyAt: 0, active: null, reason: null,
    suspicion: [0, 0, 0], complaints: 0, points: 0, progress: 0, combo: 0,
    usedCovers: new Set(),
  };
  refreshOffers(run);
  return run;
}

export function coverAt(run, tick) {
  return run.covers.find(({ start, end }) => start <= tick && tick < end);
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
    run.suspicion[i] = Math.max(0, run.suspicion[i] - 0.03);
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
        run.suspicion[neighbour] += job.suspicion;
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
      const bonus = Math.min(5, Math.max(0, run.combo - 1));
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
  return Math.min(100, Math.floor(100 * run.progress / RENOVATION_GOAL));
}

export function shareText(run) {
  const sounds = Object.entries(SOUNDS).flatMap(([kind, sound]) => {
    const count = [...run.usedCovers].filter((cover) => cover.kind === kind).length;
    return count ? [`${count} ${sound.share[count === 1 ? 0 : 1]}`] : [];
  });
  const cover = new Intl.ListFormat('en').format(sounds) || 'my own steam';
  return `Renovated ${renovationPercent(run)}% of my flat under ${cover}. Score ${run.points}. Complaints: ${run.complaints}. Sorry ah, just one more hole!`;
}
