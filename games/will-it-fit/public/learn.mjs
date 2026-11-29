import { TRIPS } from './campaign.mjs';
import { cellsFor, createGame, place } from './engine.mjs';
import { openingStep } from './opening.mjs';

const instances = new WeakMap();

/** A separate practice bag: learning never changes a player's journey or account. */
export function createLearn() {
  const $ = id => document.getElementById(id);
  const dialog = $('instructions');
  if (instances.has(dialog)) return instances.get(dialog);
  const board = $('learnBoard');
  const item = $('learnItem');
  const prompt = $('learnPrompt');
  let practice;
  let selected = null;
  let step;

  prompt.setAttribute('role', 'status');
  prompt.setAttribute('aria-atomic', 'true');
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', 'Practice suitcase. Five columns and three rows.');
  board.style.gridTemplateColumns = 'repeat(5, minmax(0, 1fr))';

  function focus(control) {
    control?.focus({ preventScroll: true });
  }

  function render(nextFocus) {
    step = openingStep(practice, selected);
    const complete = step?.phase === 'complete';
    $('learnTitle').textContent = complete ? 'You can pack!' : step?.title ?? 'A little practice.';
    prompt.textContent = complete
      ? 'In the game, choose an item, then tap a space that fits.'
      : step?.body ?? 'Tap Restart to try this practice bag again.';
    $('helpClose').textContent = 'Back to my bag';
    item.hidden = !step?.piece || complete;
    item.replaceChildren();
    if (step?.piece && !complete) {
      const { piece } = step;
      const art = document.createElement('span');
      art.className = 'learn-item-art';
      art.setAttribute('aria-hidden', 'true');
      art.style.backgroundImage = `url("${new URL('./objects.png', import.meta.url).href}")`;
      art.style.backgroundSize = '300% 300%';
      art.style.backgroundPosition = `${piece.art % 3 * 50}% ${Math.floor(piece.art / 3) * 50}%`;
      const label = document.createElement('span');
      label.className = 'learn-item-label';
      label.textContent = selected ? `${piece.name} selected` : `Tap ${piece.name.toLowerCase()}`;
      item.setAttribute('aria-label', label.textContent);
      item.setAttribute('aria-pressed', String(Boolean(selected)));
      item.append(art, label);
    }

    const occupied = new Map();
    for (const piece of practice.puzzle.pieces) {
      const packed = practice.placements[piece.id];
      if (!packed) continue;
      for (const [dx, dy] of cellsFor(piece, packed.rotation)) {
        occupied.set(`${packed.x + dx},${packed.y + dy}`, piece);
      }
    }
    const target = new Set(step?.piece && selected ? cellsFor(step.piece, step.solution.rotation)
      .map(([dx, dy]) => `${step.solution.x + dx},${step.solution.y + dy}`) : []);
    const pockets = new Set(practice.puzzle.blocked.map(([x, y]) => `${x},${y}`));
    board.replaceChildren();
    let firstTarget;
    for (let y = 0; y < practice.puzzle.rows; y++) {
      for (let x = 0; x < practice.puzzle.cols; x++) {
        const key = `${x},${y}`;
        const packed = occupied.get(key);
        const highlighted = target.has(key);
        const pocket = pockets.has(key);
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'learn-cell' + (packed ? ' packed' : highlighted ? ' target' : pocket ? ' pocket' : '');
        cell.dataset.x = String(x);
        cell.dataset.y = String(y);
        cell.setAttribute('aria-label', `Column ${x + 1}, row ${y + 1}. ${packed ? packed.name + ', packed.' : pocket ? 'Wheel pocket.' : highlighted ? 'Green space for ' + step.piece.name.toLowerCase() + '. Tap to pack.' : 'Empty space.'}`);
        cell.textContent = packed ? '✓' : highlighted ? '+' : '';
        if (packed) cell.style.backgroundColor = packed.color;
        if (highlighted && !firstTarget) firstTarget = cell;
        board.append(cell);
      }
    }
    if (nextFocus === 'target') focus(firstTarget);
    if (nextFocus === 'item') focus(complete ? $('helpClose') : item);
  }

  function restart() {
    practice = createGame(TRIPS[0]);
    selected = null;
    render('item');
  }

  item.addEventListener('click', () => {
    if (!step?.piece) return;
    selected = { id: step.piece.id, rotation: step.solution.rotation };
    render('target');
  });
  board.addEventListener('click', event => {
    const cell = event.target.closest('button[data-x]');
    if (!cell || !board.contains(cell) || !step?.piece) return;
    if (!selected) {
      prompt.textContent = `Tap the ${step.piece.name.toLowerCase()} first.`;
      return;
    }
    const x = Number(cell.dataset.x);
    const y = Number(cell.dataset.y);
    const targetCell = cellsFor(step.piece, step.solution.rotation)
      .some(([dx, dy]) => step.solution.x + dx === x && step.solution.y + dy === y);
    if (!targetCell) {
      prompt.textContent = 'Tap the green space.';
      return;
    }
    const { id, x: left, y: top, rotation } = step.solution;
    if (!place(practice, id, left, top, rotation)) {
      prompt.textContent = 'Tap Restart to try this practice bag again.';
      return;
    }
    selected = null;
    render('item');
  });
  $('learnRestart').addEventListener('click', restart);
  $('helpClose').addEventListener('click', () => dialog.close());

  const api = {
    open() {
      if (!dialog.open) dialog.showModal();
      restart();
    },
  };
  instances.set(dialog, api);
  return api;
}
