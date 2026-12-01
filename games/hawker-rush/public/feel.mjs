// Sounds, music and buzzes for Hawker Rush, all made with Web Audio (no files). Sound starts after the first tap
// (browsers only allow it then); mute is remembered. Vibration where the phone allows it.

const muteKey = 'hawker-rush-muted';
let audio = null;
let master = null;
let muted = (() => {
  try {
    return localStorage.getItem(muteKey) === '1';
  } catch {
    return false;
  }
})();

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = value;
  try {
    localStorage.setItem(muteKey, value ? '1' : '0');
  } catch {
    // (private browsing)
  }
  if (master) master.gain.value = muted ? 0 : .9;
}

export function unlock() {
  try {
    if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
  } catch {
    // (not supported)
  }
  try {
    if (!audio) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      audio = new Context();
      master = audio.createGain();
      master.gain.value = muted ? 0 : .9;
      master.connect(audio.destination);
    }
    if (audio.state === 'suspended') audio.resume();
  } catch {
    audio = null;
  }
}

function ready() {
  return audio && master && audio.state === 'running';
}

// 📳 the phone's buzz (Android; iPhones don't vibrate for web pages): on unless the player switches it off
const buzzKey = 'hawker-rush-buzz';
let buzzOn = (() => {
  try {
    return localStorage.getItem(buzzKey) !== 'off';
  } catch {
    return true;
  }
})();
export const isBuzzOn = () => buzzOn;
export function setBuzz(on) {
  buzzOn = Boolean(on);
  try {
    localStorage.setItem(buzzKey, buzzOn ? 'on' : 'off');
  } catch {
    // (just for this visit)
  }
  if (buzzOn) buzz(30);
}

// (a teammate's move plays its sounds here too, but buzzes only the phone that made it)
let buzzHeld = false;
export function holdBuzz(on) {
  buzzHeld = Boolean(on);
}
function buzz(pattern) {
  if (!buzzOn || buzzHeld || document.hidden) return;
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch {
    // (no vibration)
  }
}

function tone(type, from, to, seconds, volume, delay = 0, out = master) {
  const t = audio.currentTime + delay;
  const o = audio.createOscillator();
  const g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + seconds);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + .005);
  g.gain.exponentialRampToValueAtTime(.0001, t + seconds);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + seconds + .02);
}

let noiseBuf = null;
function hiss(type, from, to, seconds, volume, delay = 0, out = master) {
  if (!noiseBuf) {
    noiseBuf = audio.createBuffer(1, audio.sampleRate / 2, audio.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = audio.currentTime + delay;
  const s = audio.createBufferSource();
  s.buffer = noiseBuf;
  const f = audio.createBiquadFilter();
  f.type = type;
  f.Q.value = 1.5;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + seconds);
  const g = audio.createGain();
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(.0001, t + seconds);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random() * .2);
  s.stop(t + seconds + .02);
}

// ---------------------------------------------------------------------------------------------------- sounds
export const sfx = {
  base() { buzz(14); if (ready()) { tone('sine', 2200, 2000, .06, .09); tone('sine', 3300, 3100, .05, .04); } },
  add(liquid) {
    buzz(14);
    if (!ready()) return;
    if (liquid) hiss('bandpass', 1200, 500, .22, .3); // (a pour)
    else tone('sine', 380, 220, .09, .14); // (a plop)
  },
  // (each kind of stove starts with its own sound: oil sizzling, water bubbling, steam, a crackling fire, a deep fryer, a motor)
  cook(kind = 'sizzle') {
    buzz(14);
    if (!ready()) return;
    tone('square', 520, 380, .05, .04);
    if (kind === 'sizzle') { hiss('highpass', 5200, 3800, .45, .2); hiss('bandpass', 2600, 1800, .3, .1, .05); }
    else if (kind === 'fry') { hiss('highpass', 4200, 3000, .5, .18); [0, .09, .2, .3].forEach(d => tone('sine', 420 + d * 300, 260, .06, .06, .05 + d)); }
    else if (kind === 'bubble') [0, .08, .17, .27].forEach((d, i) => tone('sine', 300 + i * 70, 560 + i * 60, .07, .1, d));
    else if (kind === 'steam') hiss('bandpass', 1800, 3200, .55, .18);
    else if (kind === 'crackle') { hiss('lowpass', 1400, 500, .3, .14); [0, .07, .16, .22, .31].forEach(d => tone('square', 1800, 900, .012, .07, d)); }
    else if (kind === 'whirr') { tone('sawtooth', 110, 150, .5, .05); hiss('bandpass', 900, 1400, .5, .08); }
    else if (kind === 'scoop') { hiss('bandpass', 900, 500, .25, .18); tone('sine', 300, 180, .12, .07, .08); }
  },
  // (the stall cat, tapped: a little mew, up then down)
  meow() { buzz(10); if (ready()) { tone('sine', 640, 1050, .11, .07); tone('sine', 1050, 560, .24, .07, .1); tone('triangle', 1300, 820, .2, .025, .1); } },
  ready() { if (ready()) { tone('sine', 1320, 1320, .12, .12); tone('sine', 1760, 1760, .1, .08, .07); } },
  serve() { buzz(22); if (ready()) { hiss('bandpass', 1400, 500, .15, .25); tone('triangle', 660, 880, .08, .1); } },
  paid(combo = 1) {
    buzz(30);
    if (!ready()) return;
    const up = 2 ** (Math.min(combo, 8) / 12); // (higher with every combo)
    tone('square', 1046 * up, 1046 * up, .08, .09);
    tone('square', 1568 * up, 1568 * up, .18, .08, .07);
    hiss('highpass', 6000, 5000, .12, .06, .02);
  },
  arrive() { if (ready()) { tone('sine', 1975, 1975, .25, .05); tone('sine', 2637, 2637, .3, .03, .1); } },
  burnt() { buzz([40, 40, 40]); if (ready()) { hiss('lowpass', 2500, 300, .5, .35); tone('square', 880, 880, .08, .05, .05); tone('square', 880, 880, .08, .05, .2); } },
  trash() { buzz(15); if (ready()) { hiss('lowpass', 900, 200, .2, .3); tone('square', 140, 90, .15, .08); } },
  angry() { buzz([60, 40, 60]); if (ready()) { tone('sawtooth', 220, 110, .35, .12); hiss('lowpass', 700, 200, .3, .15); } },
  nope() { buzz([25, 25, 25]); if (ready()) tone('square', 160, 120, .1, .07); },
  tick() { if (ready()) tone('square', 1500, 1500, .03, .04); },
  start() { buzz(20); if (ready()) [784, 988, 1175].forEach((f, i) => tone('triangle', f, f, .14, .14, i * .08)); },
  ding() { buzz(12); if (ready()) { tone('sine', 1760, 1760, .4, .12); tone('sine', 2637, 2637, .32, .06, .015); } },
  bell() {
    buzz([40, 60, 120]);
    if (!ready()) return;
    for (const [f, d] of [[1568, 0], [1318, .18], [1046, .36]]) tone('triangle', f, f, .5, .16, d);
  },
  stars(n) {
    if (!ready()) return;
    [523, 659, 784, 1047].slice(0, n + 1).forEach((f, i) => tone('triangle', f, f, .3, .16, .3 + i * .16));
  },
  fever() { buzz([30, 40, 30, 40, 80]); if (ready()) [988, 1175, 1319, 1568].forEach((f, i) => tone('square', f, f, .12, .1, i * .06)); },
  review() { buzz([20, 30, 20, 30, 120]); if (ready()) [1319, 1568, 2093].forEach((f, i) => tone('triangle', f, f, .3, .14, i * .1)); },
  regular() { buzz([15, 40, 15]); if (ready()) { tone('sine', 1568, 1568, .2, .1); tone('sine', 2093, 2093, .3, .08, .12); } },
  buy() { buzz(20); if (ready()) { tone('square', 1318, 1318, .07, .08); tone('square', 1976, 1976, .2, .08, .06); } },
};

// ---------------------------------------------------------------------------------------------------- the kitchen, cooking
// While food cooks, a soft bed of its sound: oil sizzling, pots bubbling, steam, a crackling fire, a fryer, a motor.
// The game tells it what's cooking every frame (`cooking({ sizzle: 2, ... })`); when it stops telling (paused, hidden,
// the shift over), the sound fades out by itself.
// (levels measured: each about half as loud as a note of the music, whatever its filter keeps of the noise; the
// high, harsh sizzle a little quieter)
const BED = { sizzle: .021, fry: .064, steam: .07, crackle: .085, bubble: .11, whirr: .09 };
let bed = null;
let loopBuf = null;
function noiseLoop() {
  if (!loopBuf) {
    loopBuf = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const d = loopBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = audio.createBufferSource();
  src.buffer = loopBuf;
  src.loop = true;
  return src;
}
function startBed() {
  const out = audio.createGain();
  out.gain.value = 1;
  out.connect(master);
  const voices = {};
  // (a noise colour for each: high and fizzy for oil, low and soft for a fire, a band in the middle for steam)
  const colour = { sizzle: ['highpass', 4500], fry: ['bandpass', 3200], steam: ['bandpass', 2200], crackle: ['lowpass', 900],
    bubble: ['lowpass', 500], whirr: ['bandpass', 700] };
  for (const [kind, [type, freq]] of Object.entries(colour)) {
    const src = noiseLoop();
    const f = audio.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = type === 'bandpass' ? 1.2 : .7;
    const g = audio.createGain();
    g.gain.value = 0;
    src.connect(f).connect(g).connect(out);
    src.start(audio.currentTime, Math.random() * 1.5);
    voices[kind] = { g, level: 0 };
  }
  bed = { out, voices, want: {}, seen: 0 };
  // the timer: gains follow what's cooking (gently), and little pops and crackles on top
  bed.timer = setInterval(() => {
    if (!bed || !ready()) return;
    const fresh = performance.now() - bed.seen < 250 && !document.hidden;
    const t = audio.currentTime;
    for (const [kind, v] of Object.entries(bed.voices)) {
      const n = fresh ? Math.min(4, bed.want[kind] ?? 0) : 0;
      const level = n ? BED[kind] * (1 + .2 * (n - 1)) : 0; // (busier, a little louder: at most 1.6×)
      if (level !== v.level) {
        v.g.gain.setTargetAtTime(level, t, .25);
        v.level = level;
      }
    }
    if (!fresh) return;
    if ((bed.want.bubble ?? 0) > 0 && Math.random() < .35) tone('sine', 260 + Math.random() * 300, 520 + Math.random() * 300, .05, .035, 0, bed.out);
    if ((bed.want.crackle ?? 0) > 0 && Math.random() < .3) tone('square', 2000, 1000, .01, .03, 0, bed.out);
    if ((bed.want.fry ?? 0) > 0 && Math.random() < .3) tone('sine', 700 + Math.random() * 500, 400, .03, .025, 0, bed.out);
    if ((bed.want.sizzle ?? 0) > 0 && Math.random() < .2) hiss('highpass', 7000, 5000, .05, .05, 0, bed.out);
  }, 90);
}
/** What's cooking right now, by kind of sound ({ sizzle: 2, bubble: 1 }); call it every frame while playing. */
export function cooking(kinds) {
  if (!ready()) return;
  if (!bed) startBed();
  bed.want = kinds ?? {};
  bed.seen = performance.now();
}

// ---------------------------------------------------------------------------------------------------- music
// A cheerful, bouncy hawker-centre groove (C major: C, A minor, F, G). `rush` (0..1) speeds it up and adds
// a busier hi-hat and a higher melody, for a full counter or the last seconds. In the phone speaker's range.
// Each theme has its own tune: a chord loop, a tempo, a voice and a melody shape (Classic and Latte: the original).
const STYLES = {
  latte: { bass: [48, 45, 41, 43], chords: [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]],
    tune: [0, 2, 1, 3, 2, 1, 0, 2], bpm: 112, voice: 'square', bright: 2600, ring: .7, level: .13 },
  // pandan: a mellow marimba in F (F, Dm, Bb, C)
  pandan: { bass: [41, 38, 46, 48], chords: [[65, 69, 72, 77], [62, 65, 69, 74], [58, 62, 65, 70], [60, 64, 67, 72]],
    tune: [0, 1, 2, 1, 3, 2, 1, 0], bpm: 104, voice: 'sine', bright: 3200, ring: .55, level: .2 },
  // ocean: gentle bells over a slow wave, D major pentatonic
  ocean: { bass: [50, 47, 43, 45], chords: [[62, 66, 69, 74], [59, 62, 66, 71], [55, 59, 62, 67], [57, 61, 64, 69]],
    tune: [0, 2, 3, 2, 1, 3, 2, 0], bpm: 92, voice: 'triangle', bright: 4200, ring: 1.6, level: .14 },
  // sakura: a plucky koto-like tune in G (G, Em, C, D)
  sakura: { bass: [43, 40, 48, 50], chords: [[67, 71, 74, 79], [64, 67, 71, 76], [60, 64, 67, 72], [62, 66, 69, 74]],
    tune: [3, 2, 0, 1, 2, 3, 1, 2], bpm: 108, voice: 'triangle', bright: 3600, ring: .45, level: .16 },
  // lavender: a dreamy music box in A minor (Am, F, C, G)
  lavender: { bass: [45, 41, 48, 43], chords: [[69, 72, 76, 81], [65, 69, 72, 77], [60, 64, 67, 72], [67, 71, 74, 79]],
    tune: [0, 1, 2, 3, 2, 1, 2, 3], bpm: 96, voice: 'sine', bright: 5000, ring: 1.1, level: .17 },
};
STYLES.classic = STYLES.latte;
// 🎵 tunes from the shop (they play in place of the theme's or stall's)
// getai: a bright, bouncy stage song in C (C, G, Am, F), fast and loud
STYLES.getai = { bass: [36, 43, 45, 41], chords: [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]],
  tune: [0, 2, 3, 2, 0, 3, 1, 2], bpm: 140, voice: 'sawtooth', bright: 2400, ring: .35, level: .09 };
// lo-fi kopitiam: slow, warm seventh chords in Eb (Ebmaj7, Cm7, Abmaj7, Bb7)
STYLES.lofi = { bass: [39, 36, 44, 46], chords: [[63, 67, 70, 74], [60, 63, 67, 70], [56, 60, 63, 67], [58, 62, 65, 68]],
  tune: [0, 1, 3, 2, 1, 0, 2, 1], bpm: 76, voice: 'sine', bright: 1800, ring: 1.4, level: .2 };
// festive drums: low, punchy and repeating, like a lion dance (D minor, all on the beat)
STYLES.drums = { bass: [38, 38, 41, 36], chords: [[62, 65, 69, 74], [62, 65, 69, 74], [65, 69, 72, 77], [60, 64, 67, 72]],
  tune: [0, 0, 2, 0, 0, 3, 0, 1], bpm: 132, voice: 'square', bright: 1400, ring: .25, level: .12 };
// 🏪 each stall's own tune in a shift (unless the player keeps their theme's): the food's corner of the hawker centre
const STALL_STYLES = {
  kopitiam: STYLES.latte, // (the original: a cheerful kopitiam morning)
  // drinks: bubbly pop in E (E, B, C#m, A)
  drinks: { bass: [40, 47, 49, 45], chords: [[64, 68, 71, 76], [59, 63, 66, 71], [61, 64, 68, 73], [57, 61, 64, 69]],
    tune: [0, 2, 3, 2, 1, 2, 3, 1], bpm: 124, voice: 'sine', bright: 5200, ring: .5, level: .2 },
  // prata: a mamak groove on one drone (D, with the scale's sweet half-steps)
  prata: { bass: [38, 38, 43, 38], chords: [[62, 63, 66, 69], [62, 66, 67, 70], [67, 70, 72, 74], [62, 63, 66, 69]],
    tune: [0, 1, 2, 1, 3, 2, 1, 2], bpm: 116, voice: 'sawtooth', bright: 2200, ring: .4, level: .1 },
  // chicken rice: an easy-going pentatonic pluck in G
  chickenrice: { bass: [43, 40, 45, 38], chords: [[67, 69, 71, 74], [64, 67, 69, 71], [69, 71, 74, 76], [62, 64, 67, 69]],
    tune: [0, 1, 2, 3, 2, 1, 2, 0], bpm: 100, voice: 'triangle', bright: 3400, ring: .6, level: .17 },
  // ban mian: a steady, homely tune in A minor (Am, Dm, G, C)
  banmian: { bass: [45, 38, 43, 48], chords: [[69, 72, 76, 81], [62, 65, 69, 74], [67, 71, 74, 79], [60, 64, 67, 72]],
    tune: [0, 2, 1, 2, 3, 2, 1, 0], bpm: 108, voice: 'square', bright: 2000, ring: .6, level: .11 },
  // char kway teow: fast and fiery in E minor (Em, C, D, B)
  ckt: { bass: [40, 36, 38, 35], chords: [[64, 67, 71, 76], [60, 64, 67, 72], [62, 66, 69, 74], [59, 63, 66, 71]],
    tune: [0, 1, 2, 3, 1, 2, 3, 2], bpm: 132, voice: 'square', bright: 3000, ring: .35, level: .11 },
  // nasi lemak: a skipping morning tune in A (A, D, E, A)
  nasilemak: { bass: [45, 50, 52, 45], chords: [[69, 73, 76, 81], [62, 66, 69, 74], [64, 68, 71, 76], [69, 73, 76, 81]],
    tune: [0, 2, 1, 3, 0, 2, 3, 1], bpm: 120, voice: 'triangle', bright: 3800, ring: .5, level: .17 },
  // laksa: rich and spicy in D minor (Dm, Gm, A, Dm)
  laksa: { bass: [38, 43, 45, 38], chords: [[62, 65, 69, 74], [67, 70, 74, 79], [61, 64, 69, 73], [62, 65, 69, 74]],
    tune: [0, 1, 2, 1, 3, 2, 0, 1], bpm: 104, voice: 'sine', bright: 3000, ring: .8, level: .19 },
  // dim sum: a slow teahouse pentatonic, plucked like a guzheng
  dimsum: { bass: [45, 43, 40, 45], chords: [[69, 72, 74, 76], [67, 69, 72, 74], [64, 67, 69, 72], [69, 72, 76, 79]],
    tune: [3, 2, 1, 0, 1, 2, 3, 1], bpm: 88, voice: 'triangle', bright: 4400, ring: 1.4, level: .16 },
  // claypot: warm and slow, by the charcoal (F, Dm, Bb, C)
  claypot: { bass: [41, 38, 46, 48], chords: [[65, 69, 72, 77], [62, 65, 69, 74], [58, 62, 65, 70], [60, 64, 67, 72]],
    tune: [0, 1, 2, 1, 0, 2, 3, 2], bpm: 84, voice: 'sine', bright: 2400, ring: 1.2, level: .2 },
  // western: a diner rock'n'roll in C (C, C, F, G)
  western: { bass: [36, 36, 41, 43], chords: [[60, 64, 67, 70], [60, 64, 67, 70], [65, 69, 72, 75], [67, 71, 74, 77]],
    tune: [0, 1, 2, 3, 2, 1, 2, 1], bpm: 128, voice: 'square', bright: 2600, ring: .45, level: .11 },
  // desserts: a sweet music box (C, Am, F, G), up high
  dessert: { bass: [48, 45, 41, 43], chords: [[72, 76, 79, 84], [69, 72, 76, 81], [65, 69, 72, 77], [67, 71, 74, 79]],
    tune: [0, 2, 3, 1, 2, 3, 1, 0], bpm: 100, voice: 'sine', bright: 6000, ring: 1.3, level: .17 },
  // cai fan: a bustling lunchtime shuffle in G (G, Em, C, D), plucky
  caifan: { bass: [43, 40, 36, 38], chords: [[67, 71, 74, 79], [64, 67, 71, 76], [60, 64, 67, 72], [62, 66, 69, 74]],
    tune: [0, 1, 3, 2, 1, 3, 2, 0], bpm: 118, voice: 'triangle', bright: 4200, ring: .7, level: .15 },
};
let style = STYLES.latte;
/** The tune: a theme's (the menus), or a stall's (in a shift). */
export function setMusicStyle(name) {
  style = STYLES[name] ?? STALL_STYLES[name] ?? STYLES.latte;
}
const hz = m => 440 * 2 ** ((m - 69) / 12);
let music = null;

function musicStep(step, rush) {
  const { bus, nextTime: t } = music;
  const { bass: BASS, chords: CHORDS, tune: TUNE } = style;
  const bpm = style.bpm + 30 * rush;
  const eighth = 60 / bpm / 2;
  const bar = Math.floor(step / 8) % 4, s = step % 8;
  // bouncy bass: root on the beat, the octave on the off-beat
  if (s % 2 === 0 || rush > .5) {
    const o = audio.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(hz(BASS[bar] + 12 + (s % 2 ? 12 : 0)), t);
    const g = audio.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(.26, t + .01);
    g.gain.exponentialRampToValueAtTime(.0001, t + eighth * .9);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + eighth);
  }
  // the melody: a plucky chord arpeggio, an octave up in a rush
  const note = CHORDS[bar][TUNE[s]] + (rush > .6 ? 12 : 0);
  const p = audio.createOscillator();
  p.type = style.voice;
  p.frequency.setValueAtTime(hz(note), t);
  const f = audio.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(style.bright, t);
  f.frequency.exponentialRampToValueAtTime(700, t + eighth * .8);
  const pg = audio.createGain();
  pg.gain.setValueAtTime(.0001, t);
  pg.gain.exponentialRampToValueAtTime(style.level, t + .006);
  pg.gain.exponentialRampToValueAtTime(.0001, t + eighth * style.ring);
  p.connect(f).connect(pg).connect(bus);
  p.start(t);
  p.stop(t + eighth * Math.max(1, style.ring));
  // a light clap on 2 and 4, hi-hats (busier in a rush)
  if (s === 2 || s === 6) hiss('bandpass', 1500, 1200, .09, .22, t - audio.currentTime, bus);
  if (s % 2 === 1 || rush > .4) hiss('highpass', 8000, 7000, .04, .07 + .05 * rush, t - audio.currentTime, bus);
  return eighth;
}

export function musicStart(calm = false) {
  if (!ready() || music) return;
  const bus = audio.createGain();
  const limiter = audio.createDynamicsCompressor();
  limiter.threshold.value = -16;
  limiter.ratio.value = 6;
  bus.gain.setValueAtTime(.0001, audio.currentTime);
  bus.gain.exponentialRampToValueAtTime(calm ? .45 : .8, audio.currentTime + .5);
  bus.connect(limiter).connect(master);
  music = { bus, limiter, nextTime: audio.currentTime + .05, step: 0, rush: 0, calm };
  music.timer = setInterval(() => {
    if (!music) return;
    if (document.hidden || music.paused) {
      music.nextTime = audio.currentTime + .1;
      return;
    }
    if (music.nextTime < audio.currentTime) music.nextTime = audio.currentTime + .02;
    while (music.nextTime < audio.currentTime + .15) music.nextTime += musicStep(music.step++, music.calm ? 0 : music.rush);
  }, 25);
}

export function musicRush(rush) {
  if (music) music.rush = Math.min(1, Math.max(0, rush));
}

export function musicPause(paused) {
  if (music) music.paused = paused;
}

export function musicPlaying() {
  return music !== null;
}

export function musicCalm() {
  return music?.calm ?? false;
}

export function musicStop() {
  if (!music) return;
  const { bus, limiter, timer } = music;
  music = null;
  clearInterval(timer);
  const t = audio.currentTime;
  bus.gain.cancelScheduledValues(t);
  bus.gain.setValueAtTime(Math.max(.0001, bus.gain.value), t);
  bus.gain.exponentialRampToValueAtTime(.0001, t + .4);
  setTimeout(() => {
    bus.disconnect();
    limiter.disconnect();
  }, 600);
}
