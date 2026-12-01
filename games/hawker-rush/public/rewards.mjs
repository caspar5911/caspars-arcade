// 💰 Co-op pay. A team serves more customers than one cook does (the rules give a stall of `players` cooks
// 1 + 0.6 × (players - 1) times the customers), so the team's takings are bigger. Each cook gets what that shift would
// pay one cook (the takings ÷ that crowd size), plus a bonus for playing together that grows with the team:
// +50% for 2 cooks, +60% for 3, +75% for 4 (bigger teams are harder to keep in step, and bring friends along).
export const teamBonus = players => players >= 4 ? .75 : players === 3 ? .6 : players === 2 ? .5 : 0;
export const crowdFor = players => 1 + .6 * (Math.max(1, players) - 1);

/** One cook's pay from a co-op shift's takings (to the cent). */
export function teamPay(teamCoins, players) {
  if (!(teamCoins > 0)) return 0;
  const solo = teamCoins / crowdFor(players);
  return Math.round(solo * (1 + teamBonus(players)) * 100) / 100;
}

// ☀ Daily Rush pay. The first run of each day (Singapore date, as the Daily itself) pays what it earned into the
// wallet, like a story day; later runs that day are for the leaderboard only. Days in a row with a paid run make a
// streak: a bonus on day 3, 7 and 14, then every 7 days.
export const DAILY_STREAK_BONUS = { 3: 20, 7: 50, 14: 100 };
export const DAILY_STREAK_EVERY = 50; // (day 21, 28, ...)
export const dailyStreakBonus = streak => DAILY_STREAK_BONUS[streak] ?? (streak > 14 && streak % 7 === 0 ? DAILY_STREAK_EVERY : 0);
const dayBefore = date => {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};
/** Today's Daily pay: { state, pay, streak, bonus }; null if today's was paid already (or the clock went back). */
export function dailyPay(state, today, coins) {
  if (state?.last && state.last >= today) return null;
  const streak = state?.last === dayBefore(today) ? (state.streak ?? 0) + 1 : 1;
  const bonus = dailyStreakBonus(streak);
  const pay = Math.round(Math.max(0, coins) * 100) / 100;
  return { state: { last: today, streak, best: Math.max(state?.best ?? 0, streak) }, pay, streak, bonus };
}
/** The streak still alive today (paid today or yesterday), else 0. */
export const dailyStreakNow = (state, today) => state?.last === today || state?.last === dayBefore(today) ? state.streak ?? 0 : 0;

// ⏱ Speed Run medals: target times, the same every week (measured: a strong player makes gold, an average one
// silver, a beginner usually bronze). Each pays the first time you get it in a week; gold also counts towards the
// Lightning Hands title (gold in 4 different weeks).
export const SPEED_MEDALS = [
  { id: 'gold', icon: '🥇', name: 'Gold', under: 50, pay: 50 },
  { id: 'silver', icon: '🥈', name: 'Silver', under: 75, pay: 30 },
  { id: 'bronze', icon: '🥉', name: 'Bronze', under: 120, pay: 20 },
];
export const GOLD_WEEKS_FOR_TITLE = 4;
/** The best medal a time gets (null: none). */
export const medalFor = seconds => SPEED_MEDALS.find(m => seconds < m.under) ?? null;
/** This week's medals after a finished run: { state, fresh (medals new this week), pay }. A better medal brings the
 * ones below it too (gold first time this week: gold + silver + bronze). */
export function speedMedals(state, week, seconds) {
  const got = state?.week === week ? [...(state.got ?? [])] : [];
  const earned = SPEED_MEDALS.filter(m => seconds < m.under);
  const fresh = earned.filter(m => !got.includes(m.id));
  const goldWeeks = (state?.goldWeeks ?? 0) + (fresh.some(m => m.id === 'gold') ? 1 : 0);
  return {
    state: { week, got: [...got, ...fresh.map(m => m.id)], goldWeeks },
    fresh, pay: fresh.reduce((sum, m) => sum + m.pay, 0),
  };
}
/** This week's medals so far (ids), from the saved state. */
export const medalsThisWeek = (state, week) => state?.week === week ? state.got ?? [] : [];

// 🧭 Hints: Full (the glowing next button, the gold step, the customer to serve), Light (the bubbles tick off what's
// done and show the next step faintly; no glow) or Off (just the orders and their recipes). Less help, more pay: a
// bonus on what a shift pays into the wallet (not missions, medals or the shift's own score: the boards are as ever).
export const HINT_LEVELS = ['full', 'light', 'off'];
export const HINT_BONUS = { full: 0, light: 0.1, off: 0.2 };
export const NO_HINT_DAYS_FOR_TITLE = 5;
/** The bonus for playing a shift with less help (to the cent). */
export const hintBonus = (amount, level) => Math.round(Math.max(0, amount) * (HINT_BONUS[level] ?? 0) * 100) / 100;
