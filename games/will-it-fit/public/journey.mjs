import { CHAPTERS, TRIPS, dailyTrip } from './campaign.mjs';
import { LEVELS, dailyPuzzle } from './engine.mjs';
import { dailyDeparture, singaporeDay } from './daily.mjs';
import { weeklyItinerary, weeklyStamps } from './weekly.mjs';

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
  if (!state) return { short: 'Checking save', detail: 'Checking your saved journey.', warning: false };
  if (state.local === 'blocked') return { short: 'Save unavailable', detail: 'This browser is blocking saves. Download a backup before closing this page.', warning: true };
  if (state.cloud === 'conflict') return { short: 'Choose your bag', detail: 'Both devices have an unfinished bag. Open your account to choose which to continue. Your completed trips are kept.', warning: true };
  if (state.cloud === 'expired') return { short: 'Sign in to sync', detail: 'Your progress is saved on this device. Sign in again to sync it across devices.', warning: true };
  if (state.cloud === 'offline') return { short: 'Saved on device', detail: 'You’re offline. Your latest progress is on this device and will sync when you reconnect.', warning: false };
  if (state.cloud === 'error') return { short: 'Sync needs a retry', detail: 'Your progress is on this device. The account save could not be reached; retry when you’re connected.', warning: true };
  if (state.cloud === 'loading') return { short: 'Checking cloud save', detail: 'Checking the latest journey in your account.', warning: false };
  if (state.cloud === 'saving') return { short: 'Syncing progress', detail: 'Your latest progress is saved here and is being sent to your account.', warning: false };
  if (state.local === 'recovered') return { short: 'Save recovered', detail: 'A previous local backup recovered your journey. Download a fresh backup for safekeeping.', warning: true };
  if (state.local === 'corrupt') return { short: 'Save needs recovery', detail: 'This device’s save could not be read. You can restore a downloaded backup from Save & account.', warning: true };
  if (state.cloud === 'synced') return { short: 'Journey synced', detail: 'Your journey is saved on this device and in your arcade account.', warning: false };
  return { short: 'Saved on device', detail: 'Guest progress stays in this browser. Sign in for a copy you can open on another device, or download a backup.', warning: false };
}

export function createJourney(actions) {
  $('brandHome').addEventListener('click', actions.home);
  $('navHome').addEventListener('click', actions.home);
  $('packHome').addEventListener('click', actions.home);
  $('navPassport').addEventListener('click', actions.passport);
  $('navAccount').addEventListener('click', actions.account);
  $('homeAccountButton').addEventListener('click', actions.account);
  $('homeBackup').addEventListener('click', actions.backup);
  $('homeContinue').addEventListener('click', actions.continue);
  $('homeDaily').addEventListener('click', actions.daily);

  function view(name) {
    const home = name === 'home';
    $('homeView').hidden = !home;
    $('playView').hidden = home;
    document.body.dataset.view = home ? 'home' : 'play';
    if (home) $('navHome').setAttribute('aria-current', 'page');
    else $('navHome').removeAttribute('aria-current');
  }

  function render(progress, state) {
    const summary = journeySummary(progress);
    const firstUnfinished = TRIPS.find(trip => !progress.completed[trip.id]) ?? TRIPS.at(-1);
    const active = progress.active;
    const current = active?.mode === 'campaign' ? TRIPS.find(trip => trip.id === active.id) ?? firstUnfinished
      : active?.mode === 'legacy' ? LEVELS[active.index]
      : active?.mode === 'daily3' ? dailyDeparture(active.date)
      : active?.mode === 'daily2' ? dailyTrip(active.date)
      : active?.mode === 'daily' ? dailyPuzzle(active.date) : firstUnfinished;
    const chapter = CHAPTERS.find(item => item.id === current.chapter) ?? CHAPTERS[0];
    const partial = active && Object.keys(active.placements ?? {}).length > 0;
    $('homeScene').src = new URL(`./destination-${chapter.id}.webp`, import.meta.url).href;
    $('homeScene').alt = `An illustrated journey to ${chapter.title}`;
    $('homeChapter').textContent = chapter.title;
    $('homeTitle').textContent = summary.count === 30 ? 'Every little thing. A whole world.' : 'Your next little getaway.';
    $('homeStory').textContent = summary.count === 30 ? 'Thirty trips, a passport full of memories. Find a new daily adventure or chase those last stars.' : current.story;
    $('continueLabel').textContent = partial ? 'Continue packing' : summary.count === 30 ? 'Pack another memory' : summary.count ? 'Next departure' : 'Let’s make it fit';
    $('continueDetail').textContent = partial
      ? `${current.title} · ${Object.keys(active.placements).length} items packed`
      : `${current.title} · ${active?.mode?.startsWith('daily') ? 'Daily departure' : active?.mode === 'legacy' ? 'Original bag' : 'Trip ' + (TRIPS.indexOf(current) + 1) + ' of 30'}`;
    $('homeTrips').textContent = summary.count;
    $('homeStars').textContent = summary.stars;
    $('homeDailyCount').textContent = summary.dailyCount;
    $('homeDailyDate').textContent = new Intl.DateTimeFormat('en-SG', { day: 'numeric', month: 'short', timeZone: 'Asia/Singapore' }).format(new Date());
    $('homeDailyState').textContent = summary.departureDone ? 'Today’s stamp collected. Fancy another go?' : 'A new suitcase from the daily collection. Yours to discover.';
    const weekly = weeklyItinerary(progress);
    const days = $('weeklyDays');
    if (days) {
      $('weeklyProgress').textContent = `${weekly.count} / 5 departures packed`;
      $('weeklyReward').textContent = weekly.earned ? 'WEEKLY STAMP COLLECTED · Five little getaways, one lovely memory.'
        : 'Pack any five departures this week to collect your weekly stamp. Earlier days are yours to catch up.';
      $('weeklyReward').dataset.earned = String(weekly.earned);
      const collected = weeklyStamps(progress);
      const collection = $('weeklyCollection');
      if (collection) {
        collection.hidden = collected.length === 0;
        collection.textContent = `${collected.length} weekly stamp${collected.length === 1 ? '' : 's'} in your collection. Earlier weeks stay yours.`;
      }
      const start = new Intl.DateTimeFormat('en-SG', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
        .format(new Date(weekly.weekId + 'T00:00:00Z'));
      $('weeklyWeek').textContent = `Week of ${start}`;
      days.replaceChildren();
      for (const day of weekly.days) {
        const button = document.createElement('button');
        button.type = 'button';
        button.disabled = !day.available;
        button.className = 'weekly-day' + (day.complete ? ' complete' : '') + (day.today ? ' today' : '');
        if (day.today) button.setAttribute('aria-current', 'date');
        const label = document.createElement('span');
        label.textContent = day.label;
        const number = document.createElement('strong');
        number.textContent = day.date.slice(-2);
        const state = document.createElement('small');
        state.textContent = day.complete ? 'Packed' : day.today ? 'Today' : day.available ? 'Catch up' : 'Soon';
        button.append(label, number, state);
        button.setAttribute('aria-label', `${day.date}. ${state.textContent}. ${day.available ? dailyDeparture(day.date).title : 'Opens on this day.'}`);
        button.addEventListener('click', () => actions.daily(day.date));
        days.append(button);
      }
    }
    const route = $('homeRoute');
    if (route) {
      route.replaceChildren();
      for (const stop of routePreview(progress)) {
        const item = document.createElement('li');
        item.className = 'route-stop' + (stop.complete ? ' complete' : stop.current ? ' current' : '');
        const button = document.createElement('button');
        button.type = 'button';
        button.disabled = stop.locked;
        if (stop.current) button.setAttribute('aria-current', 'step');
        const number = document.createElement('span');
        number.className = 'route-number';
        number.textContent = stop.complete ? '✓' : String(stop.index + 1).padStart(2, '0');
        const name = document.createElement('strong');
        name.textContent = stop.title;
        const state = document.createElement('small');
        state.textContent = stop.complete ? 'Packed · Play again' : stop.current ? 'Next departure' : 'Further along';
        button.append(number, name, state);
        button.setAttribute('aria-label', `Trip ${stop.index + 1}, ${stop.title}. ${stop.complete ? 'Packed. Play again.' : stop.current ? 'Next departure.' : 'Locked.'}`);
        button.addEventListener('click', () => actions.trip?.(stop.index));
        item.append(button);
        route.append(item);
      }
    }
    const keepsakes = $('homeSouvenirs');
    if (keepsakes) {
      keepsakes.replaceChildren();
      for (const souvenir of souvenirs(progress)) {
        const card = document.createElement('div');
        card.className = 'souvenir-card';
        card.dataset.earned = String(souvenir.earned);
        const stamp = document.createElement('span');
        stamp.className = 'souvenir-stamp';
        stamp.textContent = souvenir.stamp;
        stamp.setAttribute('aria-hidden', 'true');
        const name = document.createElement('strong');
        name.textContent = souvenir.title;
        const detail = document.createElement('small');
        detail.textContent = `${souvenir.earned ? 'Collected' : 'To discover'} · ${souvenir.detail}`;
        card.append(stamp, name, detail);
        keepsakes.append(card);
      }
    }
    const destinations = $('homeDestinations');
    destinations.replaceChildren();
    for (const item of summary.chapters) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'destination-card' + (item.unlocked ? '' : ' destination-locked');
      const image = document.createElement('img');
      image.src = new URL(`./destination-${item.id}.webp`, import.meta.url).href;
      image.alt = '';
      image.loading = 'lazy';
      const copy = document.createElement('span');
      copy.className = 'destination-copy';
      const name = document.createElement('strong');
      name.className = 'destination-name';
      name.textContent = item.title;
      const detail = document.createElement('small');
      detail.className = 'destination-detail';
      detail.textContent = item.unlocked ? `${item.done} / 10 trips packed` : `Complete ${summary.chapters[summary.chapters.indexOf(item) - 1].title} to unlock`;
      const track = document.createElement('span');
      track.className = 'destination-track';
      const fill = document.createElement('span');
      fill.style.width = `${item.done * 10}%`;
      track.append(fill);
      const stamp = document.createElement('span');
      stamp.className = 'destination-stamp';
      stamp.textContent = item.done === 10 ? 'STAMPED' : item.unlocked ? 'EXPLORE' : 'LOCKED';
      copy.append(name, detail, track);
      button.append(image, stamp, copy);
      button.setAttribute('aria-label', `${item.title}. ${detail.textContent}. Open passport.`);
      button.addEventListener('click', () => actions.passport(item.id));
      destinations.append(button);
    }
    const milestones = $('homeMilestones');
    const milestonesSection = milestones.closest('section');
    if (milestonesSection) milestonesSection.hidden = summary.count === 0 && summary.dailyCount === 0;
    milestones.replaceChildren();
    for (const item of summary.milestones) {
      const card = document.createElement('div');
      card.className = 'milestone-card' + (item.earned ? ' earned' : '');
      const icon = document.createElement('span');
      icon.className = 'milestone-icon';
      icon.textContent = item.icon;
      icon.setAttribute('aria-hidden', 'true');
      const copy = document.createElement('span');
      copy.className = 'milestone-copy';
      const name = document.createElement('strong');
      name.className = 'milestone-name';
      name.textContent = item.name;
      const detail = document.createElement('small');
      detail.className = 'milestone-detail';
      detail.textContent = `${item.earned ? 'Collected' : item.progress} · ${item.detail}`;
      copy.append(name, detail);
      card.append(icon, copy);
      milestones.append(card);
    }
    updateSave(state);
  }

  function updateSave(state) {
    const message = saveMessage(state);
    $('accountLabel').textContent = state?.session?.username ?? 'Save & account';
    for (const id of ['saveLabel', 'packSaveLabel']) {
      $(id).textContent = message.short;
      $(id).dataset.warning = String(message.warning);
    }
    $('homeAccountTitle').textContent = state?.session ? `Travel with ${state.session.username}` : 'Take your journey with you.';
    $('homeAccountNote').textContent = message.detail;
    $('homeAccountButton').textContent = state?.session ? 'Manage your save' : 'Sign in & sync';
  }
  return { render, updateSave, view };
}
