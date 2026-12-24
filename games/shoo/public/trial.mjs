// 🧪 New things are tried behind ?race=1 first, the owner's test link, and come out when they say so: then set this to true
// (or take it away, with what it replaces).
// Now: 💡 the Ideas screen (ideas.mjs; the server needs shoo_feedback.py first), and ⭐ what the stars win and 🪙 the Gold Run (goldRun in app.mjs, `stars` in wardrobe.mjs).
export const TRIAL = /[?&]race=1(&|$)/.test(globalThis.location?.search ?? '');
