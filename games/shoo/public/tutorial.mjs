import { createReplay, stepReplay, TICK } from './engine.mjs';
import { createRenderer } from './render.mjs';

// One short flight at the game's own speed. Tap, steal, dodge, and nothing else.
export const LESSON = {
  seed: 511,
  taps: [12, 78, 144, 204, 270, 330, 396, 474, 540, 606, 672, 726, 790, 850, 910, 970, 1036, 1096, 1150, 1210],
  scenes: [
    { tick: 130, still: 300, caption: 'Tap to fly up' },
    { tick: 570, still: 672, caption: 'Swoop low to steal food' },
    { tick: 760, still: 900, caption: 'Dodge the slippers!' },
  ],
  end: 1200,
};
const FINGER_DOWN = 16; // (ticks a tap shows)

const START = LESSON.scenes[0].tick;
const LENGTH = (LESSON.end - START) * TICK * 1000; // (ms)

// This player owns its replay, clock and effects. No live input, audio or progress callbacks.
// The finger shows every tap.
export function createDemo(canvas, caption, toggle, finger) {
  const { seed, taps, scenes } = LESSON;
  let renderer, replay, frame, previous;
  let elapsed = 0;
  let paused = false;
  let reduced = false;
  let scene = 0;

  function paint() {
    const { still, caption: label } = scenes[scene];
    const tick = reduced ? still : START + Math.floor(elapsed / 1000 / TICK);
    if (!replay || tick < replay.tick) {
      replay = createReplay(seed, taps);
      renderer.clear();
    }
    const { run } = replay;
    while (replay.tick < tick && stepReplay(replay)) {
      for (const item of run.pickups) {
        // Keep the focus on stealing and getting away.
        if (item.type === 'heist' || item.type === 'escape') {
          renderer.emit(item.type, item.x, item.y, run.time, item.type === 'escape' ? undefined : item);
        }
      }
    }
    renderer.draw(run, run.distance, run.y, run.time);
    const down = String(reduced ? scene === 0 : taps.some(tap => replay.tick >= tap && replay.tick < tap + FINGER_DOWN));
    if (finger.dataset.down !== down) finger.dataset.down = down;
    if (caption.textContent !== label) caption.textContent = label;
  }

  function animate(now) {
    elapsed = (elapsed + now - (previous ?? now)) % LENGTH;
    previous = now;
    scene = scenes.findLastIndex(item => elapsed >= (item.tick - START) * TICK * 1000);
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
      elapsed = (scenes[scene].tick - START) * TICK * 1000;
      refresh();
    },
  };
}
