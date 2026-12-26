import { STEPS, compose } from './band.mjs';
import { SONGS } from './songs.mjs';
import { TRIAL } from './trial.mjs';

let audio;
let mix;
let output;
let effects;
const volume = { music: 1, effects: 1 }; // (the sliders in Settings; 1 is the usual)
// Bound polyphony and leave headroom even when all voices peak together.
const voices = Array(12).fill(null);
const ends = new Float64Array(voices.length);
const CRUMB_NOTES = [523, 587, 659, 784, 880];
// The compressor holds peaks near -9 dB, so this leaves headroom while staying audible on phones.
const MASTER_GAIN = .45;
let noise;
let muted = false;

export function setMuted(value) {
  muted = value;
  if (!output) return;
  output.gain.setValueAtTime(value ? 0 : MASTER_GAIN, audio.currentTime);
  if (value) {
    for (let i = 0; i < voices.length; i++) {
      if (ends[i] > audio.currentTime) voices[i].stop();
      voices[i] = null;
      ends[i] = 0;
    }
  }
  syncMusic();
}

export function unlock() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio || muted) return;
  try {
    if (!audio) {
      audio = new Audio();
      mix = audio.createDynamicsCompressor();
      mix.threshold.value = -9;
      mix.knee.value = 6;
      mix.ratio.value = 16;
      mix.attack.value = .002;
      mix.release.value = .09;
      output = audio.createGain();
      effects = audio.createGain();
      effects.gain.value = volume.effects;
      mix.connect(effects).connect(output);
      output.connect(audio.destination);
      const soften = audio.createBiquadFilter();
      soften.type = 'lowpass';
      soften.frequency.value = 2600;
      musicBus = audio.createGain();
      musicBus.gain.value = MUSIC_LEVEL[mood] * volume.music;
      duckBus = audio.createGain();
      soften.connect(musicBus).connect(duckBus).connect(output);
      softenedMusic = soften;
      noise = audio.createBuffer(1, Math.round(audio.sampleRate * .2), audio.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      audio.addEventListener('statechange', syncMusic);
      document.addEventListener('visibilitychange', syncMusic);
      window.addEventListener('pagehide', () => { pageAway = true; syncMusic(); });
      window.addEventListener('pageshow', () => { pageAway = false; syncMusic(); });
    }
    if (audio.state !== 'running') audio.resume().then(syncMusic, () => {});
    else syncMusic();
  } catch {
    // Audio is optional on browsers without an available output device.
  }
}

function voiceSlot() {
  for (let i = 0; i < voices.length; i++) {
    if (ends[i] <= audio.currentTime) return i;
  }
  return -1;
}

function startVoice(slot, voice, start, end) {
  voices[slot] = voice;
  ends[slot] = end;
  voice.start(start);
  voice.stop(end);
}

function tone(type, from, to, duration, volume, delay = 0) {
  const slot = voiceSlot();
  if (slot < 0) return;
  const t = audio.currentTime + delay;
  const voice = audio.createOscillator();
  const envelope = audio.createGain();
  voice.type = type;
  voice.frequency.setValueAtTime(from, t);
  voice.frequency.exponentialRampToValueAtTime(to, t + duration);
  envelope.gain.setValueAtTime(.001, t);
  envelope.gain.linearRampToValueAtTime(volume, t + .009);
  envelope.gain.exponentialRampToValueAtTime(.001, t + duration);
  voice.connect(envelope).connect(mix);
  startVoice(slot, voice, t, t + duration);
}

function swish(duration, from, to, volume, q = .8, delay = 0) {
  const slot = voiceSlot();
  if (slot < 0) return;
  const t = audio.currentTime + delay;
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const envelope = audio.createGain();
  source.buffer = noise;
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + duration * .9);
  envelope.gain.setValueAtTime(.001, t);
  envelope.gain.linearRampToValueAtTime(volume, t + .006);
  envelope.gain.exponentialRampToValueAtTime(.001, t + duration);
  source.connect(filter).connect(envelope).connect(mix);
  startVoice(slot, source, t, t + duration);
}

export function play(event, level = 1) {
  if (muted || !volume.effects || audio?.state !== 'running') return;
  switch (event) {
    case 'flap': {
      const pitch = .96 + Math.random() * .08;
      swish(.09, 1550 * pitch, 530 * pitch, .22);
      break;
    }
    case 'coo': // (your pigeon says hello)
      tone('sine', 350, 470, .11, .2);
      tone('sine', 480, 390, .24, .24, .12);
      break;
    case 'crumb': {
      const note = CRUMB_NOTES[(level - 1) % CRUMB_NOTES.length] * 2 ** Math.min(2, Math.floor((level - 1) / CRUMB_NOTES.length));
      tone('triangle', note, note, .085, .19);
      break;
    }
    case 'crumbJingle':
      tone('sine', 784, 784, .085, .2, .07);
      tone('sine', 880, 880, .09, .2, .145);
      tone('triangle', 1047, 1047, .15, .19, .22);
      break;
    case 'fries': {
      const pitch = 1 + (level - 1) * .17;
      tone('sine', 660 * pitch, 660 * pitch, .085, .22);
      tone('sine', 880 * pitch, 880 * pitch, .095, .2, .065);
      tone('triangle', 1108 * pitch, 1108 * pitch, .14, .15, .13);
      break;
    }
    case 'heist':
      duckMusic();
      swish(.042, 1050, 410, .25);
      tone('triangle', 260, 170, .055, .22);
      tone('sine', 1320, 1320, .21, .29, .045);
      tone('sine', 2030, 2020, .13, .14, .049);
      swish(.2, 430, 1250, .25, 1.2, .07);
      tone('triangle', 185, 247, .24, .16, .075);
      tone('triangle', 221, 297, .24, .14, .09);
      tone('sawtooth', 246, 330, .2, .075, .11);
      break;
    case 'shield':
      tone('triangle', 1047, 1047, .16, .25);
      tone('sine', 1568, 1568, .25, .24, .055);
      break;
    case 'kopi': // (a slurp, and off you go)
      swish(.16, 700, 2600, .3, 3);
      tone('triangle', 392, 1175, .3, .3, .12);
      tone('sine', 1568, 2093, .16, .16, .36);
      break;
    case 'wind': // (whoosh)
      swish(.55, 300, 1500, .3, 1.1);
      swish(.5, 1500, 500, .2, 1.1, .5);
      break;
    case 'shieldSaved':
      duckMusic();
      swish(.065, 4100, 780, .4, 1.6);
      tone('triangle', 330, 155, .07, .24);
      swish(.23, 620, 2800, .25, 1.1, .045);
      break;
    case 'slipperWindup': tone('triangle', 310, 790, .24, .17); break;
    case 'throw': swish(.145, 620, 5100, .38, 1.4); break;
    case 'slipper':
      duckMusic();
      tone('square', 190, 65, .14, .3);
      break;
    case 'slipperWhizz': swish(.12, 3600, 420, .27, 1.8); break;
    case 'slipperWarning':
      tone('square', 880, 1480, .07, .09);
      tone('square', 880, 1480, .07, .09, .1);
      break;
    case 'escape':
      tone('sine', 320, 425, .13, .27);
      tone('sine', 390, 270, .22, .29, .11);
      break;
    case 'oi': tone('triangle', 390, 268, .11, .2); break;
    case 'fanFeathers': swish(.12, 1300, 730, .16); break;
    case 'lampStep': {
      const note = CRUMB_NOTES[level];
      tone('sine', note, note, .18, .17);
      break;
    }
    case 'trickShot':
      swish(.075, 1700, 580, .18);
      tone('triangle', 580, 330, .09, .16, .035);
      break;
    case 'rushSurvived':
      tone('triangle', 659, 659, .12, .22);
      tone('triangle', 880, 880, .14, .23, .1);
      tone('sine', 1175, 1175, .23, .25, .2);
      break;
    case 'trayReturn':
      swish(.092, 540, 260, .32, 1.1);
      tone('sine', 165, 59, .11, .28);
      break;
    case 'close':
      swish(.09, 2900, 810, .34, 2.4);
      swish(.042, 2100, 960, .16, 3, .029);
      break;
    case 'combo': {
      const note = level === 2 ? 784 : 1047;
      tone('triangle', note, note * 1.33, .15, .22);
      break;
    }
    case 'comboBroken':
      tone('triangle', 300, 135, .18, .16);
      tone('sine', 95, 50, .1, .17);
      break;
    case 'feather':
      tone('sine', 1568, 1568, .16, .22);
      tone('sine', 2349, 2349, .085, .11);
      break;
    case 'bell':
      tone('sine', 784, 784, .28, .3);
      tone('sine', 1640, 1640, .17, .16);
      tone('sine', 2310, 2310, .085, .08);
      break;
    case 'best':
      duckMusic();
      tone('triangle', 784, 784, .15, .24);
      tone('triangle', 988, 988, .16, .23, .09);
      tone('triangle', 1319, 1319, .26, .28, .18);
      break;
    case 'rush':
      tone('sine', 784, 784, .25, .28);
      tone('sine', 1047, 1047, .37, .32, .10);
      tone('sine', 2180, 2180, .19, .15, .10);
      break;
    case 'milestone':
      tone('sine', 784, 784, .1, .2);
      tone('triangle', 1047, 1319, .15, .18, .08);
      break;
    // (crash styles from the shop, on top of the crash itself)
    case 'alamak': tone('square', 120, 60, .1, .26, .1); swish(.06, 900, 300, .3, 1, .1); break;
    case 'halo': [784, 988, 1175, 1568].forEach((note, i) => tone('sine', note, note, .3, .13, .15 + i * .09)); break;
    case 'dizzy': [0, .16, .32].forEach(at => tone('sine', 1900, 2500, .09, .1, .12 + at)); break;
    case 'coconut': tone('triangle', 620, 380, .09, .42, .24); tone('sine', 300, 190, .12, .3, .245); break;
    case 'feathers': swish(.3, 700, 2600, .2, .7, .04); break;
    case 'roast': swish(.3, 5200, 3000, .14, .8, .14); tone('sine', 1319, 1319, .4, .2, .3); break;
    case 'ufo': tone('sine', 420, 950, .38, .15, .1); tone('sine', 950, 480, .4, .14, .42); break;
    case 'blastoff': tone('triangle', 500, 2100, .6, .15, .04); tone('sine', 2637, 2637, .3, .2, .68); break;
    case 'statue': [523, 659, 784, 1047].forEach((note, i) => tone('triangle', note, note, .22, .19, .16 + i * .08)); break;
    case 'broom': swish(.19, 2200, 440, .32); // falls through to the impact
    case 'crash':
      duckMusic();
      tone('triangle', 155, 45, .19, .45);
      break;
  }
}

// Background music: a soft music-box loop, quieter than the effects and on its own bus,
// so it never takes a sound-effect voice. 16 bars at 100 bpm (about 38 s) before it repeats.
// This is the tune of the hawker centre, the race and the stages; the themes of Endless have their own (songs.mjs).
const MELODY = [
  76, 0, 79, 0, 84, 0, 79, 0, 81, 0, 79, 76, 0, 0, 72, 0, 77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 0, 74, 79, 0, 0, 0,
  76, 0, 79, 0, 84, 0, 86, 0, 84, 0, 81, 0, 79, 0, 76, 0, 77, 0, 76, 0, 74, 0, 79, 0, 72, 0, 0, 0, 0, 0, 0, 0,
  84, 0, 0, 79, 0, 0, 76, 0, 72, 0, 76, 0, 81, 0, 0, 0, 81, 0, 0, 77, 0, 0, 72, 0, 74, 0, 79, 0, 83, 0, 79, 0,
  84, 0, 0, 0, 79, 0, 76, 79, 81, 0, 0, 0, 76, 0, 72, 0, 74, 0, 79, 0, 83, 0, 86, 0, 84, 0, 0, 0, 0, 0, 0, 0,
];
const ROOTS = [48, 45, 41, 43, 48, 45, 41, 48, 48, 45, 41, 43, 48, 45, 43, 48];
const CHORDS = { 48: [60, 64, 67], 45: [57, 60, 64], 41: [57, 60, 65], 43: [55, 59, 62] };
const MUSIC_LEVEL = TRIAL ? { calm: .42, play: .55, rush: .58 } : { calm: .22, play: .30, rush: .32 }; // (🧪 louder: it was too soft on a phone)
const HOME = Object.freeze({ eighth: .3, melody: MELODY, roots: ROOTS, chords: ROOTS.map(root => CHORDS[root]) });
const LEAD_LEVEL = { sine: .2, pluck: .26, bell: .185, triangle: .225, square: .09 };
let song = HOME;
let songId = null;
let musicBus;
let softenedMusic;
let duckBus;
const musicSources = new Set();
let musicOn = true;
let pageAway = false;
let mood = 'calm';
let musicTimer;
let barAnchor;
let musicStep = 0;

const hz = note => 440 * 2 ** ((note - 69) / 12);

function startMusicSource(source, at, end) {
  musicSources.add(source);
  source.onended = () => musicSources.delete(source);
  source.start(at);
  source.stop(end);
}

function musicNote(frequency, at, length, volume, type = 'sine') {
  const voice = audio.createOscillator();
  const envelope = audio.createGain();
  voice.type = type;
  voice.frequency.value = frequency;
  envelope.gain.setValueAtTime(.0001, at);
  envelope.gain.linearRampToValueAtTime(volume, at + .012);
  envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
  voice.connect(envelope).connect(softenedMusic);
  startMusicSource(voice, at, at + length + .02);
}

const shaker = at => hiss(at, 'highpass', 5000, .05, .024);

function hiss(at, type, frequency, length, volume) {
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const envelope = audio.createGain();
  source.buffer = noise;
  filter.type = type;
  filter.frequency.value = frequency;
  envelope.gain.setValueAtTime(.0001, at);
  envelope.gain.linearRampToValueAtTime(volume, at + .004);
  envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
  source.connect(filter).connect(envelope).connect(musicBus);
  startMusicSource(source, at, at + length + .01);
}

function scheduleMusic() {
  if (!canPlayMusic()) {
    syncMusic();
    return;
  }
  const now = audio.currentTime;
  const { eighth } = song;
  if (barAnchor + musicStep * eighth < now) {
    musicStep = Math.ceil((now - barAnchor) / eighth);
  }
  let nextNote = barAnchor + musicStep * eighth;
  while (nextNote < now + .2) {
    (song === HOME ? playHome : playSong)(nextNote);
    musicStep++;
    nextNote = barAnchor + musicStep * eighth;
  }
}

function playHome(at) {
  const bar = (musicStep >> 3) % ROOTS.length;
  const beat = musicStep & 7;
  const root = ROOTS[bar];
  const melody = MELODY[bar * 8 + beat];
  if (melody) {
    musicNote(hz(melody), at, .75, .2);
    musicNote(hz(melody) * 4, at, .12, .02); // the music-box "ting"
  }
  if (beat === 0 || beat === 4) musicNote(hz(root), at, .5, .2, 'triangle');
  if (mood !== 'calm' && (beat === 2 || beat === 6)) {
    for (const note of CHORDS[root]) musicNote(hz(note), at, .2, .04, 'triangle');
  }
  if (mood === 'rush' && beat & 1) shaker(at);
}

/** One eighth note of a theme's tune: its melody and bass; in flight the chords and drums too; more drums in the rush. */
function playSong(on) {
  const { band, eighth } = song;
  const bar = (musicStep >> 3) % song.roots.length;
  const beat = musicStep & 7;
  const at = on + (beat & 1 ? band.late * eighth : 0);
  const note = song.melody[bar * STEPS + beat];
  if (note) leadNote(hz(note), at, song.rings[bar * STEPS + beat] * eighth);
  if (band.bass.includes(beat)) musicNote(hz(song.roots[bar]), at, .5, .2, 'triangle');
  if (mood === 'calm') return;
  const chord = song.chords[bar];
  if (band.chords?.includes(beat)) for (const tone of chord) musicNote(hz(tone), at, .2, .04, 'triangle');
  const turn = band.arp ? band.arp.indexOf(beat) : -1;
  if (turn >= 0) musicNote(hz(chord[turn]), at, .5, .06, 'triangle');
  for (const drum in band.drums) if (band.drums[drum].includes(beat)) DRUMS[drum](at);
  if (mood === 'rush') for (const drum in band.rush) if (band.rush[drum].includes(beat)) DRUMS[drum](at);
}

function leadNote(frequency, at, rings) {
  const level = LEAD_LEVEL[song.lead];
  if (song.lead === 'pluck') {
    musicNote(frequency, at, .42, level, 'triangle');
    musicNote(frequency * 2, at, .1, .04);
  } else if (song.lead === 'bell') {
    musicNote(frequency, at, 1, level);
    musicNote(frequency * 3, at, .25, .018);
  } else if (song.lead === 'sine') {
    musicNote(frequency, at, .85, level);
    musicNote(frequency * 2, at, .22, .03);
  } else musicNote(frequency, at, Math.max(.22, Math.min(rings * .95, song.lead === 'square' ? .5 : .8)), level, song.lead);
}

const DRUMS = {
  kick: at => drop(at, 130, 50, .1, .2),
  tap: at => drop(at, 340, 215, .07, .085),
  rim: at => drop(at, 930, 760, .03, .035),
  brush: at => hiss(at, 'highpass', 3200, .09, .02),
  snare: at => hiss(at, 'bandpass', 1900, .07, .05),
  tick: at => hiss(at, 'highpass', 6500, .035, .018),
};

function drop(at, from, to, length, volume) {
  const voice = audio.createOscillator();
  const envelope = audio.createGain();
  voice.frequency.setValueAtTime(from, at);
  voice.frequency.exponentialRampToValueAtTime(to, at + length);
  envelope.gain.setValueAtTime(.0001, at);
  envelope.gain.linearRampToValueAtTime(volume, at + .004);
  envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
  voice.connect(envelope).connect(softenedMusic);
  startMusicSource(voice, at, at + length + .01);
}

function canPlayMusic() {
  return musicOn && !muted && !document.hidden && !pageAway && audio.state === 'running';
}

function syncMusic() {
  if (!musicBus) return;
  if (!canPlayMusic()) {
    if (musicTimer !== undefined) clearInterval(musicTimer);
    musicTimer = undefined;
    for (const source of musicSources) {
      try { source.stop(); } catch { /* Older Safari refuses a second stop(); the source is already ending. */ }
    }
    musicSources.clear();
    return;
  }
  if (musicTimer !== undefined) return;
  const start = audio.currentTime + .05;
  barAnchor ??= start;
  musicStep = Math.max(0, Math.ceil((start - barAnchor) / (STEPS * song.eighth))) * STEPS;
  scheduleMusic();
  musicTimer = setInterval(scheduleMusic, 50);
}

function duckMusic() {
  if (musicTimer === undefined) return;
  const now = audio.currentTime;
  duckBus.gain.cancelScheduledValues(now);
  duckBus.gain.setTargetAtTime(.37, now, .022);
  duckBus.gain.setTargetAtTime(1, now + .52, .13);
}

export function setMusic(on) {
  musicOn = on;
  syncMusic();
}

/** The tune of a theme (its id), or the one of the hawker centre. The old one fades out and the new one begins at its beginning;
 *  asking for the one that is playing changes nothing, so another flight doesn't start it again. */
export function setSong(id = null) {
  const next = id && Object.hasOwn(SONGS, id) ? id : null;
  if (next === songId) return;
  songId = next;
  song = next ? compose(SONGS[next]) : HOME;
  barAnchor = undefined;
  if (musicTimer === undefined) return;
  clearInterval(musicTimer);
  musicTimer = undefined;
  const now = audio.currentTime;
  for (const source of musicSources) {
    try { source.stop(now + .2); } catch { /* (as above) */ }
  }
  duckBus.gain.cancelScheduledValues(now);
  duckBus.gain.setTargetAtTime(0, now, .05);
  duckBus.gain.setTargetAtTime(1, now + .22, .03);
  barAnchor = now + .28;
  musicStep = 0;
  scheduleMusic();
  musicTimer = setInterval(scheduleMusic, 50);
}

/** calm (title, results), play or rush; cheap to call every frame. */
export function setMood(next) {
  if (next === mood) return;
  mood = next;
  if (musicBus) musicBus.gain.setTargetAtTime(MUSIC_LEVEL[mood] * volume.music, audio.currentTime, .35);
}

/** `name`: 'music' or 'effects' (every other sound); `gain`: 1 is the usual loudness. */
export function setVolume(name, gain) {
  volume[name] = gain;
  if (name === 'music') musicBus?.gain.setTargetAtTime(MUSIC_LEVEL[mood] * gain, audio.currentTime, .03);
  else effects?.gain.setTargetAtTime(gain, audio.currentTime, .01);
}
