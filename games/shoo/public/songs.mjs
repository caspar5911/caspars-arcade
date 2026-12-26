// One tune for each theme, as data. All original, 16 bars: A, A', B, A''.
// root: MIDI note of degree 1. melody: 8 eighth notes a bar, `.` = the last note rings on;
// 1-7 = degrees from the root up, a-g = the same an octave lower, A-G = an octave higher.
// chords: the degree of the triad for each bar (spaces are ignored).
export const SONGS = Object.freeze({
  // Lazy long-short steps, like stirring kopi.
  kopitiam: { bpm: 94, root: 65, scale: 'major', lead: 'pluck', band: 'swing',
    melody: '3..23.5.|6..53...|4..34.6.|5.2.....|3..23.5.|6..53...|2.3.2.g.|3.1.....|6.A.6.4.|5..35...|4.6.4.2.|5.42....|3..23.5.|6..53...|2..32.g.|1.......',
    chords: '1625 1651 4125 1651' },
  // Stallholders calling to each other.
  market: { bpm: 108, root: 67, scale: 'major', lead: 'triangle', band: 'bounce',
    melody: '55.35...|55.31...|66.54.6.|5.2.....|55.35...|55.31...|22.35.7.|A.......|A..76...|7..65...|6..54.3.|2.345...|55.35...|66.54.6.|5.4.2.g.|1.......',
    chords: '1145 1151 6345 1451' },
  // Hopping over the tiles, then climbing.
  voiddeck: { bpm: 100, root: 60, scale: 'major', lead: 'pluck', band: 'bounce',
    melody: '1.5.34..|1.6.45..|5.3.1.3.|2..g....|1.5.34..|1.6.45..|7.5.2.4.|3.1.....|4.4.6.5.|5.5.7.6.|6.6.A.7.|5...2...|1.5.34..|1.6.45..|2.4.2.g.|1.......',
    chords: '1415 1451 2345 1451' },
  // Waves: three, three, two.
  eastcoast: { bpm: 92, root: 62, scale: 'major', lead: 'sine', band: 'swing',
    melody: '3..5..6.|5...3...|4..6..A.|5...3...|3..5..6.|5...3...|4..3..2.|2...5...|A..6..4.|5..3....|6..5..4.|2..5....|3..5..6.|5...3...|2..4..2.|1.......',
    chords: '1341 1325 4145 1351' },
  // Strolling under the lanterns: one long step, three little ones.
  chinatown: { bpm: 98, root: 62, scale: 'major', lead: 'pluck', band: 'storybook',
    melody: '5...3.23|5.6.3...|6...A.65|2.......|5...3.23|5.6.3...|2...5.32|1.......|A...6.56|5.3.5...|6...2.35|5.3.2...|5...3.23|5.6.3...|2.3.2.f.|1.......',
    chords: '1345 1351 6325 1351' },
  // Train doors and rails: a groove that skips the third beat.
  mrt: { bpm: 112, root: 64, scale: 'mixolydian', lead: 'square', band: 'electronic',
    melody: '1.13..5.|7.75..4.|6.64..6.|5.......|1.13..5.|7.75..4.|6.54..2.|1.......|A..A.6.4|5..5.3.1|4..4.2.4|7.42....|1.13..5.|7.75..4.|2.24..2.|1.......',
    chords: '1741 1741 4127 1771' },
  // Every other bar begins in the air.
  gardens: { bpm: 86, root: 67, scale: 'lydian', lead: 'bell', band: 'float',
    melody: '..1.3.5.|4...6...|..3.5.7.|6...4...|..1.3.5.|4...6...|..5.3.1.|2...g...|7...5.7.|..5.6.3.|4...2...|..4.5...|..1.3.5.|4...6...|..5.2.g.|1.......',
    chords: '1212 1265 3625 1251' },
  // Gliding down in the blue hour.
  rooftops: { bpm: 96, root: 69, scale: 'dorian', lead: 'sine', band: 'float',
    melody: '5.4..3..|4.3..1..|2.3..4.2|3.......|5.4..3..|4.3..1..|2.1..g.2|1.......|7...5.6.|6...4...|5...3.4.|2.......|5.4..3..|4.3..1..|g.1..2.g|1.......',
    chords: '1471 1471 3435 1471' },
  // A short run-up, then up into the open.
  airport: { bpm: 106, root: 62, scale: 'major', lead: 'triangle', band: 'electronic',
    melody: '1.35...6|5.......|1.36...7|6.......|1.35...6|5.......|4.6A...B|7.5.....|A..7.6..|7..6.5..|5..6.7..|A...6...|1.35...6|5.......|2.42...g|1.......',
    chords: '1564 1545 4536 1551' },
  // Marching with flags.
  nationalday: { bpm: 112, root: 70, scale: 'major', lead: 'triangle', band: 'parade',
    melody: '3.5.1.23|4...6...|2.4.6.54|5.2.....|3.5.1.23|4...6...|5.4.2.34|3.1.....|A.A.6...|7.7.5...|6.6.4.56|7...5...|3.5.1.23|4...6...|5.7.2.g.|1.......',
    chords: '1425 1451 6345 1451' },
  // Streamers fall; in the middle the bubbles rise between the beats.
  countdown: { bpm: 108, root: 65, scale: 'major', lead: 'bell', band: 'swing',
    melody: 'A.65..3.|5...7...|6.42..4.|5.2.....|A.65..3.|5...7...|6.43..2.|5.......|.6.A.6.3|.5.7.5..|.4.6.4.2|5.......|A.65..3.|5...7...|5.42..g.|1.......',
    chords: '1325 1325 6325 1351' },
  // Skipping through the sun.
  pongal: { bpm: 104, root: 62, scale: 'major', lead: 'pluck', band: 'bounce',
    melody: '3.235..5|6.A.6...|3.235..3|2...5...|3.235..5|6.A.6...|2.356..3|5.......|A.A.6..5|3.5.3...|6.6.1..2|5.3.2...|3.235..5|6.A.6...|5.352..3|1.......',
    chords: '1415 1425 6345 1451' },
  // Everybody at one table: quick turns and drum taps.
  cny: { bpm: 112, root: 67, scale: 'major', lead: 'pluck', band: 'parade',
    melody: '563.1.3.|6.3.6...|656.2.3.|5.2.....|563.1.3.|6.3.6...|535.2.3.|1.......|AAA.6...|555.3...|6.5.1.2.|5.......|563.1.3.|6.3.6...|232.5.2.|1.......',
    chords: '1625 1651 6345 1651' },
  // Three steps closer, and a look back.
  valentine: { bpm: 88, root: 63, scale: 'major', lead: 'sine', band: 'float',
    melody: '3.4.5..3|1..3....|4.5.6..4|2.......|3.4.5..3|1..3....|4.3.2..4|5.......|A...7.6.|5...7...|6...5.4.|2...5...|3.4.5..3|1..3....|2.3.2..g|1.......',
    chords: '1645 1625 4325 1651' },
  // The drums start, the tune jumps in after them.
  chingay: { bpm: 118, root: 60, scale: 'mixolydian', lead: 'square', band: 'parade',
    melody: '.1355.6.|7..64...|.46AA.6.|5.......|.1355.6.|7..64...|.2442.g.|1.......|A.A..6A.|5.5..35.|6.6..46.|7.4.....|.1355.6.|7..64...|.7642.4.|3.1.....',
    chords: '1741 1771 4147 1771' },
  // Two hops and a pause.
  easter: { bpm: 104, root: 67, scale: 'major', lead: 'bell', band: 'bounce',
    melody: '13..35..|46..A...|24..46..|5.......|13..35..|46..A...|75..24..|3.......|6.5.3...|5.4.3...|4.3.2.4.|5...2...|13..35..|46..A...|75..2.g.|1.......',
    chords: '1425 1451 6325 1451' },
  // Doors open: it begins away from home and comes in.
  hariraya: { bpm: 98, root: 65, scale: 'major', lead: 'pluck', band: 'swing',
    melody: '6.A..65.|5..3....|4.6..43.|2.......|6.A..65.|5..3....|2.5..43.|1.......|1..23.6.|5...3...|4..56.A.|7...5...|6.A..65.|5..3....|2.3..2g.|1.......',
    chords: '4125 4151 6345 4151' },
  // The same friendly wave, one step higher each time.
  labour: { bpm: 106, root: 60, scale: 'major', lead: 'triangle', band: 'parade',
    melody: '35.3.1..|46.4.2..|57.5.2..|3.......|35.3.1..|46.4.2..|5.4.2.g.|1.......|A...6.4.|5...3...|6...4.2.|5.......|35.3.1..|46.4.2..|25.4.2..|3.1.....',
    chords: '1251 1251 4125 1251' },
  // Slow breaths.
  vesak: { bpm: 80, root: 65, scale: 'major', lead: 'sine', band: 'float',
    melody: '3.5...3.|6...5...|6.A...6.|5...3...|3.5...3.|6...5...|6.5...3.|2...5...|A...6.5.|3...5...|6...5.3.|5...2...|3.5...3.|6...5...|2.3...2.|1.......',
    chords: '1641 1625 6345 1651' },
  // Pull, and pull.
  dragonboat: { bpm: 116, root: 62, scale: 'dorian', lead: 'pluck', band: 'parade',
    melody: '1..15..4|6..54...|1..15..6|7..4....|1..15..4|6..54...|2..42..g|1.......|A.7.6...|7.6.5...|6.5.4.6.|5...2...|1..15..4|6..54...|7..42..g|1.......',
    chords: '1417 1471 4345 1471' },
  // Dance steps on a small stage: slow, slow, quick-quick-slow.
  getai: { bpm: 110, root: 63, scale: 'major', lead: 'square', band: 'electronic',
    melody: '3.1.345.|7.7.5...|4.1.456.|7.5.....|3.1.345.|7.7.5...|4.2.234.|5.......|AA.6.4..|77.5.3..|66.4.2..|5.567...|3.1.345.|7.7.5...|5.2.234.|3.1.....',
    chords: '1345 1325 4325 1351' },
  // Rocking to sleep.
  midautumn: { bpm: 84, root: 69, scale: 'major', lead: 'bell', band: 'storybook',
    melody: '5..3.2..|3...1...|6..5.3..|2...5...|5..3.2..|3...1...|2..3.5..|2...5...|A..6.5..|3...5...|6..5.6..|5...2...|5..3.2..|3...1...|e..f.2..|1.......',
    chords: '1645 1625 4145 1651' },
  // A toy tumbles down, goes boing boing, and jumps out of the box.
  children: { bpm: 114, root: 60, scale: 'major', lead: 'triangle', band: 'bounce',
    melody: '3531..1.|242g..g.|135A..A.|7.5.....|3531..1.|242g..g.|1464..2.|3.......|6.6..53.|5.5..43.|4.4..32.|2.5.....|3531..1.|242g..g.|2457..5.|A.......',
    chords: '1515 1541 6325 1551' },
  // Round the corners after the lights in front.
  nightrace: { bpm: 122, root: 64, scale: 'minor', lead: 'square', band: 'electronic',
    melody: '1.2315.4|3...1...|2.3427.6|5.......|1.2315.4|3...1...|2.342.g.|1.......|A.7A6.3.|7.675.3.|6.564.1.|5.......|1.2315.4|3...1...|7.654.2.|1.......',
    chords: '1675 1671 6345 1671' },
  // A flame flares up and its sparks trickle down.
  deepavali: { bpm: 108, root: 69, scale: 'major', lead: 'pluck', band: 'bounce',
    melody: '3...5432|4..6....|4...6543|5.......|3...5432|4..6....|5...7654|3.......|A.6.A...|7.5.7...|5.3.5.7.|6.......|3...5432|4..6....|2...5.2g|1.......',
    chords: '1425 1451 4536 1451' },
  // Tiptoe, stop, and an answer from the dark; wobbly ghosts in the middle.
  halloween: { bpm: 104, root: 62, scale: 'harmonic', lead: 'pluck', band: 'storybook',
    melody: '1.3.5...|..6.4.1.|g.2.5...|..3.1...|1.3.5...|..6.4.1.|g.2.4.2.|1.......|A.6.A.6.|6.4.6.4.|5.3.5.3.|2.g.....|1.3.5...|..6.4.1.|g...2...|1.......',
    chords: '1451 1451 6415 1451' },
  // Bells under palm trees.
  christmas: { bpm: 102, root: 67, scale: 'major', lead: 'bell', band: 'swing',
    melody: '53..56.A|6..4....|42..46.4|2.......|53..56.A|6..4....|52..54.2|3.......|6..6..A.|7..5....|6..6..4.|5..2....|53..56.A|6..4....|54..2.g.|1.......',
    chords: '1425 1451 4325 1451' },
});
