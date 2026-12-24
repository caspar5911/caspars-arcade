// 🧪 New things are tried behind ?race=1 first, the owner's test link, and come out when they say so: then set this to true
// (or take it away, with what it replaces).
// Now: pals that react, crash styles, and the Race screens in the look of Endless.
export const TRIAL = /[?&]race=1(&|$)/.test(globalThis.location?.search ?? '');
