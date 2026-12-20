import { canPrankUncle, createPose, createReplay, obstacleAt, obstaclePose, PIGEON_X, stepReplay } from './engine.mjs';
import { createRenderer, slipperThreat } from './render.mjs';

const pose = createPose();
const belly = { kind: 'belly', caption: 'Heavy belly! DROP to fly lighter' };

// Show the approaching target before the short window directly underneath the bird.
// Time-sensitive cues borrow the caption slot from the four-second belly lesson.
export function dropLesson(run, { dropped, blocked, landed }, bellyTime) {
  if (run.phase !== 'playing' || run.time < 3 || run.weight < 1) return null;
  if (!blocked) {
    for (const shoe of run.slippers) {
      const threat = slipperThreat(shoe, run.time);
      if (threat) return { kind: 'slipper', y: threat.y, caption: 'DROP now: a present splats the slipper!' };
    }
  }
  // The first plate is right beside Uncle. Introduce DROP before teaching aim.
  if (!dropped && bellyTime < .75) return belly;
  if (!landed) {
    const bird = run.distance + PIGEON_X;
    for (let i = run.gateIndex; i <= run.gateIndex + 1; i++) {
      const gate = obstacleAt(run.seed, i);
      const uncle = gate.uncle;
      if (uncle && uncle.x >= bird - 18 && uncle.x <= bird + 125 && run.y < uncle.y) {
        const ready = canPrankUncle(run, uncle);
        if (ready || uncle.x >= bird) {
          return { kind: 'uncle', ...uncle, ready, caption: 'DROP on Uncle for bonus points!' };
        }
      }
      if (gate.bottom?.kind !== 'aunty') continue;
      const body = obstaclePose(gate.bottom, run.time, pose);
      const head = body.parts[0];
      const x = gate.x + body.x + head.x + head.w / 2;
      if (x >= bird - head.w / 2 && x <= bird + 125 && run.y < head.y) {
        return { kind: 'aunty', x, y: head.y + head.h / 2, ready: x - bird <= head.w / 2 + 25,
          caption: 'DROP on Aunty for bonus points!' };
      }
    }
  }
  return !dropped && bellyTime < 4 ? belly : null;
}

export const DEMO = {
  seed: 6,
  taps: [63, 126, 189, 252, 315, 378, 441, 534, 578, 647, 704, 730, 780, 825, 875, 938],
  drops: [745, 880],
};

// Map playback milliseconds to engine ticks. Skip the opening and slow down the two hits.
const scenes = [
  { start: 0, tick: 410, still: 540, caption: 'Eat → heavier' },
  { start: 2600, tick: 704, still: 749, caption: 'DROP → lighter' },
  { start: 4600, tick: 755, still: 762, caption: 'Splat slippers' },
  { start: 6600, tick: 865, still: 948, caption: 'Hit Uncle +points' },
];
const end = { start: 9200, tick: 966 };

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
      for (const item of run.pickups) renderer.emit(item.type, item.x, item.y, run.time, item);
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
    renderer ??= createRenderer(canvas);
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
