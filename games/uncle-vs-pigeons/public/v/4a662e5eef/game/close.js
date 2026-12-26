// The line on the receipt that says how close it was.
import { FOOD, THROW } from './sim.js';
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five'];
/** One line about how close it was, from the final scores alone, so every phone in a party tells the same story. */
export function closeCall(r, me, food = FOOD) {
  const at = r.findIndex(x => x.id === me), own = r[at], other = r[at ? 0 : 1]; if (!other) return ''; const gap = Math.abs(own.score - other.score);
  if (!gap) return `Same score as ${other.name}. So close!`; if (!at) return gap <= 100 ? `${other.name} was only ${gap} behind you!` : `${other.name} was ${gap} behind you. Still hungry!`;
  const lost = `${other.name} beat you by ${gap}. `; if (me === 'uncle') { const n = Math.floor(gap / THROW.saved) + 1; return lost + (n > 5 ? 'Birds with food are worth the most.' : `${COUNT[n]} more ${n > 1 ? 'hits' : 'hit'} would have done it.`); }
  const small = Object.entries(food).sort((a, b) => a[1].points - b[1].points).find(([, f]) => f.points > gap); if (small) return lost + `One more ${small[0] === 'rice' ? 'chicken rice' : small[0]} would have done it.`;
  const n = Math.floor(gap / food.rice.points) + 1; return lost + (n > 5 ? 'Bring three foods home at once: they count triple!' : `${COUNT[n]} more plates of chicken rice would have done it.`);
}
