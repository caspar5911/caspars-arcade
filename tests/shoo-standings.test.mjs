import assert from 'node:assert/strict';
import test from 'node:test';
import { createStandings, dayName, readPage } from '../games/shoo/public/standings.mjs';

const daily = (day, previous, next, rows = [], extra = {}) =>
  ({ scope: 'daily', today: '2027-01-02', day, previous, next, players: rows.length, rows, ...extra });
const row = (place, name, score, extra) => ({ place, name, score, ...extra });

function page(t, answer) {
  const element = () => Object.assign(new EventTarget(), {
    children: [], dataset: {}, hidden: false, disabled: false, textContent: '',
    setAttribute() {}, append(...items) { this.children.push(...items); }, replaceChildren(...items) { this.children = items; },
  });
  const nodes = {};
  const $ = name => nodes[name] ??= element();
  Object.assign($('standings'), { open: false, showModal() { this.open = true; }, close() { this.open = false; } });
  const asked = [];
  const before = globalThis.document;
  globalThis.document = { createElement: element };
  t.after(() => { globalThis.document = before; });
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (String(url).endsWith('arcade-config.json')) return Response.json({ server: 'https://arcade.test' });
    const body = JSON.parse(options.body);
    asked.push(body.scope === 'all' ? 'all' : body.day ?? 'today');
    return answer(body);
  });
  return {
    $, asked, screen: createStandings($),
    settle: async () => { for (let i = 0; i < 20; i++) await new Promise(resolve => setImmediate(resolve)); },
    tap: name => $(name).dispatchEvent(new Event('click')),
    list: () => $('standingsList').children.map(li => li.children.map(part =>
      part.children.length ? part.children.map(line => line.textContent).join('|') : String(part.textContent)).join(' ')),
  };
}

test('the leaderboard screen steps between the days with scores and back to today', async t => {
  const days = {
    today: daily('2027-01-02', '2026-12-30', null),
    '2026-12-30': daily('2026-12-30', '2026-12-22', '2027-01-02', [row(1, 'Mei', 2500, { gate: 12 }), row(2, 'Bo', 90, { you: true })]),
    '2026-12-22': daily('2026-12-22', null, '2026-12-30', [row(1, 'Bo', 50)]),
  };
  const { $, asked, screen, settle, tap, list } = page(t, ({ scope, day }) => Response.json(scope === 'all'
    ? { scope, today: '2027-01-02', players: 1, rows: [row(1, 'Mei', 12500, { gate: 12, day: '2026-12-30' })] } : days[day ?? 'today']));
  screen.open();
  await settle();
  assert.equal($('standings').open, true);
  assert.equal($('standingsTitle').textContent, 'Sat 2 Jan');
  assert.match($('standingsNote').textContent, /yet today/);
  assert.equal($('standingsAfter').disabled, true, 'nothing after today');
  tap('standingsBefore');
  await settle();
  assert.equal($('standingsTitle').textContent, 'Wed 30 Dec 2026');
  assert.equal($('standingsAbout').textContent, 'Final · 2 players');
  assert.deepEqual(list(), ['🥇 Mei 👑|Gate 12 2,500', '🥈 Bo 90']);
  assert.equal($('standingsList').children[1].dataset.you, 'true');
  assert.equal($('standingsToday').hidden, true, 'the arrow already goes there');
  tap('standingsBefore');
  await settle();
  assert.deepEqual(list(), ['🥇 Bo 50'], 'no crown for flying alone');
  assert.equal($('standingsBefore').disabled, true);
  assert.equal($('standingsToday').hidden, false);
  tap('standingsToday');
  await settle();
  assert.deepEqual(asked, ['today', '2026-12-30', '2026-12-22', 'today']);
  tap('standingsAll');
  await settle();
  assert.deepEqual(list(), ['🥇 Mei|Gate 12 · 30 Dec 2026 12,500']);
  assert.equal($('standingsBefore').hidden, true);
  screen.open();
  await settle();
  assert.equal(asked.at(-1), 'today', 'it always opens on today');
});

test('the leaderboard screen: a late answer never covers a newer page, and an unreachable server says so', async t => {
  const waiting = [];
  const { $, screen, settle, tap, list } = page(t, body => new Promise(resolve => waiting.push([body, resolve])));
  screen.open();
  await settle();
  tap('standingsAll');
  await settle();
  waiting[1][1](Response.json({ scope: 'all', today: '2027-01-02', players: 1, rows: [row(1, 'Mei', 7)] }));
  await settle();
  waiting[0][1](Response.json(daily('2027-01-02', null, null, [row(1, 'Bo', 5)])));
  await settle();
  assert.deepEqual(list(), ['🥇 Mei 7']);
  tap('standingsRefresh');
  await settle();
  waiting[2][1](new Response('', { status: 503 }));
  await settle();
  assert.match($('standingsNote').textContent, /Can't reach/);
  assert.deepEqual(list(), ['🥇 Mei 7'], 'what was there stays');
});

test('dates read well and odd pages are refused', () => {
  assert.equal(dayName('2026-12-22', '2026-12-23'), 'Tue 22 Dec');
  assert.equal(dayName('2026-12-22', '2027-01-02', false), '22 Dec 2026');
  assert.ok(readPage(daily('2026-12-22', null, null), 'daily'));
  for (const odd of [null, {}, daily('soon', null, null), daily('2026-12-22', 'x', null), daily('2026-12-22', null, null, [{ name: 'A' }])]) {
    assert.equal(readPage(odd, 'daily'), null);
  }
});
