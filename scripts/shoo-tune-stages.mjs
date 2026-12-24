// 🎚️ Sets how wide the gaps of Shoo!'s stages are, so that each is as hard as it's meant to be (aimOf in stages.mjs): the
// pilot in shoo-stage-pilot.mjs flies each of them hundreds of times. Run it after changing a stage:
//   node scripts/shoo-tune-stages.mjs [first] [last]
import { writeFile } from 'node:fs/promises';
import { GAPS } from '../games/shoo/public/gaps.mjs';
import { aimOf, hardness, BUILT, stageCourse, strayRush } from '../games/shoo/public/stages.mjs';
import { PLAYERS, rate } from './shoo-stage-pilot.mjs';

const WIDEST = 320, TRIES = 400;
const narrowest = n => Math.max(168, Math.round(262 - hardness(n) * 1.4)); // (an easy one looks easy, too)
const [first = 1, last = BUILT] = process.argv.slice(2).map(Number);
const gaps = Array.from({ length: BUILT }, (_, i) => GAPS[i] ?? 240);
const percent = share => String(Math.round(share * 100)).padStart(3);
for (let n = first; n <= last; n++) {
  const aim = aimOf(n) / 100;
  let low = narrowest(n), high = WIDEST;
  while (high - low > 2) {
    const middle = Math.round((low + high) / 2);
    if (rate(stageCourse(n, { hard: false, tuning: [middle, 0, 1, 0] }), PLAYERS.typical, TRIES).share < aim) low = middle; else high = middle;
  }
  while (high < WIDEST && rate(stageCourse(n, { hard: false, tuning: [high, 0, 1, 0] }), 3, 100).share < .93) high += 4; // (whoever flies with care gets there)
  gaps[n - 1] = high;
  const course = stageCourse(n, { hard: false, tuning: [high, 0, 1, 0] });
  const typical = rate(course, PLAYERS.typical, TRIES);
  const [worst] = Object.entries(typical.falls).sort((a, b) => b[1] - a[1]);
  console.log(`${String(n).padStart(3)} ${course.name.padEnd(24)} gap ${high} aim${percent(aim)} typical${percent(typical.share)} beginner${percent(rate(course, PLAYERS.beginner, TRIES).share)}` +
    ` regular${percent(rate(course, PLAYERS.regular, TRIES).share)} golden${percent(rate(course, PLAYERS.regular, TRIES, { golden: true }).golden)}/${percent(rate(course, 3, 60, { golden: true }).golden)} careful${percent(rate(course, 3, 60).share)}` +
    ` ${((course.endTick - course.startTick) / 120).toFixed(1)}s ${course.count} gates${worst ? `, worst gate ${Number(worst[0]) + 1} (${percent(worst[1] / (TRIES * (1 - typical.share)))}%)` : ''}${strayRush(course) ? ' RUSH' : ''}`);
}
await writeFile(new URL('../games/shoo/public/gaps.mjs', import.meta.url),
  `// How wide each stage's gaps are. Made by scripts/shoo-tune-stages.mjs: don't change it by hand.\nexport const GAPS = Object.freeze([\n${
    Array.from({ length: Math.ceil(gaps.length / 20) }, (_, row) => `  ${gaps.slice(row * 20, row * 20 + 20).join(', ')},`).join('\n')}\n]);\n`);
