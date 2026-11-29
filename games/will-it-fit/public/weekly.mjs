const DAY = 86400000;
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const singaporeCalendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit',
});
const plainObject = value => value !== null && typeof value === 'object' &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value));
const counter = value => Number.isSafeInteger(value) && value >= 0;

function calendarDay(now) {
  if (typeof now === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(now)) {
    const instant = new Date(now + 'T00:00:00Z');
    if (Number.isFinite(instant.getTime()) && instant.toISOString().slice(0, 10) === now) return now;
    throw new TypeError('Invalid weekly date');
  }
  if (!(now instanceof Date) && typeof now !== 'number' && typeof now !== 'string') {
    throw new TypeError('Invalid weekly date');
  }
  const instant = new Date(now);
  if (!Number.isFinite(instant.getTime())) throw new TypeError('Invalid weekly date');
  return singaporeCalendar.format(instant);
}

function validRecord(record) {
  return plainObject(record) && counter(record.moves) && counter(record.hints) &&
    Number.isFinite(record.seconds) && record.seconds >= 0 &&
    Number.isInteger(record.stars) && record.stars >= 1 && record.stars <= 3;
}

function mondayTime(date) {
  const time = Date.parse(date + 'T00:00:00Z');
  return time - ((new Date(time).getUTCDay() + 6) % 7) * DAY;
}

/** Completed weekly keepsakes remain in the collection after the itinerary rolls over. */
export function weeklyStamps(progress = {}, now = new Date()) {
  const today = calendarDay(now);
  const completed = plainObject(progress?.completed) ? progress.completed : {};
  const weeks = new Map();
  for (const [id, record] of Object.entries(completed)) {
    const match = /^daily3-(\d{4}-\d{2}-\d{2})$/.exec(id);
    if (!match || match[1] > today || !validRecord(record)) continue;
    const date = match[1];
    try {
      calendarDay(date);
    } catch {
      continue;
    }
    const weekId = new Date(mondayTime(date)).toISOString().slice(0, 10);
    if (!weeks.has(weekId)) weeks.set(weekId, new Set());
    weeks.get(weekId).add(date);
  }
  return [...weeks.entries()]
    .filter(([, days]) => days.size >= 5)
    .map(([weekId, days]) => ({ weekId, count: days.size, stamp: 'WEEKLY' }))
    .sort((a, b) => b.weekId.localeCompare(a.weekId));
}

/** Monday-to-Sunday catch-up itinerary. Rewards are derived, never separately stored. */
export function weeklyItinerary(progress = {}, now = new Date()) {
  const today = calendarDay(now);
  const monday = mondayTime(today);
  const completed = plainObject(progress?.completed) ? progress.completed : {};
  const days = weekdays.map((label, offset) => {
    const date = new Date(monday + offset * DAY).toISOString().slice(0, 10);
    const available = date <= today;
    const id = 'daily3-' + date;
    return {
      date, label, available, today: date === today,
      complete: available && Object.hasOwn(completed, id) && validRecord(completed[id]),
    };
  });
  const count = days.filter(day => day.complete).length;
  return {
    weekId: days[0].date,
    title: 'Seven little getaways',
    days, count, earned: count >= 5, remaining: Math.max(0, 5 - count),
    stamp: 'WEEKLY',
  };
}
