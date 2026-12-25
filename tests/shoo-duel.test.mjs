// 🧪 Races on the test link: a late power-up, places, and the one you're really racing.
import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.location = { search: '?race=1' }; // (as on the test link: before anything is loaded)
const { BOTS, createBot, createRacer, FINISH_GATE, flying, POWER_GATES, raceCourse, raceOver, RACE_VERSION, sharedLuck, standings, standingsNow, startRacer, stepBot } =
  await import('../games/shoo/public/race.mjs');
const { createChaos, KINDS } = await import('../games/shoo/public/chaos.mjs');
const { againText, chaseText, endText, lastGates, nearest } = await import('../games/shoo/public/duel.mjs');
const { TICK } = await import('../games/shoo/public/engine.mjs');
const { PLACES } = await import('../games/shoo/public/places.mjs');
const { SCENES } = await import('../games/shoo/public/scenes.mjs');

test('the test link has its own race rules: five power-ups as before, the last one later', () => {
  assert.equal(RACE_VERSION, 13); // (nobody with the ordinary rules can be in the same party)
  assert.deepEqual(POWER_GATES, [6, 15, 24, 33, 41]);
});

for (const [seed, mode] of [[3, 'pure'], [12, 'score'], [31, 'pure'], [58, 'score']]) {
  test(`a whole race gets home, with attacks up to gate 48 and none after (${seed}, ${mode})`, () => {
    const course = raceCourse(seed, mode, { powers: true });
    const racers = BOTS.slice(0, 4).map((bot, i) => createBot(course, bot, i, sharedLuck(seed, i)));
    const chaos = createChaos(course, racers, null, { kinds: KINDS });
    racers.forEach(startRacer);
    const until = course.gateAt(seed, 47).x;
    let late = 0;
    let duels = 0;
    for (let tick = 1; !raceOver(racers, tick); tick++) {
      for (const racer of racers) stepBot(racer, () => chaos.pilot(racer));
      chaos.step();
      for (const { type, kind, by, to } of chaos.events) {
        if (type === 'launch' && by !== to && by.run.gateIndex >= 40) late++;
        if (type === 'hit' && kind !== 'monsoon') assert.ok(to.run.distance + 85 < until + 60, `${kind} at ${to.run.gateIndex}`);
      }
      if (tick % 60 === 0 && lastGates(racers[0])) {
        const duel = nearest(standingsNow(racers, mode, tick), racers[0], mode, tick);
        assert.match(chaseText(duel), /^(level with [A-Z][\w ]+|[A-Z][\w ]+ [\d,.]+ (s|pts) (ahead|behind))$/);
        duels++;
      }
    }
    assert.ok(late > 0, 'the last power-up is used near the end');
    assert.ok(duels > 0);
    assert.ok(racers.some(({ finished }) => finished !== null));
    for (const racer of racers) {
      assert.match(endText(nearest(standings(racers, mode), racer, mode, null)),
        /^(Draw with .+!|.+ beat you by [\d,.]+ (s|pts|gates?) 😤|You beat .+ by [\d,.]+ (s|pts|gates?)!)$/);
    }
  });
}

/** Someone home after so many crashes, or still flying at a gate. */
function racer(name, { crashes = 0, points = 0, gate = FINISH_GATE, home = gate === FINISH_GATE } = {}) {
  const course = raceCourse(5, 'pure');
  const one = createRacer(course, name);
  const flown = home ? 6000 : Math.round(6000 * gate / FINISH_GATE);
  Object.assign(one.run, { time: (course.startTick + flown) * TICK, distance: course.start + flown, score: points, gateIndex: gate });
  one.finished = home ? flown + crashes * 120 : null;
  assert.equal(flying(one), flown);
  return one;
}
const end = (racers, mode = 'pure') => endText(nearest(standings(racers, mode), racers[0], mode, null));

test('afterwards: whoever was just ahead of you, or came second if you won', () => {
  assert.equal(end([racer('You', { crashes: 2 }), racer('Kopi', { crashes: 1 }), racer('Bedok'), racer('Ah Boy', { crashes: 3 })]), 'Kopi beat you by 1 s 😤');
  assert.equal(end([racer('You'), racer('Kopi 🤖', { crashes: 3 }), racer('Bedok', { crashes: 2 })]), 'You beat Bedok by 2 s!');
  assert.equal(end([racer('You', { crashes: 1 }), racer('Kopi 🤖', { crashes: 1 }), racer('Bedok')]), 'Draw with Kopi!');
  // (points and the bonus together: 100 for every second behind the first)
  assert.equal(end([racer('You', { points: 1200, crashes: 1 }), racer('Kopi', { points: 1180 })], 'score'), 'Kopi beat you by 80 pts 😤');
  assert.equal(end([racer('You', { points: 2500 }), racer('Kopi', { points: 1180 })], 'score'), 'You beat Kopi by 1,320 pts!');
  // (time's up)
  assert.equal(end([racer('You', { gate: 44 }), racer('Kopi')]), 'Kopi beat you by 6 gates 😤');
  assert.equal(end([racer('You', { gate: 44 }), racer('Kopi', { gate: 43 })]), 'You beat Kopi by 1 gate!');
});

test('in the last gates: a short line, also with a long name', () => {
  const [me, long] = [racer('You', { gate: 46 }), racer('Constantinople16', { gate: 47 })];
  assert.equal(chaseText({ mine: { racer: me }, other: { racer: long }, gap: 1, unit: 'second' }), 'Constanti… 1 s ahead');
  assert.equal(chaseText({ mine: { racer: me }, other: { racer: me }, gap: -1320, unit: 'point' }), 'You 1,320 pts behind');
  assert.ok(lastGates(me) && !lastGates(racer('Kopi', { gate: 44 })) && !lastGates(racer('Kopi')));
});

test('someone who dropped out is nobody to race, and alone there is nobody', () => {
  const [me, gone] = [racer('You'), Object.assign(racer('Kopi', { gate: 12 }), { out: true })];
  assert.equal(nearest(standings([me, gone], 'pure'), me, 'pure', null), null);
  assert.equal(nearest(standings([me], 'pure'), me, 'pure', null), null);
  assert.equal(againText({ name: 'Kopi', won: false }), 'Get even with Kopi!');
  assert.equal(againText({ name: 'Kopi', won: true }), 'Kopi wants to get even!');
});

test('every place a race can be at is there, and they all come up', () => {
  const seen = new Set();
  for (let seed = 0; seed < 200; seed++) seen.add(Math.floor(sharedLuck(seed, 3000)() * PLACES.length));
  assert.equal(seen.size, PLACES.length);
  for (const { id } of PLACES) assert.equal(typeof SCENES[id].paint, 'function');
});
