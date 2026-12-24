// 🌶️ Sets how hard Shoo!'s stages fly (hardtuning.mjs), so that each is as hard as it's meant to be (hardAimOf in stages.mjs):
// the pilot in shoo-stage-pilot.mjs flies each hundreds of times. Narrow gaps come first; where they don't do it, more gates;
// where only one awkward spot would need wide gaps, more room. Run it after changing a stage:
//   node scripts/shoo-tune-hard.mjs [first] [last]
import { writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker } from 'node:worker_threads';
import { HARD_TUNING } from '../games/shoo/public/hardtuning.mjs';
import { BUILT, hardAimOf, hardness, stageCourse, strayRush } from '../games/shoo/public/stages.mjs';
import { careful, PLAYERS, rate } from './shoo-stage-pilot.mjs';

const WIDEST = 270, TRIES = 300, LONGEST = 20;
const narrowest = n => Math.max(155, Math.round(186 - hardness(n) * .9)); // (Endless goes down to 155, too)
const shortest = n => n <= 5 ? 0 : n <= 10 ? 8 : Math.min(13, 10 + hardness(n) / 20); // seconds
const seconds = course => (course.endTick - course.startTick) / 120;
const at = (n, ...tuning) => stageCourse(n, { hard: true, tuning });
const share = (course, player = PLAYERS.regular, tries = TRIES) => rate(course, player, tries).share;
const golden = course => Math.max(...[3, 8].map(player => rate(course, player, 80, { golden: true }).golden));
// (the pilot flies on blindly, a person learns: the harder a stage is meant to be, the less often even a careful one makes it)
const sure = n => .92 - hardness(n) * .003;
const percent = part => String(Math.round(part * 100)).padStart(3);

function tune(n) {
  const aim = hardAimOf(n) / 100;
  const { count } = at(n, 200, 0, 1, 0);
  const fits = (more, room = 1) => { const course = at(n, 200, more, room, 0); return seconds(course) <= LONGEST && !strayRush(course); };
  let best = null;
  for (let more = 0; more <= count && (more === 0 || fits(more)); more++) {
    if (seconds(at(n, 200, more, 1, 0)) < shortest(n) && more < count && fits(more + 1)) continue;
    let done = false;
    for (const room of [1, 1.12, 1.25]) {
      if (room > 1 && !fits(more, room)) break;
      let low = narrowest(n), high = WIDEST;
      if (share(at(n, low, more, room, 0)) >= aim) high = low;
      while (high - low > 2) {
        const middle = Math.round((low + high) / 2);
        if (share(at(n, middle, more, room, 0)) < aim) low = middle; else high = middle;
      }
      const wanted = high;
      while (high < WIDEST && careful(at(n, high, more, room, 0), 60) < sure(n)) high += 3;
      const got = share(at(n, high, more, room, 0));
      // (how far from what was meant, and wide gaps look easy even where they aren't)
      const off = Math.max(0, got - aim) + Math.max(0, high - 200) * .002 + (careful(at(n, high, more, room, 0), 60) < sure(n) - .05 ? 1 : 0);
      if (!best || off < best.off - .02) best = { off, gap: high, more, room, got };
      done ||= got <= aim + .06 && high <= 212;
      if (done || high - wanted < 6) break; // (more room is for awkward spots only)
    }
    if (done) break;
  }
  // (the golden hoop goes where it was written, or as near to it as somebody gets who wants it)
  const wish = at(n, best.gap, best.more, best.room, 0).hoop.y;
  let nudge = 0, most = golden(at(n, best.gap, best.more, best.room, 0));
  for (let far = 15; far <= 300 && most < .3; far += 15) for (const by of [far, -far]) {
    if (most >= .3 || wish + by < 130 || wish + by > 530) continue;
    const got = golden(at(n, best.gap, best.more, best.room, by));
    if (got > most) { most = got; nudge = by; }
  }
  const tuning = [best.gap, best.more, best.room, nudge];
  const course = at(n, ...tuning);
  return { n, tuning, line: `${String(n).padStart(3)} ${course.name.padEnd(24)} gap ${best.gap} +${best.more} x${best.room} hoop ${nudge} aim${percent(aim)} regular${percent(best.got)}` +
    ` typical${percent(share(course, PLAYERS.typical))} good${percent(share(course, 8))} careful${percent(careful(course, 60))} golden${percent(golden(course))}` +
    ` ${seconds(course).toFixed(1)}s ${course.count} gates${strayRush(course) ? ' RUSH' : ''}` };
}

if (isMainThread) {
  const [first = 1, last = BUILT] = process.argv.slice(2).map(Number);
  const tuning = Array.from({ length: BUILT }, (_, i) => HARD_TUNING[i] ?? [200, 0, 1, 0]);
  const lines = [];
  let next = first;
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 2) }, () => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url));
    const more = () => next <= last ? worker.postMessage(next++) : (worker.terminate(), resolve());
    worker.on('message', result => { tuning[result.n - 1] = result.tuning; lines[result.n] = result.line; more(); }).on('error', reject);
    more();
  })));
  console.log(lines.filter(Boolean).join('\n'));
  await writeFile(new URL('../games/shoo/public/hardtuning.mjs', import.meta.url),
    `// How each stage flies: [how wide its gaps are, how many gates more (upside down), how much room between gates, how much lower\n// its golden hoop hangs than written]. Made by scripts/shoo-tune-hard.mjs: don't change it by hand.\nexport const HARD_TUNING = Object.freeze([\n${
      Array.from({ length: BUILT / 5 }, (_, row) => `  ${tuning.slice(row * 5, row * 5 + 5).map(four => `[${four.join(', ')}]`).join(', ')},`).join('\n')}\n]);\n`);
} else parentPort.on('message', n => parentPort.postMessage(tune(n)));
