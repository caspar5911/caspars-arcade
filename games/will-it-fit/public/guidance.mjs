// Presentation guidance only: puzzle geometry, scoring and saved records stay in their owners.
import { cellsFor } from './engine.mjs';

const lessons = Object.freeze({
  'trip-1': { step: 1, title: 'A little packing instinct.', body: 'Pick up the camera and find it a space. Drag it, or choose it and tap the suitcase.' },
  'trip-2': { step: 2, title: 'A different point of view.', body: 'A tall bottle, a shallow suitcase. Choose the bottle, then Rotate to turn it sideways.' },
  'trip-3': { step: 3, title: 'Work around the little corners.', body: 'The shaded pockets are part of the suitcase. Fit your belongings around them.' },
  'trip-4': { step: 4, title: 'There is room to rethink.', body: 'Pick up a packed item to move it. Undo brings back your previous arrangement.' },
  'trip-5': { step: 5, title: 'Every little shape belongs.', body: 'Look at the stitched outlines. Small belongings can nest inside the headphones.' },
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
    return { ...intro, title: 'Everything has its place.', body: 'Your suitcase is ready. Zip it up and collect your first travel memories.' };
  }
  const piece = pieces.find(item => item.id === selected?.id);
  if (piece && placements[piece.id]) {
    return { ...intro, title: 'Make a little room.', body: `${piece.name} is already packed. Move it to a new space, or use Unpack to return it to the table.` };
  }
  if (piece?.kind === 'bottle' && game.puzzle.id === 'trip-2') {
    if ((piece.artRotation + selected.rotation) % 2 === 1) {
      return { ...intro, title: 'Sideways fits.', body: 'The bottle is lying flat. Drag it into the suitcase, or tap a space to pack it.' };
    }
    return { ...intro, title: 'Give it a turn.', body: 'Use Rotate, or press R, to lay the bottle sideways. Then choose a space in the suitcase.' };
  }
  if (piece) {
    return { ...intro, title: `${piece.name}, coming along.`, body: 'The stitched outline shows the space it needs. Rotate to try another angle, then drag or tap a space to pack it.' };
  }
  if (game.puzzle.id === 'trip-1' && placements[pieces.find(item => item.kind === 'camera')?.id]) {
    return { ...intro, title: 'A good start.', body: 'Now find a place for the paperback and keys. You can move a packed item whenever you like.' };
  }
  return intro;
}

export function initialView(progress = {}, { explicitPuzzle = false, signedIn = false } = {}) {
  if (explicitPuzzle) return 'play';
  if (signedIn) return 'home';
  if (Object.values(progress.completed ?? {}).some(Boolean)) return 'home';
  const active = progress.active;
  if (active) return active.mode === 'campaign' && active.id === 'trip-1' && active.index === 0 ? 'play' : 'home';
  return (progress.trip ?? 0) === 0 && (progress.level ?? 0) === 0 ? 'play' : 'home';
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

export function completionMessage(puzzle, {
  firstCompletion = false, chapterComplete = false, allComplete = false, isDaily = false, stars = 1,
} = {}) {
  let title = 'Every little thing, in its place.';
  let body = `${puzzle.title} is packed. Another little memory for your journey.`;
  if (allComplete) {
    title = 'A passport full of memories.';
    body = 'All thirty trips packed. Your whole journey is yours to revisit.';
  } else if (chapterComplete) {
    title = 'A whole destination, yours.';
    body = 'The final suitcase is packed. A new destination stamp belongs in your passport.';
  } else if (isDaily) {
    title = 'A little adventure, just for today.';
    body = 'Your daily suitcase is packed and your stamp is collected. Come back for another departure.';
  } else if (firstCompletion) {
    title = 'Your first little getaway.';
    body = 'You found a place for everything. Your first passport memory starts here.';
  }
  return {
    title, body,
    mastery: stars === 3 ? 'Perfect fit · three-star mastery earned.' : 'Fancy another go? Three-star mastery is an optional challenge for later.',
  };
}
