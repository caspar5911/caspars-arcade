// 🐦 What a stage draws on top of an ordinary flight: the golden hoop, the friend waiting at the finish, who is after you,
// and your flock when you've made it. Only pictures: the rules are in stages.mjs.
import { FLOOR, PIGEON_X } from './engine.mjs';
import { crowAt, drawLook } from './render.mjs';
import { INK, oval, star, stroke, words } from './scenekit.mjs';
import { HOOP_REACH, isBoss, PLACES, placeOf, STAGES_A_PLACE } from './stages.mjs';

const COLOURS = ['white', 'brown', 'pandan', 'bandung', 'tehtarik', 'sky', 'watermelon', 'midnight', 'koi'];
const HATS = [['flower', 'straw'], ['bucket', 'pandanroll'], ['redcap', 'tissue'], ['straw', 'paperboat'], ['icegem', 'bunny'],
  ['redcap', 'bucket'], ['strawberry', 'orchid'], ['friedegg', 'frog'], ['bucket', 'icekachang'], ['merlion', 'chef']];

export const friendName = n => PLACES[placeOf(n)]?.friends[(n - 1) % STAGES_A_PLACE] ?? '';
/** Every stage's friend looks the same each time, and like nobody next to them. */
export function friendLook(n, golden = false) {
  const i = n - 1, place = placeOf(n);
  return { colour: golden ? 'gold' : COLOURS[(i * 5 + place * 3) % COLOURS.length], bird: 'default', buddy: 'default', face: 'default', trail: 'default',
    hat: isBoss(n) ? 'racingcrown' : i % 3 === 1 ? HATS[place][i % 2] : 'default', neck: i % 4 === 2 ? ['bowtie', 'scarf', 'bandana'][i % 3] : 'default' };
}

const sprites = new Map();
/** A friend as a little picture, wings up or down: a sky full of them has to be quick to draw. */
function sprite(n, golden, beat) {
  const key = `${n},${golden},${beat}`;
  let canvas = sprites.get(key);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    drawLook(canvas.getContext('2d'), friendLook(n, golden), 50, 56, 1.35, beat ? .1 : .3);
    if (sprites.size > 460) sprites.clear();
    sprites.set(key, canvas);
  }
  return canvas;
}
export function drawFriend(ctx, n, golden, x, y, size, time) {
  ctx.drawImage(sprite(n, golden, time === null ? 0 : Math.floor(time * 7 + n * .37) % 2), x - size / 2, y - size * .55, size, size);
}

function hoop(ctx, { x, y }, time, got, reduced, front) {
  const swing = reduced ? 0 : Math.sin(time * 2.4) * .12;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, got ? 1.12 : 1);
  ctx.beginPath();
  ctx.ellipse(0, 0, 13 + 2 * swing, HOOP_REACH + 9, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.5);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 11;
  ctx.stroke();
  ctx.strokeStyle = got ? '#fff3b8' : '#ffc02e';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = '#fff6c9';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  if (front || reduced) return;
  ctx.strokeStyle = '#a9701a';
  ctx.lineWidth = 1;
  for (let n = 0; n < 4; n++) {
    const turn = time * 1.6 + n * Math.PI / 2;
    star(ctx, x + Math.cos(turn) * 26, y + Math.sin(turn) * (HOOP_REACH + 18), 4 + 1.5 * Math.sin(time * 6 + n), '#ffe27a', true, 4);
  }
}

const CONFETTI = ['#f0616d', '#ffdc5e', '#7ccb74', '#63b5ea', '#f7a34b', '#a98be0'];
function confetti(ctx, age, width, left, many) {
  for (let n = 0; n < many; n++) {
    const born = n % 9 * .05;
    const t = age - born;
    if (t < 0 || t > 2.6) continue;
    const side = n % 2 ? 1 : -1;
    const x = left + width / 2 - side * width * .5 + side * t * (60 + n * 37 % 190) * Math.exp(-t * .3);
    const y = 470 - (330 + n * 53 % 260) * t + 330 * t * t;
    ctx.save();
    ctx.globalAlpha = Math.min(1, 2.6 - t);
    ctx.translate(x, y);
    ctx.rotate(t * (4 + n % 5));
    ctx.fillStyle = CONFETTI[n % CONFETTI.length];
    ctx.fillRect(-4, -2.5 * Math.cos(t * 9 + n), 8, 5 * Math.cos(t * 9 + n));
    ctx.restore();
  }
}

/** Your flock flies past: arrows of birds, the latest friend in front. `flock`: [[n, golden] …]. */
function flypast(ctx, flock, age, left, width, reduced, time) {
  const tall = Math.max(5, Math.ceil(Math.sqrt(flock.length * 1.1)));
  flock.forEach(([n, golden], i) => {
    const column = Math.floor(i / tall), row = i % tall;
    const up = Math.ceil(row / 2) * (row % 2 ? 1 : -1);
    const size = flock.length > 60 ? 34 : flock.length > 24 ? 40 : 48;
    const gap = Math.min(size * .82, 380 / tall);
    const x = left - 30 - column * size * .86 - Math.abs(up) * size * .36 + age * (width + 260) / 1.9;
    if (x < left - 50 || x > left + width + 50) return;
    drawFriend(ctx, n, golden, x, 285 + up * gap + (reduced ? 0 : Math.sin(time * 5 + i) * 4), size, reduced ? null : time);
  });
}

/** What the renderer calls while a stage is flown. `state`: { flight, scene, golden (already), won (seconds since the finish
 *  line or null), flock, hoopAt (seconds since the hoop or null), trail (heights the pigeon was at) }. */
export function stagePainter(state) {
  const { course } = state.flight;
  const { scene } = state;
  const boss = course.extra.boss;
  const { props } = scene;
  return {
    /** An obstacle in this place's own clothes; false: the ordinary one will do. */
    prop(ctx, object, time) {
      const { kind, parts, width } = object;
      const draw = props[kind];
      if (!draw) return false;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      if (kind === 'table') { draw(ctx, width, parts[0], parts[1], parts[2], time); return true; }
      if (kind === 'tray') { draw(ctx, width, parts[0].y, FLOOR - parts[0].y, time); return true; }
      if (kind === 'aunty') { draw(ctx, object, time); return true; }
      for (const mount of [parts[0], parts[2]]) {
        if (!mount) continue;
        ctx.fillStyle = INK;
        ctx.fillRect(mount.x, mount.y, mount.w, mount.h);
        ctx.fillStyle = props.mount ?? '#b27c60';
        ctx.fillRect(mount.x + 1.5, mount.y, mount.w - 3, mount.h);
      }
      draw(ctx, width, parts[1].y, parts[1].h, time);
      return true;
    },
    missile: props.missile,
    thrower: props.thrower,
    tower: props.tower,
    diver: props.diver && ((ctx, x, y, left, reduced, age) => props.diver(ctx, x + crowAt(left, age), y, reduced ? 0 : age, left < .15)),
    dry: Boolean(scene.dry),
    /** Behind the obstacles. */
    under(ctx, { time, reduced, distance }) {
      if (!boss) return;
      const { won, flight: { run } } = state;
      const mood = won !== null ? 'lost' : run.phase === 'dead' ? 'glad' : run.phase === 'ready' ? 'wait' : 'chase';
      const x = won === null ? 36 : 36 - won * 90;
      if (x > -80) scene.villains[boss.who](ctx, x, FLOOR, reduced ? 0 : time, mood, distance);
    },
    /** Behind the pigeon. */
    behind(ctx, { distance, time, reduced, left, width }) {
      const { won, flight } = state;
      if (course.hoop) {
        const x = course.hoop.x - distance;
        if (x > left - 60 && x < left + width + 60) hoop(ctx, { x, y: course.hoop.y }, time, flight.hoop, reduced, false);
      }
      const x = course.finishX - distance;
      if (won === null && x < left + width + 90) { // (somebody is waiting there)
        drawFriend(ctx, course.n, false, x + 46, 300 + (reduced ? 0 : 7 * Math.sin(time * 4)), 46, reduced ? null : time);
        words(ctx, '!', x + 50, 262, 20, '#ffdc65', { outline: INK, weight: 950 });
      }
      if (won !== null) flypast(ctx, state.flock, won - (course.extra.boss ? .5 : .15), left, width, reduced, time);
      // (who joined on the way flies right behind you)
      const joined = [...flight.hoop ? [true] : [], ...won !== null ? [false] : []];
      joined.forEach((golden, i) => {
        const back = 14 + i * 13;
        const y = state.trail[Math.max(0, state.trail.length - 1 - back)] ?? flight.run.y;
        drawFriend(ctx, course.n, golden, PIGEON_X - 40 - i * 32, y + 2, 36, reduced ? null : time);
      });
    },
    /** In front of it. */
    front(ctx, { distance, time, reduced, left, width, y }) {
      const { won, hoopAt, flight } = state;
      if (course.hoop) {
        const x = course.hoop.x - distance;
        if (x > left - 60 && x < left + width + 60) hoop(ctx, { x, y: course.hoop.y }, time, flight.hoop, reduced, true);
      }
      if (hoopAt !== null && hoopAt < .7 && !reduced) {
        ctx.strokeStyle = '#a9701a';
        ctx.lineWidth = 1.2;
        for (let n = 0; n < 9; n++) {
          const turn = n * Math.PI * 2 / 9;
          star(ctx, PIGEON_X - hoopAt * 60 + Math.cos(turn) * 90 * hoopAt, y + Math.sin(turn) * 90 * hoopAt, 7 * (1 - hoopAt), '#ffe27a', true, 5, hoopAt * 4);
        }
      }
      if (won !== null && !reduced) confetti(ctx, won, width, left, boss ? 90 : 46);
    },
  };
}
