import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canStart, coverAt, createRun, hiddenAt, JOBS, RENOVATION_GOAL, RUN_TICKS, step,
} from '../games/sorry-ah-renovating/public/engine.mjs';

const SEEDS = 1000;

function experienced(seed, hammerOnly) {
  const run = createRun(seed);
  let waiting = 0;
  let longestWait = 0;
  let longestOpportunityGap = 0;
  let lastOpportunity = 0;
  while (!run.reason) {
    let slot;
    if (!run.active && run.tick >= run.readyAt) {
      if (canStart(run, 0) && coverAt(run, run.tick)) {
        longestOpportunityGap = Math.max(longestOpportunityGap, run.tick - lastOpportunity);
        lastOpportunity = run.tick;
        slot = 0;
        if (!hammerOnly && canStart(run, 1) && hiddenAt(run, run.offers[1].kind, run.tick)) slot = 1;
      }
      if (slot === undefined) {
        longestWait = Math.max(longestWait, ++waiting);
      }
    }
    if (slot !== undefined) waiting = 0;
    step(run, slot);
  }
  assert.equal(run.reason, 'time');
  assert.equal(run.complaints, 0);
  longestOpportunityGap = Math.max(longestOpportunityGap, RUN_TICKS - lastOpportunity);
  return { points: run.points, longestWait, longestOpportunityGap };
}

function firstAttempt(seed) {
  const run = createRun(seed);
  // Separate reproducible response noise from the generated game. Try once per sound,
  // sometimes miss a window, and sometimes choose the bigger job on a short sound.
  let decisions = (seed ^ 0xb21842) >>> 0;
  const random = () => {
    decisions ^= decisions << 13;
    decisions ^= decisions >>> 17;
    decisions ^= decisions << 5;
    return (decisions >>> 0) / 2 ** 32;
  };
  let planned;
  let firstHidden;
  let jobs = 0;
  while (!run.reason) {
    const current = coverAt(run, run.tick);
    if (current?.start === run.tick) {
      const opening = jobs === 0;
      planned = opening || random() < 0.93 ? {
        when: run.tick + Math.floor(opening ? 15 + random() * 285 : 8 + random() * 58),
        bigger: !opening && random() < 0.44,
      } : null;
    }
    let slot;
    if (planned?.when === run.tick) {
      const choice = Number(planned.bigger);
      if (canStart(run, choice)) {
        slot = choice;
        jobs++;
      }
    }
    for (const event of step(run, slot)) {
      if (event.type === 'finish') firstHidden ??= event.hidden;
    }
  }
  return { firstHidden, jobs, survived: run.reason === 'time', completed: run.progress >= RENOVATION_GOAL };
}

function median(values) {
  values.sort((a, b) => a - b);
  return (values[SEEDS / 2 - 1] + values[SEEDS / 2]) / 2;
}

test('mixed jobs beat hammer-only scoring and concealed work stays available across 1000 seeds', (t) => {
  const hammers = [];
  const mixed = [];
  let longestWait = 0;
  let longestOpportunityGap = 0;
  for (let i = 0; i < SEEDS; i++) {
    const seed = Math.imul(i + 1, 0x9e3779b9) >>> 0;
    const hammer = experienced(seed, true);
    const varied = experienced(seed, false);
    hammers.push(hammer.points);
    mixed.push(varied.points);
    longestWait = Math.max(longestWait, hammer.longestWait, varied.longestWait);
    longestOpportunityGap = Math.max(longestOpportunityGap, hammer.longestOpportunityGap, varied.longestOpportunityGap);
  }
  const hammerMedian = median(hammers);
  const mixedMedian = median(mixed);
  t.diagnostic(`Median hammer ${hammerMedian}, mixed ${mixedMedian}. Maximum ready wait ${longestWait / 100}s, maximum start-opportunity gap ${longestOpportunityGap / 100}s.`);
  assert.ok(mixedMedian >= hammerMedian * 1.3);
  assert.ok(longestWait <= 400);
  assert.ok(longestOpportunityGap <= 500);
});

test('scripted first attempts test opening forgiveness, survival and completion across 1000 seeds', (t) => {
  let hidden = 0;
  let survived = 0;
  let completed = 0;
  for (let i = 0; i < SEEDS; i++) {
    const result = firstAttempt(Math.imul(i + 1, 0x9e3779b9) >>> 0);
    assert.ok(result.jobs > 0);
    hidden += Number(result.firstHidden === true);
    survived += Number(result.survived);
    completed += Number(result.completed);
  }
  t.diagnostic(`Opening hidden ${hidden}/${SEEDS}. Survived ${survived}/${SEEDS}. Completed ${completed}/${SEEDS}.`);
  assert.ok(hidden >= SEEDS * 0.9);
  assert.ok(survived >= SEEDS * 0.55 && survived <= SEEDS * 0.75);
  assert.ok(completed >= SEEDS * 0.2 && completed <= SEEDS * 0.4);
});
