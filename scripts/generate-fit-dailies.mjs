// Offline authoring aid. Runtime daily selection never runs this search.
// Usage: node scripts/generate-fit-dailies.mjs /tmp/fit-daily-layouts.json
import { writeFile } from 'node:fs/promises';
import { ITEMS, TRIPS } from '../games/will-it-fit/public/campaign.mjs';
import { cellsFor, createGame, isComplete, place } from '../games/will-it-fit/public/engine.mjs';

const letters = 'SCBHTWKMR';
let seed = 0x29d311a7;
const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const shuffle = values => values.map(value => [random(), value]).sort((a, b) => a[0] - b[0]).map(([, value]) => value);
function rotate(grid) { return Array.from({ length: grid[0].length }, (_, x) => grid.map(row => row[x]).reverse().join('')); }
function canonical(grid) {
  const variants = [];
  for (let r = 0; r < 4; r++) {
    variants.push(grid.join('/'), grid.map(row => [...row].reverse().join('')).join('/'));
    grid = rotate(grid);
  }
  return variants.sort()[0];
}
function puzzleGrid(puzzle) {
  const rows = Array.from({ length: puzzle.rows }, () => Array(puzzle.cols).fill('.'));
  for (const [x, y] of puzzle.blocked) rows[y][x] = '#';
  for (const move of puzzle.solution) {
    const piece = puzzle.pieces.find(item => item.id === move.id);
    for (const [x, y] of cellsFor(piece, move.rotation)) rows[y + move.y][x + move.x] = letters[piece.art];
  }
  return rows.map(row => row.join(''));
}
const seen = new Set(TRIPS.map(puzzle => canonical(puzzleGrid(puzzle))));
const layouts = [];
let attempts = 0;
while (layouts.length < 28 && attempts++ < 20000) {
  const [cols, rows] = [[5, 4], [5, 5], [6, 4], [6, 5], [7, 4]][Math.floor(random() * 5)];
  const count = 4 + Math.floor(random() * 4);
  const chosen = shuffle(ITEMS).slice(0, count).sort((a, b) => b.cells.length - a.cells.length);
  const free = cols * rows - chosen.reduce((total, item) => total + item.cells.length, 0);
  if (free < 3 || free > 5) continue;
  const candidates = chosen.map(item => {
    const options = [];
    const poses = new Set();
    for (let rotation = 0; rotation < 4; rotation++) {
      const cells = cellsFor(item, rotation);
      const signature = JSON.stringify(cells);
      if (poses.has(signature)) continue;
      poses.add(signature);
      const width = Math.max(...cells.map(([x]) => x)) + 1;
      const height = Math.max(...cells.map(([, y]) => y)) + 1;
      for (let y = 0; y <= rows - height; y++) for (let x = 0; x <= cols - width; x++) {
        const mask = cells.reduce((value, [dx, dy]) => value | (1n << BigInt((y + dy) * cols + x + dx)), 0n);
        options.push({ id: letters[item.art].toLowerCase(), x, y, rotation, mask });
      }
    }
    return shuffle(options);
  });
  let nodes = 0;
  function pack(index, occupied, moves) {
    if (index === chosen.length) return moves;
    if (++nodes > 5000) return null;
    for (const candidate of candidates[index]) {
      if (candidate.mask & occupied) continue;
      const result = pack(index + 1, occupied | candidate.mask, [...moves, candidate]);
      if (result) return result;
    }
    return null;
  }
  const packed = pack(0, 0n, []);
  if (!packed) continue;
  const grid = Array.from({ length: rows }, () => Array(cols).fill('.'));
  packed.forEach((move, index) => {
    for (const [dx, dy] of cellsFor(chosen[index], move.rotation)) grid[move.y + dy][move.x + dx] = letters[chosen[index].art];
  });
  const gaps = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (grid[y][x] === '.') gaps.push([x, y]);
  const edgeGaps = shuffle(gaps.filter(([x, y]) => x === 0 || y === 0 || x === cols - 1 || y === rows - 1));
  if (edgeGaps.length < free - 2) continue;
  const blocked = edgeGaps.slice(0, free - 2);
  for (const [x, y] of blocked) grid[y][x] = '#';
  const layout = grid.map(row => row.join(''));
  const key = canonical(layout);
  if (seen.has(key)) continue;
  const puzzle = {
    id: `draft-${layouts.length}`, title: 'Draft daily', cols, rows, blocked,
    pieces: chosen.map(item => ({ ...item, id: letters[item.art].toLowerCase(), artRotation: 0 })),
    solution: packed.map(({ mask, ...move }) => move),
  };
  const game = createGame(puzzle);
  for (const move of puzzle.solution) if (!place(game, move.id, move.x, move.y, move.rotation)) throw new Error('Invalid witness');
  if (!isComplete(game)) throw new Error('Incomplete witness');
  layouts.push(layout);
  seen.add(key);
}
if (layouts.length !== 28) throw new Error('Could not author enough distinct bags');
await writeFile(process.argv[2] ?? '/tmp/fit-daily-layouts.json', JSON.stringify(layouts, null, 2) + '\n');
console.log(`Validated ${layouts.length} distinct candidate layouts in ${attempts} attempts.`);
