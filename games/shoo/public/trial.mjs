// 🧪 New things are tried behind ?race=1 first, the owner's test link, and come out when they say so: then set this to true
// (or take it away, with what it replaces).
// Now: with kopi or in the wind you only go faster forwards; falling and flapping are as ever (glide in race.mjs).
export const TRIAL = /[?&]race=1(&|$)/.test(globalThis.location?.search ?? '');
