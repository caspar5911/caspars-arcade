// 🏆 The leaderboard screen: any day's scores, and everyone's best ever. The server only reads; the arrows go
// straight to the nearest day somebody played (and back to today).
import * as lb from './leaderboard.mjs';

const MEDALS = ['🥇', '🥈', '🥉'];
const count = new Intl.NumberFormat('en-US');

/** "Tue 22 Dec", with the year when it isn't this one. */
export function dayName(day, today, weekday = true) {
  const date = new Date(day + 'T00:00:00Z');
  const part = options => date.toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });
  return [weekday ? part({ weekday: 'short' }) : '', date.getUTCDate(), part({ month: 'short' }),
    day.slice(0, 4) === today.slice(0, 4) ? '' : day.slice(0, 4)].filter(Boolean).join(' ');
}

const isDay = day => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day);
const isRow = row => Number.isSafeInteger(row?.score) && Number.isSafeInteger(row.place) && typeof row.name === 'string';

/** The server's page, or null if it doesn't look like one. */
export function readPage(page, scope) {
  return page?.scope === scope && isDay(page.today) && Array.isArray(page.rows) && page.rows.every(isRow) &&
    Number.isSafeInteger(page.players) && (page.mine === undefined || isRow(page.mine)) &&
    (scope === 'all' || isDay(page.day) && [page.previous, page.next].every(day => day === null || isDay(day))) ? page : null;
}

export function createStandings($) {
  const dialog = $('standings');
  const pages = new Map(); // (what the server said, shown at once when you come back to it)
  let scope = 'daily';
  let day = null; // (null: today, whichever day that is)
  let request = 0;
  let shown = null;

  const key = () => scope === 'all' ? 'all' : day ?? 'today';

  function item(row, page) {
    const li = document.createElement('li');
    if (row.you) li.dataset.you = 'true';
    const winner = row.place === 1 && scope === 'daily' && page.day !== page.today && page.players > 1;
    const small = [row.gate > 0 ? `Gate ${row.gate}` : '', isDay(row.day) ? dayName(row.day, page.today, false) : '']
      .filter(Boolean).join(' · ');
    const add = (parent, tag, className, text) => {
      const element = document.createElement(tag);
      element.className = className;
      element.textContent = text;
      parent.append(element);
      return element;
    };
    add(li, 'span', 'place', MEDALS[row.place - 1] ?? row.place);
    const who = add(li, 'span', 'who', '');
    add(who, 'b', 'name', row.name + (winner ? ' 👑' : ''));
    if (small) add(who, 'small', 'about', small);
    add(li, 'span', 'points', count.format(row.score));
    return li;
  }

  function draw() {
    const page = shown;
    for (const [name, button] of [['daily', $('standingsDaily')], ['all', $('standingsAll')]]) {
      button.setAttribute('aria-pressed', String(name === scope));
    }
    const daily = scope === 'daily';
    $('standingsBefore').hidden = $('standingsAfter').hidden = !daily;
    $('standingsBefore').disabled = !page?.previous;
    $('standingsAfter').disabled = !page?.next;
    const today = !page || page.day === page.today;
    const players = !page ? '' : page.players === 1 ? '1 player' : `${page.players} players`;
    $('standingsTitle').textContent = !daily ? 'Best score ever' : page ? dayName(page.day, page.today) : 'Today';
    $('standingsAbout').textContent = !page ? '' : !daily ? players : `${today ? 'Today' : 'Final'} · ${players}`;
    // (one tap back from far away; from the day before, the arrow does it)
    $('standingsToday').hidden = !daily || today || page.next === page.today;
    $('standingsList').replaceChildren(...(page?.rows ?? []).map(row => item(row, page)));
    $('standingsMine').replaceChildren(...page?.mine ? [item(page.mine, page)] : []);
    $('standingsMine').hidden = !page?.mine;
    if (page) note(page.rows.length ? '' : !daily || !today ? 'No scores yet.' : 'No scores yet today. Be the first!');
  }

  function note(text, bad = false) {
    $('standingsNote').textContent = text;
    $('standingsNote').dataset.bad = String(bad);
  }

  async function load() {
    const mine = ++request;
    const wanted = key();
    shown = pages.get(wanted) ?? null;
    draw();
    if (!shown) note('Loading…');
    $('standingsList').scrollTop = 0;
    try {
      const page = readPage(await lb.standings(scope, day), scope);
      if (!page) throw new Error('Could not read the leaderboard. Tap ↻ to try again.');
      pages.set(wanted, page);
      if (mine !== request) return;
      shown = page;
      draw();
    } catch (error) {
      if (mine === request) note(error.offline ? "Can't reach the leaderboard. Tap ↻ to try again." : error.message, true);
    }
  }

  function go(to) {
    if (!to) return;
    day = to === shown?.today ? null : to;
    load();
  }

  $('standingsBefore').addEventListener('click', () => go(shown?.previous));
  $('standingsAfter').addEventListener('click', () => go(shown?.next));
  $('standingsToday').addEventListener('click', () => go(shown?.today));
  for (const [name, button] of [['daily', $('standingsDaily')], ['all', $('standingsAll')]]) {
    button.addEventListener('click', () => { scope = name; load(); });
  }
  $('standingsRefresh').addEventListener('click', load);
  $('standingsBack').addEventListener('click', () => dialog.close());

  return {
    /** Always opens on today. */
    open() {
      scope = 'daily';
      day = null;
      if (!dialog.open) dialog.showModal();
      load();
    },
    close() { if (dialog.open) dialog.close(); },
    /** After midnight, or back from another app: "today" and the arrows may have moved on. */
    refresh() {
      pages.clear();
      if (dialog.open) load();
    },
  };
}
