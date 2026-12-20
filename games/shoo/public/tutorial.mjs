import {
  canPrankUncle, CEILING, createPose, createReplay, drop, FLOOR, GRAVITY, obstacleAt, obstaclePose,
  PIGEON_X, PRESENT_RADIUS, SLIPPER_RADIUS, step, stepReplay, TICK,
} from './engine.mjs';
import { createRenderer } from './render.mjs';

const pose = createPose();
const belly = { kind: 'belly', caption: 'Heavy belly! DROP to fly lighter' };
// Even a present released at the ceiling reaches the floor within this many ticks.
const fallTicks = Math.ceil(Math.sqrt(2 * (FLOOR - CEILING) / GRAVITY) / TICK);

function nearbyHead(run) {
  const bird = run.distance + PIGEON_X;
  for (let i = run.gateIndex; i <= run.gateIndex + 1; i++) {
    const gate = obstacleAt(run.seed, i);
    if (gate.uncle && canPrankUncle(run, gate.uncle)) {
      return { kind: 'uncle', target: gate.uncle, targetX: gate.uncle.x, caption: 'Tap DROP to poop on Uncle!' };
    }
    if (gate.bottom?.kind !== 'aunty') continue;
    const body = obstaclePose(gate.bottom, run.time, pose);
    const head = body.parts[0];
    const left = gate.x + body.x + head.x;
    // Aunty moves vertically. Allow more than a full fall's horizontal travel even in Rush.
    if (left + head.w + PRESENT_RADIUS < bird || left > bird + 125) continue;
    const target = { x: left + head.w / 2, y: head.y + head.h / 2 };
    return { kind: 'aunty', target, targetX: gate.x, caption: 'Tap DROP to poop on Aunty!' };
  }
  return null;
}

function predictDrop(run, learned) {
  const index = learned.blocked || run.blobs.includes(learned.blocking) ? -1 :
    run.slippers.findIndex(shoe => shoe.arrives > run.time + TICK / 2);
  const head = learned.landed || run.blobs.includes(learned.landing) ? null : nearbyHead(run);
  if (index < 0 && !head) return null;

  // One no-flap branch for both lessons. Follow the new blob by identity, since
  // an earlier present can also score during this simulation.
  const trial = structuredClone(run);
  drop(trial);
  const blob = trial.blobs.at(-1);
  const shoe = trial.slippers[index];
  const limit = head ? fallTicks : Math.min(fallTicks, Math.round((shoe.arrives - run.time) / TICK));
  for (let i = 0; i < limit; i++) {
    step(trial);
    if (trial.phase !== 'playing') return null;
    if (trial.blobs.includes(blob)) continue;
    for (const hit of trial.pickups) {
      if (hit.x !== blob.x) continue;
      if (hit.type === 'splatBlock' && hit.y === blob.y && shoe && trial.time <= shoe.arrives + TICK / 2 &&
          Math.hypot(blob.x - shoe.x, blob.y - shoe.y) <= PRESENT_RADIUS + SLIPPER_RADIUS) {
        return { kind: 'slipper', target: run.slippers[index], caption: 'Tap DROP to splat the slipper!' };
      }
      if (head && hit.type === 'splat' && hit.target === head.kind && hit.targetX === head.targetX) return head;
    }
    return null;
  }
  return null;
}

export function dropLesson(run, learned, bellyTime, interactive = true) {
  if (run.phase !== 'playing' || run.time < 3 || run.weight < 1) return null;
  if (interactive && !(learned.blocked && learned.landed)) {
    const lesson = predictDrop(run, learned);
    if (lesson) return lesson;
  }
  return !learned.dropped && bellyTime < 4 ? belly : null;
}

export const DEMO = {
  seed: 9,
  taps: [0, 63, 126, 189, 252, 315, 378, 441, 533, 547, 628, 659, 686, 707, 773, 803, 837, 901],
  drops: [707, 855],
};

// Playback milliseconds map to real replay ticks. The warning starts before input 707.
// Hold the block in slow motion for 600 ms (25 ticks at 120 Hz ≈ 0.35×).
const scenes = [
  { start: 0, tick: 410, still: 540, caption: 'Eat → heavier' },
  { start: 3100, tick: 626, still: 698, caption: 'Slipper coming → DROP!' },
  { start: 4300, tick: 708, still: 723, caption: 'DROP → lighter' },
  { start: 4600, tick: 731, still: 731, caption: 'SPLAT! Blocked' },
  { start: 5200, tick: 756, still: 864, caption: 'DROP on Uncle' },
  { start: 8200, tick: 923, still: 928, caption: 'Hit Uncle +points' },
];
const end = { start: 9200, tick: 946 };

// This player owns its replay, clock and effects. No live input, audio or progress callbacks.
export function createDemo(canvas, caption, toggle) {
  let renderer, replay, frame, previous;
  let elapsed = 0;
  let paused = false;
  let reduced = false;
  let scene = 0;

  function paint() {
    const current = scenes[scene];
    const next = scenes[scene + 1] ?? end;
    const fraction = (elapsed - current.start) / (next.start - current.start);
    const tick = reduced ? current.still : current.tick + Math.floor((next.tick - current.tick) * fraction);
    if (!replay || tick < replay.tick) {
      replay = createReplay(DEMO.seed, DEMO.taps, DEMO.drops);
      renderer.clear();
    }
    const { run } = replay;
    while (replay.tick < tick && stepReplay(replay)) {
      for (const item of run.pickups) {
        // Leave the interception clear of crumb scores and close-call flashes.
        if (item.type === 'heist' || item.type === 'splatBlock' || item.type === 'splat') {
          renderer.emit(item.type, item.x, item.y, run.time, item);
        }
      }
    }
    renderer.draw(run, run.distance, run.y, run.time);
    const label = current.caption + ' · Belly ' + run.weight;
    if (caption.textContent !== label) caption.textContent = label;
  }

  function animate(now) {
    elapsed = (elapsed + now - (previous ?? now)) % end.start;
    previous = now;
    scene = scenes.findLastIndex(item => elapsed >= item.start);
    paint();
    frame = requestAnimationFrame(animate);
  }

  function refresh() {
    if (frame) cancelAnimationFrame(frame);
    frame = previous = undefined;
    const label = reduced ? 'Next frame' : paused ? 'Play' : 'Pause';
    toggle.textContent = label;
    toggle.setAttribute('aria-label', reduced ? 'Next tutorial frame' : label + ' tutorial');
    if (document.hidden || !canvas.clientWidth || !canvas.clientHeight) return;
    renderer ??= createRenderer(canvas, { highlightBlock: true });
    renderer.setReducedMotion(reduced);
    renderer.resize();
    paint();
    if (!reduced && !paused) frame = requestAnimationFrame(animate);
  }

  toggle.addEventListener('click', () => {
    if (reduced) scene = (scene + 1) % scenes.length;
    else paused = !paused;
    refresh();
  });
  // Closing How to play or starting a flight collapses the canvas to zero.
  new ResizeObserver(refresh).observe(canvas);
  document.addEventListener('visibilitychange', refresh);
  return {
    setReducedMotion(value) {
      if (reduced === value) return;
      reduced = value;
      elapsed = scenes[scene].start;
      refresh();
    },
    restart() {
      paused = false;
      scene = elapsed = 0;
      refresh();
    },
  };
}
