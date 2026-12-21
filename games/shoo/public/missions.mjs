const key = 'shoo-progress';
export const cosmetics = {
  colour: { default: 'Grey', white: 'White', brown: 'Brown', gold: 'Gold' },
  hat: { default: 'No hat', kopi: 'Kopi cup', chef: 'Chef hat', flower: 'Flower' },
  trail: { default: 'No trail', crumbs: 'Crumbs', sparkles: 'Sparkles' },
};

const missions = [
  ['Get 3 CLOSEs in one run', run => run.nearMisses, 'colour', 'white', 3, 'CLOSEs'],
  ['Reach a ×3 fries streak', run => run.longestStreak, 'hat', 'kopi', 3, 'fries streak'],
  ['Survive a Lunch Rush', (_, stats) => Number(stats.survivedRush), 'trail', 'crumbs', 1, 'Lunch Rushes survived'],
  ['Pull off 2 heists in one run', run => run.heists, 'colour', 'brown', 2, 'heists'],
  ['Hit Aunty with a present', (_, stats) => Number(stats.hitAunty), 'hat', 'flower', 1, 'presents landed on Aunty'],
  ['Score 500', run => run.score, 'trail', 'sparkles', 500, 'points'],
  ['Fly today\'s course', (_, stats) => Number(stats.daily), 'hat', 'chef', 1, 'Daily flights'],
  ['Score 2,000', run => run.score, 'colour', 'gold', 2000, 'points'],
];
const rewardType = { colour: 'pigeon', hat: '', trail: 'trail' };
// Grey with no accessories is always available.
export function loadProgress() {
  let data;
  try { data = JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { /* Start fresh. */ }
  const completed = Array.isArray(data?.completed)
    ? [...new Set(data.completed.filter(id => Number.isInteger(id) && id >= 0 && id < missions.length))] : [];
  const progress = { completed, selected: {} };
  for (const category of Object.keys(cosmetics)) {
    const value = data?.selected?.[category];
    progress.selected[category] = unlocked(progress, category).includes(value) ? value : 'default';
  }
  return progress;
}

export function saveProgress(progress) {
  try { localStorage.setItem(key, JSON.stringify(progress)); } catch { /* Keep it for this visit. */ }
}

export function unlocked(progress, category) {
  return ['default', ...new Set(progress.completed.map(id => missions[id])
    .filter(mission => mission[2] === category).map(mission => mission[3]))];
}

const FEATURED = 3; // 'Pull off 2 heists in one run': heists are the heart of the game.
const incomplete = progress => missions.flatMap(([label], id) => progress.completed.includes(id) ? [] : [{ id, label }]);

// The three goals shown on the menu. Every incomplete mission still counts on every run.
export function activeMissions(progress) {
  const open = incomplete(progress);
  const featured = open.findIndex(mission => mission.id === FEATURED);
  if (featured > 0) open.unshift(...open.splice(featured, 1));
  return open.slice(0, 3);
}

export function completeMissions(progress, run, stats) {
  const rewards = [];
  for (const { id } of incomplete(progress)) {
    const [, count, category, value, goal] = missions[id];
    if ((count(run, stats) || 0) < goal) continue;
    progress.completed.push(id);
    rewards.push(cosmetics[category][value]);
  }
  if (rewards.length) saveProgress(progress);
  return rewards;
}

export function missionProgress(progress, run, stats) {
  let closest = '';
  let best = -1;
  for (const { id } of activeMissions(progress)) {
    const [, count, category, value, goal, unit] = missions[id];
    const current = count(run, stats) || 0;
    const fraction = current / goal;
    if (fraction >= 1 || fraction <= best) continue;
    best = fraction;
    const type = rewardType[category];
    closest = `${current}/${goal} ${unit}: unlock ${cosmetics[category][value]}${type ? ' ' + type : ''}`;
  }
  return closest;
}
