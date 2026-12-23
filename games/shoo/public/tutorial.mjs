import { createReplay, PIGEON_X, SLIPPER_ORIGIN_Y, step, stepReplay, TICK, WIDTH } from './engine.mjs';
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
// One flight up to the throw, then twice from there: staying in the hit zone, and getting out of it (being tried).
const THROWN = [18, 84, 144, 210, 276, 342, 408, 480, 546, 612, 678, 744];
export const HIT = [...THROWN, 798, 852, 900];
export const AWAY = [...THROWN, 774, 816, 876, 966];
export const SLIPPER_LESSON = {
  seed: 21,
  taps: AWAY,
  scenes: [
    { tick: 300, still: 300, caption: 'Tap to fly up' },
    { tick: 560, still: 680, caption: 'Swoop low to steal food' },
    { tick: 706, still: 771, speed: .4, spot: true, caption: 'Uncle throws a slipper!' },
    { tick: 780, still: 850, speed: .4, taps: HIT, caption: 'Red = it lands here' },
    { tick: 906, still: 930, speed: .8, taps: HIT, to: 1000, caption: 'Too slow. You’re hit!' },
    { tick: 776, still: 860, speed: .4, caption: 'Again: get out of the red!' },
    { tick: 906, still: 925, speed: .7, caption: 'Safe!' },
  ],
  end: 970,
};
const FINGER_DOWN = 16; // (ticks a tap shows)

// This player owns its replay, clock and effects. No live input, audio or progress callbacks.
// The finger shows every tap.
export function createDemo(canvas, caption, toggle, finger, spot = null) {
  const { seed, taps: flight, scenes, end } = spot ? SLIPPER_LESSON : LESSON;
  const starts = [0]; // (ms; the last one is where it begins again)
  scenes.forEach(({ tick, speed = 1, to }, i) => starts.push(starts[i] + ((to ?? scenes[i + 1]?.tick ?? end) - tick) * TICK * 1000 / speed));
  let renderer, replay, frame, previous;
  let elapsed = 0;
  let paused = false;
  let reduced = false;
  let scene = 0;

  function paint() {
    const { still, speed = 1, caption: label, taps = flight } = scenes[scene];
    const tick = reduced ? still : scenes[scene].tick + Math.floor((elapsed - starts[scene]) / 1000 / TICK * speed);
    if (!replay || tick < replay.tick || replay.taps !== taps) {
      replay = createReplay(seed, taps);
      renderer.clear();
    }
    const { run } = replay;
    while (replay.tick < tick) {
      const flying = run.phase === 'playing';
      if (!stepReplay(replay)) { // (after a crash the pigeon still falls)
        step(run);
        replay.tick++;
      } else if (flying && run.phase === 'dead') renderer.emit('slipper', run.distance + PIGEON_X, run.y, run.time);
      for (const item of run.pickups) {
        // Keep the focus on stealing and getting away.
        if (item.type === 'heist' || item.type === 'escape') {
          renderer.emit(item.type, item.x, item.y, run.time, item.type === 'escape' ? undefined : item);
        }
      }
    }
    renderer.draw(run, run.distance, run.y, run.time + run.deadFor);
    const down = String(reduced ? scene === 0 : taps.some(tap => replay.tick >= tap && replay.tick < tap + FINGER_DOWN));
    if (finger.dataset.down !== down) finger.dataset.down = down;
    if (spot) { // (a ring around Uncle)
      spot.hidden = !scenes[scene].spot || !run.thrower;
      if (!spot.hidden) {
        spot.style.left = `${(run.thrower.x - run.distance - 10) / WIDTH * 100}%`;
        spot.style.top = `${(SLIPPER_ORIGIN_Y - 2 - 109) / 510 * 100}%`; // (the video shows the world's 109 to 619)
      }
    }
    if (caption.textContent !== label) caption.textContent = label;
  }

  function animate(now) {
    elapsed = (elapsed + now - (previous ?? now)) % starts.at(-1);
    previous = now;
    scene = scenes.findLastIndex((_, i) => elapsed >= starts[i]);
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
    if (!renderer) {
      renderer = createRenderer(canvas);
      if (spot) renderer.showZones();
    }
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
      elapsed = starts[scene];
      refresh();
    },
  };
}
