// 🧪 New things are tried behind ?race=1 first, the owner's test link, and come out when they say so: then set this to true
// (or take it away, with what it replaces).
// Now: louder music (sound.mjs) and a slider each for the music and the sounds (volume.mjs).
export const TRIAL = /[?&]race=1(&|$)/.test(globalThis.location?.search ?? '');
