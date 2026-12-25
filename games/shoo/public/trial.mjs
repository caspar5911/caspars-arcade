// 🧪 New things are tried behind ?race=1 first, the owner's test link, and come out when they say so: then set this to true
// (or take it away, with what it replaces).
// Now: Invite beside Race again, on a party race's result (lobby.mjs, style.css).
export const TRIAL = /[?&]race=1(&|$)/.test(globalThis.location?.search ?? '');
