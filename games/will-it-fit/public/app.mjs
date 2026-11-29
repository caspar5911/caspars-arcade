import * as E from './engine.mjs';
import * as C from './campaign.mjs';
import * as Feel from './feel.mjs';
import { INK, dimensions, drawCoach, drawConflicts, drawLid, drawPiece, drawSuitcase, loadArt, setTheme } from './draw.mjs';
import { createPostcard } from './postcard.mjs';
import { restoreActive } from './progress.mjs';
import { createProgressSync } from './sync.mjs';
import { createJourney } from './journey.mjs';
import { createAccountUI } from './account-ui.mjs';
import { completionMessage, contextGuidance, initialView, placementFeedback } from './guidance.mjs';
import { dailyDeparture, singaporeDay } from './daily.mjs';
import { openingStep } from './opening.mjs';
import { createLearn } from './learn.mjs';

const $ = id => document.getElementById(id);
const canvas = $('canvas');
const ctx = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touchLift = 24;
const snapRadius = .72;
let journey;
let accountUI;
let applyingSave = false;
let booting = true;
const sync = createProgressSync({
  storage: () => localStorage,
  onProgress(progress, scope) {
    if (!booting && (!scope || scope === sync.currentScope())) applyProgress(progress);
  },
  onStatus(state) {
    journey?.updateSave(state);
    accountUI?.updateStatus(state);
  },
});
let saved = sync.read();
const completed = { ...saved.completed };
let muted = saved.muted === true;
let coachDismissed = saved.coachDismissed === true;
let campaignLevel = Number.isInteger(saved.trip) ? Math.max(0, Math.min(C.TRIPS.length - 1, saved.trip)) : 0;
let legacyLevel = Number.isInteger(saved.level) ? Math.max(0, Math.min(E.LEVELS.length - 1, saved.level)) : 0;
let level = campaignLevel;
let mode = 'campaign';
let dailyDate;
let pickerMode = 'campaign';
let theme = 'coast';
let game;
let selected = null;
let aim = null;
let pointer = null;
let scrollFrame = null;
let layout;
let closing = 0;
let frame = null;
let started;
let lastPlaced = null;
let paintFrame = null;
let coachFrame = null;
let coach = null;
let postcard = null;
let firstJourneyResult = false;
let openingBag = false;
let initializing = true;

function snapshot() {
  const active = game && !closing ? {
      mode, index: level, date: dailyDate, id: game.puzzle.id,
      placements: game.placements, moves: game.moves, hints: game.hints,
    } : null;
  return { version: 2, completed, trip: campaignLevel, level: legacyLevel, muted, active, coachDismissed };
}

function persist() {
  if (initializing || applyingSave) return;
  sync.write(snapshot());
  journey?.render(snapshot(), sync.status());
}

function sound(kind) {
  Feel.play(kind);
}

const isDaily = () => ['daily', 'daily2', 'daily3'].includes(mode);
const currentLevels = () => mode === 'legacy' ? E.LEVELS : C.TRIPS;

function syncPuzzleUrl() {
  try {
    const url = new URL(location.href);
    url.searchParams.delete('trip');
    url.searchParams.delete('bag');
    url.searchParams.delete('daily');
    if (isDaily()) url.searchParams.set('daily', game.puzzle.id);
    else url.searchParams.set(mode === 'legacy' ? 'bag' : 'trip', String(level + 1));
    history.replaceState(null, '', url);
  } catch { /* Embedded previews may restrict browser history. */ }
}

function chapterFor(puzzle) {
  return C.CHAPTERS.find(chapter => chapter.id === puzzle.chapter) ?? C.CHAPTERS[0];
}

function showDestination(image, chapter) {
  const source = new URL('./destination-' + chapter.id + '.webp', import.meta.url).href;
  if (image.src !== source) image.src = source;
  image.alt = `Illustrated view of ${chapter.title}`;
}

function starsFor() {
  return C.rating({ ...game.puzzle, par: game.puzzle.par ?? game.puzzle.pieces.length }, game.moves, game.hints);
}

function updatePassport() {
  let total = 0;
  let count = 0;
  for (const puzzle of C.TRIPS) {
    const record = completed[puzzle.id];
    if (!record) continue;
    total += Number.isInteger(record.stars) ? record.stars : 1;
    count++;
  }
  $('starTotal').textContent = total + ' ★';
  $('journeyProgress').textContent = `${count} of ${C.TRIPS.length} trips packed`;
  const chapter = chapterFor(game.puzzle);
  const chapterTrips = C.TRIPS.filter(puzzle => puzzle.chapter === chapter.id);
  const chapterCount = chapterTrips.filter(puzzle => completed[puzzle.id]).length;
  $('chapterName').textContent = chapter.title;
  $('chapterProgress').textContent = `${chapterCount} of ${chapterTrips.length} departures packed`;
  const nextChapter = C.CHAPTERS[C.CHAPTERS.indexOf(chapter) + 1];
  $('nextDestination').textContent = nextChapter
    ? `Complete ${chapter.title} to unlock ${nextChapter.title}.`
    : 'Your last destination. Collect the final stamp, then revisit your favourite trips for three stars.';
  showDestination($('destinationArt'), chapter);
  showDestination($('tripScene'), chapter);
  const today = dailyDeparture(new Date());
  const record = completed[today.id];
  $('dailyDate').textContent = new Intl.DateTimeFormat('en-SG', { day: 'numeric', month: 'short', timeZone: 'Asia/Singapore' }).format(new Date());
  $('dailyStatus').textContent = record ? 'Today’s stamp collected' : 'A fresh bag for everyone';
}

function message(text) {
  $('status').textContent = text;
}

function stopCoach() {
  cancelAnimationFrame(coachFrame);
  coachFrame = null;
  coach = null;
}

function dismissCoach() {
  if (coach) coachDismissed = true;
  stopCoach();
}

function startCoach(step = openingStep(game, selected)) {
  stopCoach();
  if (!step?.solution) return;
  coach = { piece: step.piece, solution: step.solution, began: performance.now() };
  if (!reducedMotion && !$('playView').hidden) {
    const animate = () => {
      draw();
      coachFrame = requestAnimationFrame(animate);
    };
    coachFrame = requestAnimationFrame(animate);
  }
}

function loadPuzzle(index = level, nextMode = 'campaign', date) {
  cancelAnimationFrame(frame);
  cancelAnimationFrame(paintFrame);
  clearPointer();
  stopCoach();
  if ($('win').open) $('win').close();
  $('resultExtras').open = false;
  $('moreTools').open = false;
  level = index;
  mode = nextMode;
  let puzzle;
  if (mode === 'daily3') puzzle = dailyDeparture(date ?? new Date());
  else if (mode === 'daily2') puzzle = C.dailyTrip(date ?? new Date());
  else if (mode === 'daily') puzzle = E.dailyPuzzle(date ?? new Date());
  else puzzle = currentLevels()[level];
  game = E.createGame(puzzle);
  openingBag = mode === 'campaign' && level === 0 && !completed[puzzle.id];
  $('playView').classList.toggle('opening-bag', openingBag);
  const trayRows = puzzle.pieces.length > 4 ? 2 : 1;
  canvas.parentElement.style.minHeight = Math.max(320, puzzle.rows * 40 + 76 + trayRows * 120) + 'px';
  dailyDate = isDaily() ? game.puzzle.id.replace(/^daily[23]?-/, '') : undefined;
  if (mode === 'campaign') campaignLevel = level;
  if (mode === 'legacy') legacyLevel = level;
  theme = chapterFor(game.puzzle).id;
  setTheme(theme);
  document.querySelector('.game').classList.toggle('dense', game.puzzle.pieces.length > 4);
  selected = null;
  aim = null;
  closing = 0;
  lastPlaced = null;
  postcard = null;
  firstJourneyResult = false;
  started = performance.now();
  $('trip').textContent = game.puzzle.title;
  $('story').textContent = game.puzzle.story ?? 'A little trip down memory lane. Your original packing puzzle.';
  $('tripNumber').textContent = isDaily() ? 'DAILY DEPARTURE' : mode === 'legacy' ? `ORIGINAL BAG ${level + 1}` : `TRIP ${String(level + 1).padStart(2, '0')}`;
  $('tripTag').textContent = chapterFor(game.puzzle).place;
  message(coach
    ? 'Drag the camera to the outlined space, or tap the camera and then the space.'
    : mode === 'campaign' && level === 1 ? 'A tall bottle. A shallow case. Give it a turn.'
    : 'Start with the big things. The little spaces come later.');
  refresh();
  persist();
  if (!initializing) syncPuzzleUrl();
}

function refresh() {
  const packed = Object.keys(game.placements).length;
  const complete = E.isComplete(game);
  $('count').textContent = `${packed} / ${game.puzzle.pieces.length} packed`;
  $('packedSummary').textContent = `${packed} / ${game.puzzle.pieces.length} packed`;
  $('moves').textContent = game.moves + (game.moves === 1 ? ' move' : ' moves');
  $('ratingPreview').textContent = complete ? 'Ready to go' : 'Take your time';
  updateGuidance();
  const zip = $('close');
  zip.firstElementChild.textContent = complete ? 'Zip it up' : 'Pack your bag';
  zip.classList.toggle('ready', complete && !closing);
  zip.disabled = !complete || closing > 0;
  zip.hidden = openingBag && !complete;
  $('undo').disabled = game.history.length === 0 || closing > 0;
  $('rotate').disabled = !selected || closing > 0;
  $('unpack').disabled = !selected || !game.placements[selected.id] || closing > 0;
  $('hint').disabled = complete || closing > 0;
  $('reset').disabled = (packed === 0 && game.moves === 0 && game.hints === 0) || closing > 0;
  const zipping = closing > 0 && closing < 1;
  $('levels').disabled = zipping;
  $('daily').disabled = zipping;
  $('help').disabled = zipping;
  const items = $('itemButtons');
  items.replaceChildren();
  for (const piece of game.puzzle.pieces) {
    const button = document.createElement('button');
    button.type = 'button';
    if (openingBag) button.disabled = !coach || piece.id !== coach.piece.id;
    button.textContent = piece.name + (game.placements[piece.id] ? ', packed' : '');
    const shape = E.cellsFor(piece, selected?.id === piece.id ? selected.rotation : 0);
    button.setAttribute('aria-label', piece.name + '. Occupies relative column and row cells '
      + shape.map(([x, y]) => `${x + 1},${y + 1}`).join('; ')
      + (game.placements[piece.id] ? '. Packed.' : '. Unpacked.'));
    button.setAttribute('aria-pressed', String(selected?.id === piece.id));
    button.addEventListener('click', () => {
      select(piece.id);
      canvas.focus({ preventScroll: true });
    });
    items.append(button);
  }
  describeBoard();
  updatePassport();
  resize();
  persist();
}

function updateGuidance() {
  $('lessonGoal').hidden = !openingBag;
  $('lessonReset').hidden = true;
  if (openingBag) {
    const step = openingStep(game, selected);
    startCoach(step);
    $('packingGuide').hidden = false;
    $('guideStep').textContent = `${step.packed} / ${step.total} packed`;
    $('guideTitle').textContent = step.title;
    $('guideBody').textContent = step.body;
    $('lessonReset').hidden = step.phase !== 'reset';
    message(step.title + ' ' + step.body);
    return;
  }
  stopCoach();
  const guidance = contextGuidance(game, selected, completed);
  $('packingGuide').hidden = !guidance;
  if (guidance) {
    $('guideStep').textContent = `${guidance.step} / ${guidance.total}`;
    $('guideTitle').textContent = guidance.title;
    $('guideBody').textContent = guidance.body;
  }
}

function describeBoard() {
  const table = $('boardAccess');
  table.replaceChildren();
  const caption = table.createCaption();
  caption.textContent = `${game.puzzle.cols} columns by ${game.puzzle.rows} rows. ${game.puzzle.title}.`;
  const contents = new Map(game.puzzle.blocked.map(([x, y]) => [`${x},${y}`, 'Wheel pocket']));
  for (const piece of game.puzzle.pieces) {
    const placement = game.placements[piece.id];
    if (!placement) continue;
    for (const [x, y] of E.cellsFor(piece, placement.rotation)) {
      contents.set(`${x + placement.x},${y + placement.y}`, piece.name);
    }
  }
  for (let y = 0; y < game.puzzle.rows; y++) {
    const row = table.insertRow();
    for (let x = 0; x < game.puzzle.cols; x++) {
      row.insertCell().textContent = `Column ${x + 1}, row ${y + 1}. ${contents.get(`${x},${y}`) ?? 'Empty'}.`;
    }
  }
}

function describeAim() {
  if (!selected || !aim) return;
  const piece = game.puzzle.pieces.find(item => item.id === selected.id);
  const valid = E.canPlace(game, selected.id, aim.x, aim.y, selected.rotation);
  message(`${piece.name}, column ${aim.x + 1}, row ${aim.y + 1}, ${selected.rotation * 90} degrees. ${valid ? 'Fits here. Enter to pack.' : placementFeedback(game, selected.id, selected.rotation, aim)}`);
}

function resize() {
  const { width, height } = canvas.getBoundingClientRect();
  if (width <= 0 || height <= 0) return;
  const dpr = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const { cols, rows, pieces } = game.puzzle;
  const trayRows = pieces.length > 4 ? 2 : 1;
  const trayReserve = trayRows === 1 ? 130 : 108;
  const cell = Math.max(32, Math.floor(Math.min(86, (width - 44) / cols, (height - 68 - trayRows * trayReserve) / rows)));
  const boardWidth = cols * cell;
  const boardHeight = rows * cell;
  const board = { x: (width - boardWidth) / 2, y: 40, cell, width: boardWidth, height: boardHeight };
  const trayTop = board.y + boardHeight + 56;
  const trayColumns = Math.min(4, pieces.length);
  const slotWidth = width / trayColumns;
  const availableHeight = height - trayTop;
  const slotHeight = Math.min(125, availableHeight / trayRows);
  const trayOffset = Math.max(0, (availableHeight - slotHeight * trayRows) / 2);
  const slots = pieces.map((piece, index) => {
    const rotation = selected?.id === piece.id ? selected.rotation : 0;
    const size = dimensions(piece, rotation);
    const scale = Math.min(cell * .72, (slotWidth - 18) / size.cols, (slotHeight - 25) / size.rows);
    return {
      id: piece.id, cell: scale, rotation, width: slotWidth,
      w: size.cols * scale, h: size.rows * scale,
      x: (index % trayColumns) * slotWidth + (slotWidth - size.cols * scale) / 2,
      y: trayTop + trayOffset + Math.floor(index / trayColumns) * slotHeight
        + (slotHeight - 28 - size.rows * scale) / 2,
      labelX: (index % trayColumns + .5) * slotWidth,
      labelY: trayTop + trayOffset + (Math.floor(index / trayColumns) + 1) * slotHeight - 6,
    };
  });
  layout = { width, height, board, trayTop, slots };
  if (pointer?.moved && pointer.id) updateDrag(position(pointer));
  else draw();
}

function draw() {
  if (!layout || $('playView').hidden) return;
  const { width, height, board, slots, trayTop } = layout;
  ctx.clearRect(0, 0, width, height);
  drawSuitcase(ctx, board, game.puzzle, { theme });
  for (const piece of game.puzzle.pieces) {
    const placement = game.placements[piece.id];
    if (placement && !(pointer?.moved && pointer.id === piece.id)) {
      drawPiece(ctx, piece, placement.rotation, board.x + placement.x * board.cell,
        board.y + placement.y * board.cell, board.cell, { selected: selected?.id === piece.id, surface: 'bag' });
    }
  }
  ctx.fillStyle = '#8d9b8b';
  ctx.font = '600 10px "DM Sans", system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(E.isComplete(game) ? 'READY FOR A LITTLE ADVENTURE' : 'YOUR PACKING LIST', width / 2, trayTop - 15);
  for (const slot of slots) {
    ctx.save();
    const piece = game.puzzle.pieces.find(item => item.id === slot.id);
    if (openingBag && coach && piece.id !== coach.piece.id && !game.placements[piece.id]) ctx.globalAlpha = .28;
    const packed = Boolean(game.placements[slot.id]);
    if (!packed) {
      if (!(pointer?.moved && pointer.id === piece.id)) {
        drawPiece(ctx, piece, slot.rotation, slot.x, slot.y, slot.cell, { selected: selected?.id === piece.id, surface: 'tray' });
      }
      ctx.fillStyle = INK;
    } else {
      ctx.fillStyle = '#9bab9b';
      ctx.beginPath();
      ctx.arc(slot.labelX, slot.y + slot.cell * .7, 9, 0, Math.PI * 2);
      ctx.strokeStyle = '#b3c5b1';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = '14px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('✓', slot.labelX, slot.y + slot.cell * .7 + 5);
    }
    if (selected?.id === piece.id) ctx.fillStyle = '#174b49';
    ctx.font = selected?.id === piece.id ? '700 14px "DM Sans", system-ui' : '500 13px "DM Sans", system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(piece.name, slot.labelX, slot.labelY, slot.width - 7);
    ctx.restore();
  }
  if (coach) {
    const slot = slots.find(item => item.id === coach.piece.id);
    const phase = reducedMotion ? .5 : (performance.now() - coach.began) / 1800 % 1;
    drawCoach(ctx, board, coach.piece, coach.solution, slot, phase, selected?.id === coach.piece.id);
  }
  let conflicts = [];
  if (selected && aim && !closing && !openingBag) {
    const piece = game.puzzle.pieces.find(item => item.id === selected.id);
    conflicts = conflictingCells(piece, selected.rotation, aim);
    drawPiece(ctx, piece, selected.rotation, board.x + aim.x * board.cell,
      board.y + aim.y * board.cell, board.cell,
      { alpha: pointer?.moved ? .6 : .8, shadow: false, ghost: true, surface: 'bag' });
  }
  if (pointer?.moved && pointer.id && selected) {
    const piece = game.puzzle.pieces.find(item => item.id === selected.id);
    drawPiece(ctx, piece, selected.rotation, pointer.heldX,
      pointer.heldY, board.cell, { lifted: true, surface: 'tray' });
  }
  if (conflicts.length) drawConflicts(ctx, board, conflicts);
  if (lastPlaced && !reducedMotion && !closing) {
    const elapsed = (performance.now() - lastPlaced.at) / 330;
    const placement = game.placements[lastPlaced.id];
    if (elapsed < 1 && placement) {
      const piece = game.puzzle.pieces.find(item => item.id === lastPlaced.id);
      const size = dimensions(piece, placement.rotation);
      const cx = board.x + (placement.x + size.cols / 2) * board.cell;
      const cy = board.y + (placement.y + size.rows / 2) * board.cell;
      ctx.save();
      ctx.globalAlpha = 1 - elapsed;
      ctx.strokeStyle = '#e4b65b';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3;
        const distance = board.cell * (.6 + elapsed * .7);
        const x = cx + Math.cos(angle) * distance;
        const y = cy + Math.sin(angle) * distance;
        ctx.beginPath();
        ctx.moveTo(x - 3, y);
        ctx.lineTo(x + 3, y);
        ctx.moveTo(x, y - 3);
        ctx.lineTo(x, y + 3);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  drawLid(ctx, board, closing, { theme });
  if (closing > .35 && !reducedMotion) {
    const burst = (closing - .35) / .65;
    const colors = ['#ed7868', '#e6b94c', '#63ada7', '#ab96d6'];
    for (let i = 0; i < 28; i++) {
      const angle = i * 2.4;
      const radius = burst * (70 + i % 6 * 17);
      ctx.save();
      ctx.translate(width / 2 + Math.cos(angle) * radius,
        board.y + board.height / 2 + Math.sin(angle) * radius + burst * burst * 45);
      ctx.rotate(angle + burst * 3);
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = 1 - burst * .35;
      ctx.fillRect(-3, -5, 6, 10);
      ctx.restore();
    }
  }
}

function select(id, fromPointer = false) {
  clearPointer();
  if (openingBag) {
    const step = openingStep(game, selected);
    if (!step?.piece || id !== step.piece.id) {
      message(step.title);
      return false;
    }
    selected = { id, rotation: step.solution.rotation };
    aim = { x: step.solution.x, y: step.solution.y };
    sound('pick');
    refresh();
    return true;
  }
  const example = fromPointer && coach?.piece.id === id ? coach.solution : null;
  dismissCoach();
  const placement = game.placements[id];
  const rotation = selected?.id === id ? selected.rotation : placement?.rotation ?? 0;
  selected = { id, rotation };
  sound('pick');
  aim = example ? { x: example.x, y: example.y } : null;
  const piece = game.puzzle.pieces.find(item => item.id === id);
  message(`${piece.name} selected. Choose a space, or rotate it for a different fit.`);
  refresh();
  return true;
}

function position(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

function boardPoint(point) {
  const { board } = layout;
  const x = Math.floor((point.x - board.x) / board.cell);
  const y = Math.floor((point.y - board.y) / board.cell);
  return x >= 0 && y >= 0 && x < game.puzzle.cols && y < game.puzzle.rows ? { x, y } : null;
}

function stopDragScroll() {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = null;
}

function clearPointer() {
  const id = pointer?.pointerId;
  pointer = null;
  stopDragScroll();
  if (id !== undefined && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
}

function startPointer(event, options) {
  pointer = {
    pointerId: event.pointerId,
    startX: event.clientX, startY: event.clientY,
    clientX: event.clientX, clientY: event.clientY,
    moved: false,
    ...options,
  };
  canvas.setPointerCapture(event.pointerId);
}

function conflictingCells(piece, rotation, target) {
  const { cols, rows, blocked, pieces } = game.puzzle;
  const occupied = new Set(blocked.map(([x, y]) => `${x},${y}`));
  for (const other of pieces) {
    const placement = game.placements[other.id];
    if (!placement || other.id === piece.id) continue;
    for (const [x, y] of E.cellsFor(other, placement.rotation)) {
      occupied.add(`${placement.x + x},${placement.y + y}`);
    }
  }
  return E.cellsFor(piece, rotation)
    .map(([x, y]) => [target.x + x, target.y + y])
    .filter(([x, y]) => x < 0 || y < 0 || x >= cols || y >= rows || occupied.has(`${x},${y}`));
}

function closestAim(naturalX, naturalY) {
  const rounded = { x: Math.round(naturalX), y: Math.round(naturalY) };
  const { id, rotation } = selected;
  if (E.canPlace(game, id, rounded.x, rounded.y, rotation)) return rounded;
  let closest = rounded;
  let distance = Infinity;
  for (let y = Math.floor(naturalY); y <= Math.ceil(naturalY); y++) {
    for (let x = Math.floor(naturalX); x <= Math.ceil(naturalX); x++) {
      const gap = Math.hypot(naturalX - x, naturalY - y);
      if (gap <= snapRadius && gap < distance && E.canPlace(game, id, x, y, rotation)) {
        closest = { x, y };
        distance = gap;
      }
    }
  }
  return closest;
}

function overTray({ x, y }) {
  return x >= 0 && x <= layout.width && y >= layout.trayTop - 18 && y <= layout.height;
}

function updateDrag(point) {
  const { board } = layout;
  const piece = game.puzzle.pieces.find(item => item.id === pointer.id);
  const shape = dimensions(piece, selected.rotation);
  const width = shape.cols * board.cell;
  const height = shape.rows * board.cell;
  pointer.heldX = point.x - pointer.gripX * width;
  pointer.heldY = point.y - pointer.gripY * height - pointer.lift;
  const x = (pointer.heldX - board.x) / board.cell;
  const y = (pointer.heldY - board.y) / board.cell;
  const nearBoard = x + shape.cols >= -.5 && y + shape.rows >= -.5 &&
    x <= game.puzzle.cols + .5 && y <= game.puzzle.rows + .5;
  aim = nearBoard && !overTray(point) ? closestAim(x, y) : null;
  draw();
}

function autoScrollDrag() {
  if (!pointer?.moved || !pointer.id) {
    stopDragScroll();
    return;
  }
  const edge = 64;
  let amount = 0;
  if (pointer.clientY < edge) amount = -8;
  else if (pointer.clientY > innerHeight - edge) amount = 8;
  if (amount) {
    window.scrollBy(0, amount);
    updateDrag(position(pointer));
  }
  scrollFrame = requestAnimationFrame(autoScrollDrag);
}

function hitItem(point) {
  const grid = boardPoint(point);
  if (grid) {
    for (const piece of [...game.puzzle.pieces].reverse()) {
      const placement = game.placements[piece.id];
      if (placement && E.cellsFor(piece, placement.rotation).some(([x, y]) =>
        x + placement.x === grid.x && y + placement.y === grid.y)) return piece.id;
    }
  }
  for (const slot of layout.slots) {
    if (game.placements[slot.id]) continue;
    if (point.x >= slot.x - 6 && point.x <= slot.x + slot.w + 6 &&
        point.y >= slot.y - 5 && point.y <= slot.y + slot.h + 14) return slot.id;
  }
  return null;
}

function placeSelected(target) {
  if (!selected || !target) return false;
  if (openingBag && coach && (selected.id !== coach.piece.id || target.x !== coach.solution.x || target.y !== coach.solution.y || selected.rotation !== coach.solution.rotation)) {
    aim = { x: coach.solution.x, y: coach.solution.y };
    message('Tap the green space. We’ll try packing freely after this bag.');
    $('guideBody').textContent = 'Use the green space for this first bag.';
    draw();
    return false;
  }
  const { id, rotation } = selected;
  if (!E.place(game, id, target.x, target.y, rotation)) {
    sound('wrong');
    message(placementFeedback(game, id, rotation, target));
    draw();
    return false;
  }
  clearPointer();
  lastPlaced = { id, at: performance.now() };
  selected = null;
  aim = null;
  sound('place');
  message(E.isComplete(game) ? 'Everything fits. Zip up to collect your stamp.' : 'Nice fit. What goes in next?');
  refresh();
  if (!reducedMotion) {
    cancelAnimationFrame(paintFrame);
    const animate = () => {
      draw();
      if (lastPlaced && performance.now() - lastPlaced.at < 350) paintFrame = requestAnimationFrame(animate);
    };
    paintFrame = requestAnimationFrame(animate);
  }
  return true;
}

canvas.addEventListener('pointerdown', event => {
  if (closing || pointer || event.button !== 0 || !event.isPrimary) return;
  const point = position(event);
  const id = hitItem(point);
  const grid = boardPoint(point);
  const selectedPiece = selected && game.puzzle.pieces.find(piece => piece.id === selected.id);
  if (selectedPiece && aim && grid && E.canPlace(game, selected.id, aim.x, aim.y, selected.rotation) &&
      E.cellsFor(selectedPiece, selected.rotation).some(([x, y]) => x + aim.x === grid.x && y + aim.y === grid.y)) {
    startPointer(event, { target: aim });
    return;
  }
  if (selected && grid && id !== selected.id &&
      E.canPlace(game, selected.id, grid.x, grid.y, selected.rotation)) {
    startPointer(event, { target: grid });
    return;
  }
  const existing = id ? game.placements[id] : null;
  if (id && selected?.id === id && existing && selected.rotation !== existing.rotation && aim) {
    startPointer(event, { target: aim });
    return;
  }
  if (!id) {
    if (selected && grid) startPointer(event, { target: grid });
    else if (document.documentElement.scrollHeight > innerHeight) startPointer(event, { panning: true });
    return;
  }
  const slot = layout.slots.find(item => item.id === id);
  if (!select(id, true)) return;
  const piece = game.puzzle.pieces.find(item => item.id === id);
  const placement = game.placements[id];
  const { board } = layout;
  const shape = dimensions(piece, placement?.rotation ?? slot.rotation);
  const grip = value => Math.max(0, Math.min(1, value));
  const x = placement ? board.x + placement.x * board.cell : slot.x;
  const y = placement ? board.y + placement.y * board.cell : slot.y;
  const scale = placement ? board.cell : slot.cell;
  startPointer(event, {
    id,
    gripX: grip((point.x - x) / (shape.cols * scale)),
    gripY: grip((point.y - y) / (shape.rows * scale)),
    lift: event.pointerType === 'touch' ? touchLift : 0,
  });
});

canvas.addEventListener('pointermove', event => {
  if (!pointer || pointer.pointerId !== event.pointerId) return;
  pointer.moved ||= Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY) > 7;
  if (pointer.panning || (pointer.target && pointer.moved)) {
    window.scrollBy(0, pointer.clientY - event.clientY);
    pointer.clientY = event.clientY;
    return;
  }
  pointer.clientX = event.clientX;
  pointer.clientY = event.clientY;
  if (pointer.moved && pointer.id) {
    updateDrag(position(event));
    if (scrollFrame === null) scrollFrame = requestAnimationFrame(autoScrollDrag);
  }
});

canvas.addEventListener('pointerup', event => {
  if (!pointer || pointer.pointerId !== event.pointerId) return;
  const { id, moved, target } = pointer;
  const point = position(event);
  if (moved && id) updateDrag(point);
  clearPointer();
  if (target && !moved) {
    aim = target;
    placeSelected(target);
  } else if (id && moved) {
    if (aim) {
      const previous = game.placements[id];
      if (previous && previous.x === aim.x && previous.y === aim.y && previous.rotation === selected.rotation) aim = null;
      else placeSelected(aim);
    } else if (overTray(point) && E.remove(game, id)) {
      selected = null;
      message('Back in the pile. Try a new arrangement.');
      refresh();
    }
  }
  draw();
});

function cancelPointer(event) {
  if (!pointer || pointer.pointerId !== event.pointerId) return;
  if (pointer.id && pointer.moved) aim = null;
  clearPointer();
  draw();
}

canvas.addEventListener('pointercancel', cancelPointer);
canvas.addEventListener('lostpointercapture', cancelPointer);

function rotate() {
  if (!selected || closing || openingBag) return;
  selected.rotation = (selected.rotation + 1) % 4;
  const placement = game.placements[selected.id];
  if (placement && !aim) aim = { x: placement.x, y: placement.y };
  sound('rotate');
  message('Turned. Find its little corner.');
  describeAim();
  updateGuidance();
  resize();
}

canvas.addEventListener('keydown', event => {
  if (closing) return;
  if (event.key.toLowerCase() === 'r') { event.preventDefault(); rotate(); return; }
  if (event.key === 'Escape') {
    clearPointer();
    selected = null;
    aim = null;
    refresh();
    return;
  }
  if (!selected) return;
  if (event.key === 'Backspace' || event.key === 'Delete') {
    event.preventDefault();
    clearPointer();
    E.remove(game, selected.id);
    selected = null;
    aim = null;
    refresh();
    return;
  }
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
    event.preventDefault();
    aim ??= { x: 0, y: 0 };
    const movement = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    aim.x = Math.max(0, Math.min(game.puzzle.cols - 1, aim.x + movement[0]));
    aim.y = Math.max(0, Math.min(game.puzzle.rows - 1, aim.y + movement[1]));
    describeAim();
    draw();
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    aim ??= { x: 0, y: 0 };
    placeSelected(aim);
  }
});

$('rotate').addEventListener('click', rotate);
$('unpack').addEventListener('click', () => {
  if (!selected || !E.remove(game, selected.id)) return;
  clearPointer();
  selected = null;
  aim = null;
  sound('pick');
  message('A little more room to try something new.');
  refresh();
});
$('undo').addEventListener('click', () => {
  clearPointer();
  E.undo(game);
  selected = null;
  aim = null;
  message('A little room to rethink.');
  refresh();
});
$('reset').addEventListener('click', () => {
  clearPointer();
  E.reset(game);
  selected = null;
  aim = null;
  message('Fresh start. Try the biggest thing first.');
  refresh();
});
$('lessonReset').addEventListener('click', () => {
  E.reset(game);
  selected = null;
  aim = null;
  clearPointer();
  refresh();
});
$('hint').addEventListener('click', () => {
  const next = E.hint(game);
  if (!next) {
    message('I couldn’t find the next fit. Try moving a packed item, or Undo to explore another arrangement.');
    return;
  }
  clearPointer();
  dismissCoach();
  selected = { id: next.id, rotation: next.rotation };
  aim = { x: next.x, y: next.y };
  const piece = game.puzzle.pieces.find(item => item.id === next.id);
  message(`Try ${piece.name.toLowerCase()} in the highlighted space. Tap it to pack.`);
  sound('hint');
  refresh();
  canvas.focus({ preventScroll: true });
});

function recordCompletion() {
  const key = game.puzzle.id;
  const seconds = Math.max(1, Math.round((performance.now() - started) / 1000));
  const old = completed[key];
  const stars = starsFor();
  if (!old || stars > (old.stars ?? 0) || (stars === old.stars && game.moves < old.moves)) {
    completed[key] = { moves: game.moves, hints: game.hints, seconds, stars };
  }
  persist();
  return stars;
}

function celebrate() {
  const stars = recordCompletion();
  const chapter = chapterFor(game.puzzle);
  const chapterTrips = C.TRIPS.filter(puzzle => puzzle.chapter === chapter.id);
  const chapterDone = mode === 'campaign' && chapterTrips.every(puzzle => completed[puzzle.id]);
  const celebration = completionMessage(game.puzzle, {
    firstCompletion: firstJourneyResult, chapterComplete: chapterDone,
    allComplete: mode === 'campaign' && C.TRIPS.every(puzzle => completed[puzzle.id]),
    isDaily: isDaily(), stars,
  });
  $('winTitle').textContent = celebration.title;
  $('winDetail').textContent = `${game.puzzle.pieces.length} essentials. ${game.moves} moves. ${game.hints ? game.hints + ' helping hand' + (game.hints === 1 ? '.' : 's.') : 'All you.'}`;
  $('winStars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('winStars').setAttribute('aria-label', stars + ' out of 3 stars');
  $('winLocation').textContent = mode === 'legacy' ? 'Original bags' : chapter.title;
  showDestination($('winScene'), chapter);
  const nextTrip = isDaily() ? C.TRIPS[campaignLevel] : currentLevels()[level + 1];
  $('winNextDestination').textContent = nextTrip
    ? mode === 'legacy' ? nextTrip.title : `${nextTrip.title} · ${chapterFor(nextTrip).title}`
    : 'Your passport';
  $('winStamp').textContent = chapter.stamp + '\n' + (isDaily() ? 'DAILY' : 'PACKED');
  $('winReward').textContent = celebration.body;
  $('winMastery').textContent = celebration.mastery;
  if (mode === 'campaign' && C.TRIPS.every(puzzle => completed[puzzle.id])) {
    $('winReward').textContent = 'All thirty trips packed. Go back for those perfect three-star fits.';
  } else if (mode === 'campaign' && level === C.TRIPS.length - 1) {
    $('winReward').textContent = 'Passport stamped. More trips await in your passport.';
  }
  $('next').textContent = firstJourneyResult ? 'See your journey' : isDaily() ? 'Back to your journey'
    : level === currentLevels().length - 1 ? 'Open your passport' : 'Next bag';
  $('shareStatus').textContent = '';
  sound('win');
  $('win').showModal();
  updatePassport();
}

$('close').addEventListener('click', () => {
  if (closing || !E.isComplete(game)) return;
  firstJourneyResult = mode === 'campaign' && level === 0 && Object.keys(completed).length === 0;
  const stars = recordCompletion();
  clearPointer();
  selected = null;
  aim = null;
  cancelAnimationFrame(paintFrame);
  paintFrame = null;
  lastPlaced = null;
  const result = { image: null };
  postcard = result;
  $('savePostcard').disabled = true;
  $('savePostcard').textContent = 'Preparing postcard…';
  {
    draw();
    createPostcard({
      puzzle: game.puzzle, placements: game.placements, chapter: chapterFor(game.puzzle), title: game.puzzle.title,
      stars, moves: game.moves, url: challengeUrl(),
    }).then(image => {
      if (postcard !== result) return;
      result.image = image;
      $('savePostcard').disabled = false;
      $('savePostcard').textContent = 'Save postcard';
    }).catch(() => {
      if (postcard === result) $('savePostcard').textContent = 'Postcard image unavailable';
    });
  }
  closing = .001;
  Feel.unlock();
  sound('close');
  refresh();
  const began = performance.now();
  const duration = reducedMotion ? 1 : 1200;
  const animate = now => {
    closing = Math.min(1, (now - began) / duration);
    draw();
    if (closing < 1) frame = requestAnimationFrame(animate);
    else celebrate();
  };
  frame = requestAnimationFrame(animate);
});

$('next').addEventListener('click', () => {
  if (isDaily() || firstJourneyResult) {
    showHome();
  } else if (level === currentLevels().length - 1) {
    $('win').close();
    closing = 0;
    refresh();
    openPassport(mode === 'legacy' ? 'legacy' : 'campaign');
  } else {
    loadPuzzle(level + 1, mode);
  }
});
$('again').addEventListener('click', () => loadPuzzle(level, mode, dailyDate));
$('daily').addEventListener('click', () => openDaily());

function openPassport(nextMode = 'campaign') {
  pickerMode = nextMode;
  const grid = $('levelGrid');
  grid.replaceChildren();
  const levels = pickerMode === 'legacy' ? E.LEVELS : C.TRIPS;
  const next = C.nextTripIndex(completed);
  const unlocked = next < 0 ? C.TRIPS.length - 1 : next;
  const groups = pickerMode === 'legacy' ? [{ id: 'legacy', title: 'The original twelve' }] : C.CHAPTERS;
  for (const chapter of groups) {
    const heading = document.createElement('h3');
    heading.className = 'chapter-heading';
    heading.textContent = chapter.title;
    const section = document.createElement('div');
    section.className = 'trip-grid';
    let lockedCount = 0;
    levels.forEach((puzzle, index) => {
      if (pickerMode !== 'legacy' && puzzle.chapter !== chapter.id) return;
      const record = completed[puzzle.id];
      const locked = pickerMode !== 'legacy' && index > unlocked && !record;
      if (locked) lockedCount++;
      const button = document.createElement('button');
      button.type = 'button';
      const number = document.createElement('b');
      number.textContent = String(index + 1).padStart(2, '0');
      const label = document.createElement('small');
      label.textContent = puzzle.title;
      const stars = document.createElement('span');
      const score = record ? record.stars ?? 1 : 0;
      stars.textContent = locked ? '🔒' : '★'.repeat(score) + '☆'.repeat(3 - score);
      stars.setAttribute('aria-hidden', 'true');
      button.append(number, label, stars);
      button.disabled = locked;
      button.classList.toggle('complete', Boolean(record));
      button.classList.toggle('current', !record && !locked);
      button.classList.toggle('locked', locked);
      button.setAttribute('aria-label', `Trip ${index + 1}, ${puzzle.title}. ${locked ? 'Locked' : score + ' stars'}`);
      button.addEventListener('click', () => {
        $('levelPicker').close();
        showPlay();
        loadPuzzle(index, pickerMode === 'legacy' ? 'legacy' : 'campaign');
      });
      section.append(button);
    });
    grid.append(heading);
    if (pickerMode !== 'legacy') {
      const panorama = document.createElement('img');
      panorama.className = 'chapter-panorama';
      panorama.loading = 'lazy';
      panorama.decoding = 'async';
      showDestination(panorama, chapter);
      grid.append(panorama);
    }
    if (lockedCount) {
      const note = document.createElement('p');
      note.className = 'chapter-unlock';
      note.textContent = 'Pack the earlier trips to unlock more departures.';
      grid.append(note);
    }
    grid.append(section);
  }
  const done = levels.filter(puzzle => completed[puzzle.id]).length;
  $('passportSummary').textContent = `${done} of ${levels.length} trips stamped.`;
  $('classicTrips').textContent = pickerMode === 'legacy' ? 'Back to the new journey' : 'Original bags & saved records';
  if (!$('levelPicker').open) $('levelPicker').showModal();
}

$('levels').addEventListener('click', () => openPassport());
$('classicTrips').addEventListener('click', () => openPassport(pickerMode === 'legacy' ? 'campaign' : 'legacy'));
$('pickerClose').addEventListener('click', () => $('levelPicker').close());
const learn = createLearn();
$('help').addEventListener('click', () => learn.open());
$('sound').addEventListener('click', () => {
  muted = !muted;
  updateSound();
  persist();
  if (!muted) sound('place');
});

function updateSound() {
  Feel.setMuted(muted);
  for (const id of ['sound', 'navSound']) {
    $(id).textContent = muted ? 'Sound off' : 'Sound on';
    $(id).setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
  }
}

function challengeUrl() {
  const url = new URL(location.href);
  const params = isDaily() ? { daily: game.puzzle.id }
    : mode === 'legacy' ? { bag: String(level + 1) } : { trip: String(level + 1) };
  url.search = new URLSearchParams(params).toString();
  url.hash = '';
  return url.href;
}

$('share').addEventListener('click', async () => {
  const result = postcard;
  const isCurrentResult = () => postcard === result && $('win').open;
  const url = challengeUrl();
  const text = `Will It Fit? ${'★'.repeat(starsFor())}\n${game.puzzle.title}\n${game.puzzle.pieces.length} essentials, ${game.moves} moves${game.hints ? '' : ', no hints'}. Can you make it fit?`;
  const payload = { title: 'Will It Fit?', text, url };
  $('shareStatus').textContent = '';
  if (result?.image && navigator.share && navigator.canShare) {
    try {
      const files = [new File([result.image], 'will-it-fit-postcard.png', { type: 'image/png' })];
      if (navigator.canShare({ files })) {
        await navigator.share({ ...payload, files });
        return;
      }
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  if (navigator.share && isCurrentResult()) {
    try {
      await navigator.share(payload);
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  if (!isCurrentResult()) return;
  try {
    await navigator.clipboard.writeText(text + '\n' + url);
    if (isCurrentResult()) $('shareStatus').textContent = 'Challenge copied with the trip link.';
  } catch {
    if (isCurrentResult()) $('shareStatus').textContent = 'Copy this page’s address to share the trip.';
  }
});

$('savePostcard').addEventListener('click', () => {
  if (!postcard?.image || !$('win').open) return;
  const url = URL.createObjectURL(postcard.image);
  const link = document.createElement('a');
  link.href = url;
  link.download = `will-it-fit-${game.puzzle.id}.png`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
});

$('challengeFriend').addEventListener('click', async () => {
  const result = postcard;
  const current = () => postcard === result && $('win').open;
  if (!result || !current()) return;
  const url = challengeUrl();
  const text = `I packed ${game.puzzle.title} in ${game.moves} moves. Can you make it fit? Same suitcase, your own way.`;
  $('shareStatus').textContent = '';
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Will It Fit? · A little challenge', text, url });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  if (!current()) return;
  try {
    await navigator.clipboard.writeText(text + '\n' + url);
    if (current()) $('shareStatus').textContent = 'Challenge copied. Your friend gets the same suitcase, with no packing spoilers.';
  } catch {
    if (current()) $('shareStatus').textContent = `Share this challenge link: ${url}`;
  }
});

function showHome() {
  if (closing > 0 && closing < 1) return;
  preserveLinkedBag = false;
  clearPointer();
  stopCoach();
  if (closing) loadPuzzle(nextUnfinishedTrip());
  persist();
  journey.view('home');
  const url = new URL(location.href);
  for (const key of ['trip', 'bag', 'daily']) url.searchParams.delete(key);
  history.replaceState(null, '', url);
  window.scrollTo({ top: 0, behavior: 'instant' });
  $('homeTitle').setAttribute('tabindex', '-1');
  $('homeTitle').focus({ preventScroll: true });
}

function showPlay() {
  journey.view('play');
  if (openingBag) refresh();
  syncPuzzleUrl();
  resize();
  window.scrollTo({ top: 0, behavior: 'instant' });
  const heading = openingBag ? $('lessonGoal') : $('trip');
  heading.setAttribute('tabindex', '-1');
  heading.focus({ preventScroll: true });
}

function openDaily(date) {
  const day = singaporeDay(typeof date === 'string' ? date : new Date());
  $('dailyPicker').close();
  showPlay();
  if (mode === 'daily3' && dailyDate === day && !closing) {
    message('Your daily bag is just where you left it.');
    return;
  }
  loadPuzzle(campaignLevel, 'daily3', day);
}

function applyProgress(progress) {
  const keepLinkedBag = preserveLinkedBag && sync.currentScope() === linkedScope;
  const linkedActive = keepLinkedBag ? snapshot().active : null;
  applyingSave = true;
  saved = progress;
  for (const id of Object.keys(completed)) delete completed[id];
  Object.assign(completed, progress.completed);
  campaignLevel = progress.trip;
  legacyLevel = progress.level;
  muted = progress.muted;
  coachDismissed = progress.coachDismissed;
  updateSound();
  const active = keepLinkedBag ? linkedActive : progress.active;
  const restored = restoreActive(active);
  if (restored) {
    loadPuzzle(active.index, active.mode, active.date);
    game = restored;
    if (game.moves || game.hints) dismissCoach();
    message('Your bag is just where you left it.');
    refresh();
  } else loadPuzzle(nextUnfinishedTrip());
  applyingSave = false;
  journey?.render(snapshot(), sync.status());
  if (document.body.dataset.view === 'home') {
    const url = new URL(location.href);
    for (const key of ['trip', 'bag', 'daily']) url.searchParams.delete(key);
    history.replaceState(null, '', url);
  }
}

window.addEventListener('resize', resize);
$('win').addEventListener('cancel', () => {
  postcard = null;
  closing = 0;
  refresh();
});
const params = new URLSearchParams(location.search);
const explicitPuzzle = params.has('trip') || params.has('bag') || params.has('daily');
let preserveLinkedBag = explicitPuzzle;
const linkedScope = sync.currentScope();
function nextUnfinishedTrip() {
  const next = C.nextTripIndex(completed);
  return next < 0 ? campaignLevel : next;
}

if (!explicitPuzzle && !saved.active) level = nextUnfinishedTrip();
if (/^([1-9]|[12][0-9]|30)$/.test(params.get('trip') ?? '')) {
  level = Number(params.get('trip')) - 1;
} else if (/^([1-9]|1[0-2])$/.test(params.get('bag') ?? '')) {
  level = Number(params.get('bag')) - 1;
  mode = 'legacy';
}
let sharedDate;
const dailyId = /^(daily[23]?)-(\d{4}-\d{2}-\d{2})$/.exec(params.get('daily') ?? '');
if (dailyId) {
  try {
    if (dailyId[1] === 'daily3') dailyDeparture(dailyId[2]);
    else if (dailyId[1] === 'daily2') C.dailyTrip(dailyId[2]);
    else E.dailyPuzzle(dailyId[2]);
    sharedDate = dailyId[2];
    mode = dailyId[1];
  } catch { /* An invalid link opens a normal trip bag. */ }
}
updateSound();
loadPuzzle(level, mode, sharedDate);
if (saved.active && (!explicitPuzzle || saved.active.id === game.puzzle.id)) {
  const active = saved.active;
  try {
    const validMode = ['campaign', 'legacy', 'daily', 'daily2', 'daily3'].includes(active.mode);
    const limit = active.mode === 'legacy' ? E.LEVELS.length : C.TRIPS.length;
    if (!validMode || !Number.isInteger(active.index) || active.index < 0 || active.index >= limit ||
        !active.placements || typeof active.placements !== 'object' || Array.isArray(active.placements)) throw new Error();
    const puzzle = active.mode === 'daily3' ? dailyDeparture(active.date)
      : active.mode === 'daily2' ? C.dailyTrip(active.date)
      : active.mode === 'daily' ? E.dailyPuzzle(active.date)
      : (active.mode === 'legacy' ? E.LEVELS : C.TRIPS)[active.index];
    if (puzzle.id !== active.id) throw new Error();
    const restored = E.createGame(puzzle);
    for (const [id, placement] of Object.entries(active.placements)) {
      if (!placement || !E.place(restored, id, placement.x, placement.y, placement.rotation)) throw new Error();
    }
    if (!Number.isSafeInteger(active.moves) || active.moves < restored.moves ||
        !Number.isSafeInteger(active.hints) || active.hints < 0) throw new Error();
    loadPuzzle(active.index, active.mode, active.date);
    restored.moves = active.moves;
    restored.hints = active.hints;
    restored.history = [];
    game = restored;
    if (restored.moves || restored.hints) dismissCoach();
    if (!coach) message('Your bag is just where you left it.');
    refresh();
  } catch {
    if (!explicitPuzzle) loadPuzzle(nextUnfinishedTrip());
  }
}
initializing = false;
journey = createJourney({
  home: showHome,
  continue: showPlay,
  daily: openDaily,
  trip(index) { showPlay(); loadPuzzle(index, 'campaign'); },
  passport(chapter) {
    openPassport();
    if (typeof chapter === 'string') requestAnimationFrame(() => {
      const headings = [...$('levelGrid').querySelectorAll('h3')];
      headings[C.CHAPTERS.findIndex(item => item.id === chapter)]?.scrollIntoView({ block: 'start' });
    });
  },
  account() { accountUI.open(); },
  learn() { learn.open(); },
  backup() { accountUI.open('backup'); },
});
accountUI = createAccountUI({ sync, getProgress: snapshot, applyProgress });
booting = false;
const startView = initialView(saved, { explicitPuzzle, signedIn: Boolean(sync.currentSession()) });
persist();
journey.view(startView);
if (startView === 'home') stopCoach();
else if (openingBag) startCoach();
if (startView === 'play') syncPuzzleUrl();
else {
  const homeUrl = new URL(location.href);
  for (const key of ['trip', 'bag', 'daily']) homeUrl.searchParams.delete(key);
  history.replaceState(null, '', homeUrl);
}
resize();
sync.start();
window.addEventListener('online', () => sync.retry());
window.addEventListener('offline', () => sync.retry());
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    journey.render(snapshot(), sync.status());
    updatePassport();
    sync.retry();
  }
});
function scheduleDailyRollover() {
  const day = dailyDeparture().id.slice('daily3-'.length);
  const nextMidnight = Date.parse(day + 'T16:00:00Z');
  setTimeout(() => {
    journey.render(snapshot(), sync.status());
    updatePassport();
    scheduleDailyRollover();
  }, Math.max(1000, nextMidnight - Date.now() + 1000));
}
scheduleDailyRollover();
loadArt().then(() => draw());
if (document.fonts) document.fonts.ready.then(() => resize());
if (params.get('learn') === '1') {
  const welcomeUrl = new URL(location.href);
  welcomeUrl.searchParams.delete('learn');
  history.replaceState(null, '', welcomeUrl);
  $('menuToggle').focus({ preventScroll: true });
  learn.open();
}
