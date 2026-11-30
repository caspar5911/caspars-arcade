import { CHAPTERS, TRIPS, dailyTrip } from './campaign.mjs';
import { LEVELS, dailyPuzzle } from './engine.mjs';
import { dailyDeparture, singaporeDay } from './daily.mjs';
import { weeklyItinerary } from './weekly.mjs';
import { bagLabel } from './bag-labels.mjs';
import { paintHome } from './home-art.mjs';
import { loadArt } from './draw.mjs';

const dayMillis = 86400000;
const $ = id => document.getElementById(id);

/** A small window onto the route; existing completed challenge links stay replayable. */
export function routePreview(progress = {}) {
  const completed = progress.completed ?? {};
  const next = TRIPS.findIndex(trip => !completed[trip.id]);
  const start = next < 0 ? Math.max(0, TRIPS.length - 5)
    : Math.max(0, Math.min(next - 1, TRIPS.length - 5));
  return TRIPS.slice(start, start + 5).map((trip, offset) => {
    const index = start + offset;
    const complete = Boolean(completed[trip.id]);
    return {
      index, id: trip.id, title: trip.title, chapter: trip.chapter,
      complete, current: index === next,
      locked: !complete && next >= 0 && index > next,
    };
  });
}

/** Keepsakes are derived from records, so old saves earn the same collection. */
export function souvenirs(progress = {}) {
  const completed = progress.completed ?? {};
  const first = TRIPS.find(trip => completed[trip.id]);
  return [
    {
      id: 'first', title: 'Your first ticket', stamp: '01', earned: Boolean(first),
      detail: first ? `A little memory of ${first.title}.` : 'Pack a journey trip to keep your first ticket.',
    },
    ...CHAPTERS.map(chapter => {
      const trips = TRIPS.filter(trip => trip.chapter === chapter.id);
      const earned = trips.every(trip => completed[trip.id]);
      const names = { coast: 'A shell from Saltwind', city: 'A Lantern City ticket', alpine: 'A Pineglass trail badge' };
      return {
        id: chapter.id, title: names[chapter.id], stamp: chapter.stamp, earned,
        detail: earned ? `All ten ${chapter.title} trips, remembered.` : `Pack all ten ${chapter.title} trips to collect.`,
      };
    }),
  ];
}

export function journeySummary(save, now = new Date()) {
  const completed = save.completed ?? {};
  const today = singaporeDay(now);
  const days = new Set(Object.keys(completed).flatMap(id => {
    const match = /^daily[23]?-(\d{4}-\d{2}-\d{2})$/.exec(id);
    const date = match?.[1];
    if (!date || date > today) return [];
    const time = Date.parse(date + 'T00:00:00Z');
    return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === date ? [date] : [];
  }));
  const count = TRIPS.filter(trip => completed[trip.id]).length;
  const stars = TRIPS.reduce((total, trip) => total + (completed[trip.id]?.stars ?? 0), 0);
  let earlierComplete = true;
  const chapters = CHAPTERS.map(chapter => {
    const trips = TRIPS.filter(trip => trip.chapter === chapter.id);
    const done = trips.filter(trip => completed[trip.id]).length;
    const unlocked = earlierComplete;
    earlierComplete &&= done === trips.length;
    return { ...chapter, trips, done, unlocked };
  });
  const todayDone = days.has(today);
  let cursor = Date.parse(today + 'T00:00:00Z') - (todayDone ? 0 : dayMillis);
  let streak = 0;
  while (days.has(new Date(cursor).toISOString().slice(0, 10))) {
    streak++;
    cursor -= dayMillis;
  }
  const milestones = [
    { id: 'first', name: 'First departure', detail: 'Pack your first trip', icon: '✦', earned: count > 0, progress: `${Math.min(1, count)} / 1 trip` },
    ...chapters.map(chapter => ({ id: chapter.id, name: chapter.title, detail: `Complete all ten ${chapter.place.toLowerCase()} trips`, icon: chapter.stamp, earned: chapter.done === 10, progress: `${chapter.done} / 10 trips` })),
    { id: 'daily', name: 'Daily explorer', detail: 'Collect seven daily stamps', icon: '7', earned: days.size >= 7, progress: `${Math.min(7, days.size)} / 7 days` },
    { id: 'all', name: 'Perfectly packed', detail: 'Earn all ninety journey stars', icon: '★', earned: stars === 90, progress: `${stars} / 90 stars` },
  ];
  return { count, stars, chapters, dailyCount: days.size, todayDone, departureDone: Boolean(completed[`daily3-${today}`]), today, streak, milestones };
}

export function saveMessage(state) {
  if (!state) return { short: 'Checking save', detail: 'Checking your saved progress.', warning: false };
  if (state.local === 'blocked') return { short: 'Save unavailable', detail: 'This browser is blocking saves. Download a backup before closing this page.', warning: true };
  if (state.cloud === 'conflict') return { short: 'Choose your bag', detail: 'Both devices have an unfinished bag. Open your account to choose which to continue. Your completed bags are kept.', warning: true };
  if (state.cloud === 'expired') return { short: 'Sign in to sync', detail: 'Your progress is saved on this device. Sign in again to sync it across devices.', warning: true };
  if (state.cloud === 'offline') return { short: 'Saved on device', detail: 'You’re offline. Your latest progress is on this device and will sync when you reconnect.', warning: false };
  if (state.cloud === 'error') return { short: 'Sync needs a retry', detail: 'Your progress is on this device. The account save could not be reached; retry when you’re connected.', warning: true };
  if (state.cloud === 'loading') return { short: 'Checking cloud save', detail: 'Checking the latest progress in your account.', warning: false };
  if (state.cloud === 'saving') return { short: 'Syncing progress', detail: 'Your latest progress is saved here and is being sent to your account.', warning: false };
  if (state.local === 'recovered') return { short: 'Save recovered', detail: 'A previous local backup recovered your progress. Download a fresh backup for safekeeping.', warning: true };
  if (state.local === 'corrupt') return { short: 'Save needs recovery', detail: 'This device’s save could not be read. You can restore a downloaded backup from Save & account.', warning: true };
  if (state.cloud === 'synced') return { short: 'Progress synced', detail: 'Your progress is saved on this device and in your arcade account.', warning: false };
  return { short: 'Saved on device', detail: 'Guest progress stays in this browser. Sign in for a copy you can open on another device, or download a backup.', warning: false };
}

export function createJourney(actions) {
  const menu = $('mainMenu');
  const toggle = $('menuToggle');
  const settings = $('settingsDialog');
  const fromMenu = action => event => {
    menu.open = false;
    toggle.focus({ preventScroll: true });
    action(event);
  };
  const fromSettings = action => event => {
    settings.close();
    action(event);
  };
  $('brandHome').addEventListener('click', actions.home);
  $('navHome').addEventListener('click', fromMenu(actions.home));
  $('navSettings').addEventListener('click', fromMenu(() => settings.showModal()));
  $('settingsClose').addEventListener('click', () => settings.close());
  $('navLearn').addEventListener('click', fromSettings(actions.learn));
  $('navSound').addEventListener('click', () => $('sound').click());
  $('packHome').addEventListener('click', actions.home);
  $('navPassport').addEventListener('click', fromMenu(actions.passport));
  $('navAccount').addEventListener('click', fromSettings(actions.account));
  $('navDaily').addEventListener('click', fromMenu(() => $('dailyPicker').showModal()));
  $('dailyPickerClose').addEventListener('click', () => $('dailyPicker').close());
  document.addEventListener('pointerdown', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      event.preventDefault();
      menu.open = false;
      toggle.focus({ preventScroll: true });
    }
  });
  $('homeContinue').addEventListener('click', actions.continue);
  $('homeLearn').addEventListener('click', actions.learn);
  $('homeChoose').addEventListener('click', actions.passport);
  $('homeSettings').addEventListener('click', () => settings.showModal());
  $('homeSound').addEventListener('click', () => $('sound').click());
  $('homeDaily').addEventListener('click', actions.daily);
  const paint = () => paintHome($('homeScene'));
  window.addEventListener('resize', paint);
  loadArt().then(paint);

  function view(name) {
    menu.open = false;
    const home = name === 'home';
    $('homeView').hidden = !home;
    $('playView').hidden = home;
    document.body.dataset.view = home ? 'home' : 'play';
    if (home) {
      $('navHome').setAttribute('aria-current', 'page');
      paint();
    } else $('navHome').removeAttribute('aria-current');
  }

  function render(progress, state) {
    const active = progress.active;
    const next = TRIPS.find(bag => !progress.completed[bag.id]) ?? TRIPS.at(-1);
    const current = active?.mode === 'campaign' ? TRIPS.find(bag => bag.id === active.id) ?? next
      : active?.mode === 'legacy' ? LEVELS[active.index]
      : active?.mode === 'daily3' ? dailyDeparture(active.date)
      : active?.mode === 'daily2' ? dailyTrip(active.date)
      : active?.mode === 'daily' ? dailyPuzzle(active.date) : next;
    const partial = active && (Object.keys(active.placements ?? {}).length > 0 || active.moves > 0 || active.hints > 0);
    $('homeTitle').textContent = 'Fit everything in the bag.';
    $('continueLabel').textContent = partial ? 'Continue' : 'Play';
    $('continueDetail').textContent = bagLabel(current);
    $('homeDailyDate').textContent = new Intl.DateTimeFormat('en-SG', {
      day: 'numeric', month: 'short', timeZone: 'Asia/Singapore',
    }).format(new Date());
    const today = singaporeDay();
    $('homeDailyState').textContent = progress.completed['daily3-' + today]
      ? 'Completed. You can play again.' : 'One new bag each day. No time limit.';
    const week = weeklyItinerary(progress);
    $('weeklyMini').textContent = week.count ? week.count + ' packed' : '';
    $('weeklyWeek').textContent = 'Choose a day';
    const days = $('weeklyDays');
    days.replaceChildren();
    for (const day of week.days) {
      const button = document.createElement('button');
      button.type = 'button';
      button.disabled = !day.available;
      button.className = 'weekly-day' + (day.complete ? ' complete' : '') + (day.today ? ' today' : '');
      if (day.today) button.setAttribute('aria-current', 'date');
      const label = document.createElement('span');
      label.textContent = day.label;
      const number = document.createElement('strong');
      number.textContent = day.date.slice(-2);
      const status = document.createElement('small');
      status.textContent = day.complete ? 'Packed' : day.today ? 'Today' : day.available ? 'Play' : 'Soon';
      button.append(label, number, status);
      button.setAttribute('aria-label', day.date + '. ' + status.textContent + '.');
      button.addEventListener('click', () => actions.daily(day.date));
      days.append(button);
    }
    updateSave(state);
  }

  function updateSave(state) {
    const message = saveMessage(state);
    $('accountLabel').textContent = 'Save & account';
    $('navAccount').setAttribute('aria-label', 'Save and account. ' + message.detail);
    $('navAccount').title = message.detail;
    for (const id of ['saveLabel', 'packSaveLabel']) {
      $(id).textContent = message.short;
      $(id).dataset.warning = String(message.warning);
    }
    $('homeSaveNote').textContent = message.warning ? message.detail : message.short;
    $('homeSaveNote').dataset.warning = String(message.warning);
  }
  return { render, updateSave, view };
}
