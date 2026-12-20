import { canPrankUncle, createPose, createReplay, obstacleAt, obstaclePose, PIGEON_X, stepReplay } from './engine.mjs';
import { createRenderer, slipperThreat } from './render.mjs';

const pose = createPose();
const belly = { kind: 'belly', caption: 'Heavy belly? DROP to fly lighter' };

// Show the approaching target before the short window directly underneath the bird.
// Time-sensitive cues borrow the caption slot from the four-second belly lesson.
export function dropLesson(run, { dropped, blocked, landed }, bellyTime) {
  if (run.phase !== 'playing' || run.time < 3 || run.weight < 1) return null;
  if (!blocked) {
    for (const shoe of run.slippers) {
      const threat = slipperThreat(shoe, run.time);
      if (threat) return { kind: 'slipper', y: threat.y, caption: 'DROP to block the slipper!' };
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
          return { kind: 'uncle', ...uncle, ready, caption: 'DROP on Uncle for points!' };
        }
      }
      if (gate.bottom?.kind !== 'aunty') continue;
      const body = obstaclePose(gate.bottom, run.time, pose);
      const head = body.parts[0];
      const x = gate.x + body.x + head.x + head.w / 2;
      if (x >= bird - head.w / 2 && x <= bird + 125 && run.y < head.y) {
        return { kind: 'aunty', x, y: head.y + head.h / 2, ready: x - bird <= head.w / 2 + 25,
          caption: 'DROP on Aunty for points!' };
      }
    }
  }
  return !dropped && bellyTime < 4 ? belly : null;
}

export const DEMO = {
  seed: 9,
  taps: [63, 126, 189, 252, 315, 378, 441, 533, 547, 629, 659, 681, 707, 773, 803, 837, 901],
  drops: [707, 855],
};

// Playback milliseconds map to real replay ticks. The warning starts before input 707.
// Hold the block in slow motion for 600 ms (25 ticks at 120 Hz ≈ 0.35×).
const scenes = [
  { start: 0, tick: 410, still: 540, caption: 'Eat → heavier' },
  { start: 3100, tick: 629, still: 698, caption: 'Slipper coming → DROP!' },
  { start: 4300, tick: 708, still: 723, caption: 'DROP → lighter' },
  { start: 4600, tick: 733, still: 733, caption: 'SPLAT! Blocked' },
  { start: 5200, tick: 758, still: 864, caption: 'DROP on Uncle' },
  { start: 8200, tick: 922, still: 928, caption: 'Hit Uncle +points' },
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
