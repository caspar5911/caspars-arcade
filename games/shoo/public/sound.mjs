let audio;
let mix;
let output;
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
      mix.connect(output);
      output.connect(audio.destination);
      const soften = audio.createBiquadFilter();
      soften.type = 'lowpass';
      soften.frequency.value = 2600;
      musicBus = audio.createGain();
      musicBus.gain.value = musicLevel();
      musicBus.connect(soften).connect(output);
      setInterval(scheduleMusic, 50);
      setMuted(muted);
      noise = audio.createBuffer(1, Math.round(audio.sampleRate * .2), audio.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    if (audio.state !== 'running') audio.resume().catch(() => {});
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

export function play(event, streak = 1) {
  if (muted || audio?.state !== 'running') return;
  switch (event) {
    case 'flap': {
      const pitch = .96 + Math.random() * .08;
      swish(.09, 1550 * pitch, 530 * pitch, .22);
      break;
    }
    case 'crumb': {
      const note = CRUMB_NOTES[(streak - 1) % CRUMB_NOTES.length] * 2 ** Math.min(2, Math.floor((streak - 1) / CRUMB_NOTES.length));
      tone('triangle', note, note, .085, .19);
      break;
    }
    case 'crumbJingle':
      tone('sine', 784, 784, .085, .2, .07);
      tone('sine', 880, 880, .09, .2, .145);
      tone('triangle', 1047, 1047, .15, .19, .22);
      break;
    case 'fries': {
      const pitch = 1 + (streak - 1) * .17;
      tone('sine', 660 * pitch, 660 * pitch, .085, .22);
      tone('sine', 880 * pitch, 880 * pitch, .095, .2, .065);
      tone('triangle', 1108 * pitch, 1108 * pitch, .14, .15, .13);
      break;
    }
    case 'heist':
      swish(.042, 1050, 410, .25);
      tone('triangle', 260, 170, .055, .22);
      tone('sine', 1320, 1320, .21, .29, .045);
      tone('sine', 2030, 2020, .13, .14, .049);
      break;
    case 'throw': swish(.145, 620, 5100, .38, 1.4); break;
    case 'slipper': tone('square', 190, 65, .14, .3); break;
    case 'drop': tone('sine', 510, 180, .13, .17); break;
    case 'emptyBelly': tone('triangle', 148, 74, .085, .14); break;
    case 'escape':
      tone('sine', 320, 425, .13, .27);
      tone('sine', 390, 270, .22, .29, .11);
      break;
    case 'oi': tone('triangle', 390, 268, .11, .2); break;
    case 'fanFeathers': swish(.12, 1300, 730, .16); break;
    case 'lampStep': {
      const note = CRUMB_NOTES[streak];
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
    case 'splatBlock':
    case 'splat':
      swish(.092, 540, 260, .32, 1.1);
      tone('sine', 165, 59, .11, .28);
      break;
    case 'close':
      swish(.09, 2900, 810, .34, 2.4);
      swish(.042, 2100, 960, .16, 3, .029);
      break;
    case 'streakBroken': tone('triangle', 520, 190, .19, .22); break;
    case 'bell':
      tone('sine', 784, 784, .28, .3);
      tone('sine', 1640, 1640, .17, .16);
      tone('sine', 2310, 2310, .085, .08);
      break;
    case 'best':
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
    case 'broom': swish(.19, 2200, 440, .32); // falls through to the impact
    case 'crash': tone('triangle', 155, 45, .19, .45); break;
  }
}

// Background music: a soft music-box loop, quieter than the effects and on its own bus,
// so it never takes a sound-effect voice. 16 bars at 100 bpm (about 38 s) before it repeats.
const EIGHTH = .3;
const MELODY = [
  76, 0, 79, 0, 84, 0, 79, 0, 81, 0, 79, 76, 0, 0, 72, 0, 77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 0, 74, 79, 0, 0, 0,
  76, 0, 79, 0, 84, 0, 86, 0, 84, 0, 81, 0, 79, 0, 76, 0, 77, 0, 76, 0, 74, 0, 79, 0, 72, 0, 0, 0, 0, 0, 0, 0,
  84, 0, 0, 79, 0, 0, 76, 0, 72, 0, 76, 0, 81, 0, 0, 0, 81, 0, 0, 77, 0, 0, 72, 0, 74, 0, 79, 0, 83, 0, 79, 0,
  84, 0, 0, 0, 79, 0, 76, 79, 81, 0, 0, 0, 76, 0, 72, 0, 74, 0, 79, 0, 83, 0, 86, 0, 84, 0, 0, 0, 0, 0, 0, 0,
];
const ROOTS = [48, 45, 41, 43, 48, 45, 41, 48, 48, 45, 41, 43, 48, 45, 43, 48];
const CHORDS = { 48: [60, 64, 67], 45: [57, 60, 64], 41: [57, 60, 65], 43: [55, 59, 62] };
const MUSIC_LEVEL = { calm: .3, play: .45, rush: .45 };
let musicBus;
let musicOn = true;
let mood = 'calm';
let nextNote = 0;
let musicStep = 0;

const hz = note => 440 * 2 ** ((note - 69) / 12);
const musicLevel = () => musicOn ? MUSIC_LEVEL[mood] : 0;

function musicNote(frequency, at, length, volume, type = 'sine') {
  const voice = audio.createOscillator();
  const envelope = audio.createGain();
  voice.type = type;
  voice.frequency.value = frequency;
  envelope.gain.setValueAtTime(.0001, at);
  envelope.gain.linearRampToValueAtTime(volume, at + .012);
  envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
  voice.connect(envelope).connect(musicBus);
  voice.start(at);
  voice.stop(at + length + .02);
}

function shaker(at) {
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const envelope = audio.createGain();
  source.buffer = noise;
  filter.type = 'highpass';
  filter.frequency.value = 5000;
  envelope.gain.setValueAtTime(.0001, at);
  envelope.gain.linearRampToValueAtTime(.05, at + .004);
  envelope.gain.exponentialRampToValueAtTime(.0001, at + .05);
  source.connect(filter).connect(envelope).connect(musicBus);
  source.start(at);
  source.stop(at + .06);
}

function scheduleMusic() {
  if (muted || !musicOn || audio.state !== 'running' || document.hidden) return;
  const now = audio.currentTime;
  if (nextNote < now) nextNote = now + .05;
  while (nextNote < now + .2) {
    const bar = (musicStep >> 3) % ROOTS.length;
    const beat = musicStep & 7;
    const root = ROOTS[bar];
    const melody = MELODY[bar * 8 + beat];
    if (melody) {
      musicNote(hz(melody), nextNote, .75, .2);
      musicNote(hz(melody) * 4, nextNote, .12, .02); // the music-box "ting"
    }
    if (beat === 0 || beat === 4) musicNote(hz(root), nextNote, .5, .2, 'triangle');
    if (mood !== 'calm' && (beat === 2 || beat === 6)) {
      for (const note of CHORDS[root]) musicNote(hz(note), nextNote, .2, .04, 'triangle');
    }
    if (mood === 'rush' && beat & 1) shaker(nextNote);
    nextNote += EIGHTH;
    musicStep++;
  }
}

function fadeMusic() {
  if (musicBus) musicBus.gain.setTargetAtTime(musicLevel(), audio.currentTime, .35);
}

export function setMusic(on) {
  musicOn = on;
  fadeMusic();
}

/** calm (title, results), play or rush; cheap to call every frame. */
export function setMood(next) {
  if (next === mood) return;
  mood = next;
  fadeMusic();
}
