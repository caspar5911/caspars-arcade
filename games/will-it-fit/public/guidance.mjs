// Presentation guidance only: puzzle geometry, scoring and saved records stay in their owners.
import { cellsFor } from './engine.mjs';

const lessons = Object.freeze({
  'trip-1': { step: 1, title: 'Put the camera in the bag.', body: 'Drag the camera into the bag, or tap it and then tap a space.' },
  'trip-2': { step: 2, title: 'Turn the bottle.', body: 'Choose the bottle, then Rotate to turn it sideways.' },
  'trip-3': { step: 3, title: 'Avoid the shaded pockets.', body: 'The shaded pockets must stay empty. Pack the items around them.' },
  'trip-4': { step: 4, title: 'Move an item to make room.', body: 'Pick up a packed item to move it. Undo brings back your previous arrangement.' },
  'trip-5': { step: 5, title: 'Use the spaces between shapes.', body: 'Look at the stitched outlines. Small items can fit inside the headphones.' },
});

export function introductionFor(puzzle, completed = {}) {
  const lesson = lessons[puzzle?.id];
  return lesson && !completed[puzzle.id] ? { ...lesson, total: 5 } : null;
}

export function contextGuidance(game, selected, completed = {}) {
  const intro = introductionFor(game?.puzzle, completed);
  if (!intro) return null;
  const pieces = game.puzzle.pieces;
  const placements = game.placements ?? {};
  if (pieces.every(piece => placements[piece.id])) {
    return { ...intro, title: 'Everything fits!', body: 'All the items are inside. Zip it up.' };
  }
  const piece = pieces.find(item => item.id === selected?.id);
  if (piece && placements[piece.id]) {
    return { ...intro, title: 'Move this item.', body: `${piece.name} is already packed. Move it to a new space, or use Unpack to take it out.` };
  }
  if (piece?.kind === 'bottle' && game.puzzle.id === 'trip-2') {
    if ((piece.artRotation + selected.rotation) % 2 === 1) {
      return { ...intro, title: 'Sideways fits.', body: 'The bottle is lying flat. Drag it into the bag, or tap a space to pack it.' };
    }
    return { ...intro, title: 'Give it a turn.', body: 'Use Rotate, or press R, to lay the bottle sideways. Then choose a space in the suitcase.' };
  }
  if (piece) {
    return { ...intro, title: `Place the ${piece.name.toLowerCase()}.`, body: 'The stitched outline shows the space it needs. Rotate to turn it, then drag or tap a space to pack it.' };
  }
  if (game.puzzle.id === 'trip-1' && placements[pieces.find(item => item.kind === 'camera')?.id]) {
    return { ...intro, title: 'A good start.', body: 'Now put the paperback and keys in the bag. You can move a packed item whenever you like.' };
  }
  return intro;
}

export function initialView(_progress = {}, { explicitPuzzle = false } = {}) {
  return explicitPuzzle ? 'play' : 'home';
}

/** Explain local geometry without spending solver budget or changing the player's bag. */
export function placementFeedback(game, id, rotation, target) {
  const piece = game.puzzle.pieces.find(item => item.id === id);
  if (!piece) return 'Choose an item first, then find it a space.';
  if (!Number.isSafeInteger(target?.x) || !Number.isSafeInteger(target?.y)) {
    return 'Bring the whole outline inside the suitcase.';
  }
  const cells = cellsFor(piece, rotation).map(([x, y]) => [x + target.x, y + target.y]);
  if (cells.some(([x, y]) => x < 0 || y < 0 || x >= game.puzzle.cols || y >= game.puzzle.rows)) {
    return 'Bring the whole outline inside the suitcase, or Rotate to try another angle.';
  }
  const targetCells = new Set(cells.map(([x, y]) => `${x},${y}`));
  if (game.puzzle.blocked.some(([x, y]) => targetCells.has(`${x},${y}`))) {
    return 'That shaded wheel pocket needs to stay clear. Move the outline around it.';
  }
  for (const other of game.puzzle.pieces) {
    const packed = game.placements[other.id];
    if (other.id === id || !packed) continue;
    if (cellsFor(other, packed.rotation).some(([x, y]) => targetCells.has(`${x + packed.x},${y + packed.y}`))) {
      return `That overlaps ${other.name.toLowerCase()}. Try another space, or move the packed item first.`;
    }
  }
  return 'The outline fits here. Tap the space or release to pack it.';
}

export function completionMessage(_puzzle, { stars = 1 } = {}) {
  return {
    title: 'Everything fits!',
    body: 'All the items are inside the bag.',
    mastery: stars === 3 ? 'Three stars earned.' : 'Optional: try again with fewer moves and no hints.',
  };
}
