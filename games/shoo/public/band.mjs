// 🎵 How the tunes of the themes (songs.mjs) are read: from degrees of a scale to notes, and what the band plays along.
// sound.mjs makes the sound of it.
const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], harmonic: [0, 2, 3, 5, 7, 8, 11],
};
export const STEPS = 8; // (eighth notes a bar)
export const LEADS = ['sine', 'pluck', 'bell', 'triangle', 'square'];

/** What is played on which of a bar's eighth notes. `late`: how far every second one lags, in eighths (a swing).
 *  chords: all three notes at once; arp: one after the other; drums only in flight; rush: added in the Lunch Rush. */
export const BANDS = {
  swing: { late: .3, bass: [0, 4], chords: [2, 6], drums: { kick: [0], brush: [2, 6] }, rush: { tick: [1, 3, 5, 7] } },
  bounce: { late: .12, bass: [0, 4], chords: [2, 6], drums: { tap: [0, 3], rim: [6] }, rush: { tick: [1, 3, 5, 7] } },
  float: { late: 0, bass: [0], arp: [2, 4, 6], drums: {}, rush: { brush: [2, 6] } },
  parade: { late: 0, bass: [0, 4], chords: [2, 6], drums: { kick: [0, 4], snare: [2, 6, 7] }, rush: { tick: [1, 3, 5] } },
  electronic: { late: 0, bass: [0, 3, 6], chords: [4], drums: { kick: [0, 4], tick: [2, 6] }, rush: { brush: [1, 3, 5, 7] } },
  storybook: { late: .08, bass: [0], arp: [3, 4, 6], drums: { tap: [0], rim: [5] }, rush: { tick: [1, 3, 7] } },
};

const degree = sign => sign === '.' ? null : sign >= 'a' ? sign.charCodeAt(0) - 104 : sign >= 'A' ? sign.charCodeAt(0) - 58 : sign - 1;

/** A tune ready to play: { eighth: seconds, lead, band, melody: a midi note or 0 for each step, rings: how many steps until the
 *  next one, roots and chords: midi notes for each bar }. */
export function compose({ bpm, root, scale, lead, band, melody, chords }) {
  const steps = SCALES[scale];
  const midi = step => root + 12 * Math.floor(step / 7) + steps[(step % 7 + 7) % 7];
  const notes = [...melody.replace(/[|\s]/g, '')].map(sign => { const step = degree(sign); return step === null ? 0 : midi(step); });
  const rings = notes.map((note, i) => { let n = 1; while (note && n < 2 * STEPS && !notes[(i + n) % notes.length]) n++; return n; });
  const bars = [...chords.replace(/\s/g, '')].map(Number);
  const into = (note, low) => { while (note >= low + 12) note -= 12; while (note < low) note += 12; return note; };
  return Object.freeze({
    eighth: 30 / bpm, lead, band: BANDS[band], melody: notes, rings,
    roots: bars.map(bar => into(midi(bar - 1), 40)),
    chords: bars.map(bar => [0, 2, 4].map(up => into(midi(bar - 1 + up), 55)).sort((a, b) => a - b)),
  });
}
