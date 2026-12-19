import { FPS, WIDTH } from './engine.mjs';

export const THUMB_WIDTH = 44;
const STEP_MS = 1000 / FPS;
const TRACK_SPEED = 26 / FPS;

export function pointerPosition(clientX, { left, width }) {
  const usable = Math.max(1, width - THUMB_WIDTH);
  return WIDTH * Math.max(0, Math.min(1, (clientX - left - THUMB_WIDTH / 2) / usable));
}

// Resolve input against simulation tick boundaries, even if one render catches up
// several ticks. Pausing discards the old timeline and any unapplied input.
export function createCameraClock() {
  let origin;
  let tick;
  const pending = [];
  return {
    reset(now) {
      origin = now;
      tick = 0;
      pending.length = 0;
    },
    queue(time, input) {
      pending.push({ time: Math.max(time, pending.at(-1)?.time ?? origin), input });
    },
    advance(now, applyInput, step) {
      while (origin + (tick + 1) * STEP_MS <= now) {
        const boundary = origin + ++tick * STEP_MS;
        let used = 0;
        while (used < pending.length && pending[used].time <= boundary) {
          applyInput(pending[used++].input);
        }
        if (used) pending.splice(0, used);
        if (step() === false) return;
      }
    },
  };
}

export function createShutterInput() {
  const keys = new Set();
  let target = 0;
  return {
    clear(shutter) {
      keys.clear();
      target = shutter;
    },
    apply(input, shutter) {
      if (input.type === 'position') target = Math.max(shutter, input.x);
      if (input.type === 'cancel') target = shutter;
      if (input.type === 'down') {
        if (!keys.size) target = shutter;
        keys.add(input.key);
      }
      if (input.type === 'up' && keys.delete(input.key) && !keys.size) target = shutter;
      if (input.type === 'release-keys' && keys.size) {
        keys.clear();
        target = shutter;
      }
    },
    next(shutter) {
      if (keys.has('End')) {
        target = shutter;
        return WIDTH;
      }
      if (keys.size) target = Math.min(WIDTH, target + TRACK_SPEED);
      return target;
    },
  };
}
