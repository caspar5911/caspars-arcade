import { HZ, ITEMS, TRIPS, WARNING, currentOffer, handWeight } from './engine.mjs';

const W = 360;
const H = 256;
const ink = '#203e35';

export function makeRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let effects = [];
  let trauma = 0;
  let lastTime = 0;
  let shownTilt = 0;
  const picked = { left: -Infinity, right: -Infinity };
  let arrived = -Infinity;

  function pop(now, start, duration) {
    const remaining = Math.max(0, 1 - (now - start) / duration);
    return -Math.sin(remaining * Math.PI * 2) * remaining ** 2;
  }

  function box(x, y, w, h, color, outline) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);
    }
  }

  function oval(x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function line(points, color, width) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  function text(label, x, y, size, color = ink) {
    ctx.fillStyle = color;
    ctx.font = '800 ' + size + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y);
  }

  function scenery(state, place, roadOffset, warning, gentle, wind) {
    box(-12, 0, W + 24, H, '#e8d7ad');
    box(-12, 50, W + 24, 6, '#c0a477');
    box(-12, 176, W + 24, 9, '#8caa8b');
    box(-12, 185, W + 24, H, '#b9c4a6');
    for (let x = -50; x < W + 50; x += 48) {
      line([[x + roadOffset, 245], [x + 14 + roadOffset, 245]], '#dee0b9', 3);
    }
    if (place === 'Car park') {
      for (const x of [22, 282]) {
        box(x, 58, 16, 128, '#cfb98e');
        box(x, 134, 16, 52, '#d09555');
      }
      box(39, 68, 77, 24, ink);
      text('BLOCK 118', 77, 81, 12, '#fff1ce');
      oval(70, 221, 62, 10, '#99a890');
      box(8, 174, 103, 30, '#528b77', ink);
      box(33, 154, 52, 22, '#9ec4aa', ink);
      oval(30, 207, 10, 10, ink);
      oval(87, 207, 10, 10, ink);
      line([[84, 173], [105, 148], [118, 148]], ink, 4);
      box(85, 180, 18, 6, '#e59968');
      const offer = state.phase === 'loading' && currentOffer(state);
      if (offer) {
        oval(101, 174, 13, 3, '#326352');
        text(ITEMS[offer].icon, 100, 165, 23);
      }
    } else if (place === 'Lift lobby') {
      box(108, 58, 144, 129, '#7e9a8a', ink);
      const gap = warning?.id === 'lift' ? (gentle ? 10 : Math.max(2, warning.remaining / 3)) : 3;
      box(115, 68, 65 - gap, 117, '#b9c6ad', ink);
      box(180 + gap, 68, 65 - gap, 117, '#b9c6ad', ink);
      if (gap > 4) box(180 - gap, 69, gap * 2, 115, '#527068');
      box(268, 108, 18, 31, ink);
      oval(277, 116, 3, 3, '#edb66d');
      oval(277, 130, 3, 3, '#c6dbb5');
    } else {
      for (const x of [23, 269]) {
        box(x, 65, 68, 119, '#739783', ink);
        box(x + 9, 75, 49, 34, '#b6c9ac', ink);
        oval(x + 53, 132, 4, 4, '#f9d494');
      }
      box(107, 70, 48, 23, ink);
      text('12–04', 131, 82, 11, '#fff1ce');
      box(312, 168, 31, 17, '#af6848');
      oval(323, 157, 13, 13, '#5b8556');
      oval(335, 155, 10, 12, '#73955a');
    }
    const approach = warning && !gentle ? WARNING - warning.remaining : 0;
    if (warning?.id === 'kerb') {
      const x = warning.direction < 0 ? 280 - approach : 35 + approach;
      box(x, 224, 45, 7, '#a37049', ink);
    }
    const gust = wind ?? (warning?.id === 'gust' ? warning : null);
    if (gust) {
      ctx.save();
      if (gust.direction > 0) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }
      const drift = wind && !gentle ? (state.distance - wind.tick) * 2.5 : 0;
      for (const y of [121, 139, 151]) {
        line([[315 - drift, y], [273 + y % 14 - drift, y], [265 - drift, y - 5]], '#fff2cb', 3);
      }
      ctx.restore();
    }
    if (warning?.id === 'scooter') {
      ctx.save();
      if (warning.direction > 0) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }
      const x = 290 - approach * 0.55;
      oval(x, 222, 5, 5, ink);
      oval(x + 33, 222, 5, 5, ink);
      line([[x, 215], [x + 28, 215], [x + 31, 195], [x + 23, 195]], '#a24835', 4);
      oval(x + 15, 181, 8, 8, '#d99062');
      line([[x + 15, 191], [x + 17, 205], [x + 24, 213]], ink, 5);
      line([[x + 15, 194], [x + 26, 197]], '#d99062', 4);
      ctx.restore();
    }
    if (warning?.id === 'auntie') {
      oval(286, 151, 12, 14, '#d69570');
      oval(284, 137, 11, 7, ink);
      box(274, 163, 25, 34, '#a65768');
      line([[279, 171], [265, 164], [261, 151]], '#d69570', 5);
      line([[280, 196], [279, 218]], ink, 5);
      line([[291, 196], [294, 218]], ink, 5);
    }
  }

  function person(state, time, gentle) {
    const walking = state.phase === 'walking';
    const relieved = state.reason === 'delivered';
    const left = handWeight(state.hands.left);
    const right = handWeight(state.hands.right);
    const aim = relieved ? 0 : walking ? state.tilt : Math.max(-1, Math.min(1, (right - left) / 10));
    shownTilt = gentle ? aim : shownTilt + (aim - shownTilt) * 0.23;
    const cycle = walking && !gentle ? state.elapsed * 0.25 : 0;
    const step = Math.sin(cycle) * 9;
    oval(180, 224, 44, 7, '#9fa98b');
    ctx.save();
    const relief = gentle ? 0 : pop(time * 1000, arrived, 420);
    ctx.translate(180, 196 + Math.abs(Math.sin(cycle)) * -3 - relief * 9);
    ctx.rotate(shownTilt * 0.36);
    ctx.scale(1 - relief * 0.08, 1 + relief * 0.08);
    line([[-8, -18], [-15 + step, 20]], ink, 10);
    line([[8, -18], [15 - step, 20]], ink, 10);
    for (const [side, direction, kg] of [['left', -1, left], ['right', 1, right]]) {
      const strain = Math.min(1, kg / 18);
      const x = direction * (relieved ? 48 : 35 + strain * 22);
      const y = relieved ? -62 : -24 + strain * 30;
      const elbow = relieved ? -34 : -35 + strain * 13;
      line([[direction * 17, -52], [direction * 32, elbow], [x, y]], '#bb724e', 8 - strain * 2);
      oval(x, y, 6, 6, '#e8aa77');
      const stack = state.hands[side];
      if (stack.length) {
        const bagW = stack.some(id => ITEMS[id].bulky) ? 45 : 39;
        const bounce = gentle ? 0 : pop(time * 1000, picked[side], 210);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1 + 0.17 * bounce, 1 - 0.17 * bounce);
        ctx.translate(-x, -y);
        line([[x - 9, y + 9], [x - 2, y - 2], [x + 4, y - 2], [x + 10, y + 9]], ink, 2);
        box(x - bagW / 2, y + 9, bagW, 24, side === 'left' ? '#fcce7f' : '#afcf9b', ink);
        stack.forEach((id, index) => {
          const row = Math.floor(index / 3);
          text(ITEMS[id].icon, x + (index % 3 - 1) * 12, y + 23 - row * 12, 14);
        });
        ctx.restore();
      }
    }
    box(-19, -59, 38, 41, '#e37f54', ink);
    box(-19, -30, 38, 6, '#ffb978');
    oval(0, -72, 21, 23, '#cd885b');
    oval(0, -74, 17, 19, '#f2bd88');
    oval(-2, -91, 23, 8, ink);
    oval(-14, -82, 5, 9, ink);
    const stress = walking ? Math.min(1, Math.abs(shownTilt) + (left + right) / 70) : 0;
    if (relieved) {
      line([[-11, -74], [-6, -77], [-2, -74]], ink, 2);
      line([[3, -74], [7, -77], [12, -74]], ink, 2);
      oval(1, -65, 9, 6, ink);
      box(-4, -69, 10, 3, '#fff1ce');
    } else {
      oval(-6, -74, 2 + stress * 1.5, 3 + stress * 2, ink);
      oval(7, -74, 2 + stress * 1.5, 3 + stress * 2, ink);
      line([[-11, -81], [-4, -81 + stress * 3]], ink, 2);
      line([[4, -81 + stress * 3], [12, -81]], ink, 2);
      if (stress > 0.53) oval(1, -65, 2 + stress * 3, 2 + stress * 4, ink);
      else line([[-3, -65], [1, -63], [6, -66]], ink, 2);
    }
    if (!gentle && Math.abs(shownTilt) > 0.64) {
      oval(24, -78 + Math.sin(time * 9) * 3, 3, 5, '#5ba7a8');
    }
    ctx.restore();
  }

  return {
    cue(event, now) {
      if (event.kind === 'pick') picked[event.side] = now;
      else if (event.kind === 'score') arrived = now;
      else if (event.kind === 'loss') {
        trauma = Math.min(1, trauma + (event.id === 'watermelon' ? 0.76 : 0.53));
        const neighbors = effects.filter(effect => effect.side === event.side && now - effect.start < 850).length;
        effects.push({ ...event, start: now, offset: neighbors * (event.side === 'left' ? -17 : 17) });
      } else if (event.impact) trauma = Math.min(1, trauma + 0.22);
    },
    draw(state, place, warning, now, gentle, wind) {
      const scale = Math.min(3, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(W * scale)) {
        canvas.width = Math.round(W * scale);
        canvas.height = Math.round(H * scale);
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const time = now / 1000;
      trauma = Math.max(0, trauma - (lastTime ? time - lastTime : 0) * 1.45);
      lastTime = time;
      const shake = gentle ? 0 : trauma * trauma;
      const offset = state.phase === 'walking' && !gentle ? -(state.distance * 1.25) % 48 : 0;
      ctx.save();
      ctx.translate(Math.sin(time * 61) * 8 * shake, Math.sin(time * 93) * 5 * shake);
      scenery(state, place, offset, warning, gentle, wind);
      person(state, time, gentle);
      effects = effects.filter(effect => now - effect.start < 850);
      for (const effect of effects) {
        const k = (now - effect.start) / 850;
        const x = (effect.side === 'left' ? 119 : 241) + effect.offset;
        const direction = effect.side === 'left' ? -1 : 1;
        const color = effect.id === 'watermelon' ? '#d45548' : effect.id === 'eggs' ? '#f4df9f' : '#d09b50';
        const travel = 1 - (1 - k) ** 2;
        ctx.globalAlpha = gentle ? 1 : 1 - k;
        oval(x, 229, gentle ? 11 : 10 + k * 20, 4, color);
        if (gentle) {
          text(ITEMS[effect.id].icon, x, 218, 19);
        } else if (effect.id === 'oranges') {
          for (const [index, roll] of [38, 58, 79].entries()) {
            ctx.save();
            ctx.translate(x + direction * roll * travel, 222 - Math.abs(Math.sin(k * 14 + index)) * (1 - k) * 10);
            ctx.rotate(direction * travel * (4 + index));
            text('🍊', 0, 0, 15);
            ctx.restore();
          }
        } else if (effect.id === 'bread') {
          const squash = Math.sin(Math.min(1, k * 2) * Math.PI / 2);
          ctx.save();
          ctx.translate(x + direction * 12 * travel, 222 + 6 * squash);
          ctx.scale(1 + squash * 0.55, 1 - squash * 0.65);
          text(ITEMS.bread.icon, 0, 0, 25);
          ctx.restore();
        } else {
          for (let i = 0; i < (effect.id === 'watermelon' ? 16 : 8); i++) {
            oval(x + Math.cos(i * 2.4) * travel * 45, 225 + Math.sin(i * 2.4) * travel * 20 - travel * 8, 2.5, 2, color);
          }
          if (effect.id === 'watermelon' || effect.id === 'eggs') {
            oval(x - 7, 225, 10 + 8 * travel, 3, color);
            oval(x + 13, 232, 6 + 5 * travel, 2, color);
            if (effect.id === 'eggs') oval(x + 2, 227, 6, 3, '#e6a530');
          }
          text(ITEMS[effect.id].icon, x + direction * 22 * travel, 224 - Math.sin(k * Math.PI) * 24, 21 * (1 - k * 0.45));
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    },
    reset() {
      trauma = 0;
      shownTilt = 0;
      effects = [];
      picked.left = picked.right = arrived = -Infinity;
    },
  };
}

export function locationFor(state) {
  if (state.phase === 'loading' || state.distance === 0) return 'Car park';
  const progress = state.distance / (TRIPS[state.trip].walkSeconds * HZ);
  if (progress < 0.56) return 'Car park';
  if (progress < 0.83) return 'Lift lobby';
  return 'Flat corridor';
}
