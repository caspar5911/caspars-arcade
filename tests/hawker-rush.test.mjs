import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TICK, SEATS, QUEUE_MAX, DAYS, SHIFT, SPEED_CUSTOMERS, PREP, BURNT_COST, WASTE_COST,
  DISHES, INGREDIENTS, STATIONS, UPGRADES, DECOR, menuFor, newOn, kitchenFor, schedule,
  goals, starsFor, createShift, dishOf, couldBe, placeBase, addIngredient, cook, binBurnt,
  binDish, serve, servingFor, step, progress, speedTime, act, replay, daily, dayKey, speedRun, upgradeCost,
  WAVES, WALK_IN, EARLY_BONUS, seatsFor, prepFor, readyToCook, cookDish, flip, takeOut, STALLS, poolFor,
} from '../games/hawker-rush/public/engine.mjs';

const CLASSIC = Object.keys(DISHES).filter(id => DISHES[id].day); // (the mixed menu of the Daily Rush and Speed Run)
/** A stall a dish is made at (or none: the mixed menu). */
const stallWith = id => Object.keys(STALLS).find(st => STALLS[st].menu[id]) ?? null;

function advance(s, seconds) {
  for (let i = 0; i < Math.ceil(seconds / TICK); i++) step(s);
}
function customers(orders, options = {}) {
  const s = createShift({ day: DAYS, seed: 'test', ...options });
  s.arrivals = orders.map((order, id) => ({ id, at: 0, who: 'uncle', order, patience: 60 - id * 5 }));
  s.next = 0;
  step(s);
  return s;
}
function build(s, dish) {
  const recipe = DISHES[dish];
  const target = s.prep.indexOf(null);
  assert.equal(placeBase(s, recipe.base, target), true);
  for (const ingredient of recipe.has) {
    const station = INGREDIENTS[ingredient].cooked;
    if (station) {
      assert.equal(cook(s, station), true);
      advance(s, STATIONS[station].cook + .2);
    }
    assert.equal(addIngredient(s, ingredient, target), true);
  }
  if (recipe.cook) {
    // built: into the wok / onto the griddle (flip it halfway), then back onto the counter
    assert.equal(readyToCook(s.prep[target]), dish);
    assert.equal(cookDish(s, target), true);
    advance(s, STATIONS[recipe.cook].cook / (STATIONS[recipe.cook].flip ? 2 : 1) + .2);
    if (STATIONS[recipe.cook].flip) {
      assert.equal(flip(s, recipe.cook), true);
      advance(s, STATIONS[recipe.cook].cook / 2 + .2);
    }
    assert.equal(takeOut(s, recipe.cook, target), true);
  }
  return target;
}

test('menu and kitchen unlock the recipes over fifteen days', () => {
  assert.deepEqual(menuFor(1), ['kopi']);
  assert.deepEqual(newOn(2), ['kopiO', 'toast']);
  assert.deepEqual(newOn(15), []);
  assert.deepEqual(kitchenFor(1), { bases: ['cup'], ingredients: ['kopi', 'milk'], stations: [] });
  assert.deepEqual(new Set(menuFor(DAYS)), new Set(CLASSIC)); // (the mixed menu: the original thirteen)
  assert.equal(CLASSIC.length, 13);
  for (const [id, dish] of Object.entries(DISHES)) {
    if (dish.day) assert.ok(menuFor(dish.day).includes(id));
    else assert.ok(stallWith(id), `${id} is made at some stall`);
    for (const ing of dish.has) assert.ok(INGREDIENTS[ing].base === dish.base || INGREDIENTS[ing].bases?.includes(dish.base), `${ing} on ${dish.base}`);
  }
});

test('seeded schedules are reproducible, bounded and use available dishes', () => {
  const spec = { day: 9, seed: 'a' };
  assert.deepEqual(schedule(spec), schedule(spec));
  assert.notDeepEqual(schedule(spec), schedule({ ...spec, seed: 'b' }));
  const people = schedule(spec);
  assert.ok(people.every(p => p.at >= 0 && p.at < SHIFT && p.order.every(d => menuFor(9).includes(d))));
  assert.ok(schedule({ day: 1 }).every(p => p.order.length === 1 && p.order[0] === 'kopi'));
  const targets = goals(people);
  assert.ok(targets[0] < targets[1] && targets[1] < targets[2]);
  assert.equal(starsFor(targets[1], targets), 2);
});

test('every recipe matches exactly in either order; extra and missing ingredients do not', () => {
  for (const [id, recipe] of Object.entries(DISHES)) {
    const cooked = Boolean(recipe.cook);
    assert.equal(dishOf({ base: recipe.base, has: [...recipe.has].reverse(), cooked }), id);
    if (recipe.has.length) assert.notEqual(dishOf({ base: recipe.base, has: recipe.has.slice(0, -1), cooked }), id);
    if (recipe.has.length) assert.notEqual(dishOf({ base: recipe.base, has: [...recipe.has, recipe.has[0]], cooked }), id);
    assert.ok(couldBe({ base: recipe.base, has: recipe.has.slice(0, 1) }).includes(id));
    // a dish cooked whole isn't finished until it's cooked (and nothing goes into it after)
    if (cooked) {
      assert.equal(dishOf({ base: recipe.base, has: recipe.has }), null);
      assert.equal(readyToCook({ base: recipe.base, has: [...recipe.has].reverse() }), id);
    }
  }
  assert.equal(dishOf(null), null);
});

test('each recipe can be assembled through actual kitchen actions', () => {
  for (const id of Object.keys(DISHES)) {
    // (a stall's dish on the day it joins the menu: that day's menu always has it)
    const s = customers([[id]], DISHES[id].day ? {} : { stall: stallWith(id), day: STALLS[stallWith(id)].menu[id] });
    const spot = build(s, id);
    assert.equal(dishOf(s.prep[spot]), id);
    assert.equal(serve(s, spot, 0), true);
    assert.equal(s.served, 1);
  }
});

test('wrong base, duplicate and impossible ingredients do not consume cooked food', () => {
  const s = customers([['toast']]);
  assert.equal(placeBase(s, 'cup', 0), true);
  assert.equal(addIngredient(s, 'kaya', 0), false);
  assert.equal(addIngredient(s, 'kopi', 0), true);
  assert.equal(addIngredient(s, 'kopi', 0), false);
  assert.equal(addIngredient(s, 'teh', 0), false);
  assert.equal(cook(s, 'toaster'), true);
  advance(s, STATIONS.toaster.cook + .2);
  assert.equal(addIngredient(s, 'toast', 0), false);
  assert.equal(s.stations.toaster.slots[0].state, 'ready');
  assert.equal(placeBase(s, 'plate', 1), true);
  assert.equal(addIngredient(s, 'toast', 1), true);
  assert.equal(s.stations.toaster.slots[0], null);
});

test('cooking, burning, binning, timing and capacity upgrades', () => {
  const s = customers([['toast']], { upgrades: { fast: 1, timer: 1, slots: 1, prep: 1 } });
  assert.equal(s.prep.length, PREP + 1);
  assert.equal(s.stations.toaster.slots.length, STATIONS.toaster.slots + 1);
  assert.equal(cook(s, 'toaster'), true);
  advance(s, STATIONS.toaster.cook * .85 + .1);
  const item = s.stations.toaster.slots[0];
  assert.equal(item.state, 'ready');
  assert.ok(progress(s, 'toaster', item) < .1);
  advance(s, STATIONS.toaster.burn + .2);
  assert.equal(item.state, 'ready');
  advance(s, 2);
  assert.equal(item.state, 'burnt');
  assert.equal(s.burnt, 1);
  s.coins = 5;
  assert.equal(binBurnt(s, 'toaster'), true);
  assert.equal(s.coins, 5 - BURNT_COST);
  assert.equal(binBurnt(s, 'toaster'), false);
  assert.equal(placeBase(s, 'plate'), true);
  assert.equal(binDish(s, 0), true);
  assert.equal(s.coins, 5 - BURNT_COST - WASTE_COST);
  assert.equal(s.wasted, 1);
});

test('explicit serving respects the chosen customer; automatic serving picks the most urgent', () => {
  const s = customers([['kopi', 'kopi'], ['kopi'], ['toast']]);
  assert.equal(servingFor(s, 'kopi'), 1);
  let spot = build(s, 'kopi');
  assert.equal(serve(s, spot, 2), false);
  assert.equal(serve(s, spot), true);
  assert.equal(s.served, 1);
  assert.equal(s.combo, 1);
  assert.ok(s.coins > DISHES.kopi.price);
  spot = build(s, 'kopi');
  assert.equal(serve(s, spot, 0), true);
  assert.equal(s.served, 1);
  spot = build(s, 'kopi');
  assert.equal(serve(s, spot, 0), true);
  assert.equal(s.served, 2);
  assert.equal(s.dishes, 3);
  assert.equal(s.combo, 2);
});

test('customers time out, queues are bounded, and day shifts close on time', () => {
  const s = customers(Array.from({ length: SEATS + QUEUE_MAX + 2 }, () => ['kopi']));
  assert.equal(s.queue.length, QUEUE_MAX);
  assert.equal(s.passed, 2);
  s.combo = 4;
  advance(s, 61);
  assert.ok(s.lost > 0);
  assert.equal(s.combo, 0);
  advance(s, SHIFT);
  assert.equal(s.phase, 'over');
  assert.equal(placeBase(s, 'cup'), false);
});

test('action logs replay a whole shift exactly and respect a tick limit', () => {
  const spec = { day: 1, seed: 'replay' };
  const live = createShift(spec);
  const actions = [];
  const perform = (kind, a, b = -1) => {
    actions.push([live.ticks, kind, a, b]);
    act(live, kind, a, b);
  };
  while (live.phase === 'running') {
    if (live.seats.some(c => c && !c.leaving) && live.prep.every(x => !x)) {
      perform('base', 'cup');
      perform('add', 'kopi');
      perform('add', 'milk');
      perform('serve', 0);
    }
    step(live);
    live.events.length = 0;
  }
  assert.ok(live.served > 0);
  assert.deepEqual(replay(spec, actions), live);
  assert.equal(replay(spec, actions, 100).ticks, 100);
});

test('speed run has a weekly seed, all dishes, 15 customers and loss penalties', () => {
  const a = speedRun(new Date('2026-11-27T12:00:00Z'));
  const b = speedRun(new Date('2026-11-29T12:00:00Z'));
  const c = speedRun(new Date('2026-11-30T00:00:00Z'));
  assert.equal(a.key, b.key);
  assert.notEqual(a.key, c.key);
  const s = createShift(a.spec);
  assert.equal(s.arrivals.length, SPEED_CUSTOMERS);
  assert.deepEqual(new Set(s.kitchen.stations), new Set(['toaster', 'pot', 'grill', 'wok', 'griddle'])); // (the mixed menu's)
  while (s.phase === 'running') step(s);
  assert.equal(s.lost, SPEED_CUSTOMERS);
  assert.equal(s.passed, 0);
  assert.equal(speedTime(s), Math.round((s.t + 10 * SPEED_CUSTOMERS) * 100) / 100);
});

test('daily uses Singapore dates and standard stall; shop prices increase and cap', () => {
  assert.equal(dayKey(new Date('2026-11-27T15:59:00Z')), '2026-11-27');
  assert.equal(dayKey(new Date('2026-11-27T16:00:00Z')), '2026-11-28');
  const d = daily('2026-11-28');
  assert.equal(d.number, 2);
  assert.deepEqual(d.spec.upgrades, {});
  assert.deepEqual(schedule(d.spec), schedule(daily('2026-11-28').spec));
  for (const [id, upgrade] of Object.entries(UPGRADES)) {
    assert.ok(upgrade.costs.every((cost, i) => i === 0 || cost > upgrade.costs[i - 1]));
    assert.equal(upgradeCost(id, upgrade.costs.length), null);
  }
  assert.ok(Object.values(DECOR).every(d => d.cost > 0));
});

test('the wok and the griddle cook a built dish whole; prata must be flipped or it burns', () => {
  const s = customers([['curryPuff', 'prata']]);
  // the wok: not until it's built, then in it goes, and out it comes golden
  assert.equal(placeBase(s, 'pastry', 0), true);
  assert.equal(addIngredient(s, 'potato', 0), true);
  assert.equal(cookDish(s, 0), false, 'not built yet');
  assert.equal(addIngredient(s, 'curry', 0), true);
  assert.equal(cook(s, 'wok'), false, 'the wok cooks built dishes only');
  assert.equal(cookDish(s, 0), true);
  assert.equal(s.prep[0], null);
  assert.equal(takeOut(s, 'wok'), false, 'still frying');
  advance(s, STATIONS.wok.cook + .1);
  assert.equal(takeOut(s, 'wok', 1), true);
  assert.equal(dishOf(s.prep[1]), 'curryPuff');
  assert.equal(addIngredient(s, 'curry', 1), false, 'nothing goes into a cooked dish');
  // the griddle: halfway it waits to be flipped; left too long, it burns
  assert.equal(placeBase(s, 'dough', 0), true);
  assert.equal(cookDish(s, 0), true);
  advance(s, STATIONS.griddle.cook / 2 + .1);
  assert.equal(s.stations.griddle.slots[0].state, 'flip');
  assert.equal(takeOut(s, 'griddle'), false, 'flip it first');
  advance(s, STATIONS.griddle.burn + .1);
  assert.equal(s.stations.griddle.slots[0].state, 'burnt');
  assert.equal(flip(s, 'griddle'), false);
  assert.equal(act(s, 'bin-burnt', 'griddle'), true);
  assert.equal(act(s, 'flip', 'griddle'), false);
});

test('a shift comes in waves: busier in the lunch and dinner rushes, someone waiting at opening', () => {
  for (const day of [5, 8, 12]) {
    const people = schedule({ day, seed: 'waves' });
    const inWave = name => {
      const k = WAVES.findIndex(w => w[2] === name);
      return people.filter(p => p.at >= WAVES[k][0] && p.at < WAVES[k + 1][0]).length / (WAVES[k + 1][0] - WAVES[k][0]);
    };
    assert.equal(people[0].at, 1.5);
    assert.ok(inWave('lunch') > 1.8 * inWave('breather'), `day ${day}: the lunch rush is busier`);
    assert.ok(inWave('dinner') > 1.5 * inWave('open'), `day ${day}: the dinner rush is busier`);
    assert.ok(people.every((p, i) => i === 0 || p.at >= people[i - 1].at), 'in arrival order');
    assert.ok(people.every(p => p.at <= SHIFT - 20));
  }
  const s = createShift({ day: 8, seed: 'waves' });
  const waves = [];
  while (s.phase === 'running') {
    step(s);
    for (const e of s.events) if (e.type === 'wave') waves.push(e.wave);
    s.events.length = 0;
  }
  assert.deepEqual(waves, ['lunch', 'breather', 'dinner', 'closing']);
});

test('a free seat fills by itself: the next customer due soon walks straight in (not in a speed run)', () => {
  const s = createShift({ day: 3, seed: 'walk-in' });
  step(s);
  // at opening every seat is free: everyone due within WALK_IN seconds sits down at once
  const due = s.arrivals.filter(p => p.at <= s.t + WALK_IN).length;
  assert.equal(s.seats.filter(Boolean).length, Math.min(s.seats.length, due));
  // serve someone: their seat soon takes the next customer due, well before their timetable says
  const c = s.seats.findIndex(Boolean);
  for (const d of s.seats[c].order) {
    act(s, 'base', DISHES[d].base, -1);
    for (const i of DISHES[d].has) if (!INGREDIENTS[i].cooked) act(s, 'add', i, -1);
    if (DISHES[d].has.some(i => INGREDIENTS[i].cooked)) {
      for (const i of DISHES[d].has.filter(x => INGREDIENTS[x].cooked)) {
        act(s, 'cook', INGREDIENTS[i].cooked);
        advance(s, 4.5);
        act(s, 'add', i, -1);
      }
    }
    act(s, 'serve', s.prep.findIndex(x => dishOf(x) === d), c);
  }
  const next = s.arrivals[s.next];
  advance(s, 1.5);
  if (next.at > s.t + WALK_IN) assert.equal(s.next, s.arrivals.indexOf(next), 'not called in too early');
  else assert.ok(s.seats.some(x => x && x.id === next.id), 'walked in early');
  assert.equal(act(s, 'call', 0), false, 'no bell');
  // a speed run keeps its fixed line
  const speed = createShift(speedRun(new Date('2026-11-30T12:00:00Z')).spec);
  step(speed);
  assert.equal(speed.seats.filter(Boolean).length, speed.arrivals.filter(p => p.at <= speed.t).length);
});

test('serving everyone closes the stall early, with a bonus for the time left (less if some left unhappy)', () => {
  const s = createShift({ day: 1, seed: 'early' });
  for (let guard = 0; s.phase === 'running' && guard < 20000; guard++) {
    const c = s.seats.findIndex(x => x && !x.leaving);
    if (c >= 0 && !s.prep.some(Boolean)) {
      for (const d of s.seats[c].order) {
        act(s, 'base', DISHES[d].base, -1);
        for (const i of DISHES[d].has) act(s, 'add', i, -1);
        act(s, 'serve', s.prep.findIndex(Boolean), c);
      }
    }
    step(s);
  }
  assert.equal(s.phase, 'over');
  assert.equal(s.lost + s.passed, 0);
  assert.ok(s.early > 10, `closed ${s.early} s early`);
  assert.equal(s.earlyBonus, Math.round(s.early * EARLY_BONUS * 100) / 100);
  assert.ok(s.events.some(e => e.type === 'closed-early'));
  // nobody served: no bonus, whenever it ends
  const idle = createShift({ day: 1, seed: 'early' });
  while (idle.phase === 'running') step(idle);
  assert.equal(idle.coins, 0);
});

test('co-op stalls get more customers, seats and counter spots', () => {
  assert.deepEqual([1, 2, 3, 4].map(seatsFor), [4, 5, 5, 6]);
  assert.deepEqual([1, 2, 3, 4].map(n => prepFor(n)), [3, 5, 6, 6]);
  const solo = schedule({ day: 6, seed: 'team' }).length;
  assert.ok(schedule({ day: 6, seed: 'team', players: 2 }).length > 1.4 * solo);
  const s = createShift({ day: 6, seed: 'team', players: 2 });
  assert.equal(s.players, 2);
  assert.equal(s.seats.length, 5);
  assert.equal(s.prep.length, 5);
  assert.equal(createShift({ day: 6, players: 9 }).players, 1, 'out-of-range teams play solo');
});

test('the leaderboard server replays with this exact copy of the rules', async () => {
  // The Hawker Haggle server keeps a copy at server/hh/hawker_rush_rules/engine.mjs to check saved runs.
  // If you change engine.mjs: copy it there too (and raise ENGINE in competition.mjs and hawker_rush.py if old runs
  // would replay differently), then update this fingerprint.
  const { createHash } = await import('node:crypto');
  const { readFile } = await import('node:fs/promises');
  const text = await readFile(new URL('../games/hawker-rush/public/engine.mjs', import.meta.url));
  assert.equal(createHash('sha256').update(text).digest('hex'), '101afa4d8004d415cae6370880b4d942d7367881b0ee67890a747e5eec05cfc0');
});

test('a phone showing an old copy moves to a newer release (and only a newer one)', async () => {
  const { newerBuild, updateUrl } = await import('../games/hawker-rush/public/updates.mjs');
  assert.equal(newerBuild('104', { build: 107 }), 107);
  assert.equal(newerBuild('107', { build: 107 }), null);
  assert.equal(newerBuild('108', { build: 107 }), null);
  assert.equal(newerBuild('development', { build: 107 }), null); // (a local copy never reloads)
  assert.equal(newerBuild('104', {}), null);
  assert.equal(updateUrl('https://x.test/games/hawker-rush/?room=ABCDE', 107), 'https://x.test/games/hawker-rush/?room=ABCDE&v=107');
});

test('helping friends clear a day saves it; the next day opens once every day before it is cleared', async () => {
  const { clearDay, canPlay } = await import('../games/hawker-rush/public/progress.mjs');
  const save = { day: 2, best: { 1: 3 } };
  assert.equal(clearDay(save, 8, 2), null); // (with friends, ahead of my own progress)
  assert.equal(save.best[8], 2);
  assert.equal(save.day, 2);
  assert.ok(canPlay(save, 8) && !canPlay(save, 9) && !canPlay(save, 5));
  for (const day of [2, 3, 4, 5, 6]) clearDay(save, day, 1);
  assert.equal(save.day, 7);
  assert.equal(clearDay(save, 7, 3), 9); // (clearing day 7 skips the day 8 already cleared)
  assert.ok(canPlay(save, 9) && !canPlay(save, 10));
  assert.equal(clearDay(save, 8, 1), null); // (a worse go keeps the best stars)
  assert.equal(save.best[8], 2);
  assert.equal(clearDay(save, 9, 0), null); // (no stars: not cleared)
  assert.equal(save.day, 9);
});

test('co-op pay: what the shift would pay one cook, plus a teamwork bonus (+50% / +60% / +75% for 2 / 3 / 4)', async () => {
  const { teamPay, crowdFor } = await import('../games/hawker-rush/public/rewards.mjs');
  // (the crowd size must match the rules: a team really gets that many times the customers)
  for (const players of [2, 3, 4]) {
    const solo = createShift({ day: 15, seed: 'pay', mode: 'day' }).arrivals.length;
    const team = createShift({ day: 15, seed: 'pay', mode: 'day', players }).arrivals.length;
    assert.equal(team, Math.round(solo * crowdFor(players)));
  }
  assert.equal(teamPay(467, 4), 291.88); // (467 / 2.8 = 166.79 solo pay, +75%)
  assert.equal(teamPay(220, 3), 160); // (220 / 2.2 = 100 → +60%)
  assert.equal(teamPay(160, 2), 150); // (160 / 1.6 = 100 → +50%)
  assert.equal(teamPay(100, 1), 100); // (alone in a stall: no bonus)
  assert.equal(teamPay(0, 3), 0);
});

test('bonus goals: one for every story day, counted from what the shift served', async () => {
  const { bonusGoal, goalProgress } = await import('../games/hawker-rush/public/goals.mjs');
  const { endless } = await import('../games/hawker-rush/public/engine.mjs');
  for (let day = 1; day <= DAYS + 200; day++) {
    const goal = bonusGoal(day);
    const festival = endless(day)?.twist === 'festival';
    assert.ok(goal.text && goal.reward >= 15 && goal.reward <= (festival ? 90 : 45), `day ${day}`);
    if (goal.kind === 'dish') assert.ok(menuFor(day).includes(goal.dish), `day ${day}: ${goal.dish} is on the menu`);
  }
  const base = { served: 8, burnt: 0, lost: 0, passed: 0, bestCombo: 3, tips: 10, early: 0, dishes: { curryPuff: 2 }, perfect: 1 };
  assert.deepEqual(goalProgress(bonusGoal(3), base), { done: false, short: '2/3' });
  assert.equal(goalProgress(bonusGoal(3), { ...base, dishes: { curryPuff: 3 } }).done, true);
  assert.equal(goalProgress(bonusGoal(4), base).done, false); // (no burns: only counts once the shift is over)
  assert.equal(goalProgress(bonusGoal(4), { ...base, over: true }).done, true);
  assert.equal(goalProgress(bonusGoal(4), { ...base, over: true, burnt: 1 }).done, false);
});

test('collections: dish medals, customer stickers and achievements each pay once', async () => {
  const { collect, newAchievements, masteryOf } = await import('../games/hawker-rush/public/collection.mjs');
  const c = { dishes: { kopi: 8 }, people: {} };
  const news = collect(c, { kopi: 25, teh: 3 }, { auntie: 1 });
  assert.deepEqual(news.map(n => n.kind + ':' + n.id + (n.tier ? ':' + n.tier.name : '')), ['mastery:kopi:Bronze', 'mastery:kopi:Silver', 'sticker:auntie']);
  assert.equal(c.dishes.kopi, 33);
  assert.equal(masteryOf(33), 2);
  assert.deepEqual(collect(c, {}, { auntie: 1 }), []); // (a sticker comes once)
  assert.deepEqual(newAchievements({ first: true }, { first: true, combo10: true }).map(a => a.id), ['combo10']);
});

test('the daily gift: once a day, growing with a streak of days in a row', async () => {
  const { claimGift, GIFTS } = await import('../games/hawker-rush/public/gift.mjs');
  const first = claimGift(null, '2026-11-28');
  assert.deepEqual(first, { gift: { last: '2026-11-28', streak: 1 }, amount: GIFTS[0], streak: 1 });
  assert.equal(claimGift(first.gift, '2026-11-28'), null);
  assert.equal(claimGift({ last: '2026-12-05', streak: 3 }, '2026-11-28'), null); // (winding the clock back gives nothing)
  const next = claimGift(first.gift, '2026-11-29');
  assert.equal(next.streak, 2);
  assert.equal(claimGift({ last: '2026-11-30', streak: 6 }, '2026-12-01').amount, GIFTS[6]); // (across months)
  assert.equal(claimGift({ last: '2026-12-01', streak: 7 }, '2026-12-02').amount, GIFTS[0]); // (a new week)
  assert.equal(claimGift({ last: '2026-11-26', streak: 5 }, '2026-11-28').streak, 1); // (missed a day)
});

test('Fever time: every 5th serve in a row doubles tips for a few seconds; someone storming off ends it', async () => {
  const { FEVER_EVERY, FEVER_TIME } = await import('../games/hawker-rush/public/engine.mjs');
  const s = customers(Array.from({ length: 8 }, () => ['kopi']), { mode: 'day' });
  s.arrivals.forEach(p => { p.patience = 400; });
  const paid = [];
  for (let k = 0; k < 7; k++) {
    while (!s.seats.some(c => c && !c.leaving)) step(s);
    const seat = s.seats.findIndex(c => c && !c.leaving);
    build(s, 'kopi');
    const before = s.coins;
    assert.equal(serve(s, s.prep.findIndex(Boolean), seat), true);
    paid.push({ amount: s.coins - before, fever: s.events.filter(e => e.type === 'paid').pop().fever });
    s.events.length = 0;
    if (k === FEVER_EVERY - 1) assert.ok(s.feverUntil > s.t && s.fevers === 1, 'fever starts on the 5th in a row');
  }
  assert.equal(paid.slice(0, FEVER_EVERY).some(p => p.fever), false);
  assert.ok(paid[FEVER_EVERY].fever, 'the next serve is a fever serve');
  // a customer storming off ends it
  s.feverUntil = s.t + FEVER_TIME;
  const waiting = s.seats.findIndex(c => c && !c.leaving);
  if (waiting >= 0) {
    s.seats[waiting].left = TICK / 2;
    step(s);
    assert.ok(s.feverUntil <= s.t && s.events.some(e => e.type === 'fever-end'));
  }
});

test('special customers: critics, big groups and regulars (never in a speed run), the same for everyone', async () => {
  const { REGULARS, CRITIC_FINE } = await import('../games/hawker-rush/public/engine.mjs');
  const kinds = {}, regularIds = new Set();
  for (let k = 0; k < 30; k++) {
    const people = schedule({ day: 12, seed: 'sp' + k });
    assert.deepEqual(people, schedule({ day: 12, seed: 'sp' + k })); // (deterministic)
    const today = people.filter(p => p.regular).map(p => p.regular);
    assert.equal(new Set(today).size, today.length, 'a regular comes once a shift');
    for (const p of people) {
      if (p.kind) kinds[p.kind] = (kinds[p.kind] ?? 0) + 1;
      if (p.kind === 'group') assert.ok(p.order.length >= 3);
      if (p.kind === 'regular') {
        const r = REGULARS.find(x => x.id === p.regular);
        assert.equal(p.order[0], r.fav);
        assert.equal(p.who, r.who);
        regularIds.add(r.id);
      }
    }
  }
  assert.ok(kinds.critic > 0 && kinds.group > 0 && kinds.regular > 0, JSON.stringify(kinds));
  assert.ok(regularIds.size >= 4);
  for (let k = 0; k < 5; k++) assert.ok(schedule({ mode: 'speed', seed: 'sp' + k }).every(p => !p.kind));
  assert.ok(schedule({ day: 1, seed: 'x' }).every(p => !p.kind)); // (day 1 is just kopi)
  // a critic who storms off costs a little (never below nothing)
  const s = customers([['kopi']]);
  s.seats[0].kind = 'critic';
  s.coins = 3;
  s.seats[0].left = TICK / 2;
  step(s);
  assert.equal(s.coins, 0);
  assert.ok(s.events.some(e => e.type === 'angry' && e.review === 'bad' && e.fine === 3 && e.fine <= CRITIC_FINE));
});

test('the late days ease off: a slower-growing crowd, a learning day for roti telur, a gentler first star', () => {
  const count = day => schedule({ day, seed: 'curve' }).length;
  assert.deepEqual([1, 5, 8, 10].map(count), [10, 16, 19, 22]); // (days 1–10 as before)
  assert.equal(count(11), 21); // (roti telur's first day: a smaller crowd)
  assert.deepEqual([12, 13, 15].map(count), [23, 24, 25]);
  const s8 = createShift({ day: 8, seed: 'g' }), s9 = createShift({ day: 9, seed: 'g' });
  const worth = s => s.arrivals.reduce((n, p) => n + p.order.reduce((t, d) => t + DISHES[d].price, 0), 0);
  assert.equal(s8.goal[0], Math.round(worth(s8) * .45));
  assert.equal(s9.goal[0], Math.round(worth(s9) * .38));
  assert.equal(s9.goal[2], Math.round(worth(s9) * 1.05));
});

test('daily missions: three a day, the same all day, counted from shifts, paid once', async () => {
  const { dailyMissions, missionsFor, progress } = await import('../games/hawker-rush/public/missions.mjs');
  for (let k = 0; k < 40; k++) {
    const date = `2026-12-${String(1 + (k % 28)).padStart(2, '0')}`;
    const list = dailyMissions(date, 1 + (k % 15));
    assert.equal(list.length, 3);
    assert.equal(new Set(list.map(m => m.kind)).size, 3);
    assert.deepEqual(list, dailyMissions(date, 1 + (k % 15))); // (the same all day)
    for (const m of list) {
      assert.ok(m.text && m.need >= 1 && m.pay > 0);
      if (m.kind === 'dish') assert.ok(menuFor(Math.min(15, 1 + (k % 15))).includes(m.dish));
      if (m.kind === 'regulars') assert.ok(1 + (k % 15) >= 2);
    }
  }
  const today = missionsFor(null, '2026-12-01', 5);
  assert.equal(missionsFor(today, '2026-12-01', 9), today);            // (kept for the day)
  assert.equal(missionsFor(today, '2026-11-30', 9), today);            // (a clock wound back keeps them)
  assert.notEqual(missionsFor(today, '2026-12-02', 9), today);         // (a new day, new missions)
  today.list = [{ kind: 'served', need: 10, have: 0, done: false, pay: 15 }, { kind: 'combo', need: 5, have: 0, done: false, pay: 15 },
    { kind: 'shifts', need: 2, have: 0, done: false, pay: 10 }];
  let r = progress(today, { served: 6, bestCombo: 4, dishes: {} });
  assert.deepEqual([r.done.length, r.bonus], [0, false]);
  r = progress(today, { served: 7, bestCombo: 5, dishes: {} });
  assert.deepEqual(r.done.map(m => m.kind), ['served', 'combo', 'shifts']);
  assert.equal(r.bonus, true);
  assert.equal(today.list[0].have, 10);
  r = progress(today, { served: 9, bestCombo: 9, dishes: {} });
  assert.deepEqual([r.done.length, r.bonus], [0, false]);             // (paid once)
});

test('the stall level: XP from every shift, levels at 30, 90, 180…, decorations on the way', async () => {
  const { levelAt, xpForLevel, xpFor, decorAt, levelPay } = await import('../games/hawker-rush/public/missions.mjs');
  assert.deepEqual([0, 29, 30, 89, 90, 179, 180, 300].map(levelAt), [1, 1, 2, 2, 3, 3, 4, 5]);
  for (let n = 1; n < 60; n++) {
    assert.equal(levelAt(xpForLevel(n)), n);
    assert.equal(levelAt(xpForLevel(n + 1) - 1), n);
  }
  assert.equal(xpFor({ served: 12, stars: 3, missions: 1 }), 12 + 9 + 10);
  assert.deepEqual(decorAt(4), { bunting: true });
  assert.deepEqual(Object.keys(decorAt(12)), ['bunting', 'fairy', 'flowers', 'star']);
  assert.equal(levelPay(20), 100);
});

test('endless days: streets of ten, every twist once a street, a menu of the day, and a ceiling on how busy', async () => {
  const { endless, TWISTS, STREET, schedule, createShift, menuFor, DISHES, DAYS } = await import('../games/hawker-rush/public/engine.mjs');
  assert.equal(endless(DAYS), null);
  assert.deepEqual(endless(DAYS + 1), endless(DAYS + 1)); // (built from the day's number alone)
  for (let street = 0; street < 60; street++) {
    const days = Array.from({ length: STREET }, (_, k) => endless(DAYS + 1 + street * STREET + k));
    assert.equal(days[0].twist, 'opening');
    assert.equal(days[STREET - 1].twist, 'festival');
    const middle = days.slice(1, -1).map(d => d.twist);
    assert.equal(new Set(middle).size, middle.length, `street ${street + 1}: no twist twice`);
    for (const d of days) {
      assert.ok(TWISTS[d.twist] && d.busy >= 0 && d.busy <= 1);
      assert.ok(d.menu.length >= 6 && d.menu.every(id => DISHES[id]));
      assert.ok(d.special.every(id => d.menu.includes(id)));
      assert.ok((TWISTS[d.twist].menu ?? []).every(id => d.menu.includes(id)), `${d.twist} has its own dishes`);
    }
    if (street > 0) assert.ok(days[3].busy >= endless(DAYS + 1 + (street - 1) * STREET + 3).busy); // (streets only get busier…)
  }
  assert.equal(endless(DAYS + 10).menu.length, CLASSIC.length); // (a festival night: the whole menu)
  for (const st of Object.keys(STALLS)) assert.deepEqual(endless(DAYS + 10, st).menu, poolFor(st)); // (at every stall)
  for (const day of [DAYS + 1, 100, 1000, 100000]) {
    const people = schedule({ day, seed: 'x' });
    assert.ok(people.length <= 32, `day ${day}: ${people.length} customers`); // (…up to a ceiling)
    assert.ok(people.every(p => p.order.every(d => menuFor(day).includes(d))));
  }
  // the kitchen twists change the stall itself
  const find = twist => { for (let d = DAYS + 1; ; d++) if (endless(d).twist === twist) return d; };
  assert.equal(createShift({ day: find('tiny'), seed: 1 }).prep.length, 2);
  const gas = createShift({ day: find('gas'), seed: 1 });
  assert.ok(Object.values(gas.stations).every(st => st.slots.length === 1));
  assert.deepEqual(createShift({ day: find('fierce'), seed: 1 }).heat, [.7, .65]);
  assert.equal(createShift({ day: 12, seed: 1 }).heat, undefined); // (story days are as they were)
});

test('stalls: thirteen stories of 15 days, each its own dishes and kitchen', async () => {
  const { OPEN_AT, REGULARS, favOf, stallOf, endless, twistsFor } = await import('../games/hawker-rush/public/engine.mjs');
  const { canPlay, clearDay } = await import('../games/hawker-rush/public/progress.mjs');
  assert.deepEqual(Object.keys(STALLS), ['kopitiam', 'drinks', 'prata', 'chickenrice', 'banmian', 'ckt', 'nasilemak', 'laksa', 'dimsum', 'claypot',
    'western', 'dessert', 'caifan']);
  assert.equal(OPEN_AT, 5);
  assert.equal(stallOf('nope'), null);
  // every recipe is its own (a dish on the counter is exactly one dish)
  const recipes = Object.values(DISHES).map(d => `${d.base}|${[...d.has].sort()}|${Boolean(d.cook)}`);
  assert.equal(new Set(recipes).size, recipes.length);
  for (const [st, stall] of Object.entries(STALLS)) {
    assert.deepEqual(menuFor(1, st), newOn(1, st));
    assert.ok(newOn(1, st).length >= 1);
    for (let day = 2; day <= 11; day++) assert.ok(newOn(day, st).length >= 1, `${st} day ${day}: something new`);
    assert.deepEqual(newOn(12, st), []);
    assert.deepEqual(menuFor(DAYS, st), Object.keys(stall.menu));
    const k = kitchenFor(DAYS, st);
    // (cai fan is a display of trays: 16 dishes and 2 gravies, in rows of its own, with no stoves)
    assert.ok(k.ingredients.length <= (st === 'caifan' ? 18 : 15) && k.stations.length <= 5 && k.bases.length <= 4, `${st}: the kitchen fits`);
    for (const r of REGULARS) assert.ok(stall.menu[favOf(r, st)], `${st}: ${r.id}'s favourite is on the menu`);
    for (const t of twistsFor(st)) assert.ok(t, st);
    // a stall's shifts only order its dishes, and differ from the mixed menu's
    for (const day of [1, 6, 15, 37]) {
      const menu = menuFor(day, st);
      for (const p of schedule({ day, seed: 'x', stall: st })) assert.ok(p.order.every(d => menu.includes(d)), `${st} day ${day}`);
    }
    assert.equal(createShift({ day: 3, seed: 'x', stall: st }).stall, st);
    assert.ok(endless(DAYS + 3, st));
  }
  assert.equal(createShift({ day: 3, seed: 'x' }).stall, undefined); // (no stall: the mixed menu, as before)
  assert.equal(createShift({ day: 3, seed: 'x', stall: 'nope' }).stall, undefined);
  // a dish of another stall can't be started on this stall's counter
  const s = customers([['kopi']], { stall: 'kopitiam' });
  assert.equal(placeBase(s, 'glass', 0), false);
  assert.deepEqual(couldBe({ base: 'cup', has: ['kopi', 'teh'] }, poolFor(null)), []); // (no yuan yang on the mixed menu)
  assert.deepEqual(couldBe({ base: 'cup', has: ['kopi', 'teh'] }, poolFor('kopitiam')), ['yuanyang']);
  // progress per stall: days in a row, cleared ahead with friends
  const prog = { day: 1, best: {} };
  for (let d = 1; d <= OPEN_AT; d++) clearDay(prog, d, 1);
  assert.equal(prog.day, OPEN_AT + 1);
  assert.ok(canPlay(prog, OPEN_AT + 1) && !canPlay(prog, OPEN_AT + 2));
});

test('a stove tap acts on the place tapped: cook there, bin the burnt food there', () => {
  const s = createShift({ day: 2, seed: 'x', stall: 'kopitiam' });
  assert.ok(act(s, 'cook', 'toaster', 1));
  assert.equal(s.stations.toaster.slots[0], null);
  assert.equal(s.stations.toaster.slots[1].state, 'cooking');
  assert.ok(act(s, 'cook', 'toaster', 1)); // (that place is busy: the first free one)
  assert.equal(s.stations.toaster.slots[0].state, 'cooking');
  s.stations.toaster.slots = [{ t: 0, state: 'burnt' }, { t: 0, state: 'burnt' }];
  assert.ok(act(s, 'bin-burnt', 'toaster', 1));
  assert.equal(s.stations.toaster.slots[1], null);
  assert.equal(s.stations.toaster.slots[0].state, 'burnt');
  assert.ok(act(s, 'bin-burnt', 'toaster', 1)); // (nothing burnt there: the first burnt one, as before)
  assert.equal(s.stations.toaster.slots[0], null);
  assert.equal(act(s, 'bin-burnt', 'toaster'), false);
});

test('the new stalls: every station has a drawing of its own, and every tray an icon', async () => {
  const Art = await import('../games/hawker-rush/public/art.mjs');
  const griddle = Art.station('griddle', [null, null]);
  for (const id of Object.keys(STATIONS)) if (id !== 'griddle') assert.notEqual(Art.station(id, [null, null]), griddle, id);
  const cup = Art.icon('cup');
  for (const st of Object.keys(STALLS)) {
    const k = kitchenFor(DAYS, st);
    for (const id of [...k.ingredients, ...k.bases]) if (id !== 'cup') assert.notEqual(Art.icon(id), cup, `${st}: ${id}`);
  }
});


test('the menu of the day: small story menus with every dish on its debut day; the boards change only from 30 Nov', async () => {
  const { servedMenu, newOn, daily, speedRun, kitchenOf } = await import('../games/hawker-rush/public/engine.mjs');
  for (const [st, stall] of Object.entries(STALLS)) {
    for (let day = 1; day <= DAYS; day++) {
      const menu = servedMenu({ day, stall: st });
      const cap = (st === 'caifan' ? [5, 6, 8] : [4, 5, 6])[day <= 5 ? 0 : day <= 10 ? 1 : 2];
      assert.ok(menu.length <= Math.max(cap, newOn(day, st).length), `${st} day ${day}: ${menu.length} dishes`);
      for (const d of newOn(day, st)) assert.ok(menu.includes(d), `${st} day ${day}: ${d} on its debut day`);
      assert.deepEqual(createShift({ day, seed: 'm', stall: st }).menu, menu);   // (the same for everyone, any seed)
      assert.deepEqual(servedMenu({ day, stall: st, seed: 'other' }), menu);
    }
    for (const d of Object.keys(stall.menu)) assert.ok(servedMenu({ day: stall.menu[d], stall: st }).includes(d));
  }
  // the Daily Rush and Speed Run: the whole mixed menu until the cutover, six dishes after (the same for everyone)
  assert.equal(servedMenu(daily('2026-11-29').spec).length, 13);
  assert.equal(servedMenu(daily('2026-11-30').spec).length, 6);
  assert.equal(servedMenu(speedRun(new Date(Date.UTC(2026, 10, 29))).spec).length, 13);
  assert.equal(servedMenu(speedRun(new Date(Date.UTC(2026, 10, 30))).spec).length, 6);
  const today = servedMenu(daily('2026-12-01').spec);
  assert.deepEqual(createShift(daily('2026-12-01').spec).kitchen, kitchenOf(today));
  for (const p of schedule(daily('2026-12-01').spec)) assert.ok(p.order.every(d => today.includes(d)));
});

test('a stall\'s equipment and boosts: they help at a stall, and never in the Daily Rush or Speed Run', async () => {
  const { upgradesFor, daily, speedRun, BOOSTS } = await import('../games/hawker-rush/public/engine.mjs');
  // equipment: the stall's stoves faster, slower to burn; cai fan (no stoves): more patient customers
  const plain = createShift({ day: 5, seed: 'g', stall: 'ckt' }), geared = createShift({ day: 5, seed: 'g', stall: 'ckt', upgrades: { gear: 3 } });
  assert.deepEqual(geared.upgrades, { gear: 3 });
  const cf = schedule({ day: 5, seed: 'g', stall: 'caifan' }), cf3 = schedule({ day: 5, seed: 'g', stall: 'caifan', upgrades: { gear: 3 } });
  assert.ok(cf3.every((p, i) => Math.abs(p.patience / cf[i].patience - 1.18) < .01));
  assert.ok(plain.arrivals.every((p, i) => p.patience === geared.arrivals[i].patience));   // (ckt: its stoves, not patience)
  // boosts: one shift's help
  const calm = schedule({ day: 5, seed: 'g', stall: 'laksa', upgrades: { calm: 1 } }), base = schedule({ day: 5, seed: 'g', stall: 'laksa' });
  assert.ok(calm.every((p, i) => Math.abs(p.patience / base[i].patience - 1.25) < .01));
  assert.equal(createShift({ day: 5, seed: 'g', stall: 'laksa', upgrades: { spot: 1 } }).prep.length, createShift({ day: 5, seed: 'g', stall: 'laksa' }).prep.length + 1);
  assert.deepEqual(Object.keys(BOOSTS), ['calm', 'lucky', 'spot', 'mercy', 'opening']);
  // never without a stall: the Daily Rush and Speed Run the same for everyone
  const extra = { gear: 3, calm: 1, lucky: 1, spot: 1 };
  for (const spec of [daily('2026-12-02').spec, speedRun(new Date(Date.UTC(2026, 11, 2))).spec]) {
    const a = createShift(spec), b = createShift({ ...spec, upgrades: extra });
    assert.deepEqual(b.upgrades, {});
    assert.equal(JSON.stringify(a), JSON.stringify(b));
  }
  assert.deepEqual(upgradesFor({ fan: 2, ...extra }, null), { fan: 2 });
});

test('a stall\'s signature dish sells for more and is ordered more; an extra table seats one more', async () => {
  const { sigDish, SIG_BONUS, daily } = await import('../games/hawker-rush/public/engine.mjs');
  const menu = Object.keys(STALLS.laksa.menu);
  assert.equal(sigDish({ sig: 1 }, 'laksa'), menu[0]);
  assert.equal(sigDish({ sig: 1 }, null), null);
  // ordered more often (over many shifts), and only that stall's dish
  const { servedMenu } = await import('../games/hawker-rush/public/engine.mjs');
  const pick = servedMenu({ day: 15, stall: 'laksa' })[1], sig = menu.indexOf(pick) + 1;
  let plain = 0, starred = 0;
  for (let k = 0; k < 40; k++) {
    plain += schedule({ day: 15, seed: 's' + k, stall: 'laksa' }).flatMap(p => p.order).filter(d => d === pick).length;
    starred += schedule({ day: 15, seed: 's' + k, stall: 'laksa', upgrades: { sig } }).flatMap(p => p.order).filter(d => d === pick).length;
  }
  assert.ok(starred > plain * 1.2, `${plain} -> ${starred}`);
  assert.ok(SIG_BONUS > 1);
  // a table: one more seat at a stall; never in the Daily Rush
  assert.equal(createShift({ day: 5, seed: 't', stall: 'laksa', upgrades: { table: 1 } }).seats.length, createShift({ day: 5, seed: 't', stall: 'laksa' }).seats.length + 1);
  const d = daily('2026-12-02').spec;
  assert.equal(JSON.stringify(createShift({ ...d, upgrades: { table: 1, sig: 2 } })), JSON.stringify(createShift(d)));
});

test('the extra table brings more, more patient customers; second chance and opening rush only at a stall', async () => {
  const E = await import('../games/hawker-rush/public/engine.mjs');
  const plain = schedule({ day: 10, seed: 'x', stall: 'laksa' }), tabled = schedule({ day: 10, seed: 'x', stall: 'laksa', upgrades: { table: 1 } });
  assert.ok(tabled.length > plain.length);
  const mean = list => list.reduce((t, p) => t + p.patience, 0) / list.length;
  assert.ok(mean(tabled) > mean(plain) * 1.1, `${mean(plain)} -> ${mean(tabled)}`);
  // the boosts do nothing in the Daily Rush
  const d = E.daily('2026-12-02').spec;
  assert.equal(JSON.stringify(createShift({ ...d, upgrades: { mercy: 1, opening: 1 } })), JSON.stringify(createShift(d)));
  assert.ok(E.BOOSTS.mercy && E.BOOSTS.opening && E.MERCY >= 1);
});

test('a local party: short pairing codes come back as the same connection details; the leader keeps the party', async () => {
  const L = await import('../games/hawker-rush/public/local.mjs');
  const sdp = ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
    'a=candidate:1 1 udp 2113937151 192.168.43.12 39811 typ host generation 0', 'a=candidate:2 1 tcp 1518280447 192.168.43.12 9 typ host tcptype active',
    'a=candidate:3 1 udp 2113939711 4b1c2c9e-1111-4222-8333-944455556666.local 50000 typ host', 'a=ice-ufrag:UPrZ', 'a=ice-pwd:X7K6Rl/18+drmiRpPVJB19VM',
    'a=fingerprint:sha-256 ' + Array.from({ length: 32 }, (_, i) => (i * 7).toString(16).toUpperCase().padStart(2, '0')).join(':'), 'a=setup:actpass'].join('\r\n') + '\r\n';
  const code = await L.pack('o', sdp);
  assert.ok(code.startsWith('HR2o') && code.length < 200, code);
  assert.equal(L.codeKind(code), 'o');
  assert.equal(await L.unpack(code, 'a'), null); // (a leader's code is never taken for a friend's)
  const back = await L.unpack(code, 'o');
  for (const part of ['a=ice-ufrag:UPrZ', 'a=ice-pwd:X7K6Rl/18+drmiRpPVJB19VM', sdp.match(/a=fingerprint:.*/)[0], '192.168.43.12 39811 typ host',
    '4b1c2c9e-1111-4222-8333-944455556666.local 50000 typ host', 'a=setup:actpass']) assert.ok(back.includes(part), part);
  assert.ok(!back.includes('tcp'));
  assert.equal(L.codeKind('https://example.com'), null);
  assert.equal(L.cleanName('  Ah   Hock!! '), 'Ah Hock');
  assert.equal(L.cleanName('x'), '');

  // the leader's party: a friend may only tap and cheer; a new friend hears nothing old
  const hub = L.makeHub('Mei', { hat: 'chefHat' });
  hub.rules = 15;
  const heard = [];
  const stop = hub.watch(d => heard.push(d));
  const channel = new EventTarget();
  channel.readyState = 'open';
  const said = [];
  channel.send = text => said.push(JSON.parse(text));
  channel.close = () => {};
  hub.send(0, { t: 'day', day: 3, stall: 'laksa' });
  hub.attach(channel);
  channel.dispatchEvent(Object.assign(new Event('message'), { data: JSON.stringify({ hello: { name: 'Bo', rules: 15 } }) }));
  assert.equal(said[0].welcome.seat, 1);
  channel.dispatchEvent(Object.assign(new Event('message'), { data: JSON.stringify({ id: 1, msg: { t: 'start', spec: {} } }) })); // (not a friend's to send)
  channel.dispatchEvent(Object.assign(new Event('message'), { data: JSON.stringify({ id: 2, msg: { t: 'emote', e: 'hi' } }) }));
  await new Promise(r => setTimeout(r, 20));
  const toFriend = said.filter(d => d.messages).flatMap(d => d.messages);
  assert.deepEqual(toFriend.map(m => m.t), ['day', 'roster']); // (the day picked, then the roster)
  assert.deepEqual(heard.flatMap(d => d.messages ?? []).filter(m => m.from === 1).map(m => m.t), ['emote']);
  assert.equal(hub.info().players.length, 2);
  // a friend on another version is turned away
  const other = new EventTarget();
  other.readyState = 'open';
  const told = [];
  other.send = text => told.push(JSON.parse(text));
  other.close = () => {};
  hub.attach(other);
  other.dispatchEvent(Object.assign(new Event('message'), { data: JSON.stringify({ hello: { name: 'Ah Hock', rules: 14 } }) }));
  assert.match(told[0].refused, /different versions/);
  stop();
  hub.close('done');
});

test('one dish a customer at every stall (a group: friends together, one dish each); the current boards as they began', async () => {
  const E = await import('../games/hawker-rush/public/engine.mjs');
  for (const stall of Object.keys(STALLS)) for (const day of [3, 9, 15, 30]) {
    const people = schedule({ day, seed: 'one', stall });
    assert.ok(people.every(p => p.order.length === 1), `${stall} ${day}`);
  }
  const groups = schedule({ day: 12, seed: 'g', stall: 'laksa' }).filter(p => p.kind === 'group');
  assert.ok(groups.length >= 2);
  // (the Daily Rush from 1 Dec, the Speed Run from the week of 7 Dec; before them, as they were)
  assert.ok(schedule(E.daily('2026-12-01').spec).every(p => p.order.length === 1));
  assert.ok(schedule(E.daily('2026-11-30').spec).some(p => p.order.length > 1));
  assert.ok(schedule(E.speedRun(new Date(Date.UTC(2026, 11, 8))).spec).every(p => p.order.length === 1));
  assert.ok(schedule(E.speedRun(new Date(Date.UTC(2026, 11, 2))).spec).some(p => p.order.length > 1));
});

test('a bigger team gets bigger stoves (one more place per extra cook, up to two); a cook alone as before', () => {
  const one = createShift({ day: 9, seed: 'team', stall: 'laksa' });
  const two = createShift({ day: 9, seed: 'team', stall: 'laksa', players: 2 });
  const four = createShift({ day: 9, seed: 'team', stall: 'laksa', players: 4 });
  for (const id of Object.keys(one.stations)) {
    assert.equal(two.stations[id].slots.length, one.stations[id].slots.length + 1);
    assert.equal(four.stations[id].slots.length, one.stations[id].slots.length + 2);
  }
});

test('Daily Rush pays its first run each day, with a streak bonus; Speed Run medals pay once a week', async () => {
  const { dailyPay, dailyStreakNow, speedMedals, medalFor } = await import('../games/hawker-rush/public/rewards.mjs');
  let s = null;
  const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07'];
  const bonuses = [];
  for (const d of days) {
    const got = dailyPay(s, d, 123.456);
    assert.equal(got.pay, 123.46);
    bonuses.push(got.bonus);
    s = got.state;
    assert.equal(dailyPay(s, d, 999), null, 'a second run the same day pays nothing');
  }
  assert.deepEqual(bonuses, [0, 0, 20, 0, 0, 0, 50]);
  assert.equal(s.streak, 7);
  assert.equal(dailyStreakNow(s, '2026-12-08'), 7, 'still alive the next day');
  assert.equal(dailyStreakNow(s, '2026-12-09'), 0, 'a missed day ends it');
  const after = dailyPay(s, '2026-12-09', 10);
  assert.equal(after.streak, 1);
  assert.equal(after.state.best, 7, 'the best streak is kept (for the title)');
  assert.equal(dailyPay({ last: '2026-12-10', streak: 3 }, '2026-12-09', 10), null, 'the clock wound back: nothing');

  assert.equal(medalFor(49.9).id, 'gold');
  assert.equal(medalFor(50).id, 'silver');
  assert.equal(medalFor(119.9).id, 'bronze');
  assert.equal(medalFor(120), null);
  let m = speedMedals(null, '2026-11-30', 80);
  assert.deepEqual(m.fresh.map(x => x.id), ['bronze']);
  assert.equal(m.pay, 20);
  m = speedMedals(m.state, '2026-11-30', 45);
  assert.deepEqual(m.fresh.map(x => x.id), ['gold', 'silver'], 'gold first time: the silver comes too');
  assert.equal(m.pay, 80);
  assert.equal(m.state.goldWeeks, 1);
  m = speedMedals(m.state, '2026-11-30', 40);
  assert.equal(m.pay, 0, 'a medal pays once a week');
  m = speedMedals(m.state, '2026-12-07', 48);
  assert.equal(m.pay, 100, 'a new week: all three again');
  assert.equal(m.state.goldWeeks, 2);
});

test('hints: less help, more pay (Light +10%, Off +20%), to the cent', async () => {
  const { hintBonus, HINT_LEVELS } = await import('../games/hawker-rush/public/rewards.mjs');
  assert.deepEqual(HINT_LEVELS, ['full', 'light', 'off']);
  assert.equal(hintBonus(123.45, 'full'), 0);
  assert.equal(hintBonus(123.45, 'light'), 12.35);
  assert.equal(hintBonus(123.45, 'off'), 24.69);
  assert.equal(hintBonus(-5, 'off'), 0);
  assert.equal(hintBonus(100, 'nonsense'), 0);
});
