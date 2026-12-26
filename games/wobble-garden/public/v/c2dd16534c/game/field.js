// The garden field: where everything stands. Shared by the rules, the picture and the art. x to the right, z towards the camera.
export const FIELD = {
  minX: -31, maxX: 39, minZ: -15, maxZ: 15,
  camp: { x: -25, z: 1, r: 4.5 },            // start, waking place; no monsters come here
  path: [[-25, 1], [-17, 1.5], [-9, 3], [-1, 0], [7, 2], [15, -2.5], [21, -1], [31, -1]],
  ring: { x: 31, z: -1, r: 7.5, gate: 22 },  // King Wobble's round clearing; the thorn gate stands across the path at x = gate
  // Groups of monsters: kind, middle, how many
  packs: [
    { kind: 'slime', x: -17, z: 6, n: 7, lv: [1, 1] }, { kind: 'slime', x: -15, z: -5, n: 7, lv: [1, 2] }, { kind: 'slime', x: -7, z: 7, n: 7, lv: [2, 3] },
    { kind: 'seedling', x: -7, z: -5, n: 7, lv: [3, 4] }, { kind: 'seedling', x: 1, z: 6, n: 7, lv: [3, 4] }, { kind: 'seedling', x: 2, z: -7, n: 7, lv: [4, 5] },
    { kind: 'beetle', x: 9, z: 7, n: 4, lv: [5, 6] }, { kind: 'beetle', x: 11, z: -7, n: 4, lv: [6, 7] }, { kind: 'beetle', x: 17, z: 4, n: 4, lv: [7, 8] },
  ],
  // Round things nobody walks through; a charging beetle flips over when it hits one. r = radius on the ground
  rocks: [
    { x: -11, z: 0.2, r: 0.9 }, { x: -20.5, z: -9, r: 1.3 }, { x: -2.5, z: -10.5, r: 1.2 }, { x: -3, z: 11, r: 1.1 },
    { x: 5.5, z: 9.5, r: 1 }, { x: 12.5, z: 9.8, r: 1.1 }, { x: 6.8, z: -8.5, r: 1.1 }, { x: 14.8, z: -9.8, r: 1.2 }, { x: 12.6, z: -3.4, r: 0.8 }, { x: 13.2, z: 3.2, r: 0.9 }, { x: 20, z: 7.5, r: 1.2 },
  ],
};
