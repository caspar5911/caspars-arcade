import { createReplay, stepReplay, TICK, TRAY_RETURN_POINTS } from './engine.mjs';
import { createRenderer } from './render.mjs';

export const DEMO = {
  seed: 9,
  taps: [0, 63, 126, 189, 252, 315, 378, 441, 533, 547, 628, 659, 686, 707, 773, 803, 837, 875, 964, 984],
};

// The simple lesson: one short flight at the game's own speed. Tap, steal, dodge, and nothing else.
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

// Playback milliseconds map to real replay ticks, with captioned stills for reduced motion.
const oldScenes = [
  { start: 0, tick: 460, still: 535, caption: 'Eat → heavier' },
  { start: 3300, tick: 955, still: 1001, caption: 'Skim the tray stand' },
  { start: 4600, tick: 1004, still: 1020, caption: `RETURNED! +${TRAY_RETURN_POINTS}` },
];
const oldEnd = { start: 6000, tick: 1029 };

// This player owns its replay, clock and effects. No live input, audio or progress callbacks.
// With `finger` it plays the simple lesson and the finger shows every tap.
export function createDemo(canvas, caption, toggle, finger = null) {
  const flight = finger ? LESSON : DEMO;
  const at = tick => (tick - LESSON.scenes[0].tick) * TICK * 1000;
  const scenes = finger ? LESSON.scenes.map(item => ({ ...item, start: at(item.tick) })) : oldScenes;
  const end = finger ? { start: at(LESSON.end), tick: LESSON.end } : oldEnd;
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
      replay = createReplay(flight.seed, flight.taps);
      renderer.clear();
    }
    const { run } = replay;
    while (replay.tick < tick && stepReplay(replay)) {
      for (const item of run.pickups) {
        // Keep the focus on eating and the tray return.
        if (item.type === 'heist' || item.type === (finger ? 'escape' : 'trayReturn')) {
          renderer.emit(item.type, item.x, item.y, run.time, item.type === 'escape' ? undefined : item);
        }
      }
    }
    renderer.draw(run, run.distance, run.y, run.time);
    if (finger) {
      const down = String(reduced ? scene === 0 : flight.taps.some(tap => replay.tick >= tap && replay.tick < tap + FINGER_DOWN));
      if (finger.dataset.down !== down) finger.dataset.down = down;
    }
    const label = current.caption + (finger ? '' : ' · Belly ' + run.weight);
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
