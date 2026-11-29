import * as E from './engine.mjs';

function copyBag(game) {
  const copy = E.createGame(game.puzzle);
  for (const [id, move] of Object.entries(game.placements)) {
    if (!E.place(copy, id, move.x, move.y, move.rotation)) return null;
  }
  return copy;
}

/** First-bag teaching only. All proof/search work happens on disposable game copies. */
export function openingStep(game, selected = null) {
  if (game?.puzzle?.id !== 'trip-1') return null;
  const total = game.puzzle.pieces.length;
  const packed = game.puzzle.pieces.filter(piece => game.placements[piece.id]).length;
  const reset = () => ({ phase: 'reset', title: 'Let’s try together.', body: 'Empty the bag for a fresh start.', packed, total });
  const copy = copyBag(game);
  if (!copy) return reset();
  if (E.isComplete(copy)) return { phase: 'complete', title: 'Zip the bag.', body: 'Everything is inside.', packed, total };

  const order = ['camera', 'book', 'keys'];
  const missing = game.puzzle.pieces.filter(piece => !game.placements[piece.id])
    .sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  let piece = missing[0];
  let solution = game.puzzle.solution.find(move => move.id === piece.id);
  const trial = copyBag(game);
  const fits = solution && E.place(trial, solution.id, solution.x, solution.y, solution.rotation);
  if (!fits || (!E.isComplete(trial) && !E.hint(trial))) {
    solution = E.hint(copy);
    if (!solution) return reset();
    piece = game.puzzle.pieces.find(item => item.id === solution.id);
  }
  const phase = selected?.id === piece.id ? 'place' : 'pick';
  return {
    piece, solution: { ...solution }, phase, packed, total,
    title: phase === 'place' ? 'Tap the green space.' : `Tap the ${piece.name.toLowerCase()}.`,
    body: phase === 'place' ? 'That is its place in the bag.' : 'Let’s put it in the bag.',
  };
}
