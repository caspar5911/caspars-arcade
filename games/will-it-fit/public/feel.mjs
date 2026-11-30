// Short synthesized material sounds. The audio context is created on first interaction.
let audio;
let output;
let noiseBuffer;
let muted = false;
let resume;

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = Boolean(value);
  if (output) output.gain.setTargetAtTime(muted ? 0 : .49, audio.currentTime, .012);
}

export async function unlock() {
  if (muted) return;
  try {
    if (!audio || audio.state === 'closed') {
      const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!Audio) return;
      audio = new Audio();
      noiseBuffer = undefined;
      output = audio.createGain();
      output.gain.value = .49;
      const compressor = audio.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.ratio.value = 4;
      compressor.release.value = .11;
      output.connect(compressor).connect(audio.destination);
    }
    if (audio.state !== 'running') {
      resume ??= audio.resume().catch(() => {}).finally(() => { resume = undefined; });
      await resume;
    }
  } catch {
    // Audio can be unavailable on restricted devices.
  }
}

function envelope(at, duration, amplitude, attack = .006) {
  const gain = audio.createGain();
  gain.gain.setValueAtTime(.0001, at);
  gain.gain.exponentialRampToValueAtTime(amplitude, at + attack);
  gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
  gain.connect(output);
  return gain;
}

function tone(at, from, to, duration, level, type = 'sine') {
  const source = audio.createOscillator();
  source.type = type;
  source.frequency.setValueAtTime(from, at);
  source.frequency.exponentialRampToValueAtTime(to, at + duration);
  source.connect(envelope(at, duration, level));
  source.start(at);
  source.stop(at + duration + .015);
}

function textureBuffer() {
  if (noiseBuffer) return noiseBuffer;
  noiseBuffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * .5), audio.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  let previous = 0;
  for (let index = 0; index < data.length; index++) {
    previous = previous * .34 + (Math.random() * 2 - 1) * .66;
    data[index] = previous;
  }
  return noiseBuffer;
}

function rustle(at, from, to, duration, level, attack = .006, type = 'bandpass') {
  const source = audio.createBufferSource();
  source.buffer = textureBuffer();
  const filter = audio.createBiquadFilter();
  filter.type = type;
  filter.Q.value = type === 'bandpass' ? .85 : .4;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + duration);
  source.connect(filter).connect(envelope(at, duration, level, attack));
  source.start(at, Math.random() * .075);
  source.stop(at + duration + .012);
}

function bell(at, frequency, level = .11, duration = .3) {
  tone(at, frequency, frequency * .999, duration, level);
  tone(at, frequency * 2.003, frequency * 1.998, duration * .54, level * .23);
  tone(at, frequency * 3.008, frequency * 3.002, duration * .25, level * .08);
}

const sounds = {
  pick(at) {
    rustle(at, 1300, 660, .085, .24, .013);
    tone(at + .005, 182, 290, .085, .11, 'triangle');
  },
  place(at, material) {
    if (material === 'keys') {
      rustle(at, 1900, 900, .07, .1);
      bell(at, 1174.66, .045, .18);
      bell(at + .035, 1567.98, .03, .15);
      return;
    }
    if (material === 'shirt' || material === 'shoe' || material === 'brush') {
      rustle(at, 900, 180, .16, .25, .008, 'lowpass');
      tone(at, 105, 62, .12, .14, 'triangle');
      return;
    }
    if (material === 'book') {
      rustle(at, 1700, 470, .1, .16, .005);
      tone(at, 150, 75, .14, .23);
      return;
    }
    if (material === 'mug' || material === 'bottle' || material === 'camera' || material === 'headphones') {
      rustle(at, 800, 260, .085, .13, .006, 'lowpass');
      tone(at, 195, 85, .13, .19);
      tone(at + .012, material === 'mug' ? 880 : 580, 410, .08, .055, 'triangle');
      return;
    }
    rustle(at, 740, 240, .12, .19, .006, 'lowpass');
    tone(at, 131, 67, .15, .29);
    tone(at + .009, 485, 385, .057, .075, 'triangle');
  },
  rotate(at) {
    rustle(at, 770, 1780, .11, .23, .02);
    for (const [delay, frequency] of [[.017, 310], [.055, 420]]) {
      tone(at + delay, frequency, frequency * .81, .056, .12, 'triangle');
    }
  },
  wrong(at) {
    for (const [delay, frequency] of [[0, 155], [.078, 124]]) {
      rustle(at + delay, 500, 240, .087, .17, .006, 'lowpass');
      tone(at + delay, frequency, frequency * .73, .115, .18, 'triangle');
    }
  },
  hint(at) {
    bell(at, 587.33, .085, .26);
    bell(at + .067, 783.99, .1, .32);
    bell(at + .15, 987.77, .09, .38);
  },
  close(at) {
    const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const contact = at + (reducedMotion ? 0 : .81);
    if (!reducedMotion) {
      rustle(at + .24, 900, 400, .35, .13, .14);
      rustle(at + .44, 1300, 340, .39, .27, .19);
    }
    rustle(contact, 470, 170, .15, .25, .006, 'lowpass');
    tone(contact + .005, 116, 50, .22, .34);
    const teeth = reducedMotion ? 3 : 12;
    for (let i = 0; i < teeth; i++) {
      const tick = contact + .085 + i * .024;
      rustle(tick, 2200 + i * 100, 1200, .036, .13 + i * .006);
    }
    tone(contact + .105 + teeth * .024, 648, 410, .09, .15, 'triangle');
  },
  win(at) {
    bell(at, 392, .105, .49);
    bell(at + .082, 523.25, .12, .51);
    bell(at + .167, 659.25, .115, .57);
    bell(at + .248, 783.99, .12, .67);
    bell(at + .248, 1046.5, .06, .58);
  },
};

const taps = { place: 9, wrong: [9, 29, 8], close: [12, 52, 12], win: [10, 37, 15] };

export function play(kind, material) {
  if (muted || !Object.hasOwn(sounds, kind)) return;
  try {
    if (Object.hasOwn(taps, kind)) globalThis.navigator?.vibrate?.(taps[kind]);
  } catch {
    // Haptics are optional.
  }
  void unlock().then(() => {
    if (muted || audio?.state !== 'running') return;
    try {
      sounds[kind](audio.currentTime + .01, material);
    } catch {
      // An audio device may disconnect while a sound is being scheduled.
    }
  });
}
