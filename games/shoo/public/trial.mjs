// 🧪 New things are tried behind ?race=1 first, the owner's test link, and come out when they say so: then set this to true
// (or take it away, with what it replaces).
// Now: races somewhere in Singapore, a late power-up, LAST 5! and your rival (race.mjs, chaos.mjs, duel.mjs, app.mjs).
export const TRIAL = /[?&]race=1(&|$)/.test(globalThis.location?.search ?? '');
