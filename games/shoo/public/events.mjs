// 🎉 What Singapore celebrates through the year, as places for Endless (themes.mjs). Everyone has all of them, all year; on its own
// days an event is Today's place. Each is drawn in a file of its own, fetched only when it's wanted. They're no places of the
// stages or the race (places.mjs, scenes.mjs). Nothing holy is ever something to fly into: that stays far in the background.
const event = (id, icon, name, when, load) => Object.freeze({ id, icon, name, when, load });

export const EVENTS = Object.freeze([
  event('countdown', '🎇', 'Countdown', 'New Year’s Eve', () => import('./scene-countdown.mjs')),
  event('pongal', '🌾', 'Pongal', 'January', () => import('./scene-pongal.mjs')),
  event('cny', '🧧', 'Chinese New Year', 'January or February', () => import('./scene-cny.mjs')),
  event('valentine', '💝', 'Valentine’s Day', '14 February', () => import('./scene-valentine.mjs')),
  event('chingay', '🎭', 'Chingay', 'February', () => import('./scene-chingay.mjs')),
  event('easter', '🐣', 'Easter', 'March or April', () => import('./scene-easter.mjs')),
  event('hariraya', '🌙', 'Hari Raya', 'After the fasting month', () => import('./scene-hariraya.mjs')),
  event('labour', '👷', 'Labour Day', '1 May', () => import('./scene-labour.mjs')),
  event('vesak', '🪷', 'Vesak Day', 'May', () => import('./scene-vesak.mjs')),
  event('dragonboat', '🐉', 'Dragon Boat', 'June', () => import('./scene-dragonboat.mjs')),
  event('getai', '🎤', 'Getai', 'August', () => import('./scene-getai.mjs')),
  event('midautumn', '🥮', 'Mid-Autumn', 'September', () => import('./scene-midautumn.mjs')),
  event('children', '🧸', 'Children’s Day', 'October', () => import('./scene-children.mjs')),
  event('nightrace', '🏎️', 'Night Race', 'October', () => import('./scene-nightrace.mjs')),
  event('deepavali', '🪔', 'Deepavali', 'October or November', () => import('./scene-deepavali.mjs')),
  event('halloween', '🎃', 'Halloween', '31 October', () => import('./scene-halloween.mjs')),
  event('christmas', '🎄', 'Christmas', '25 December', () => import('./scene-christmas.mjs')),
]);

// The same days every year: [event, from, to] as month-day.
const YEARLY = [
  ['countdown', '12-31', '12-31'], ['countdown', '01-01', '01-01'], ['pongal', '01-14', '01-17'], ['valentine', '02-14', '02-14'],
  ['labour', '05-01', '05-01'], ['nationalday', '08-09', '08-09'], ['halloween', '10-31', '10-31'], ['christmas', '12-24', '12-26'],
];
// Days that move, each year anew. The public holidays are the Ministry of Manpower's (published in June for the year after:
// mom.gov.sg, "Public holidays for 2027"), Chingay and the race their organisers', the rest the Chinese calendar's.
// 🗓️ To add each summer; without a date an event simply isn't Today's place that year. The earlier line wins.
const MOVING = [
  ['cny', '2027-02-05', '2027-02-08'], ['chingay', '2027-02-19', '2027-02-20'], ['hariraya', '2027-03-10', '2027-03-12'],
  ['hariraya', '2027-05-17', '2027-05-17'], ['vesak', '2027-05-20', '2027-05-20'], ['dragonboat', '2027-06-09', '2027-06-09'],
  ['getai', '2027-08-14', '2027-08-16'], ['midautumn', '2027-09-13', '2027-09-15'], ['nightrace', '2027-10-08', '2027-10-10'],
  ['deepavali', '2027-10-27', '2027-10-28'],
  ['cny', '2028-01-25', '2028-01-28'], ['dragonboat', '2028-05-28', '2028-05-28'], ['midautumn', '2028-10-01', '2028-10-03'],
];

/** Easter Sunday of a year, as month-day. */
function easter(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - c % 4) % 7;
  const f = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114;
  return `${String(Math.floor(f / 31)).padStart(2, '0')}-${String(f % 31 + 1).padStart(2, '0')}`;
}

/** What is celebrated on a day (2026-12-31): the id of an event, or 'nationalday' (a place), or nothing. */
export function eventOfDay(day) {
  const moving = MOVING.find(([, from, to]) => day >= from && day <= to);
  if (moving) return moving[0];
  const monthDay = day.slice(5);
  const yearly = YEARLY.find(([, from, to]) => monthDay >= from && monthDay <= to);
  if (yearly) return yearly[0];
  if (monthDay === easter(Number(day.slice(0, 4)))) return 'easter';
  // (Children's Day: the first Friday of October)
  if (/^10-0[1-7]$/.test(monthDay) && new Date(`${day}T00:00:00Z`).getUTCDay() === 5) return 'children';
  return null;
}
