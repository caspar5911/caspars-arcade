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

function swish() {
  const t = audio.currentTime;
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const envelope = audio.createGain();
  source.buffer = noise;
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(4600, t);
  filter.frequency.exponentialRampToValueAtTime(580, t + .17);
  envelope.gain.setValueAtTime(.25, t);
  envelope.gain.exponentialRampToValueAtTime(.001, t + .19);
  source.connect(filter).connect(envelope).connect(output);
  source.start(t);
}

export function play(event) {
  if (muted || audio?.state !== 'running') return;
  switch (event) {
    case 'flap': tone('sine', 420, 760, .075, .18); break;
    case 'crumb': tone('triangle', 830, 1050, .09, .15); break;
    case 'fries':
      tone('sine', 660, 660, .085, .22);
      tone('sine', 880, 880, .095, .2, .065);
      tone('triangle', 1108, 1108, .14, .15, .13);
      break;
    case 'heist':
      tone('triangle', 540, 850, .12, .24);
      tone('square', 740, 450, .18, .10, .10);
      break;
    case 'throw': swish(); break;
    case 'slipper': tone('square', 190, 65, .14, .3); break;
    case 'drop': tone('sine', 510, 180, .13, .17); break;
    case 'splat': tone('triangle', 240, 55, .12, .27); break;
    case 'close': tone('triangle', 1060, 1490, .10, .16); break;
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
