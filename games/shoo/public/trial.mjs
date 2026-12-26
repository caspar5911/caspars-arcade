// 🧪 New things are tried behind ?race=1 first, the owner's test link, and come out when they say so: then set this to true
// (or take it away, with what it replaces).
// Now: themes.mjs (a place of your own for Endless) instead of journey.mjs (Endless travels).
export const TRIAL = /[?&]race=1(&|$)/.test(globalThis.location?.search ?? '');
