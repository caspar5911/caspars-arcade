// 🧪 New things are tried behind ?race=1 first, the owner's test link, and come out when they say so: then set this to true
// (or take it away, with what it replaces).
// Now: 🗺️ the places of the stages that aren't out yet (OUT in stages.mjs), and 🌶️ the harder flying of all of them (HARD there).
export const TRIAL = /[?&]race=1(&|$)/.test(globalThis.location?.search ?? '');
