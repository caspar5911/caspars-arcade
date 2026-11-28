import * as E from './engine.mjs';
import * as C from './campaign.mjs';
import * as Feel from './feel.mjs';
import { INK, dimensions, drawLid, drawPiece, drawSuitcase, loadArt, setTheme } from './draw.mjs';

const $ = id => document.getElementById(id);
const canvas = $('canvas');
const ctx = canvas.getContext('2d');
const storageKey = 'will-it-fit-v1';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch { /* This visit still works. */ }
const completed = {};
if (saved.completed && typeof saved.completed === 'object' && !Array.isArray(saved.completed)) {
  for (const [id, record] of Object.entries(saved.completed)) {
    if (!record || typeof record !== 'object' || Array.isArray(record) ||
        !Number.isSafeInteger(record.moves) || record.moves < 0 ||
        !Number.isSafeInteger(record.hints) || record.hints < 0) continue;
    let puzzle = E.LEVELS.find(item => item.id === id) ?? C.TRIPS.find(item => item.id === id);
    const dailyRecord = /^(daily2?)-(\d{4}-\d{2}-\d{2})$/.exec(id);
    if (!puzzle && dailyRecord) {
      try {
        puzzle = dailyRecord[1] === 'daily2' ? C.dailyTrip(dailyRecord[2]) : E.dailyPuzzle(dailyRecord[2]);
      } catch { /* An obsolete local record remains readable without affecting the game. */ }
    }
    const inferredStars = puzzle ? C.rating(puzzle, record.moves, record.hints) : 1;
    completed[id] = {
      moves: record.moves, hints: record.hints,
      seconds: Number.isFinite(record.seconds) && record.seconds >= 0 ? record.seconds : 0,
      stars: Number.isInteger(record.stars) ? Math.max(1, Math.min(3, record.stars)) : inferredStars,
    };
  }
}
let muted = saved.muted === true;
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
let initializing = true;

function persist() {
  try {
    const active = game && !closing ? {
      mode, index: level, date: dailyDate, id: game.puzzle.id,
      placements: game.placements, moves: game.moves, hints: game.hints,
    } : null;
    localStorage.setItem(storageKey, JSON.stringify({
      version: 2, completed, trip: campaignLevel, level: legacyLevel, muted, active,
    }));
  } catch { /* Storage may be disabled. */ }
}

function sound(kind) {
  Feel.play(kind);
}

const isDaily = () => mode === 'daily' || mode === 'daily2';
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
  $('destinationArt').className = 'destination-art ' + chapter.id;
  const today = C.dailyTrip(new Date());
  const record = completed[today.id];
  $('dailyDate').textContent = new Intl.DateTimeFormat('en-SG', { day: 'numeric', month: 'short', timeZone: 'Asia/Singapore' }).format(new Date());
  $('dailyStatus').textContent = record ? 'Today’s stamp collected' : 'A fresh bag for everyone';
}

function message(text) {
  $('status').textContent = text;
}

function loadPuzzle(index = level, nextMode = 'campaign', date) {
  cancelAnimationFrame(frame);
  cancelAnimationFrame(paintFrame);
  stopDragScroll();
  if ($('win').open) $('win').close();
  level = index;
  mode = nextMode;
  let puzzle;
  if (mode === 'daily2') puzzle = C.dailyTrip(date ?? new Date());
  else if (mode === 'daily') puzzle = E.dailyPuzzle(date ?? new Date());
  else puzzle = currentLevels()[level];
  game = E.createGame(puzzle);
  const trayRows = puzzle.pieces.length > 4 ? 2 : 1;
  canvas.parentElement.style.minHeight = Math.max(320, puzzle.rows * 40 + 76 + trayRows * 120) + 'px';
  dailyDate = isDaily() ? game.puzzle.id.replace(/^daily2?-/, '') : undefined;
  if (mode === 'campaign') campaignLevel = level;
  if (mode === 'legacy') legacyLevel = level;
  theme = chapterFor(game.puzzle).id;
  setTheme(theme);
  document.querySelector('.game').classList.toggle('dense', game.puzzle.pieces.length > 4);
  selected = null;
  aim = null;
  pointer = null;
  closing = 0;
  lastPlaced = null;
  started = performance.now();
  $('trip').textContent = game.puzzle.title;
  $('story').textContent = game.puzzle.story ?? 'A little trip down memory lane. Your original packing puzzle.';
  $('tripNumber').textContent = isDaily() ? 'DAILY DEPARTURE' : mode === 'legacy' ? `ORIGINAL BAG ${level + 1}` : `TRIP ${String(level + 1).padStart(2, '0')}`;
  $('tripTag').textContent = chapterFor(game.puzzle).place;
  message(level === 0 && mode === 'campaign'
    ? 'Pick up the camera. Drag it inside. There’s room for more.'
    : mode === 'campaign' && level === 1 ? 'A tall bottle. A shallow case. Give it a turn.'
    : 'Start with the big things. The little spaces come later.');
  refresh();
  persist();
  if (!initializing) syncPuzzleUrl();
}

function refresh() {
  const packed = Object.keys(game.placements).length;
  $('count').textContent = `${packed} / ${game.puzzle.pieces.length} packed`;
  $('packedSummary').textContent = `${packed} / ${game.puzzle.pieces.length} packed`;
  $('moves').textContent = game.moves + (game.moves === 1 ? ' move' : ' moves');
  const rating = starsFor();
  $('ratingPreview').textContent = '★'.repeat(rating) + '☆'.repeat(3 - rating);
  $('ratingPreview').setAttribute('aria-label', rating + ' stars still possible');
  $('close').classList.toggle('ready', E.isComplete(game));
  $('undo').disabled = game.history.length === 0 || closing > 0;
  $('rotate').disabled = !selected || closing > 0;
  $('unpack').disabled = !selected || !game.placements[selected.id] || closing > 0;
  $('hint').disabled = E.isComplete(game) || closing > 0;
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
  message(`${piece.name}, column ${aim.x + 1}, row ${aim.y + 1}, ${selected.rotation * 90} degrees. ${valid ? 'Fits here. Enter to pack.' : 'Cannot fit here.'}`);
}

function resize() {
  const { width, height } = canvas.getBoundingClientRect();
  const dpr = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const { cols, rows, pieces } = game.puzzle;
  const trayRows = pieces.length > 4 ? 2 : 1;
  const trayReserve = trayRows === 1 ? 130 : 108;
  const cell = Math.floor(Math.min(86, (width - 44) / cols, (height - 68 - trayRows * trayReserve) / rows));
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
      x: (index % trayColumns) * slotWidth + (slotWidth - size.cols * scale) / 2,
      y: trayTop + trayOffset + Math.floor(index / trayColumns) * slotHeight
        + (slotHeight - 28 - size.rows * scale) / 2,
      labelX: (index % trayColumns + .5) * slotWidth,
      labelY: trayTop + trayOffset + (Math.floor(index / trayColumns) + 1) * slotHeight - 6,
    };
  });
  layout = { width, height, board, trayTop, slots };
  draw();
}

function draw() {
  if (!layout) return;
  const { width, height, board, slots, trayTop } = layout;
  ctx.clearRect(0, 0, width, height);
  drawSuitcase(ctx, board, game.puzzle, { theme });
  for (const piece of game.puzzle.pieces) {
    const placement = game.placements[piece.id];
    if (placement && !(pointer?.moved && pointer.id === piece.id)) {
      drawPiece(ctx, piece, placement.rotation, board.x + placement.x * board.cell,
        board.y + placement.y * board.cell, board.cell, { selected: selected?.id === piece.id });
    }
  }
  ctx.fillStyle = '#8d9b8b';
  ctx.font = '600 10px "DM Sans", system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(E.isComplete(game) ? 'READY FOR A LITTLE ADVENTURE' : 'YOUR PACKING LIST', width / 2, trayTop - 15);
  for (const slot of slots) {
    const piece = game.puzzle.pieces.find(item => item.id === slot.id);
    const packed = Boolean(game.placements[slot.id]);
    if (!packed) {
      if (!(pointer?.moved && pointer.id === piece.id)) {
        drawPiece(ctx, piece, slot.rotation, slot.x, slot.y, slot.cell, { selected: selected?.id === piece.id });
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
    ctx.font = '500 13px "DM Sans", system-ui';
    ctx.textAlign = 'center';
    const shortNames = {
      shoe: 'Trainers', book: 'Book', camera: 'Camera', headphones: 'Headphones',
      shirt: 'Tee', bottle: 'Bottle', mug: 'Mug', keys: 'Keys', brush: 'Brush',
    };
    ctx.fillText(shortNames[piece.kind] ?? piece.name, slot.labelX, slot.labelY, slot.width - 7);
  }
  if (selected && aim && !closing) {
    const piece = game.puzzle.pieces.find(item => item.id === selected.id);
    const valid = E.canPlace(game, piece.id, aim.x, aim.y, selected.rotation);
    drawPiece(ctx, piece, selected.rotation, board.x + aim.x * board.cell,
      board.y + aim.y * board.cell, board.cell,
      { alpha: .75, shadow: false, ghost: true, invalid: !valid });
  }
  if (pointer?.moved && !aim && selected) {
    const piece = game.puzzle.pieces.find(item => item.id === selected.id);
    drawPiece(ctx, piece, selected.rotation, pointer.x - pointer.offsetX,
      pointer.y - pointer.offsetY, board.cell, { alpha: .92, lifted: true });
  }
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

function select(id) {
  const placement = game.placements[id];
  const rotation = selected?.id === id ? selected.rotation : placement?.rotation ?? 0;
  selected = { id, rotation };
  sound('pick');
  aim = null;
  const piece = game.puzzle.pieces.find(item => item.id === id);
  message(`${piece.name} selected. Rotate it, then choose a space.`);
  refresh();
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

function updateDrag(point) {
  pointer.x = point.x;
  pointer.y = point.y;
  const { board } = layout;
  const x = Math.round((point.x - pointer.offsetX - board.x) / board.cell);
  const y = Math.round((point.y - pointer.offsetY - board.y) / board.cell);
  aim = point.y < layout.trayTop - 18 ? { x, y } : null;
  draw();
}

function autoScrollDrag() {
  if (!pointer?.moved || pointer.panning) {
    stopDragScroll();
    return;
  }
  const edge = 64;
  let amount = 0;
  if (pointer.clientY < edge) amount = -8;
  else if (pointer.clientY > innerHeight - edge) amount = 8;
  if (amount) {
    window.scrollBy(0, amount);
    updateDrag(position({ clientX: pointer.clientX, clientY: pointer.clientY }));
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
    const piece = game.puzzle.pieces.find(item => item.id === slot.id);
    const size = dimensions(piece, slot.rotation);
    if (point.x >= slot.x - 6 && point.x <= slot.x + size.cols * slot.cell + 6 &&
        point.y >= slot.y - 5 && point.y <= slot.y + size.rows * slot.cell + 14) return piece.id;
  }
  return null;
}

function placeSelected(target) {
  if (!selected || !target) return false;
  const { id, rotation } = selected;
  if (!E.place(game, id, target.x, target.y, rotation)) {
    sound('wrong');
    message('Almost. Give it a turn or find a different gap.');
    draw();
    return false;
  }
  lastPlaced = { id, at: performance.now() };
  selected = null;
  aim = null;
  sound('place');
  message(E.isComplete(game) ? 'Everything’s in. The lid is the moment of truth.' : 'Nice fit. What goes in next?');
  refresh();
  if (!reducedMotion) {
    cancelAnimationFrame(paintFrame);
    const animate = () => {
      draw();
      if (performance.now() - lastPlaced.at < 350) paintFrame = requestAnimationFrame(animate);
    };
    paintFrame = requestAnimationFrame(animate);
  }
  return true;
}

canvas.addEventListener('pointerdown', event => {
  if (closing || event.button !== 0 || !event.isPrimary) return;
  const point = position(event);
  const id = hitItem(point);
  const grid = boardPoint(point);
  const selectedPiece = selected && game.puzzle.pieces.find(piece => piece.id === selected.id);
  if (selectedPiece && aim && grid && E.canPlace(game, selected.id, aim.x, aim.y, selected.rotation) &&
      E.cellsFor(selectedPiece, selected.rotation).some(([x, y]) => x + aim.x === grid.x && y + aim.y === grid.y)) {
    placeSelected(aim);
    return;
  }
  if (selected && grid && id !== selected.id &&
      E.canPlace(game, selected.id, grid.x, grid.y, selected.rotation)) {
    placeSelected(grid);
    return;
  }
  const existing = id ? game.placements[id] : null;
  if (id && selected?.id === id && existing && selected.rotation !== existing.rotation && aim) {
    placeSelected(aim);
    return;
  }
  if (!id) {
    if (selected) {
      aim = boardPoint(point);
      placeSelected(aim);
    } else if (document.documentElement.scrollHeight > innerHeight) {
      pointer = { pointerId: event.pointerId, panning: true, clientY: event.clientY };
      canvas.setPointerCapture(event.pointerId);
    }
    return;
  }
  select(id);
  const piece = game.puzzle.pieces.find(item => item.id === id);
  const placement = game.placements[id];
  const { board } = layout;
  const shape = dimensions(piece, selected.rotation);
  const offsetX = placement ? point.x - board.x - placement.x * board.cell : shape.cols * board.cell / 2;
  const offsetY = placement ? point.y - board.y - placement.y * board.cell : shape.rows * board.cell / 2;
  pointer = { id, pointerId: event.pointerId, startX: point.x, startY: point.y,
    x: point.x, y: point.y, clientX: event.clientX, clientY: event.clientY,
    offsetX, offsetY, moved: false };
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', event => {
  if (!pointer || pointer.pointerId !== event.pointerId) return;
  if (pointer.panning) {
    window.scrollBy(0, pointer.clientY - event.clientY);
    pointer.clientY = event.clientY;
    return;
  }
  const point = position(event);
  pointer.moved ||= Math.hypot(point.x - pointer.startX, point.y - pointer.startY) > 7;
  pointer.clientX = event.clientX;
  pointer.clientY = event.clientY;
  if (pointer.moved) {
    updateDrag(point);
    if (scrollFrame === null) scrollFrame = requestAnimationFrame(autoScrollDrag);
  }
});

canvas.addEventListener('pointerup', event => {
  if (!pointer || pointer.pointerId !== event.pointerId) return;
  if (pointer.moved) {
    if (aim) placeSelected(aim);
    else if (position(event).y >= layout.trayTop - 18 && E.remove(game, pointer.id)) {
      selected = null;
      message('Back in the pile. Try a new arrangement.');
      refresh();
    }
  }
  pointer = null;
  stopDragScroll();
  draw();
});

canvas.addEventListener('pointercancel', () => {
  pointer = null;
  aim = null;
  stopDragScroll();
  draw();
});

function rotate() {
  if (!selected || closing) return;
  selected.rotation = (selected.rotation + 1) % 4;
  const placement = game.placements[selected.id];
  if (placement && !aim) aim = { x: placement.x, y: placement.y };
  sound('rotate');
  message('Turned. Find its little corner.');
  describeAim();
  resize();
}

canvas.addEventListener('keydown', event => {
  if (closing) return;
  if (event.key.toLowerCase() === 'r') { event.preventDefault(); rotate(); return; }
  if (event.key === 'Escape') { selected = null; aim = null; refresh(); return; }
  if (!selected) return;
  if (event.key === 'Backspace' || event.key === 'Delete') {
    event.preventDefault();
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
  selected = null;
  aim = null;
  sound('pick');
  message('A little more room to try something new.');
  refresh();
});
$('undo').addEventListener('click', () => {
  E.undo(game);
  selected = null;
  aim = null;
  message('A little room to rethink.');
  refresh();
});
$('reset').addEventListener('click', () => {
  E.reset(game);
  selected = null;
  aim = null;
  message('Fresh start. Try the biggest thing first.');
  refresh();
});
$('hint').addEventListener('click', () => {
  const next = E.hint(game);
  if (!next) {
    message('This arrangement needs a rethink. Undo or move a packed item.');
    return;
  }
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
  $('winTitle').textContent = isDaily() ? 'Today’s bag? Beautifully packed.'
    : stars === 3 ? 'Oh, that’s a good fit.' : 'A little room for adventure.';
  $('winDetail').textContent = `${game.puzzle.pieces.length} essentials. ${game.moves} moves. ${game.hints ? game.hints + ' helping hand' + (game.hints === 1 ? '.' : 's.') : 'All you.'}`;
  $('winStars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('winStars').setAttribute('aria-label', stars + ' out of 3 stars');
  $('winStamp').textContent = chapter.stamp + '\n' + (isDaily() ? 'DAILY' : 'PACKED');
  $('winReward').textContent = chapterDone ? `${chapter.title} complete. Your next destination is waiting.`
    : isDaily() ? 'Your daily passport stamp is yours.'
    : mode === 'legacy' ? 'Your original bag record is saved.'
    : `Passport stamped. Trip ${Math.min(level + 2, C.TRIPS.length)} is ready when you are.`;
  if (mode === 'campaign' && C.TRIPS.every(puzzle => completed[puzzle.id])) {
    $('winReward').textContent = 'All thirty trips packed. Go back for those perfect three-star fits.';
  } else if (mode === 'campaign' && level === C.TRIPS.length - 1) {
    $('winReward').textContent = 'Passport stamped. More trips await in your passport.';
  }
  $('next').textContent = isDaily() ? 'Back to your journey'
    : level === currentLevels().length - 1 ? 'Open your passport' : 'Next departure';
  $('shareStatus').textContent = '';
  sound('win');
  $('win').showModal();
  updatePassport();
}

$('close').addEventListener('click', () => {
  if (closing) return;
  if (!E.isComplete(game)) {
    const left = game.puzzle.pieces.length - Object.keys(game.placements).length;
    message(`The lid can wait. ${left} thing${left === 1 ? '' : 's'} still to pack.`);
    sound('wrong');
    return;
  }
  recordCompletion();
  selected = null;
  aim = null;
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
  if (isDaily()) {
    loadPuzzle(campaignLevel);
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
$('daily').addEventListener('click', () => loadPuzzle(isDaily() ? campaignLevel : level, isDaily() ? 'campaign' : 'daily2'));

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
    levels.forEach((puzzle, index) => {
      if (pickerMode !== 'legacy' && puzzle.chapter !== chapter.id) return;
      const record = completed[puzzle.id];
      const locked = pickerMode !== 'legacy' && index > unlocked && !record;
      const button = document.createElement('button');
      button.type = 'button';
      const number = document.createElement('b');
      number.textContent = String(index + 1).padStart(2, '0');
      const label = document.createElement('small');
      label.textContent = locked ? 'Pack earlier trips' : puzzle.title;
      const stars = document.createElement('span');
      const score = record ? record.stars ?? 1 : 0;
      stars.textContent = '★'.repeat(score) + '☆'.repeat(3 - score);
      button.append(number, label, stars);
      button.disabled = locked;
      button.classList.toggle('complete', Boolean(record));
      button.classList.toggle('current', !record && !locked);
      button.setAttribute('aria-label', `Trip ${index + 1}, ${puzzle.title}. ${locked ? 'Locked' : score + ' stars'}`);
      button.addEventListener('click', () => {
        $('levelPicker').close();
        loadPuzzle(index, pickerMode === 'legacy' ? 'legacy' : 'campaign');
      });
      section.append(button);
    });
    grid.append(heading, section);
  }
  const done = levels.filter(puzzle => completed[puzzle.id]).length;
  $('passportSummary').textContent = `${done} of ${levels.length} trips stamped.`;
  $('classicTrips').textContent = pickerMode === 'legacy' ? 'Back to the new journey' : 'Original bags & saved records';
  if (!$('levelPicker').open) $('levelPicker').showModal();
}

$('levels').addEventListener('click', () => openPassport());
$('classicTrips').addEventListener('click', () => openPassport(pickerMode === 'legacy' ? 'campaign' : 'legacy'));
$('pickerClose').addEventListener('click', () => $('levelPicker').close());
$('help').addEventListener('click', () => $('instructions').showModal());
$('helpClose').addEventListener('click', () => $('instructions').close());
$('sound').addEventListener('click', () => {
  muted = !muted;
  updateSound();
  persist();
  if (!muted) sound('place');
});

function updateSound() {
  Feel.setMuted(muted);
  $('sound').textContent = muted ? 'Sound off' : 'Sound on';
  $('sound').setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
}

$('share').addEventListener('click', async () => {
  const url = new URL(location.href);
  const params = isDaily() ? { daily: game.puzzle.id }
    : mode === 'legacy' ? { bag: String(level + 1) } : { trip: String(level + 1) };
  url.search = new URLSearchParams(params).toString();
  url.hash = '';
  const text = `Will It Fit? ${'★'.repeat(starsFor())}\n${game.puzzle.title}\n${game.puzzle.pieces.length} essentials, ${game.moves} moves${game.hints ? '' : ', no hints'}. Can you make it fit?`;
  try {
    if (navigator.share) await navigator.share({ title: 'Will It Fit?', text, url: url.href });
    else {
      await navigator.clipboard.writeText(text + '\n' + url.href);
      $('shareStatus').textContent = 'Challenge copied. Send it to your favourite overpacker.';
    }
  } catch (error) {
    if (error.name !== 'AbortError') $('shareStatus').textContent = 'Share this page to challenge a friend.';
  }
});

window.addEventListener('resize', resize);
$('win').addEventListener('cancel', () => {
  closing = 0;
  refresh();
});
const params = new URLSearchParams(location.search);
if (/^([1-9]|[12][0-9]|30)$/.test(params.get('trip') ?? '')) {
  level = Number(params.get('trip')) - 1;
} else if (/^([1-9]|1[0-2])$/.test(params.get('bag') ?? '')) {
  level = Number(params.get('bag')) - 1;
  mode = 'legacy';
}
let sharedDate;
const dailyId = /^(daily2?)-(\d{4}-\d{2}-\d{2})$/.exec(params.get('daily') ?? '');
if (dailyId) {
  try {
    if (dailyId[1] === 'daily2') C.dailyTrip(dailyId[2]);
    else E.dailyPuzzle(dailyId[2]);
    sharedDate = dailyId[2];
    mode = dailyId[1];
  } catch { /* An invalid link opens a normal trip bag. */ }
}
updateSound();
loadPuzzle(level, mode, sharedDate);
const explicitPuzzle = params.has('trip') || params.has('bag') || params.has('daily');
if (saved.active && (!explicitPuzzle || saved.active.id === game.puzzle.id)) {
  const active = saved.active;
  try {
    const validMode = ['campaign', 'legacy', 'daily', 'daily2'].includes(active.mode);
    const limit = active.mode === 'legacy' ? E.LEVELS.length : C.TRIPS.length;
    if (!validMode || !Number.isInteger(active.index) || active.index < 0 || active.index >= limit ||
        !active.placements || typeof active.placements !== 'object' || Array.isArray(active.placements)) throw new Error();
    const puzzle = active.mode === 'daily2' ? C.dailyTrip(active.date)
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
    message('Your bag is just where you left it.');
    refresh();
  } catch { /* A damaged local session starts a fresh valid puzzle. */ }
}
initializing = false;
syncPuzzleUrl();
loadArt().then(() => draw());
if (document.fonts) document.fonts.ready.then(() => resize());
