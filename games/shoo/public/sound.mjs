let audio;
let output;
let noise;
let muted = false;

export function setMuted(value) {
  muted = value;
  if (output) output.gain.setValueAtTime(value ? 0 : .45, audio.currentTime);
}

export function unlock() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio || muted) return;
  try {
    if (!audio) {
      audio = new Audio();
      output = audio.createGain();
      output.connect(audio.destination);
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

function tone(type, from, to, duration, volume, delay = 0) {
  const t = audio.currentTime + delay;
  const voice = audio.createOscillator();
  const envelope = audio.createGain();
  voice.type = type;
  voice.frequency.setValueAtTime(from, t);
  voice.frequency.exponentialRampToValueAtTime(to, t + duration);
  envelope.gain.setValueAtTime(.001, t);
  envelope.gain.linearRampToValueAtTime(volume, t + .009);
  envelope.gain.exponentialRampToValueAtTime(.001, t + duration);
  voice.connect(envelope).connect(output);
  voice.start(t);
  voice.stop(t + duration);
}

function swish(duration = .19, from = 4600, to = 580, volume = .25) {
  const t = audio.currentTime;
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const envelope = audio.createGain();
  source.buffer = noise;
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + duration * .9);
  envelope.gain.setValueAtTime(volume, t);
  envelope.gain.exponentialRampToValueAtTime(.001, t + duration);
  source.connect(filter).connect(envelope).connect(output);
  source.start(t);
  source.stop(t + duration);
}

export function play(event, streak = 1) {
  if (muted || audio?.state !== 'running') return;
  switch (event) {
    case 'flap': tone('sine', 420, 760, .075, .18); break;
    case 'crumb': tone('triangle', 830, 1050, .09, .15); break;
    case 'fries': {
      const pitch = 1 + (streak - 1) * .17;
      tone('sine', 660 * pitch, 660 * pitch, .085, .22);
      tone('sine', 880 * pitch, 880 * pitch, .095, .2, .065);
      tone('triangle', 1108 * pitch, 1108 * pitch, .14, .15, .13);
      break;
    }
    case 'heist':
      tone('triangle', 540, 850, .12, .24);
      tone('square', 740, 450, .18, .10, .10);
      break;
    case 'throw': swish(); break;
    case 'slipper': tone('square', 190, 65, .14, .3); break;
    case 'drop': tone('sine', 510, 180, .13, .17); break;
    case 'splat': tone('triangle', 240, 55, .12, .27); break;
    case 'close':
      swish(.11, 1750, 4600, .24);
      tone('triangle', 1060, 1490, .085, .12);
      break;
    case 'streakBroken': tone('triangle', 520, 190, .19, .22); break;
    case 'bell':
      tone('sine', 932, 932, .23, .24);
      tone('triangle', 1480, 1480, .085, .10);
      break;
    case 'best':
      tone('triangle', 784, 784, .15, .24);
      tone('triangle', 988, 988, .16, .23, .09);
      tone('triangle', 1319, 1319, .26, .28, .18);
      break;
    case 'rush':
      tone('triangle', 330, 440, .11, .22);
      tone('triangle', 523, 784, .16, .22, .09);
      break;
    case 'milestone':
      tone('sine', 784, 784, .1, .2);
      tone('triangle', 1047, 1319, .15, .18, .08);
      break;
    case 'broom': swish(); // falls through to the impact
    case 'crash': tone('triangle', 155, 45, .19, .45); break;
  }
}
