export const STEP_MS = 1000 / 60;
export const DISH_COUNT = 5;
export const CENTER = [180, 143];
const EPS = 1e-7;
const TAU = Math.PI * 2;
const dot = ([x, y], [u, v]) => x * u + y * v;
const cross = ([x, y], [u, v]) => x * v - y * u;
const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const subtract = (a, b) => a.map((value, i) => value - b[i]);

function ellipse(x, y, rx, ry, count = 24) {
  return Array.from({ length: count }, (_, i) => [
    x + rx * Math.cos(TAU * i / count), y + ry * Math.sin(TAU * i / count),
  ]);
}

export const dishes = [
  { name: 'Kaya toast', fill: '#ecad58', rim: '#8d422a',
    outer: [[-95,-68],[-72,-77],[72,-77],[95,-68],[95,68],[72,77],[-72,77],[-95,68]] },
  { name: 'Roti prata', fill: '#f3c779', rim: '#a76034',
    outer: ellipse(0, 0, 94, 81).map(([x, y], i) => [x * (1 + 0.04 * Math.sin(i * Math.PI / 6)), y * (1 + 0.08 * Math.cos(i * Math.PI / 4))]) },
  { name: 'Curry puff', fill: '#efad47', rim: '#9e4c25',
    outer: [[-94,21],[-86,-6],[-71,-34],[-40,-56],[0,-62],[39,-51],[70,-33],[87,-5],
      [94,23],[70,36],[35,48],[-12,50],[-54,44],[-80,35]] },
  { name: 'Carrot cake', fill: '#e8ad77', rim: '#91543a',
    outer: [[-87,-56],[-33,-70],[19,-54],[76,-67],[93,-16],[69,20],[78,59],[28,67],
      [-24,54],[-70,69],[-83,23],[-69,-5]] },
  { name: 'Chicken drumstick', fill: '#d6844b', rim: '#824327',
    outer: [[-96,-15],[-73,-27],[-43,-18],[-27,-31],[-12,-58],[22,-69],[60,-60],[84,-37],
      [93,-4],[84,31],[62,58],[30,68],[-3,58],[-24,38],[-48,24],[-73,36],[-91,26],[-84,8]] },
  { name: 'Chwee kueh ring', fill: '#f1dfb0', rim: '#936d47',
    outer: ellipse(0, 0, 87, 76), hole: ellipse(8, -5, 33, 28) },
  { name: 'Durian pancake', fill: '#d6bc56', rim: '#82622d',
    outer: [[-90,-26],[-69,-56],[-32,-66],[1,-51],[39,-67],[76,-52],[96,-25],[79,3],
      [88,41],[48,68],[19,60],[-12,73],[-34,49],[-81,57],[-96,31],[-73,9]] },
  { name: 'Ondeh-ondeh', fill: '#94a952', rim: '#50672d',
    outer: [[-91,8],[-87,-23],[-67,-48],[-39,-60],[-17,-52],[0,-40],[23,-61],
      [51,-57],[76,-41],[89,-14],[91,17],[74,45],[48,59],[20,57],[0,46],
      [-23,61],[-53,59],[-76,42]] },
  { name: 'Pandan waffle', fill: '#abc36a', rim: '#687640',
    outer: [[-68,-68],[31,-68],[75,-49],[87,-19],[76,57],[52,72],[-58,66],[-82,49],[-87,-43]] },
  { name: 'Kuih lapis', fill: '#db8c84', rim: '#993f52',
    outer: [[-86,53],[-34,-59],[-14,-72],[17,-70],[84,49],[68,64],[-70,64]] },
  { name: 'Tau kwa', fill: '#d8a365', rim: '#85543b',
    outer: [[-94,-15],[-66,-62],[34,-65],[84,-38],[94,24],[66,59],[-43,65],[-86,37]] },
  { name: 'Nyonya dumpling', fill: '#838fb4', rim: '#4a537a',
    outer: [[-88,23],[-67,-31],[-27,-59],[30,-63],[77,-37],[91,18],[61,47],[11,72],[-34,57]] },
  { name: 'Butterfly bun', fill: '#ddaa60', rim: '#955630',
    outer: [[-88,-48],[-53,-63],[-22,-52],[0,-33],[27,-56],[60,-63],[88,-39],[95,-9],
      [85,35],[59,59],[29,57],[0,35],[-30,59],[-61,55],[-93,29],[-95,-9]] },
  { name: 'Ang ku kueh', fill: '#d8816f', rim: '#934538',
    outer: [[-93,5],[-82,-26],[-58,-49],[-34,-62],[5,-66],[48,-58],[79,-36],[93,-9],
      [87,28],[62,52],[22,66],[-23,65],[-64,49],[-85,28]] },
];

const toppings = [
  { name: 'Egg yolk', fill: '#ff902e', shapes: [{ center: [39, -17], radius: 18, extra: 2 }] },
  { name: 'Prawns', fill: '#da6049', shapes: [
    { outer: [[-59,-14],[-47,-27],[-30,-26],[-19,-15],[-24,-4],[-35,-12],[-46,-10],[-49,2],[-59,4]], extra: 3 },
    { outer: [[25,18],[38,7],[56,11],[62,24],[55,34],[47,23],[37,22],[33,34],[22,32]], extra: 3 },
  ] },
  { name: 'Crispy edge', fill: '#a64e2b', shapes: [
    { outer: [[-51,18],[-29,23],[-6,28],[21,25],[48,18],[54,26],[24,36],[-6,39],[-31,34],[-55,26]], extra: 2 },
  ] },
];

const ringTopping = { name: 'Crispy edge', fill: '#a64e2b', shapes: [
  { outer: [[-71,-24],[-59,-27],[-61,-9],[-62,8],[-53,26],[-62,31],[-73,13],[-75,-4]], extra: 2 },
] };

// Fit each topping pattern to the usable interior of its silhouette.
const toppingFits = {
  'Curry puff': [0.75, 0, 2],
  'Chicken drumstick': [0.72, 33, -3],
  'Kuih lapis': [0.7, 0, 17],
  'Nyonya dumpling': [0.82, 0, 0],
  'Butterfly bun': [0.83, 0, -3],
};
const ringArrangements = [
  { ...toppings[0], shapes: [{ center: [-40, 0], radius: 13, extra: 2 }] },
  { ...toppings[1], shapes: [{
    outer: [[-38,-29],[-30,-42],[-16,-49],[-8,-43],[-20,-40],[-25,-30],[-32,-24]], extra: 3,
  }] },
  ringTopping,
];

export function toppingArrangement(dish, index) {
  if (dish.hole) return ringArrangements[index];
  const topping = toppings[index];
  const [scale, x, y] = toppingFits[dish.name] ?? [1, 0, 0];
  const place = ([u, v]) => [u * scale + x, v * scale + y];
  return { ...topping, shapes: topping.shapes.map(shape => shape.radius
    ? { ...shape, center: place(shape.center), radius: shape.radius * scale }
    : { ...shape, outer: shape.outer.map(place) }) };
}

function rng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function dailySeed(year, month, day) {
  if (![year, month, day].every(Number.isInteger) || year < 1000 || year > 9999) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return year * 10000 + month * 100 + day;
}

export function polygonArea(points) {
  return Math.abs(points.reduce((sum, point, i) => sum + cross(point, points[(i + 1) % points.length]), 0)) / 2;
}

// Consecutive bridge edges across a concavity cancel in the shoelace sum.
export function clipPolygon(points, { normal, offset }) {
  const clipped = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const da = dot(a, normal) - offset;
    const db = dot(b, normal) - offset;
    if (da >= 0) clipped.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) clipped.push(mix(a, b, da / (da - db)));
  }
  return clipped;
}

function clip(points, planes) {
  return planes.reduce(clipPolygon, points);
}

// Green's theorem: integrate straight segments inside the circle and circular arcs outside.
function circleArea({ center, radius }, planes) {
  const [x, y] = center;
  const polygon = clip([[x-radius,y-radius],[x+radius,y-radius],[x+radius,y+radius],[x-radius,y+radius]], planes);
  let area = 0;
  for (let i = 0; i < polygon.length; i++) {
    const a = subtract(polygon[i], center);
    const b = subtract(polygon[(i + 1) % polygon.length], center);
    const v = subtract(b, a);
    const vv = dot(v, v);
    if (vv < EPS) continue;
    const projection = dot(a, v);
    const discriminant = projection ** 2 - vv * (dot(a, a) - radius ** 2);
    const stops = [0, 1];
    if (discriminant > 0) {
      const root = Math.sqrt(discriminant);
      for (const t of [(-projection - root) / vv, (-projection + root) / vv]) {
        if (t > 0 && t < 1) stops.splice(stops.length - 1, 0, t);
      }
    }
    for (let j = 1; j < stops.length; j++) {
      const p = mix(a, b, stops[j - 1]);
      const q = mix(a, b, stops[j]);
      const middle = mix(p, q, 0.5);
      area += dot(middle, middle) < radius ** 2
        ? cross(p, q) : radius ** 2 * Math.atan2(cross(p, q), dot(p, q));
    }
  }
  return Math.abs(area) / 2;
}

export function portionValue(dish, planes = []) {
  const base = polygonArea(clip(dish.outer, planes)) - polygonArea(clip(dish.hole ?? [], planes));
  return base + (dish.topping?.shapes ?? []).reduce((sum, shape) => sum + shape.extra *
    (shape.radius ? circleArea(shape, planes) : polygonArea(clip(shape.outer, planes))), 0);
}

const opposite = ({ normal, offset }) => ({ normal: normal.map(value => -value), offset: -offset });

export function splitDish(dish, portions, from, to) {
  const delta = subtract(to, from);
  let length = Math.hypot(...delta);
  if (!Number.isFinite(length) || length < EPS) return null;
  const direction = delta.map(value => value / length);
  if (portions.length === 2) {
    const [{ normal, offset }] = portions[0];
    const slope = dot(direction, normal);
    if (Math.abs(slope) > EPS) {
      // Give a thumb-sized landing zone at the first seam without bending the swipe.
      const seam = (offset - dot(from, normal)) / slope;
      if (Math.abs(seam) <= 11 && Math.abs(seam) < Math.abs(length - seam)) {
        from = mix(from, to, seam / length);
        length -= seam;
      } else if (Math.abs(length - seam) <= 11 && seam > EPS) {
        length = seam;
      }
    }
  }
  let normal = [-direction[1], direction[0]];
  const axis = Math.abs(normal[0]) >= Math.abs(normal[1]) ? 0 : 1;
  if (normal[axis] < 0) normal = normal.map(value => -value);
  const plane = { normal, offset: dot(from, normal) };
  const crossed = [];
  for (const [index, planes] of portions.entries()) {
    const boundary = clip(dish.outer, planes);
    const sides = boundary.map(point => dot(point, normal) - plane.offset);
    if (!sides.some(side => side > EPS) || !sides.some(side => side < -EPS)) continue;
    const hits = [];
    for (let i = 0; i < boundary.length; i++) {
      const next = (i + 1) % boundary.length;
      const a = sides[i];
      const b = sides[next];
      if (Math.abs(a) <= EPS) {
        const before = sides[(i + boundary.length - 1) % boundary.length];
        if (before * b <= 0 || Math.abs(before) <= EPS || Math.abs(b) <= EPS) {
          hits.push(dot(subtract(boundary[i], from), direction));
        }
      }
      if ((a < -EPS && b > EPS) || (a > EPS && b < -EPS)) {
        const intersection = mix(boundary[i], boundary[next], a / (a - b));
        hits.push(dot(subtract(intersection, from), direction));
      }
    }
    const first = Math.min(...hits);
    const last = Math.max(...hits);
    if (first >= length - EPS || last <= EPS) continue;
    if (first < -EPS || last > length + EPS) return null;
    crossed.push({ index, planes });
  }
  if (crossed.length !== 1) return null;
  const [{ index, planes }] = crossed;
  return portions.toSpliced(index, 1, [...planes, opposite(plane)], [...planes, plane]);
}

export function grade(shares) {
  const target = 100 / shares.length;
  const error = Math.max(...shares.map(share => Math.abs(share - target)));
  return { shares, error, perfect: error < 0.5, score: Math.max(0, Math.round(100 - 10 * error)) };
}

export function resultSquare(error) {
  if (error < 1) return '🟩';
  if (error < 3) return '🟨';
  if (error < 6) return '🟧';
  return '🟥';
}

function newRun(menu) {
  return { menu, index: 0, stage: 'serve', ticks: 0, aimTicks: 0, plateTicks: 0, misses: 0, portions: [[]], results: [] };
}

export function makeRun(seed, daily = false) {
  const roll = rng(seed);
  const pool = dishes.slice();
  let order = 0;
  if (daily) {
    const date = String(seed);
    const day = Date.UTC(+date.slice(0, 4), +date.slice(4, 6) - 1, +date.slice(6)) / 86400000;
    // A coprime stride spreads consecutive dates across the mixed-radix menu indices.
    const count = 2 * 13 * 12 * 11 * 10 * 9;
    order = ((day * 7919 % count) + count) % count;
  }
  const menu = Array.from({ length: DISH_COUNT + 1 }, (_, i) => {
    const choices = i === 0 ? 2 : pool.length;
    const randomChoice = Math.floor(roll() * choices);
    const choice = daily ? order % choices : randomChoice;
    order = Math.floor(order / choices);
    const [dish] = pool.splice(choice, 1);
    const topping = i >= 3 && i < DISH_COUNT ? toppingArrangement(dish, (Math.floor(roll() * 3) + i) % 3) : null;
    return { ...dish, topping, bonus: i === DISH_COUNT,
      angle: i >= 1 ? (roll() - 0.5) * 1.7 : 0, drift: i >= 2 && i < DISH_COUNT ? 12 + 4 * i : 0,
      phase: roll() * TAU, limit: i === DISH_COUNT ? 12 : 11 };
  });
  return newRun(menu);
}

export function makeTraining() {
  return newRun([
    { ...dishes[0], topping: null, angle: 0, drift: 0, phase: 0, limit: Infinity },
    { ...dishes[1], topping: toppingArrangement(dishes[1], 0), angle: 0, drift: 0, phase: 0, limit: Infinity },
    { ...dishes[7], topping: null, angle: 0, drift: 0, phase: 0, limit: Infinity, bonus: true },
  ]);
}

export function platePose(run) {
  const { angle, drift, phase } = run.menu[run.index];
  const t = run.plateTicks / 60;
  return { x: CENTER[0] + drift * Math.sin(t * 0.85 + phase),
    y: CENTER[1] + drift * 0.47 * Math.sin(t * 1.1 + phase), angle };
}

function toDish(point, pose) {
  const x = point[0] - pose.x;
  const y = point[1] - pose.y;
  const cos = Math.cos(pose.angle);
  const sin = Math.sin(pose.angle);
  return [x * cos + y * sin, y * cos - x * sin];
}

function settle(run, portions, missed) {
  const dish = run.menu[run.index];
  const total = portionValue(dish);
  const shares = missed ? (dish.bonus ? [100, 0, 0] : [100, 0])
    : portions.map(planes => 100 * portionValue(dish, planes) / total);
  return { ...run, portions, ticks: 0, stage: 'reveal',
    results: [...run.results, { ...grade(shares), missed }] };
}

export function previewSwipe(run, from, to) {
  if (run.stage !== 'aim') return null;
  const dish = run.menu[run.index];
  const pose = platePose(run);
  return splitDish(dish, run.portions, toDish(from, pose), toDish(to, pose));
}

export function swipe(run, from, to) {
  if (run.stage !== 'aim') return run;
  const portions = previewSwipe(run, from, to);
  if (!portions) return run.misses ? settle(run, run.portions, true) : { ...run, misses: 1 };
  if (run.menu[run.index].bonus && portions.length === 2) return { ...run, portions };
  return settle(run, portions, false);
}

export function step(run, holdPlate = false) {
  if (run.stage === 'done') return run;
  const ticks = run.ticks + 1;
  const aimTicks = run.stage === 'aim' ? run.aimTicks + 1 : run.aimTicks;
  const plateTicks = run.stage === 'aim' && !holdPlate ? run.plateTicks + 1 : run.plateTicks;
  const next = { ...run, ticks, aimTicks, plateTicks };
  if (run.stage === 'serve' && ticks >= 66) return { ...next, stage: 'aim', ticks: 0 };
  if (run.stage === 'aim' && ticks >= run.menu[run.index].limit * 60) {
    return settle(next, run.portions, true);
  }
  if (run.stage === 'reveal' && ticks >= 162) {
    if (run.index === run.menu.length - 1) return { ...next, stage: 'done' };
    return { ...next, index: run.index + 1, stage: 'serve', ticks: 0, aimTicks: 0, plateTicks: 0, misses: 0, portions: [[]] };
  }
  return next;
}

export function summarize(run) {
  const regular = run.results.slice(0, DISH_COUNT);
  return {
    squares: regular.map(result => resultSquare(result.error)).join(''),
    average: regular.reduce((sum, result) => sum + result.error, 0) / DISH_COUNT,
    perfect: regular.filter(result => result.perfect).length,
    total: run.results.reduce((sum, result) => sum + result.score, 0),
    bonus: run.results[DISH_COUNT].score,
  };
}
