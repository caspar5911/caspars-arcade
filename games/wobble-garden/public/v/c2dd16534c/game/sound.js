// All sounds and music, made with the Web Audio API; no files. Soft and toy-like: marimba, bubbles, bells.
// sound.unlock() must be called from a tap. Without Web Audio (Node, old phones) every call quietly does nothing.
//
// Way of the sound: source -> its envelope -> voice (volume, pan) -> effects or music -> limiter -> master 0.5 -> speaker.
const MASTER = 0.5, MAX_VOICES = 24, SAME = 0.035, SILENT = 0.0001, TAIL = 0.02;
const AHEAD = 0.25, TICK = 60, FADE = 1, QUICK = 0.05; // music: seconds written ahead, milliseconds between looks, cross-fade, sudden stop
const PENTA = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3, 10 / 3, 4];

let ctx = null, fxBus = null, musicBus = null, duck = null, hiss = null, muted = false, hidden = false, early = null, trouble = null;
const voices = new Set(), lastPlayed = new Map();
const num = (v, low, high, other) => Number.isFinite(v) ? Math.min(high, Math.max(low, v)) : other;
const clock = () => globalThis.performance?.now?.() ?? 0;
const running = () => !!ctx && ctx.state === 'running';

// ---- one voice: a group of sources that is cleaned up when the last of them ends
class Voice {
  constructor(to, { t, pitch = 1, volume = 1, pan = 0, loud = volume, set = null }) {
    this.t = t; this.pitch = pitch; this.volume = volume; this.loud = loud; this.set = set; this.sources = new Set(); this.nodes = [];
    this.out = this.keep(ctx.createGain()); this.out.gain.setValueAtTime(volume, t);
    const side = pan && ctx.createStereoPanner ? this.keep(ctx.createStereoPanner()) : null;
    if (side) { side.pan.setValueAtTime(pan, t); this.out.connect(side); side.connect(to); } else this.out.connect(to);
    set?.add(this);
  }
  keep(node) { this.nodes.push(node); return node; }
  hz(f) { return Math.min(ctx.sampleRate * 0.45, Math.max(20, f * this.pitch)); }
  run(source, from, to, offset) {
    this.sources.add(source); this.keep(source);
    source.onended = () => { source.onended = null; this.sources.delete(source); if (!this.sources.size) this.clean(); };
    if (offset == null) source.start(from); else source.start(from, offset);
    source.stop(to);
  }
  clean() { for (const n of this.nodes) n.disconnect(); this.nodes.length = 0; this.set?.delete(this); }
  /** Fades out at once; the nodes are cleaned up when the sources have ended. */
  cut(fade = 0.03) {
    const now = ctx.currentTime; this.set?.delete(this);
    this.out.gain.cancelScheduledValues(now); this.out.gain.setValueAtTime(this.volume, now); this.out.gain.linearRampToValueAtTime(0, now + fade);
    for (const s of this.sources) s.stop(now + fade + 0.01);
  }
  /** Up to g within a seconds, stays for hold, dies away until dur. */
  envelope(at, dur, g, a, hold) {
    const e = this.keep(ctx.createGain()), t = this.t + at, p = e.gain; a = Math.min(a, dur * 0.8); hold = Math.min(hold, dur * 0.95 - a);
    p.setValueAtTime(SILENT, t); p.linearRampToValueAtTime(Math.max(SILENT, g), t + a);
    if (hold > 0) p.setValueAtTime(Math.max(SILENT, g), t + a + hold);
    p.exponentialRampToValueAtTime(Math.max(SILENT, g * 0.006), t + dur); p.linearRampToValueAtTime(0, t + dur + TAIL * 0.8); e.connect(this.out); return e;
  }
  filter(type, f, to, q, at, slide, into) {
    const n = this.keep(ctx.createBiquadFilter()), t = this.t + at; n.type = type; n.Q.setValueAtTime(q, t);
    n.frequency.setValueAtTime(this.hz(f), t); if (to) n.frequency.exponentialRampToValueAtTime(this.hz(to), t + slide);
    n.connect(into); return n;
  }
  /** A tone of f Hz that may slide to another pitch; low = low-pass in Hz; wob = [times a second, share of the pitch]. */
  tone(f, { to = 0, at = 0, dur = 0.2, g = 0.3, a = 0.004, hold = 0, type = 'sine', slide = dur, low = 0, wob = null } = {}) {
    const o = ctx.createOscillator(), t = this.t + at, end = t + dur + TAIL, e = this.envelope(at, dur, g, a, hold); o.type = type;
    o.frequency.setValueAtTime(this.hz(f), t); if (to) o.frequency.exponentialRampToValueAtTime(this.hz(to), t + slide);
    if (wob) { const l = ctx.createOscillator(), deep = this.keep(ctx.createGain()); l.frequency.setValueAtTime(wob[0], t); deep.gain.setValueAtTime(this.hz(f) * wob[1], t); l.connect(deep); deep.connect(o.frequency); this.run(l, t, end); }
    o.connect(low ? this.filter('lowpass', low, 0, 0.7, at, dur, e) : e); this.run(o, t, end); return this;
  }
  /** Filtered noise: air, thuds, splashes. */
  noise(f, { to = 0, at = 0, dur = 0.1, g = 0.3, a = 0.003, hold = 0, type = 'lowpass', q = 0.8 } = {}) {
    const s = ctx.createBufferSource(), t = this.t + at; s.buffer = hiss; s.loop = true;
    s.connect(this.filter(type, f, to, q, at, dur, this.envelope(at, dur, g, a, hold))); this.run(s, t, t + dur + TAIL, Math.random() * 0.9); return this;
  }
  // ---- the toys
  marimba(f, at = 0, g = 0.3, dur = 0.45) { return this.tone(f, { at, g, dur, a: 0.003 }).tone(f * 4, { at, g: g * 0.22, dur: dur * 0.28, a: 0.002 }); }
  glock(f, at = 0, g = 0.12, dur = 0.5) { return this.tone(f, { at, g, dur, a: 0.002 }).tone(f * 2.76, { at, g: g * 0.22, dur: dur * 0.35, a: 0.002 }); }
  bell(f, at = 0, g = 0.2, dur = 2) { for (const [r, part, long] of [[0.5, 0.45, 1], [1, 1, 0.9], [1.5, 0.22, 0.6], [2, 0.5, 0.65], [2.52, 0.2, 0.5], [3, 0.24, 0.4], [4.2, 0.12, 0.25]]) this.tone(f * r, { at, g: g * part, dur: dur * long, a: 0.004 }); return this; }
  bubble(f, at = 0, g = 0.4, dur = 0.09) { return this.tone(f, { to: f * 3, at, g, dur, slide: dur * 0.75, a: 0.006, hold: dur * 0.35 }); }
  wood(f, at = 0, g = 0.25, dur = 0.07) { return this.tone(f, { to: f * 0.82, at, g, dur, a: 0.002 }).tone(f * 2.4, { at, g: g * 0.3, dur: dur * 0.5, a: 0.002 }); }
  horn(f, at, dur, g = 0.12, wob = null) { return this.tone(f, { at, dur, g, a: 0.025, hold: dur * 0.5, type: 'sawtooth', low: 1500, wob }).tone(f * 1.004, { at, dur, g: g * 0.8, a: 0.03, hold: dur * 0.5, type: 'triangle', wob }); }
}

// ---- notes
const C4 = 261.63, note = n => C4 * 2 ** (n / 12); // n: half tones above middle C
const KEYS = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, tones = text => text.trim().split(/\s+/).map(w => w === '.' ? null : KEYS[w[0]] + (w[1] === '#' ? 1 : 0) + (Number(w.at(-1)) - 4) * 12);

let climb = 0, climbed = -9;
// name: [how much it matters when all voices are busy, volume, how it is made, extras]
// tuned: melodies vary less in pitch, so they never sound out of tune with the music; duck: seconds the music steps back.
const SOUNDS = {
  swing1: [0.5, 2.4, v => v.noise(650, { to: 1700, dur: 0.14, g: 0.32, a: 0.045, type: 'bandpass', q: 1.1 })],
  swing2: [0.5, 2.2, v => v.noise(850, { to: 2200, dur: 0.14, g: 0.32, a: 0.045, type: 'bandpass', q: 1.1 })],
  swing3: [0.6, 1.7, v => v.noise(550, { to: 2500, dur: 0.22, g: 0.38, a: 0.07, type: 'bandpass', q: 1 }).tone(230, { to: 460, dur: 0.18, g: 0.09, a: 0.05 })],
  hit: [0.8, 0.8, v => v.tone(230, { to: 100, dur: 0.11, g: 0.5, type: 'triangle' }).noise(1000, { to: 400, dur: 0.05, g: 0.35 }).tone(1050, { to: 1500, at: 0.018, dur: 0.06, g: 0.07, a: 0.01 })],
  crit: [1, 0.8, v => v.tone(290, { to: 110, dur: 0.13, g: 0.5, type: 'triangle' }).noise(1800, { to: 500, dur: 0.06, g: 0.4 }).glock(1568, 0.015, 0.16, 0.22).glock(2349, 0.055, 0.12, 0.26).noise(5200, { at: 0.01, dur: 0.09, g: 0.07, type: 'highpass' })],
  pop: [1.2, 0.62, v => { // a round bloop, the snap of the skin, one droplet; five notes that take turns so a crowd ripples like a tune
    const n = PENTA[Math.floor(Math.random() * 5)];
    v.bubble(262 * n, 0, 0.5, 0.085).tone(170, { to: 85, dur: 0.1, g: 0.32 }).noise(2100, { at: 0.05, dur: 0.03, g: 0.3, type: 'bandpass', q: 1 }).tone(1046 * n, { to: 1500 * n, at: 0.075, dur: 0.08, g: 0.13, a: 0.008 });
  }],
  bigpop: [2, 0.8, v => {
    v.tone(190, { to: 62, dur: 0.26, g: 0.55 }).bubble(170, 0, 0.45, 0.15).bubble(262, 0.05, 0.35, 0.11).noise(1600, { to: 350, at: 0.08, dur: 0.14, g: 0.4 });
    [523, 784, 1046, 1318].forEach((f, i) => v.marimba(f, 0.1 + i * 0.05, 0.2, 0.28).bubble(f * 1.3, 0.13 + i * 0.055, 0.1, 0.05));
  }],
  spin: [1.5, 2.1, v => { for (let i = 0; i < 3; i++) v.noise(480 + i * 160, { to: 1700 + i * 350, at: i * 0.17, dur: 0.23, g: 0.4, a: 0.08, type: 'bandpass', q: 1.2 }).tone(300 + i * 75, { to: 560 + i * 130, at: i * 0.17, dur: 0.18, g: 0.11, a: 0.05 }); }],
  leap: [1.5, 0.9, v => v.tone(210, { to: 760, dur: 0.3, g: 0.32, a: 0.012, hold: 0.1, type: 'triangle', low: 1800, wob: [17, 0.07] }).noise(500, { to: 2200, at: 0.03, dur: 0.32, g: 0.25, a: 0.12, type: 'bandpass' })],
  slam: [2, 0.8, v => v.tone(150, { to: 46, dur: 0.48, g: 0.75 }).tone(270, { to: 85, dur: 0.2, g: 0.35, type: 'triangle' }).noise(850, { to: 140, dur: 0.32, g: 0.55 }).wood(380, 0.07, 0.1).wood(470, 0.12, 0.07)],
  cry: [2, 1, v => v.horn(note(7), 0, 0.11).horn(note(12), 0.1, 0.11).horn(note(16), 0.2, 0.4, 0.15, [6, 0.012]).horn(note(19), 0.2, 0.4, 0.09, [6, 0.012]), { tuned: true }],
  bolt: [0.6, 1.1, v => v.tone(1568, { to: 1046, dur: 0.11, g: 0.22, type: 'triangle', low: 3500 }).glock(2093, 0.018, 0.1, 0.16)],
  fireball: [1.5, 1.4, v => v.noise(380, { to: 1800, dur: 0.32, g: 0.5, a: 0.06 }).tone(170, { to: 480, dur: 0.26, g: 0.3, a: 0.03, type: 'triangle', low: 1400 }).bubble(400, 0.1, 0.1, 0.06)],
  burst: [2, 0.8, v => { v.tone(200, { to: 60, dur: 0.32, g: 0.6 }).noise(2000, { to: 220, dur: 0.36, g: 0.6 }); [620, 480, 760, 560].forEach((f, i) => v.bubble(f, 0.08 + i * 0.05, 0.13, 0.05)); }],
  frost: [1.5, 0.9, v => { [2093, 2637, 3136, 2349, 3520].forEach((f, i) => v.glock(f, i * 0.045, 0.13, 0.65)); v.noise(5500, { dur: 0.4, g: 0.07, a: 0.05, type: 'highpass' }).tone(1046, { dur: 0.5, g: 0.12, a: 0.02 }); }],
  meteor: [1.5, 0.9, v => v.tone(1500, { to: 230, dur: 1, g: 0.2, a: 0.15, hold: 0.6, wob: [11, 0.025] }).tone(750, { to: 115, dur: 1, g: 0.14, a: 0.2, hold: 0.6, type: 'triangle' }).noise(2400, { to: 450, dur: 1, g: 0.3, a: 0.4, hold: 0.4, type: 'bandpass' })],
  boom: [2.5, 0.85, v => { v.tone(135, { to: 38, dur: 0.75, g: 0.8 }).tone(290, { to: 75, dur: 0.3, g: 0.4, type: 'triangle' }).noise(1400, { to: 110, dur: 0.65, g: 0.7 }); [430, 340, 510, 390, 300].forEach((f, i) => v.wood(f, 0.14 + i * 0.075, 0.13 - i * 0.018)); }],
  hurt: [2, 0.8, v => v.tone(560, { to: 250, dur: 0.16, g: 0.3, a: 0.006, type: 'triangle', low: 1700 }).tone(180, { to: 95, dur: 0.11, g: 0.4 }).noise(700, { dur: 0.05, g: 0.25 })],
  squash: [2, 0.9, v => v.tone(360, { to: 65, dur: 0.24, g: 0.45, type: 'triangle', low: 1200, wob: [24, 0.12] }).noise(1300, { to: 220, dur: 0.22, g: 0.55, q: 4 }).tone(120, { to: 210, at: 0.25, dur: 0.12, g: 0.35, a: 0.015, type: 'triangle' }).noise(500, { to: 1100, at: 0.25, dur: 0.09, g: 0.28, a: 0.02, q: 4 })],
  up: [2, 0.8, v => v.bubble(240, 0, 0.42, 0.13).marimba(note(16), 0.09, 0.25, 0.25).marimba(note(19), 0.16, 0.25, 0.25).marimba(note(24), 0.23, 0.3, 0.4), { tuned: true }],
  loot: [0.7, 0.9, v => {
    climb = v.t - climbed < 0.8 ? Math.min(climb + 1, PENTA.length - 1) : 0; climbed = v.t;
    const f = note(12) * PENTA[climb]; v.glock(f, 0, 0.2, 0.16).tone(f / 2, { dur: 0.06, g: 0.1 });
  }, { tuned: true }],
  item: [1.5, 0.8, v => v.marimba(note(19), 0, 0.3, 0.3).marimba(note(24), 0.09, 0.32, 0.45).glock(note(36), 0.09, 0.06, 0.4), { tuned: true }],
  blue: [2, 0.8, v => { [12, 16, 19, 24].forEach((n, i) => v.marimba(note(n), i * 0.075, 0.27, 0.4).glock(note(n + 12), i * 0.075, 0.1, 0.55)); v.glock(note(31), 0.32, 0.12, 0.7); }, { tuned: true }],
  purple: [3, 0.8, v => {
    [9, 12, 16, 19, 21, 24].forEach((n, i) => v.marimba(note(n), i * 0.07, 0.24, 0.4).glock(note(n + 12), i * 0.07, 0.1, 0.6));
    v.bell(note(21), 0.44, 0.17, 1.1).tone(note(9), { at: 0.42, dur: 0.95, g: 0.14, a: 0.12, type: 'triangle', low: 1200 }); [33, 36, 40].forEach((n, i) => v.glock(note(n), 0.62 + i * 0.09, 0.06, 0.4));
  }, { tuned: true, duck: 1.1 }],
  legend: [9, 0.85, v => {
    // A breath in, a run of light up three octaves, the great bell with a warm chord under it, and stars falling after it.
    v.noise(1200, { to: 7000, dur: 0.85, g: 0.09, a: 0.65, type: 'bandpass', q: 0.8 });
    [0, 4, 7, 11, 12, 16, 19, 23, 24, 28, 31, 36].forEach((n, i) => v.marimba(note(n), i * 0.062, 0.13 + i * 0.006, 0.4).glock(note(n + 12), i * 0.062 + 0.02, 0.05 + i * 0.003, 0.6));
    v.tone(98, { to: 65.4, at: 0.8, dur: 0.6, g: 0.4 }).bell(note(12), 0.8, 0.26, 2.15).bell(note(19), 0.98, 0.09, 1.8);
    for (const n of [0, 7, 12, 16, 23]) v.tone(note(n), { at: 0.78, dur: 2.15, g: 0.065, a: 0.25, hold: 0.7, type: 'triangle', low: 1500, wob: [5, 0.004] });
    [16, 19, 24].forEach((n, i) => v.horn(note(n), 0.8 + i * 0.14, i === 2 ? 0.9 : 0.16, 0.055));
    [48, 43, 40, 47, 36, 43, 40, 35, 36, 31].forEach((n, i) => v.tone(note(n), { at: 1.2 + i * 0.13, dur: 0.38, g: 0.05 - i * 0.002, a: 0.004 }));
  }, { tuned: true, duck: 2.8 }],
  level: [5, 0.85, v => {
    [[12, 0], [12, 0.12], [16, 0.22], [19, 0.34]].forEach(([n, at]) => v.marimba(note(n), at, 0.28, 0.3).horn(note(n - 12), at, 0.11, 0.07));
    for (const n of [12, 16, 19, 24]) v.marimba(note(n), 0.5, 0.16, 0.5).horn(note(n - 12), 0.5, 0.45, 0.04); v.bell(note(24), 0.5, 0.1, 0.52).bubble(300, 0.46, 0.2, 0.09);
  }, { tuned: true, duck: 0.9 }],
  craft: [2, 0.8, v => { for (let i = 0; i < 3; i++) v.wood(560 + i * 50, i * 0.17, 0.4, 0.08).glock(1720 + i * 150, i * 0.17, 0.07, 0.14).noise(1500, { at: i * 0.17, dur: 0.03, g: 0.2 }); [19, 24, 28].forEach((n, i) => v.glock(note(n), 0.54 + i * 0.05, 0.17, 0.75)); }, { tuned: true }],
  tap: [1, 0.8, v => v.wood(820, 0, 0.32, 0.06).bubble(420, 0, 0.12, 0.04)],
  warn: [2.5, 0.85, v => v.marimba(note(16), 0, 0.32, 0.24).tone(note(4), { dur: 0.17, g: 0.14, a: 0.01, type: 'triangle' }).marimba(note(12), 0.15, 0.34, 0.32).tone(note(0), { at: 0.15, dur: 0.24, g: 0.16, a: 0.01, type: 'triangle' }), { tuned: true }],
  golden: [3, 1.6, v => { [19, 24, 21, 26, 24, 28].forEach((n, i) => v.tone(note(n), { to: note(n + 4), at: i * 0.085, dur: 0.075, g: 0.24, a: 0.01, type: 'triangle', low: 3500 }).glock(note(n + 12), i * 0.085 + 0.02, 0.05, 0.3)); [36, 40, 43, 48].forEach((n, i) => v.glock(note(n), 0.52 + i * 0.06, 0.06, 0.45)); }, { tuned: true }],
  king: [4, 0.9, v => v.tone(98, { to: 72, dur: 1, g: 0.32, a: 0.09, hold: 0.5, type: 'sawtooth', low: 520, wob: [8, 0.13] }).tone(196, { to: 144, dur: 1, g: 0.3, a: 0.09, hold: 0.5, type: 'triangle', wob: [8, 0.13] }).noise(420, { to: 260, dur: 0.9, g: 0.25, a: 0.15, hold: 0.3, q: 3 })],
  kingland: [4, 0.8, v => v.tone(125, { to: 36, dur: 0.65, g: 0.8 }).tone(250, { to: 70, dur: 0.24, g: 0.35, type: 'triangle' }).noise(900, { to: 120, dur: 0.4, g: 0.6 }).tone(165, { to: 120, at: 0.12, dur: 0.75, g: 0.28, a: 0.05, type: 'triangle', wob: [9, 0.22] })],
  gulp: [3, 0.7, v => v.tone(430, { to: 110, dur: 0.19, g: 0.5, a: 0.015, hold: 0.08 }).noise(900, { to: 250, dur: 0.16, g: 0.25, q: 5 }).bubble(125, 0.2, 0.55, 0.15).tone(95, { to: 70, at: 0.34, dur: 0.2, g: 0.3 })],
  win: [8, 0.85, v => {
    for (const [n, at, dur] of [[7, 0, 0.2], [12, 0.2, 0.2], [16, 0.4, 0.2], [19, 0.6, 0.45], [16, 1, 0.2], [19, 1.2, 0.2], [21, 1.4, 0.2], [23, 1.6, 0.3], [21, 1.8, 0.2], [23, 2, 0.25], [24, 2.3, 1.5]]) v.horn(note(n - 12), at, dur, 0.075).marimba(note(n), at, 0.27, Math.max(0.35, dur * 0.7));
    for (const [n, at] of [[-12, 0], [-5, 0.4], [-12, 0.8], [-7, 1.2], [-5, 1.6], [-5, 2], [-12, 2.3]]) v.tone(note(n), { at, dur: at > 2.2 ? 1 : 0.35, g: 0.32, type: 'triangle', low: 900 }).noise(3500, { at, dur: 0.05, g: 0.07, type: 'highpass' });
    for (const n of [0, 4, 7, 12]) v.tone(note(n), { at: 2.3, dur: 1.65, g: 0.07, a: 0.05, hold: 0.6, type: 'triangle', low: 1500 }); v.bell(note(24), 2.3, 0.12, 1.65);
    [24, 28, 31, 36, 40, 43].forEach((n, i) => v.glock(note(n), 2.5 + i * 0.1, 0.07, 0.6));
  }, { tuned: true, duck: 3.8 }],
  lose: [6, 0.9, v => { [[7, 6, 0, 0.3], [5, 4, 0.32, 0.3], [3, -4, 0.64, 0.85]].forEach(([n, to, at, dur]) => v.tone(note(n), { to: note(to), at, dur, g: 0.3, a: 0.03, hold: dur * 0.5, type: 'triangle', low: 1300, wob: [6, at > 0.6 ? 0.025 : 0.008] })); v.bubble(150, 1.45, 0.2, 0.09); }, { tuned: true, duck: 1.4 }],
};

// ---- music: every tune is a list of bars with eight steps
const bars = text => text.trim().split('|').map(tones);
const CHORDS = { C: [0, 4, 7], Dm: [2, 5, 9], Em: [4, 7, 11], F: [5, 9, 12], G: [7, 11, 14], Am: [9, 12, 16], E: [4, 8, 11] };
const TUNES = {
  field: {
    step: 60 / 100 / 2, volume: 0.31, chords: 'C Am F G C Am Dm G F G Em Am F G C C'.split(' '),
    tune: bars(`e5 . g5 . a5 g5 . e5 | c5 . e5 . a4 . . . | a4 . c5 . f5 e5 . c5 | d5 . . b4 d5 . g4 . |
      e5 . g5 . a5 g5 . c6 | a5 . g5 e5 . . c5 . | d5 . f5 . a5 . g5 f5 | d5 . g5 . . . . . |
      c5 f5 a5 . g5 . f5 . | b4 d5 g5 . f5 . d5 . | e5 . g5 . b5 . g5 . | a5 . e5 . c5 . . . |
      a5 . g5 f5 . c5 . a4 | b4 . d5 . g5 . f5 d5 | e5 . c5 . g4 . c5 . | e5 g5 c6 . . . g4 .`),
    play(v, bar, i, round) {
      const [root, third, fifth] = CHORDS[this.chords[bar]], n = this.tune[bar][i], low = root > 6 ? root - 24 : root - 12;
      // Small changes, so that the tune does not repeat exactly: a quiet echo note here and there, and bells every second round.
      if (n != null) { v.marimba(note(n), 0, i % 4 ? 0.21 : 0.26, 0.5); if (round % 2 && bar >= 8 && i % 2 === 0) v.glock(note(n + 12), 0, 0.045, 0.6); }
      else if (i % 2 && Math.random() < 0.18) v.marimba(note([root, third, fifth][Math.floor(Math.random() * 3)] + (root > 6 ? 0 : 12)), 0, 0.09, 0.3);
      const bass = i === 0 ? low : i === 4 ? low + 7 : i === 7 && bar % 2 ? low + 12 : null; if (bass != null) v.tone(note(bass), { dur: i === 7 ? 0.25 : 0.55, g: 0.34, a: 0.008, type: 'triangle', low: 700 });
      if (i === 2 || i === 6) for (const c of [root, third, fifth]) v.tone(note(c), { dur: 0.3, g: 0.055, a: 0.006 });
      if (i % 4 === 2) v.wood(1050, 0, 0.035, 0.04); else if (i % 2 && bar % 4 === 3) v.noise(5000, { dur: 0.04, g: 0.022, a: 0.01, type: 'highpass' });
    },
  },
  king: {
    step: 60 / 140 / 2, volume: 0.34, chords: 'Am Am F G Am Am Dm E F G Am Am F G E E'.split(' '),
    tune: bars(`a4 . c5 . e5 . d#5 e5 | c5 . a4 . e4 . . . | f4 a4 c5 . a4 . f4 . | g4 b4 d5 . b4 . g4 . |
      a4 . c5 . e5 . d#5 e5 | a5 . e5 . c5 . a4 . | d5 . f5 e5 d5 . a4 . | b4 . g#4 . e4 . g#4 b4 |
      c5 . a4 c5 f5 . c5 . | d5 . b4 d5 g5 . d5 . | e5 a5 . e5 a5 . g5 e5 | c5 . e5 . a4 . . . |
      a5 . f5 . c5 . f5 a5 | b5 . g5 . d5 . g5 b5 | g#5 . e5 . b4 . g#4 . | e4 g#4 b4 e5 g#5 . e5 .`),
    play(v, bar, i, round) {
      const [root, third, fifth] = CHORDS[this.chords[bar]], n = this.tune[bar][i], low = root > 6 ? root - 24 : root - 12;
      if (n != null) { v.marimba(note(n), 0, i % 2 ? 0.2 : 0.26, 0.26); if (round % 2 && bar >= 8) v.tone(note(n - 12), { dur: 0.14, g: 0.09, type: 'triangle', low: 1400 }); }
      if (i !== 3 && i !== 5) v.tone(note(low + (i === 2 || i === 6 ? 12 : i === 7 ? 7 : 0)), { dur: 0.17, g: 0.32, a: 0.005, type: 'triangle', low: 800 });
      if (i === 0 || i === 4 || (i === 3 && bar % 2)) v.tone(150, { to: 50, dur: 0.17, g: 0.5 }).tone(320, { to: 120, dur: 0.04, g: 0.12, type: 'triangle' });
      if (i === 2 || i === 6) { v.noise(1900, { dur: 0.09, g: 0.17, type: 'bandpass', q: 0.7 }).wood(420, 0, 0.12, 0.07); for (const c of [root, third, fifth]) v.tone(note(c), { dur: 0.12, g: 0.045, a: 0.005 }); }
      v.noise(6000, { dur: 0.035, g: i % 2 ? 0.045 : 0.025, type: 'highpass' });
      if (bar % 4 === 3 && i >= 4) v.tone(300 - (i - 4) * 45, { to: 150 - (i - 4) * 20, dur: 0.13, g: 0.28 }); // toms lead into the next four bars
    },
  },
};

let wish = 'none', timer = null, current = null; const players = new Set(), places = new Map(); // places: where a tune goes on after a pause
class Player {
  constructor(name, fade) {
    const now = ctx.currentTime, tune = TUNES[name]; this.name = name; this.tune = tune; this.at = places.get(name) ?? 0; this.next = now + 0.05; this.voices = new Set(); this.end = Infinity;
    this.gain = ctx.createGain(); this.gain.connect(duck); this.from = 0; this.ramp(tune.volume, fade); players.add(this);
  }
  ramp(to, fade) {
    const now = ctx.currentTime, from = this.t1 > now ? this.from + (this.to - this.from) * (now - this.t0) / (this.t1 - this.t0) : this.to ?? 0;
    Object.assign(this, { from, to, t0: now, t1: now + fade }); const p = this.gain.gain; p.cancelScheduledValues(now); p.setValueAtTime(from, now); p.linearRampToValueAtTime(to, now + fade);
  }
  leave(fade) { places.set(this.name, this.at - this.at % 8); this.ramp(0, fade); this.end = ctx.currentTime + fade; }
  write(now) {
    if (now >= this.end) { for (const v of [...this.voices]) v.cut(0.01); this.gone = true; players.delete(this); setTimeout(() => this.gain.disconnect(), 200); return; }
    while (this.next < now) { this.next += this.tune.step; this.at++; } // the page was busy: leave notes out instead of playing them all at once
    while (this.next < Math.min(now + AHEAD, this.end)) {
      const length = this.tune.chords.length * 8, i = this.at % length;
      const v = new Voice(this.gain, { t: this.next, set: this.voices }); this.tune.play(v, Math.floor(i / 8), i % 8, Math.floor(this.at / length)); if (!v.sources.size) v.clean();
      this.next += this.tune.step; this.at++;
    }
  }
}
function tick() {
  if (running()) for (const p of [...players]) p.write(ctx.currentTime);
  if (!players.size && timer != null) { clearInterval(timer); timer = null; }
}
/** Makes the music that is heard fit the wish: after a new wish, mute, hiding the page, or the first tap. */
function fit() {
  if (!ctx) return; const silent = muted || hidden, name = silent || !running() ? 'none' : wish;
  if ((current?.name ?? 'none') === name) return;
  if (!running() && !silent) return; // the clock stands still; the music goes on when it runs again
  current?.leave(silent ? QUICK : FADE); current = name === 'none' ? null : new Player(name, FADE);
  if (timer == null) { timer = setInterval(tick, TICK); timer?.unref?.(); } tick();
}
function hush() { for (const v of [...voices]) v.cut(); fit(); }

// ---- starting
function build(Context) {
  const c = new Context({ latencyHint: 'interactive' }), limit = c.createDynamicsCompressor(), master = c.createGain(), t = c.currentTime;
  for (const [k, v] of Object.entries({ threshold: -9, knee: 6, ratio: 20, attack: 0.002, release: 0.12 })) limit[k].setValueAtTime(v, t);
  master.gain.setValueAtTime(MASTER, t); limit.connect(master); master.connect(c.destination);
  fxBus = c.createGain(); fxBus.gain.setValueAtTime(0.7, t); fxBus.connect(limit); musicBus = c.createGain(); musicBus.gain.setValueAtTime(0.7, t); musicBus.connect(limit); duck = c.createGain(); duck.gain.setValueAtTime(1, t); duck.connect(musicBus);
  hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  c.onstatechange = awake; ctx = c;
  const doc = globalThis.document; if (doc?.addEventListener) { hidden = !!doc.hidden; doc.addEventListener('visibilitychange', () => { hidden = !!doc.hidden; if (hidden) hush(); else fit(); }); }
}
/** The audio clock runs: the music may start, and so may a sound asked for by the very tap that unlocked it. */
function awake() {
  if (!running()) return; fit();
  const e = early; early = null; if (e && clock() - e.at < 400) sound.play(e.name, e.how);
}

export const sound = {
  unlock() {
    try {
      const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (!ctx) { if (!Context) return; build(Context); }
      if (running()) fit(); else if (ctx.state !== 'closed') ctx.resume()?.then?.(awake, () => {});
    } catch (e) { trouble = e; } // no sound on this phone; the game goes on
  },
  mute(on) { const was = muted; muted = !!on; if (ctx && was !== muted) try { if (muted) hush(); else fit(); } catch (e) { trouble = e; } },
  get muted() { return muted; },
  /** pan -1 to 1, volume 0 to 1.5, pitch 1 = as made. Unknown names are ignored. */
  play(name, how) {
    if (!ctx || muted || hidden || !Object.hasOwn(SOUNDS, name)) return;
    if (!running()) { early = { name, how, at: clock() }; return; }
    const [matters, level, make, more = {}] = SOUNDS[name], now = ctx.currentTime, volume = num(how?.volume, 0, 1.5, 1);
    if (volume < 0.01 || now - (lastPlayed.get(name) ?? -9) < SAME) return;
    let v = null;
    try {
      const loud = volume * matters;
      if (voices.size >= MAX_VOICES) { let least = null; for (const o of voices) if (!least || o.loud < least.loud) least = o; if (loud <= least.loud) return; least.cut(); }
      lastPlayed.set(name, now);
      const vary = more.tuned ? 0.01 : 0.04, pitch = num(how?.pitch, 0.25, 4, 1) * (1 + (Math.random() * 2 - 1) * vary);
      v = new Voice(fxBus, { t: now + 0.002, pitch, volume: volume * level, pan: num(how?.pan, -1, 1, 0), loud, set: voices }); make(v);
      if (more.duck && volume > 0.5) { duck.gain.cancelScheduledValues(now); duck.gain.setTargetAtTime(0.3, now, 0.06); duck.gain.setTargetAtTime(1, now + more.duck, 0.3); }
    } catch (e) { trouble = e; v?.clean(); } // a sound must never stop the game
  },
  /** 'field', 'king' or 'none'. Remembered while muted, hidden or not yet unlocked, because the page asks only once. */
  music(name) { if (name !== 'none' && !Object.hasOwn(TUNES, name)) return; wish = name; try { fit(); } catch (e) { trouble = e; } },
};
/** For tests and tools/sounds.html. */
export const NAMES = Object.keys(SOUNDS), MUSIC = ['none', ...Object.keys(TUNES)], count = () => ({ trouble, voices: voices.size, players: players.size, notes: [...players].reduce((n, p) => n + p.voices.size, 0) });
