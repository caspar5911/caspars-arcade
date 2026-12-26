// Every sound is made here, no files. Starts only after a tap, as phones demand.
let ctx, out, on = true, noise;
export function wake() { try { ctx ??= new AudioContext(); if (!out) { out = ctx.createGain(); out.gain.value = on ? .5 : 0; const c = ctx.createDynamicsCompressor(); out.connect(c); c.connect(ctx.destination); noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } ctx.resume(); } catch { /* silent */ } }
export function toggle() { on = !on; if (out) out.gain.value = on ? .5 : 0; return on; }
const tone = (f, to, len, vol = .3, type = 'sine', at = 0) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); };
const hiss = (f, to, len, vol = .3, q = 1, at = 0) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at; s.buffer = noise; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * .3); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .5); s.stop(t + len + .02); };
const STEPS = [0, 2, 4, 5, 7, 9, 11, 12], up = (f, step) => f * 2 ** (STEPS[Math.max(0, Math.min(step, 7))] / 12); // a run climbs the scale
const S = {
  windup: v => tone(150, 260, .2, .12 * v, 'sawtooth'), throw: v => hiss(500, 2200, .22, .5 * v, 1.4), stool: v => { hiss(200, 800, .4, .6 * v); tone(200, 90, .3, .2 * v, 'sawtooth'); },
  hit: v => { hiss(1800, 300, .11, 1.1 * v, .6); tone(190, 60, .16, .6 * v, 'triangle'); [0, .09, .19].forEach((t, i) => tone(900 - i * 90, 520 - i * 60, .09, .16 * v, 'square', .07 + t)); },
  land: v => { hiss(1500, 320, .06, .5 * v, .8); tone(150, 60, .07, .25 * v); hiss(1100, 300, .05, .22 * v, .8, .2); }, dodge: v => hiss(700, 3000, .28, .4 * v, 2), nearly: v => { hiss(2600, 700, .3, .5 * v, 3); tone(700, 1100, .12, .15 * v, 'sine', .1); },
  grab: (v, step = 0) => { tone(up(420, step), up(760, step), .1, .3 * v, 'triangle'); hiss(3000, 1500, .06, .2 * v); }, score: (v, step = 0) => { [523, 659, 784, 1047].forEach((f, i) => tone(up(f, step), up(f, step), .16, .22 * v, 'triangle', i * .065)); hiss(2600, 1400, .1, .12 * v, 1, .05); }, run: (v, step = 0) => { const f = up(880, step); tone(f, f, .3, .2 * v, 'sine', .12); tone(f * 1.5, f * 1.5, .22, .1 * v, 'sine', .17); },
  spill: v => [0, .5, .58, .67].forEach((t, i) => { tone(1500 + i * 330, 1300 + i * 300, .09, .13 * v, 'triangle', t); hiss(3400, 1800, .05, .3 * v, 2, t); }),
  back: v => { tone(330, 420, .1, .14 * v); tone(380, 300, .14, .14 * v, 'sine', .11); }, count: v => tone(440, 440, .13, .3 * v, 'square'), go: v => tone(880, 880, .3, .3 * v, 'square'),
  mad: v => { [0, .22, .44].forEach(t => tone(330, 620, .2, .22 * v, 'sawtooth', t)); hiss(200, 900, .8, .4 * v); }, tick: v => tone(1200, 1000, .04, .14 * v, 'square'), end: v => [784, 659, 523, 784].forEach((f, i) => tone(f, f, .24, .24 * v, 'triangle', i * .14)), flap: v => hiss(620, 260, .11, .9 * v, .8),
};
export const play = (name, vol = 1, step) => { if (ctx && out && on && vol > .03 && ctx.state === 'running') S[name]?.(vol, step); };
// The hawker centre around you: people talking far away (noise in the range of voices, swelling slowly), and now and then a cup or a wok.
let crowd = null, busy = 0;
export function hall(level) { busy = level; if (!ctx || !out) return;
  if (!crowd && level) { const n = ctx.createBufferSource(), sum = ctx.createGain(); n.buffer = noise; n.loop = true; sum.gain.value = 0; sum.connect(out); [[310, 1.1, .8, .23], [540, 1.6, .55, .37], [1150, 1.8, .22, .53]].forEach(([f, q, v, slow]) => { const b = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), d = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = v; l.frequency.value = slow; d.gain.value = v * .45; l.connect(d).connect(g.gain); n.connect(b).connect(g).connect(sum); l.start(); }); n.start(); crowd = sum; }
  crowd?.gain.setTargetAtTime(level * .075, ctx.currentTime, level ? .6 : .25); }
/** Call about once a second while the hall is open. */
export function clink() { if (!ctx || !on || !busy || ctx.state !== 'running' || Math.random() > .22 + busy * .16) return; const f = 2100 + Math.random() * 1500; if (Math.random() < .7) { tone(f, f * .99, .12, .035); tone(f * 1.52, f * 1.5, .07, .018, 'sine', .004); } else { hiss(900, 1700, .22, .06, 1.2); tone(410, 395, .16, .03, 'triangle', .02); } }
// silent while the page is away; phones only let a touch start the sound again
document.addEventListener('visibilitychange', () => { if (document.hidden) ctx?.suspend(); else ctx?.resume().catch(() => {}); });
addEventListener('pointerdown', () => { if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); }, true);
