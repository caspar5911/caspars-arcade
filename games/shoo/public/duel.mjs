// 😤 Who you're really racing: the one just ahead of you (or, in front, the one after you), how far apart you are, and who to
// get even with next time. Only words: it changes nothing about the race.
import { FINISH_GATE, flying } from './race.mjs';
import { TICK } from './engine.mjs';

export const LAST_GATES = 5; // the end of the race, when it's said all the time
const points = value => Math.round(value).toLocaleString('en-US');
const plainName = ({ name }) => name.replace(/ 🤖$/, '');
/** (the rest of the line has to fit as well) */
export const shortName = racer => (name => name.length > 10 ? `${name.slice(0, 9)}…` : name)(plainName(racer));
// (a crash costs a whole second, but a Kopi Boost wins part of one: to the half while flying, to a tenth at the end)
const seconds = (ticks, parts) => Math.max(1, Math.round(ticks * TICK * parts)) / parts;

/** Whether someone is flying the last gates now. */
export const lastGates = ({ run, finished }) => finished === null && run.gateIndex >= FINISH_GATE - LAST_GATES;

/** From a table of places: { mine, other, gap, unit } with whoever is nearest, or null if there's nobody. `gap` is above 0
 *  if they are ahead, 0 if you're level. `ticks`: how long the race has been on, or null once it's over. */
export function nearest(table, me, mode, ticks) {
  const here = table.filter(({ racer }) => !racer.out);
  const at = here.findIndex(({ racer }) => racer === me);
  if (at < 0 || here.length < 2) return null;
  const mine = here[at];
  const level = here.find(entry => entry !== mine && entry.place === mine.place);
  const other = level ?? here[at - 1] ?? here[at + 1];
  if (level) return { mine, other, gap: 0, unit: '' };
  const ahead = other.place < mine.place ? 1 : -1;
  const gate = racer => racer.finished === null ? racer.run.gateIndex : FINISH_GATE;
  if (ticks === null && (me.finished === null || other.racer.finished === null)) { // (not everyone got there in time)
    return { mine, other, gap: ahead * Math.max(1, Math.abs(gate(other.racer) - gate(me))), unit: 'gate' };
  }
  if (mode === 'score') {
    const sum = ({ racer, bonus, told }) => (told ? told.score : racer.run.score) + bonus;
    const gap = Math.abs(sum(other) - sum(mine));
    if (gap) return { mine, other, gap: ahead * gap, unit: 'point' };
  }
  const spent = racer => (racer.finished ?? ticks) - flying(racer);
  const gap = me.finished !== null && other.racer.finished !== null ? other.racer.finished - me.finished : spent(other.racer) - spent(me);
  return { mine, other, gap: ahead * seconds(Math.abs(gap), ticks === null ? 10 : 2), unit: 'second' };
}

const amount = ({ gap, unit }) => {
  const n = Math.abs(gap);
  return unit === 'point' ? `${points(n)} pts` : unit === 'gate' ? `${n} ${n === 1 ? 'gate' : 'gates'}` : `${n} s`;
};

/** In the last gates: "Kopi 1 s ahead". */
export function chaseText(duel) {
  const name = shortName(duel.other.racer);
  return duel.gap ? `${name} ${amount(duel)} ${duel.gap > 0 ? 'ahead' : 'behind'}` : `level with ${name}`;
}

/** Afterwards: "Kopi beat you by 1 s 😤". */
export function endText(duel) {
  const name = shortName(duel.other.racer);
  return !duel.gap ? `Draw with ${name}!` : duel.gap > 0 ? `${name} beat you by ${amount(duel)} 😤` : `You beat ${name} by ${amount(duel)}!`;
}

/** Before the next one, about the same rival. */
export const againText = ({ name, won }) => won ? `${name} wants to get even!` : `Get even with ${name}!`;
