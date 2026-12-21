import { createReplay, stepReplay, TRAY_RETURN_POINTS } from './engine.mjs';
import { createRenderer } from './render.mjs';

export const DEMO = {
  seed: 9,
  taps: [0, 63, 126, 189, 252, 315, 378, 441, 533, 547, 628, 659, 686, 707, 773, 803, 837, 875, 964, 984],
};

// Playback milliseconds map to real replay ticks, with captioned stills for reduced motion.
const scenes = [
  { start: 0, tick: 460, still: 535, caption: 'Eat → heavier' },
  { start: 3300, tick: 955, still: 1001, caption: 'Skim the tray stand' },
  { start: 4600, tick: 1004, still: 1020, caption: `RETURNED! +${TRAY_RETURN_POINTS}` },
];
const end = { start: 6000, tick: 1029 };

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
      replay = createReplay(DEMO.seed, DEMO.taps);
      renderer.clear();
    }
    const { run } = replay;
    while (replay.tick < tick && stepReplay(replay)) {
      for (const item of run.pickups) {
        // Keep the focus on eating and the tray return.
        if (item.type === 'heist' || item.type === 'trayReturn') {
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
      replay = undefined;
      elapsed = scenes[scene].start;
      refresh();
    },
  };
}
