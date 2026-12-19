import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HZ, createRun, currentOffer, handWeight, step, warningFor,
} from '../games/one-trip-only/public/engine.mjs';

const SEEDS = 256;

function median(values) {
  const sorted = [...values].sort((left, right) => left - right);
  return (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2;
}

function simulate(seed, { limits, steering, novice = false }) {
  let state = createRun(seed);
  let lean = 0;
  let doors = 0;
  let losses = 0;
  let ticks = 0;
  while (state.phase !== 'results' && ticks < 90 * HZ) {
    let action;
    if (state.phase === 'loading') {
      lean = 0;
      if (currentOffer(state)) {
        const { left, right } = state.hands;
        action = state.cursor >= (limits?.[state.trip] ?? Infinity)
          ? 'skip' : handWeight(left) <= handWeight(right) ? 'left' : 'right';
      }
    } else if (state.phase === 'walking') {
      const warning = warningFor(state);
      // A new player checks the meter intermittently and reacts to the lift
      // warning at different points in its lead-up. The same profile replays.
      const dashAt = 10 + (seed * 13 + state.trip * 17) % 36;
      if (warning?.id === 'lift' && (novice ? warning.remaining === dashAt : warning.ready)) action = 'dash';
      if (steering && (!novice || state.elapsed % 9 === 0)) {
        const deadZone = novice ? 0.29 : 0.11;
        lean = Math.abs(state.tilt) > deadZone ? -Math.sign(state.tilt) : 0;
      }
    }
    const next = step(state, { action, lean });
    if (state.phase === 'walking' && next.reason === 'delivered') doors++;
    losses += next.cues.filter(cue => cue.kind === 'loss').length;
    state = next;
    ticks++;
  }
  assert.equal(state.phase, 'results', `Seed ${seed} exceeded 90 seconds`);
  return { doors, losses, score: state.score, seconds: ticks / HZ };
}

function measure(profile) {
  const runs = Array.from({ length: SEEDS }, (_, index) => simulate(index + 1, profile));
  const completed = runs.filter(run => run.doors === 3);
  return {
    first: runs.filter(run => run.doors >= 1).length,
    completed: completed.length,
    medianScore: median(runs.map(run => run.score)),
    medianLosses: completed.length ? median(completed.map(run => run.losses)) : null,
    typicalLosses: completed.filter(run => run.losses >= 1 && run.losses <= 4).length,
    medianSeconds: completed.length ? median(completed.map(run => run.seconds)) : null,
  };
}

test('steering rewards identical full loads and cautious loads reduce losses', context => {
  const unsteered = measure({ steering: false });
  const corrective = measure({ steering: true });
  const cautious = measure({ steering: true, limits: [6, 6, 6] });
  context.diagnostic(JSON.stringify({ seeds: SEEDS, unsteered, corrective, cautious }));
  assert.ok(unsteered.completed / SEEDS < 0.40);
  assert.ok(corrective.medianScore >= unsteered.medianScore * 1.25);
  assert.ok(corrective.typicalLosses > corrective.completed / 2);
  assert.ok(cautious.completed >= corrective.completed);
  assert.ok(cautious.medianLosses < corrective.medianLosses);
});

test('delayed steering and imperfect DASH timing give a forgiving first door and a harder finish', context => {
  const novice = measure({ steering: true, novice: true, limits: [8, 9, 10] });
  const noviceFull = measure({ steering: true, novice: true });
  context.diagnostic(JSON.stringify({ seeds: SEEDS, novice, noviceFull }));
  assert.ok(novice.first / SEEDS >= 0.8 && novice.first / SEEDS <= 0.9);
  assert.ok(novice.completed / SEEDS >= 0.4 && novice.completed / SEEDS <= 0.6);
  assert.ok(novice.typicalLosses > novice.completed / 2);
  assert.ok(novice.medianSeconds >= 60 && novice.medianSeconds <= 90);
  assert.ok(novice.completed > noviceFull.completed);
});
