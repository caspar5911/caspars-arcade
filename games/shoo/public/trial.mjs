// 🧪 New things are tried behind ?race=1 first, the owner's test link, and come out when they say so: then set this to true
// (or take it away, with what it replaces).
// Now: pale edges round the pigeon and the crumbs (render.mjs), six places painted again (scenes.mjs), new colours for five events
// (scene-*.mjs), and a tune for every theme (songs.mjs).
export const TRIAL = /[?&]race=1(&|$)/.test(globalThis.location?.search ?? '');
