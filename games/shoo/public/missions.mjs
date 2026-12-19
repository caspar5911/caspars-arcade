const key = 'shoo-progress';
export const cosmetics = {
  colour: { default: 'Grey', white: 'White', brown: 'Brown', gold: 'Gold' },
  hat: { default: 'No hat', kopi: 'Kopi cup', chef: 'Chef hat', flower: 'Flower' },
  trail: { default: 'No trail', crumbs: 'Crumbs', sparkles: 'Sparkles' },
};

const missions = [
  ['Get 3 CLOSEs in one run', run => run.nearMisses >= 3, 'colour', 'white'],
  ['Reach a ×3 fries streak', run => run.longestStreak >= 3, 'hat', 'kopi'],
  ['Survive a Lunch Rush', (_, stats) => stats.survivedRush, 'trail', 'crumbs'],
  ['Pull off 2 heists in one run', run => run.heists >= 2, 'colour', 'brown'],
  ['Hit Aunty with a present', (_, stats) => stats.hitAunty, 'hat', 'flower'],
  ['Score 500', run => run.score >= 500, 'trail', 'sparkles'],
  ['Play the Daily', (_, stats) => stats.daily, 'hat', 'chef'],
  ['Score 2,000', run => run.score >= 2000, 'colour', 'gold'],
];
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

export function activeMissions(progress) {
  return missions.flatMap(([label], id) => progress.completed.includes(id) ? [] : [{ id, label }]).slice(0, 3);
}

export function completeMissions(progress, run, stats) {
  const rewards = [];
  for (const { id } of activeMissions(progress)) {
    const [, complete, category, value] = missions[id];
    if (!complete(run, stats)) continue;
    progress.completed.push(id);
    rewards.push(cosmetics[category][value]);
  }
  if (rewards.length) saveProgress(progress);
  return rewards;
}
