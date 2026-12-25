// 🧳 The journey in Endless: it starts in the hawker centre and is somewhere else in Singapore every 25 gates, and after the
// last place it starts again. The order comes from the map: new every day, and the same for everyone. Only how things look: the gates, the food, the slippers and the score know nothing about it.
import { WIDTH, obstacleAt } from './engine.mjs';
import { sharedLuck } from './race.mjs';
import { SCENES } from './scenes.mjs';
import { dressOf } from './stageart.mjs';

export const STOP_GATES = 25;
const FADE = 240; // (from when a new place's first gate comes into view until about when you're through it)
const NOTE = [40, 640]; // (how far into it the sign is up: a good two seconds)

const stop = (id, sign) => Object.freeze({ id, sign, paint: SCENES[id].paint, dress: dressOf(SCENES[id]) });

const HAWKER = Object.freeze({ id: 'hawker', sign: '🍜 Back at the hawker centre!', paint: null, dress: null });
const KOPITIAM = stop('kopitiam', '☕ Welcome to the Kopitiam!');
const OTHERS = [
  stop('market', '🐟 Welcome to the Wet Market!'),
  stop('voiddeck', '🏢 Welcome to the Void Deck!'),
  stop('eastcoast', '🌴 Welcome to East Coast!'),
  stop('chinatown', '🏮 Welcome to the Night Market!'),
  stop('mrt', '🚇 Welcome to the MRT!'),
  stop('gardens', '🌺 Welcome to the Gardens!'),
  stop('rooftops', '🌇 Welcome to the Rooftops!'),
  stop('airport', '✈️ Welcome to the Airport!'),
  stop('nationalday', '🎆 Happy National Day!'),
];

let known = { seed: null, places: null };
/** All the places on this map, in the order they come. */
export function journeyOf(seed) {
  if (known.seed === seed) return known.places;
  const luck = sharedLuck(seed, 7000);
  const places = [...OTHERS];
  for (let i = places.length - 1; i > 0; i--) {
    const j = Math.floor(luck() * (i + 1));
    [places[i], places[j]] = [places[j], places[i]];
  }
  // (the kopitiam looks most like the hawker centre: never right before or after it)
  places.splice(1 + Math.floor(luck() * (places.length - 1)), 0, KOPITIAM);
  known = { seed, places: Object.freeze([HAWKER, ...places]) };
  return known.places;
}

export const placeAt = (seed, stop) => { const places = journeyOf(seed); return places[stop % places.length]; };

/** Which place a gate belongs to: 0 for the first 25, 1 for the next 25... */
export const stopOfGate = gate => Math.floor(gate / STOP_GATES);

/** Where a flight is: at the `stop`-th place (counted on, also the second time round), `into` it so far, and `blend` from 0
 *  (still all the place before) to 1 (all this one). Only from how far it has flown, so a pause or a new flight just works. */
export function whereabouts({ seed, gateIndex }, distance) {
  const next = stopOfGate(gateIndex + 3); // (never more than three gates in view ahead of the pigeon)
  const into = next ? distance + WIDTH - obstacleAt(seed, next * STOP_GATES).x : Infinity;
  if (into <= 0) return { stop: next - 1, into: Infinity, blend: 1 };
  const t = Math.min(1, into / FADE);
  return { stop: next, into, blend: t * t * (3 - 2 * t) };
}

/** What the sign says now, or nothing. */
export function signAt(run, distance) {
  const { stop, into } = whereabouts(run, distance);
  return into >= NOTE[0] && into < NOTE[1] ? placeAt(run.seed, stop).sign : '';
}
