// 🎯 A bonus goal for every story day: something to chase besides the stars. Its reward goes to your wallet the first
// time you manage it (solo or with friends). Daily Rush and Speed Run have none (their scores are leaderboard scores).
import { DAYS, DISHES, STALLS, endless, newOn, stallOf } from './engine.mjs';

const TABLE = {
  1: { kind: 'dish', dish: 'kopi', n: 5 },
  2: { kind: 'dish', dish: 'toast', n: 3 },
  3: { kind: 'dish', dish: 'curryPuff', n: 3 },
  4: { kind: 'noBurn' },
  5: { kind: 'combo', n: 5 },
  6: { kind: 'dish', dish: 'prata', n: 3 },
  7: { kind: 'noLeave' },
  8: { kind: 'dish', dish: 'satay', n: 3 },
  9: { kind: 'perfect', n: 5 },
  10: { kind: 'tips', n: 25 },
  11: { kind: 'dish', dish: 'rotiTelur', n: 3 },
  12: { kind: 'combo', n: 8 },
  13: { kind: 'early' },
  14: { kind: 'noBurn' },
  15: { kind: 'noLeave' },
};
// (endless days take turns through these; 'special' is the day's special dish. A festival night's reward is double.)
const ENDLESS = [{ kind: 'combo', n: 10 }, { kind: 'noBurn' }, { kind: 'perfect', n: 8 }, { kind: 'dish', dish: 'special', n: 4 },
  { kind: 'noLeave' }, { kind: 'tips', n: 40 }, { kind: 'early' }, { kind: 'dish', dish: 'special', n: 5 }];

// (each stall's story: the same rhythm, its own dishes. 'new' is the dish that joined the menu that day)
const STALL_TABLE = {
  1: { kind: 'dish', dish: 'new', n: 5 }, 2: { kind: 'dish', dish: 'new', n: 3 }, 3: { kind: 'dish', dish: 'new', n: 3 },
  4: { kind: 'noBurn' }, 5: { kind: 'combo', n: 5 }, 6: { kind: 'dish', dish: 'new', n: 3 }, 7: { kind: 'noLeave' },
  8: { kind: 'dish', dish: 'new', n: 3 }, 9: { kind: 'perfect', n: 5 }, 10: { kind: 'tips', n: 25 }, 11: { kind: 'dish', dish: 'new', n: 3 },
  12: { kind: 'combo', n: 8 }, 13: { kind: 'early' }, 14: { kind: 'noBurn' }, 15: { kind: 'noLeave' },
};

/** The day's bonus goal (at a stall, or in the mixed story): { kind, n?, dish?, text, reward }. */
export function bonusGoal(day, stall = null) {
  stall = stallOf(stall);
  const far = endless(day, stall);
  let goal = (stall ? STALL_TABLE : TABLE)[day] ?? ENDLESS[(day - DAYS - 1) % ENDLESS.length];
  if (goal.dish === 'new') goal = { ...goal, dish: newOn(day, stall).at(-1) ?? Object.keys(STALLS[stall].menu)[0] };
  // (a festival night has no special: the whole menu is on, so it goes for a big combo instead)
  if (goal.dish === 'special') goal = far?.special.length ? { ...goal, dish: far.special[0] } : { kind: 'combo', n: 12 };
  const text = {
    dish: () => `Serve ${goal.n} ${DISHES[goal.dish].name}${/puff$/i.test(DISHES[goal.dish].name) ? 's' : ''}`,
    noBurn: () => 'Nothing burnt or spoilt all shift',
    combo: () => `Reach a ×${goal.n} combo`,
    noLeave: () => 'Nobody leaves unhappy',
    perfect: () => `${goal.n} perfect (quick) serves`,
    tips: () => `Earn $${goal.n} in tips`,
    early: () => 'Serve everyone and close early',
  }[goal.kind]();
  return { ...goal, text, reward: (15 + 2 * Math.min(day, DAYS)) * (far?.twist === 'festival' ? 2 : 1) };
}

/**
 * How it's going. `s`: { served, burnt, lost, passed, bestCombo, tips, early, dishes: {id: n}, perfect, over }.
 * Returns { done, short } (short: a few characters for the shift's top bar).
 */
export function goalProgress(goal, s) {
  const count = (have, need) => ({ done: have >= need, short: `${Math.min(have, need)}/${need}` });
  switch (goal.kind) {
    case 'dish': return count(s.dishes?.[goal.dish] ?? 0, goal.n);
    case 'combo': return { done: s.bestCombo >= goal.n, short: `×${Math.min(s.bestCombo, goal.n)}/×${goal.n}` };
    case 'perfect': return count(s.perfect ?? 0, goal.n);
    case 'tips': return { done: s.tips >= goal.n, short: `$${Math.floor(Math.min(s.tips, goal.n))}/$${goal.n}` };
    case 'noBurn': return { done: Boolean(s.over && s.burnt === 0 && s.served >= 5), short: s.burnt ? '✗' : 'no burns' };
    case 'noLeave': return { done: Boolean(s.over && s.lost + s.passed === 0 && s.served >= 5), short: s.lost + s.passed ? '✗' : 'all happy' };
    case 'early': return { done: s.early > 0, short: s.early > 0 ? '✓' : 'close early' };
    default: return { done: false, short: '' };
  }
}
