import { cellsFor } from './engine.mjs';

export const INK = '#22312d';

const palettes = {
  coast: { rim: ['#619a88', '#36695d', '#24463e'], edge: '#203b36', liner: ['#f3dec0', '#e9d1ae', '#c7a586'], leather: ['#b66c42', '#7d4028'] },
  city: { rim: ['#a26858', '#754738', '#512e2b'], edge: '#412422', liner: ['#f3dfd3', '#e1c5b5', '#bf9187'], leather: ['#b77552', '#6b392c'] },
  alpine: { rim: ['#648899', '#426173', '#2c4155'], edge: '#233642', liner: ['#e4e7de', '#cbd4cb', '#a2ada3'], leather: ['#8a744f', '#56482f'] },
};
const atlasBounds = [[2, 3], [2, 2], [2, 3], [3, 3], [3, 2], [1, 3], [2, 2], [2, 2], [1, 3]];
const tau = Math.PI * 2;
let atlas;
let atlasPromise;
let theme = 'coast';
let weave;
let cachedCase;

// Reframe the illustration to leave honest negative space around the irregular footprints.
const spriteFit = [
  { stretch: [[0, .79], [.54, .77], [.61, .65], [.657, .55], [.734, .96], [1, .96]], anchor: .1 },
  {},
  { crop: [.12, .88] },
  { columns: [[0, 0], [.453, .316], [.567, .684], [1, 1]] },
  { stretch: [[0, 1], [.469, 1], [.492, .455], [1, .455]], anchor: .5 },
  { crop: [.285, .725] },
  { columns: [[0, 0], [.699, .473], [1, 1]], rows: [[0, 0], [.45, .495], [1, 1]] },
  { columns: [[0, .035], [.718, .474], [1, .965]], rows: [[0, 0], [.11, .195], [.46, .512], [.86, .795], [1, 1]] },
  { crop: [.28, .73] },
];
const identity = [[0, 0], [1, 1]];

function interpolate(stops, position) {
  const index = stops.findIndex(([start]) => position <= start);
  if (index === 0) return stops[0][1];
  if (index < 0) return stops.at(-1)[1];
  const [left, from] = stops[index - 1];
  const [right, to] = stops[index];
  return from + (to - from) * ((position - left) / (right - left));
}

function fitAtlas(image) {
  const size = image.naturalWidth / 3;
  return spriteFit.map(({ crop, columns, rows, stretch, anchor = 0 }, index) => {
    const tile = document.createElement('canvas');
    tile.width = tile.height = size;
    const brush = tile.getContext('2d');
    const left = (index % 3) * size;
    const top = Math.floor(index / 3) * size;
    if (crop) {
      brush.drawImage(image, left + crop[0] * size, top, (crop[1] - crop[0]) * size, size, 0, 0, size, size);
      return tile;
    }

    if (!columns && !rows && !stretch) {
      brush.drawImage(image, left, top, size, size, 0, 0, size, size);
      return tile;
    }

    const horizontal = columns ?? identity;
    const vertical = (rows ?? identity).map(([from, to]) => [to, from]);
    for (let row = 0; row < size; row++) {
      const sourceY = interpolate(vertical, row / size);
      const sourceBottom = interpolate(vertical, (row + 1) / size);
      const scale = stretch ? interpolate(stretch, sourceY) : 1;
      const offset = (1 - scale) * anchor;
      for (let col = 1; col < horizontal.length; col++) {
        const [sourceLeft, targetLeft] = horizontal[col - 1];
        const [sourceRight, targetRight] = horizontal[col];
        const x = Math.round((offset + targetLeft * scale) * size);
        const right = Math.round((offset + targetRight * scale) * size);
        brush.drawImage(image, left + sourceLeft * size, top + sourceY * size,
          (sourceRight - sourceLeft) * size, (sourceBottom - sourceY) * size,
          x, row, right - x, 1);
      }
    }
    return tile;
  });
}

export function setTheme(value) {
  theme = Object.hasOwn(palettes, value) ? value : 'coast';
}

export function loadArt() {
  if (typeof Image === 'undefined') return Promise.resolve(false);
  atlasPromise ??= new Promise(resolve => {
    const image = new Image();
    image.onload = () => {
      if (image.naturalWidth !== image.naturalHeight || image.naturalWidth % 3 !== 0) {
        resolve(false);
        return;
      }
      try {
        atlas = fitAtlas(image);
        resolve(true);
      } catch {
        resolve(false);
      }
    };
    image.onerror = () => resolve(false);
    image.src = new URL('./objects.png', import.meta.url).href;
  });
  return atlasPromise;
}

export function roundBox(ctx, x, y, w, h, radius = 12) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

export function dimensions(piece, rotation = 0) {
  const cells = cellsFor(piece, rotation);
  return {
    cells,
    cols: Math.max(...cells.map(([x]) => x)) + 1,
    rows: Math.max(...cells.map(([, y]) => y)) + 1,
  };
}

function gradient(ctx, x, y, right, bottom, colors) {
  const fill = ctx.createLinearGradient(x, y, right, bottom);
  colors.forEach((color, index) => fill.addColorStop(index / (colors.length - 1), color));
  return fill;
}

function box(ctx, x, y, w, h, radius, fill, stroke, weight = 1) {
  roundBox(ctx, x, y, w, h, radius);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
}

function line(ctx, x, y, right, bottom, color, weight = 1) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(right, bottom);
  ctx.strokeStyle = color;
  ctx.lineWidth = weight;
  ctx.stroke();
}

function oval(ctx, x, y, rx, ry, fill, stroke, weight = 1) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, tau);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
}

function silhouette(ctx, cells, cell) {
  ctx.beginPath();
  for (const [x, y] of cells) ctx.rect(x * cell, y * cell, cell, cell);
}

function outline(ctx, cells, cell) {
  const occupied = new Set(cells.map(([x, y]) => `${x},${y}`));
  const edges = [[0, -1, 0, 0, 1, 0], [1, 0, 1, 0, 1, 1], [0, 1, 1, 1, 0, 1], [-1, 0, 0, 1, 0, 0]];
  ctx.beginPath();
  for (const [x, y] of cells) {
    for (const [dx, dy, x1, y1, x2, y2] of edges) {
      if (occupied.has(`${x + dx},${y + dy}`)) continue;
      ctx.moveTo((x + x1) * cell, (y + y1) * cell);
      ctx.lineTo((x + x2) * cell, (y + y2) * cell);
    }
  }
  ctx.stroke();
}

function drawSprite(ctx, piece, rotation, shape, cell) {
  const [cols, rows] = atlasBounds[piece.art];
  const turns = ((rotation + (piece.artRotation ?? 0)) % 4 + 4) % 4;
  ctx.translate(shape.cols * cell / 2, shape.rows * cell / 2);
  ctx.rotate(turns * Math.PI / 2);
  ctx.drawImage(atlas[piece.art], -cols * cell / 2, -rows * cell / 2, cols * cell, rows * cell);
}

function legacyDetails(ctx, piece, shape, cell) {
  const { cells, cols, rows } = shape;
  // Use an occupied cell near the center so detail survives irregular legacy footprints.
  const [cx, cy] = cells.reduce((best, current) => {
    const distance = ([x, y]) => Math.abs(x - (cols - 1) / 2) + Math.abs(y - (rows - 1) / 2);
    return distance(current) < distance(best) ? current : best;
  });
  const x = (cx + .5) * cell;
  const y = (cy + .5) * cell;
  const unit = cell;
  const shine = '#ffffffa1';
  const seam = '#26312970';
  ctx.lineCap = 'round';
  if (piece.kind === 'camera') {
    oval(ctx, x, y, unit * .37, unit * .37, '#d8cbbc', seam, unit * .035);
    oval(ctx, x, y, unit * .28, unit * .28, '#34323d');
    oval(ctx, x, y, unit * .19, unit * .19, '#1d3d49');
    oval(ctx, x - unit * .07, y - unit * .08, unit * .067, unit * .053, '#eef7ecb0');
    box(ctx, x - unit * .38, y - unit * .39, unit * .19, unit * .09, unit * .03, shine);
  } else if (piece.kind === 'book') {
    for (let index = 0; index < 3; index++) {
      line(ctx, x - unit * .28, y + unit * (.07 + index * .12),
        x + unit * (.3 - index * .06), y + unit * (.07 + index * .12), shine, unit * .035);
    }
    line(ctx, unit * .13, unit * .1, unit * .13, rows * unit - unit * .1, seam, unit * .07);
    box(ctx, x - unit * .31, y - unit * .28, unit * .62, unit * .19, unit * .04, '#f3e4bb', seam);
  } else if (piece.kind === 'shoe') {
    for (let index = 0; index < 4; index++) {
      const laceY = y + unit * (index * .15 - .25);
      oval(ctx, x - unit * .26, laceY, unit * .047, unit * .047, seam);
      oval(ctx, x + unit * .24, laceY + unit * .1, unit * .047, unit * .047, seam);
      line(ctx, x - unit * .26, laceY, x + unit * .24, laceY + unit * .1, '#fbefd9', unit * .06);
    }
  } else if (piece.kind === 'bottle') {
    box(ctx, x - unit * .31, y - unit * .25, unit * .62, unit * .13, unit * .04, seam);
    box(ctx, x - unit * .32, y - unit * .08, unit * .64, unit * .31, unit * .06, '#fffae7a0');
    line(ctx, x - unit * .2, y + unit * .07, x + unit * .2, y + unit * .07, seam, unit * .045);
  } else if (piece.kind === 'shirt') {
    ctx.beginPath();
    ctx.arc(x, y - unit * .33, unit * .22, 0, Math.PI);
    ctx.strokeStyle = seam;
    ctx.lineWidth = unit * .075;
    ctx.stroke();
    box(ctx, x + unit * .08, y + unit * .04, unit * .25, unit * .25, unit * .045, shine, seam);
  } else if (piece.kind === 'headphones') {
    for (const [px, py] of [cells[0], cells.at(-1)]) {
      const left = (px + .17) * cell;
      const top = (py + .19) * cell;
      box(ctx, left, top, cell * .66, cell * .62, cell * .21, '#443754', seam, unit * .035);
      box(ctx, left + unit * .07, top + unit * .07, cell * .46, cell * .48, cell * .16, '#f0d2f232');
    }
  } else if (piece.kind === 'mug') {
    oval(ctx, x, y, unit * .33, unit * .33, seam, '#ffefd9', unit * .08);
    oval(ctx, x, y, unit * .28, unit * .28, '#754427');
    oval(ctx, x - unit * .08, y - unit * .1, unit * .075, unit * .04, shine);
  } else if (piece.kind === 'brush') {
    oval(ctx, x, y, unit * .34, unit * .36, '#4d3638');
    for (let row = -1; row <= 1; row++) {
      for (let col = -1; col <= 1; col++) {
        oval(ctx, x + col * unit * .18, y + row * unit * .18, unit * .045, unit * .045, '#eac1a9');
      }
    }
  } else {
    oval(ctx, x - unit * .17, y, unit * .2, unit * .2, null, '#fff0bf', unit * .085);
    line(ctx, x + unit * .025, y, x + unit * .34, y, '#fff0bf', unit * .12);
    line(ctx, x + unit * .28, y, x + unit * .28, y + unit * .12, '#fff0bf', unit * .08);
  }
}

function drawLegacy(ctx, piece, rotation, shape, cell) {
  const base = dimensions(piece);
  ctx.translate(shape.cols * cell / 2, shape.rows * cell / 2);
  ctx.rotate((rotation % 4) * Math.PI / 2);
  ctx.translate(-base.cols * cell / 2, -base.rows * cell / 2);
  silhouette(ctx, base.cells, cell);
  ctx.clip();
  const color = piece.color || '#c69b6d';
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = gradient(ctx, 0, 0, base.cols * cell, base.rows * cell, ['#ffffff57', '#ffffff00', '#24183842']);
  ctx.fill();
  ctx.strokeStyle = '#ffffff70';
  ctx.lineWidth = Math.max(1.3, cell * .045);
  outline(ctx, base.cells, cell);
  legacyDetails(ctx, piece, base, cell);
}

export function drawPiece(ctx, piece, rotation = 0, x, y, cell, options = {}) {
  if (!(cell > 0)) return;
  const shape = dimensions(piece, rotation);
  const { cells } = shape;
  const ghost = options.ghost || options.invalid || (options.shadow === false && options.alpha < .8);
  const sprite = atlas && atlasBounds[piece.art];
  const lift = options.lifted ? Math.max(4, cell * .11) : 0;
  const border = options.invalid ? '#a23e36' : '#23665a';

  ctx.save();
  ctx.translate(x, y - lift * .32);
  ctx.globalAlpha *= options.alpha ?? 1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (sprite || ghost || options.selected) {
    silhouette(ctx, cells, cell);
    ctx.fillStyle = ghost ? (options.invalid ? '#bf513866' : '#40987957')
      : options.selected ? '#f5cb786b'
      : options.surface === 'tray' ? '#fffdf4c9' : '#fff9e35c';
    ctx.fill();
    if (sprite && !ghost) {
      ctx.save();
      ctx.setLineDash([Math.max(1.2, cell * .045), Math.max(2, cell * .07)]);
      ctx.strokeStyle = options.selected ? '#b4823bc2' : '#557c666e';
      ctx.lineWidth = Math.max(.85, cell * .018);
      outline(ctx, cells, cell);
      ctx.restore();
    }
  }

  ctx.save();
  if (sprite) {
    // Keep the precise collision shape readable, including for transparent cutouts.
    silhouette(ctx, cells, cell);
    ctx.clip();
  }
  if (ghost) {
    ctx.globalAlpha *= options.invalid ? .4 : .67;
  } else if (options.shadow !== false) {
    ctx.shadowColor = '#21201e6b';
    ctx.shadowBlur = Math.max(2, cell * (lift ? .22 : .105));
    ctx.shadowOffsetY = lift || Math.max(1.5, cell * .06);
  }
  if (sprite) {
    drawSprite(ctx, piece, rotation, shape, cell);
  } else {
    if (!ghost && options.shadow !== false) {
      silhouette(ctx, cells, cell);
      ctx.fillStyle = '#2e262742';
      ctx.fill();
      ctx.shadowColor = '#0000';
    }
    drawLegacy(ctx, piece, rotation, shape, cell);
  }
  ctx.restore();

  if (ghost || options.selected || !sprite) {
    ctx.strokeStyle = ghost ? border : options.selected ? '#8e5724' : '#342d2c57';
    ctx.lineWidth = ghost || options.selected ? Math.max(1.4, cell * .042) : Math.max(.8, cell * .022);
    if (ghost) ctx.setLineDash([Math.max(3, cell * .105), Math.max(2, cell * .065)]);
    outline(ctx, cells, cell);
  }
  ctx.restore();
}

export function drawConflicts(ctx, board, cells) {
  ctx.save();
  ctx.lineWidth = 2;
  for (const [col, row] of cells) {
    const x = board.x + col * board.cell;
    const y = board.y + row * board.cell;
    const inset = board.cell * .12;
    box(ctx, x + 2, y + 2, board.cell - 4, board.cell - 4, 5, '#e56d5540', '#c34d3ca6', 1.5);
    line(ctx, x + inset, y + inset, x + board.cell - inset, y + board.cell - inset, '#a43c32', 2);
    line(ctx, x + board.cell - inset, y + inset, x + inset, y + board.cell - inset, '#a43c32', 2);
  }
  ctx.restore();
}

/** Exact footprint feedback; legality remains the engine's decision. */
export function drawDropPreview(ctx, board, piece, rotation, target, valid) {
  const shape = dimensions(piece, rotation);
  ctx.save();
  ctx.translate(board.x + target.x * board.cell, board.y + target.y * board.cell);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = valid ? '#206d48' : '#a23e36';
  ctx.lineWidth = Math.max(2, board.cell * .045);
  ctx.setLineDash(valid ? [] : [5, 4]);
  silhouette(ctx, shape.cells, board.cell);
  ctx.fillStyle = valid ? '#7dd79a42' : '#bc4f3820';
  ctx.fill();
  outline(ctx, shape.cells, board.cell);
  if (valid) {
    const [x, y] = shape.cells[0];
    const radius = Math.min(11, board.cell * .2);
    const centerX = (x + .5) * board.cell;
    const centerY = (y + .5) * board.cell;
    oval(ctx, centerX, centerY, radius, radius, '#206d48');
    ctx.fillStyle = '#fffdf2';
    ctx.font = `800 ${Math.max(10, radius * 1.45)}px system-ui`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✓', centerX, centerY + .5);
  }
  ctx.restore();
}

/** Render a result's actual arrangement, never a solution or animation state. */
export function drawPackedBag(canvas, puzzle, placements) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!(width > 0) || !(height > 0)) return;
  const ratio = Math.min(2, globalThis.devicePixelRatio || 1);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const cell = Math.min((width - 48) / puzzle.cols, (height - 54) / puzzle.rows);
  const board = { x: (width - puzzle.cols * cell) / 2, y: (height - puzzle.rows * cell) / 2 + 5,
    width: puzzle.cols * cell, height: puzzle.rows * cell, cell };
  drawSuitcase(ctx, board, puzzle, { theme: 'coast' });
  for (const piece of puzzle.pieces) {
    const placement = placements[piece.id];
    if (!placement) continue;
    drawPiece(ctx, piece, placement.rotation, board.x + placement.x * cell,
      board.y + placement.y * cell, cell, { surface: 'bag' });
  }
}

export function drawCoach(ctx, board, piece, solution, slot, progress = 0, active = false) {
  if (!slot) return;
  const phase = (Math.sin(progress * Math.PI * 2) + 1) / 2;
  const shape = dimensions(piece, solution.rotation);
  ctx.save();
  ctx.translate(board.x + solution.x * board.cell, board.y + solution.y * board.cell);
  silhouette(ctx, shape.cells, board.cell);
  ctx.fillStyle = active ? '#57c97dc9' : '#76b6a034';
  ctx.fill();
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = active ? 3 : 1.8;
  ctx.strokeStyle = active ? '#17613e' : '#3d8568aa';
  outline(ctx, shape.cells, board.cell);
  if (active) {
    ctx.fillStyle = '#123c29';
    ctx.font = '800 13px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Tap here', shape.cols * board.cell / 2, shape.rows * board.cell / 2, shape.cols * board.cell - 8);
  }
  ctx.restore();
  const source = dimensions(piece, slot.rotation ?? 0);
  const width = slot.w ?? source.cols * slot.cell;
  const height = slot.h ?? source.rows * slot.cell;
  ctx.save();
  ctx.shadowColor = '#edbb5680';
  ctx.shadowBlur = 9 + phase * 8;
  box(ctx, slot.x - 7, slot.y - 7, width + 14, height + 14, 12,
    '#f1cc6121', '#d7a44b', 1.5 + phase);
  ctx.restore();
}

function texture(ctx) {
  if (!weave && typeof document !== 'undefined') {
    weave = document.createElement('canvas');
    weave.width = 12;
    weave.height = 12;
    const brush = weave.getContext('2d');
    for (let y = 0; y < 12; y += 2) {
      for (let x = y % 4; x < 12; x += 4) {
        brush.fillStyle = '#fff5dd24';
        brush.fillRect(x, y, 3, 1);
        brush.fillStyle = '#28221f1e';
        brush.fillRect(x, y + 1, 3, 1);
      }
    }
  }
  return weave ? ctx.createPattern(weave, 'repeat') : '#0000';
}

function boxTexture(ctx, x, y, w, h, radius, opacity = 1) {
  ctx.save();
  ctx.globalAlpha *= opacity;
  box(ctx, x, y, w, h, radius, texture(ctx));
  ctx.restore();
}

function rivet(ctx, x, y, radius = 2.4) {
  oval(ctx, x, y + .6, radius, radius, '#17150e7d');
  oval(ctx, x, y, radius, radius, gradient(ctx, x, y - radius, x, y + radius, ['#f4e2a9', '#a47a44', '#674b32']));
  oval(ctx, x - radius * .27, y - radius * .28, radius * .27, radius * .27, '#ffe9ba');
}

function zipper(ctx, x, y, width, height, radius) {
  box(ctx, x, y, width, height, radius, null, '#1e171894', 4);
  ctx.save();
  ctx.setLineDash([1.1, 2.45]);
  ctx.lineCap = 'butt';
  box(ctx, x - .25, y - .4, width, height, radius, null, '#edd1a5ac', 1.8);
  ctx.restore();
}

function zipperPull(ctx, x, y, direction = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(direction);
  const metal = gradient(ctx, -2, -7, 4, 7, ['#ffe2a3', '#c39759', '#765337']);
  box(ctx, -3.9, -7, 7.8, 10, 2, metal, '#39281a99');
  box(ctx, -2.7, 0, 5.4, 17, 2.5, metal, '#39281a99');
  box(ctx, -1.1, 9, 2.2, 4.6, .8, '#5b4634');
  line(ctx, -1.6, 3, -1.6, 8, '#fff3c9a8', .85);
  ctx.restore();
}

function mounting(ctx, x, y, palette) {
  const leather = gradient(ctx, x - 7, y - 3, x + 7, y + 12, palette.leather);
  box(ctx, x - 7, y - 4, 14, 20, 4, leather, '#3d251c99', 1);
  box(ctx, x - 4.5, y - 1.5, 9, 14, 2.7, null, '#fdd2a94e', .8);
  rivet(ctx, x, y + 7);
}

function handle(ctx, x, top, width, palette) {
  const length = Math.min(86, width * .54);
  const left = x - length / 2;
  const right = x + length / 2;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(left, top + 7);
  ctx.bezierCurveTo(left, top - 18, right, top - 18, right, top + 7);
  ctx.shadowColor = '#1e18174a';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 3;
  ctx.strokeStyle = '#38251e';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.shadowColor = '#0000';
  ctx.strokeStyle = gradient(ctx, x, top - 15, x, top + 8, ['#e2a974', ...palette.leather]);
  ctx.lineWidth = 7.8;
  ctx.stroke();
  ctx.strokeStyle = '#ffe5b46f';
  ctx.lineWidth = .85;
  ctx.setLineDash([1.8, 2.5]);
  ctx.stroke();
  ctx.restore();
  mounting(ctx, left, top, palette);
  mounting(ctx, right, top, palette);
}

function feet(ctx, x, y, width, pad, palette) {
  for (const left of [x + 9, x + width - 29]) {
    box(ctx, left, y + pad - 5, 20, 11, 3.7,
      gradient(ctx, left, y + pad, left, y + pad + 7, ['#4e4d45', '#272820', '#171c16']), '#111c17');
    for (let i = 0; i < 4; i++) line(ctx, left + 4 + i * 4, y + pad + 2, left + 4 + i * 4, y + pad + 5, '#ffffff23', .8);
    box(ctx, left - 2, y + pad - 9, 24, 9, 3.8, palette.edge, '#111c172e');
  }
}

function liner(ctx, { x, y, width, height, cell }, puzzle, palette) {
  const lining = gradient(ctx, x, y, x + width * .6, y + height, palette.liner);
  box(ctx, x - 3, y - 3, width + 6, height + 6, 8, lining, '#361d1d70', 1.4);
  boxTexture(ctx, x - 3, y - 3, width + 6, height + 6, 8, .42);
  // Perimeter shade creates a shallow recess while keeping the grid fully legible.
  ctx.save();
  roundBox(ctx, x - 2.5, y - 2.5, width + 5, height + 5, 7);
  ctx.clip();
  const depth = Math.min(15, cell * .36);
  ctx.fillStyle = gradient(ctx, x, y - 3, x, y + depth, ['#38302575', '#3830251a', '#38302500']);
  ctx.fillRect(x - 3, y - 3, width + 6, depth + 3);
  ctx.fillStyle = gradient(ctx, x - 3, y, x + depth, y, ['#3830254d', '#38302500']);
  ctx.fillRect(x - 3, y, depth + 3, height);
  ctx.fillStyle = gradient(ctx, x + width - depth, y, x + width + 3, y, ['#38302500', '#38302540']);
  ctx.fillRect(x + width - depth, y, depth + 3, height);
  ctx.restore();

  box(ctx, x, y, width, height, 3, null, '#3b281e26');
  for (let col = 1; col < puzzle.cols; col++) {
    const left = x + col * cell;
    line(ctx, left, y, left, y + height, '#4d382c49');
    line(ctx, left + 1, y + 1, left + 1, y + height, '#fff5df55', .65);
  }
  for (let row = 1; row < puzzle.rows; row++) {
    const top = y + row * cell;
    line(ctx, x, top, x + width, top, '#4d382c49');
    line(ctx, x + 1, top + 1, x + width, top + 1, '#fff5df55', .65);
  }
  for (let row = 0; row < puzzle.rows; row++) {
    for (let col = 0; col < puzzle.cols; col++) {
      const cx = x + (col + .5) * cell;
      const cy = y + (row + .5) * cell;
      oval(ctx, cx, cy, .95, .95, '#72564949');
    }
  }
  for (let row = 1; row < puzzle.rows; row++) {
    for (let col = 1; col < puzzle.cols; col++) {
      const x1 = x + col * cell;
      const y1 = y + row * cell;
      line(ctx, x1 - 2.5, y1, x1 + 2.5, y1, '#695c405c');
      line(ctx, x1, y1 - 2.5, x1, y1 + 2.5, '#695c405c');
    }
  }
  for (const [col, row] of puzzle.blocked) {
    const left = x + col * cell + .5;
    const top = y + row * cell + .5;
    box(ctx, left, top, cell - 1, cell - 1, Math.min(9, cell * .23),
      gradient(ctx, left, top, left + cell, top + cell, [palette.rim[1], palette.edge]), '#2a25256e', 1.4);
    boxTexture(ctx, left, top, cell - 1, cell - 1, Math.min(9, cell * .23), .85);
    for (let i = 1; i <= 3; i++) {
      const groove = top + cell * (.25 + i * .12);
      line(ctx, left + cell * .25, groove, left + cell * .73, groove, '#f8efd94f', 1.5);
      line(ctx, left + cell * .25, groove + 1.5, left + cell * .73, groove + 1.5, '#1616193d', 1);
    }
  }
}

function casePad(cell) {
  return Math.min(15, Math.max(9, cell * .24));
}

function caseBase(ctx, board, puzzle, palette) {
  const { x, y, width, height, cell } = board;
  const pad = casePad(cell);
  const left = x - pad;
  const top = y - pad;
  const w = width + pad * 2;
  const h = height + pad * 2;
  const radius = Math.min(23, pad + 7);
  const shell = gradient(ctx, left, top, left + w * .3, top + h, palette.rim);

  ctx.save();
  ctx.shadowColor = '#251c1938';
  ctx.shadowBlur = 15;
  ctx.shadowOffsetY = 8;
  box(ctx, left + 1, top + 5, w - 2, h + 1, radius, palette.edge);
  ctx.restore();
  handle(ctx, x + width / 2, top - 1, width, palette);
  feet(ctx, x, y + height, width, pad, palette);
  box(ctx, left, top + 3, w, h + 3, radius,
    gradient(ctx, left, top, left, top + h + 3, [palette.rim[1], palette.edge]), palette.edge, 1.4);
  box(ctx, left, top, w, h, radius, shell, palette.edge, 1.25);
  boxTexture(ctx, left, top, w, h, radius);
  box(ctx, left + 1.5, top + 1.5, w - 3, h - 3, radius - 1.5, null, '#f5ebcd80', .8);
  zipper(ctx, left + 4, top + 4, w - 8, h - 8, radius - 4);
  liner(ctx, board, puzzle, palette);

  // Four corner guards and brass fasteners reinforce the hard outer shell.
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const cx = dx < 0 ? left + radius : left + w - radius;
    const cy = dy < 0 ? top + radius : top + h - radius;
    const angle = dx < 0 ? (dy < 0 ? Math.PI : Math.PI / 2) : (dy < 0 ? -Math.PI / 2 : 0);
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 3, angle, angle + Math.PI / 2);
    ctx.strokeStyle = palette.edge;
    ctx.lineWidth = 5.3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 3.35, angle + .16, angle + Math.PI / 2 - .16);
    ctx.strokeStyle = '#f0d3ad82';
    ctx.lineWidth = 1;
    ctx.stroke();
    rivet(ctx, cx + dx * (radius - 3) * .707, cy + dy * (radius - 3) * .707, 1.55);
  }
  zipperPull(ctx, x + width - Math.min(35, cell * .72), y + height + pad - 3, -.26);
}

export function drawSuitcase(ctx, board, puzzle, options = {}) {
  if (!(board.cell > 0) || !(board.width > 0) || !(board.height > 0)) return;
  const choice = options.theme ?? puzzle.theme ?? theme;
  const palette = Object.hasOwn(palettes, choice) ? palettes[choice] : palettes.coast;
  if (typeof document === 'undefined') {
    caseBase(ctx, board, puzzle, palette);
    return;
  }
  // The suitcase doesn't change during a drag. Cache its texture and hardware at display density.
  const bleed = 40;
  const dpr = Math.min(3, Math.max(1, Math.abs(ctx.getTransform().a)));
  const key = [choice, board.cell, board.width, board.height, dpr, puzzle.blocked.join(':')].join('/');
  if (cachedCase?.key !== key) {
    const image = document.createElement('canvas');
    const width = board.width + bleed * 2;
    const height = board.height + bleed * 2;
    image.width = Math.ceil(width * dpr);
    image.height = Math.ceil(height * dpr);
    const target = image.getContext('2d');
    target.scale(dpr, dpr);
    caseBase(target, { ...board, x: bleed, y: bleed }, puzzle, palette);
    cachedCase = { key, image, width, height };
  }
  ctx.drawImage(cachedCase.image, board.x - bleed, board.y - bleed, cachedCase.width, cachedCase.height);
}

function lidStrap(ctx, x, y, height, palette) {
  const width = 13;
  const leather = gradient(ctx, x - width / 2, y, x + width / 2, y, [...palette.leather].reverse());
  box(ctx, x - width / 2, y, width, height, 4, leather, '#37261e85');
  ctx.save();
  ctx.setLineDash([2, 2.5]);
  for (const side of [-4, 4]) line(ctx, x + side, y + 4, x + side, y + height - 4, '#ffe1ac9d', .8);
  ctx.restore();
  const buckleY = y + height * .73;
  box(ctx, x - width * .64, buckleY - 5, width * 1.28, 11, 2.5, '#201b17a5');
  box(ctx, x - width * .63, buckleY - 6, width * 1.26, 10, 2.3, null, '#d5ad71', 2);
  line(ctx, x, buckleY - 5, x, buckleY + 3, '#e7c897', 1.6);
}

function luggageBadge(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.12);
  const brass = gradient(ctx, -size / 2, -size / 4, size / 2, size / 4, ['#fcdea1', '#d5a769', '#975f37']);
  box(ctx, -size / 2, -size * .26, size, size * .52, 5, '#5c3227a3');
  box(ctx, -size / 2, -size * .28 - 1, size, size * .52, 5, brass, '#5a3727ae');
  rivet(ctx, -size * .34, -1, 1.7);
  rivet(ctx, size * .34, -1, 1.7);
  ctx.beginPath();
  ctx.moveTo(-size * .19, -size * .01);
  ctx.lineTo(-size * .06, size * .125);
  ctx.lineTo(size * .19, -size * .14);
  ctx.strokeStyle = '#503429';
  ctx.lineWidth = Math.max(2, size * .066);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

export function drawLid(ctx, board, progress, options = {}) {
  if (!(progress > 0) || !(board.cell > 0)) return;
  const { x, y, width, height, cell } = board;
  const choice = options.theme ?? theme;
  const palette = Object.hasOwn(palettes, choice) ? palettes[choice] : palettes.coast;
  const pad = casePad(cell);
  const w = width + pad * 2;
  const h = height + pad * 2;
  const radius = Math.min(23, pad + 7);
  const sweep = Math.min(1, progress / .72);
  const scale = Math.max(.035, Math.sin(sweep * Math.PI / 2));

  ctx.save();
  ctx.translate(x - pad, y - pad);
  ctx.scale(1, scale);
  ctx.shadowColor = '#26211548';
  ctx.shadowBlur = 11 * (1 - sweep) + 1;
  ctx.shadowOffsetY = (1 - sweep) * 8 + 2;
  box(ctx, 0, 0, w, h, radius,
    gradient(ctx, 0, 0, w * .34, h, palette.rim), palette.edge, 1.8);
  ctx.shadowColor = '#0000';
  boxTexture(ctx, 0, 0, w, h, radius, .65);
  box(ctx, 3, 3, w - 6, h - 6, radius - 3, null, '#fce9c771', 1);
  zipper(ctx, 6, 6, w - 12, h - 12, radius - 6);
  for (let i = 1; i < 8; i++) {
    const ridge = i * w / 8;
    line(ctx, ridge, radius + 4, ridge, h - radius - 5, '#18262240', 4);
    line(ctx, ridge - 1.7, radius + 6, ridge - 1.7, h - radius - 6, '#e6e0b749', 1.25);
  }
  lidStrap(ctx, w * .2, 7, h - 14, palette);
  lidStrap(ctx, w * .8, 7, h - 14, palette);
  luggageBadge(ctx, w * .5, h * .5, Math.min(52, w * .25));

  const zip = Math.max(0, (progress - .72) / .28);
  zipperPull(ctx, w * (.85 - .69 * zip), h - 5, -.38 + zip * .28);
  ctx.restore();
}

export function drawCelebration(ctx, board, progress) {
  const age = (progress - .76) / .24;
  if (age <= 0) return;
  const { x, y, width, height } = board;
  const golds = ['#e7ad56', '#f4d49e', '#bf714a', '#f5e9c7', '#7ab3a1'];
  const radius = Math.min(80, width * .34, height * .38);
  ctx.save();
  for (let i = 0; i < 22; i++) {
    const angle = i * 2.39996;
    const distance = (.45 + (i % 5) * .14) * radius;
    const travel = 1 - (1 - age) ** 2;
    const size = 2.2 + i % 3;
    ctx.save();
    ctx.translate(x + width / 2 + Math.cos(angle) * (width * .46 + distance * travel),
      y + height / 2 + Math.sin(angle) * (height * .42 + distance * travel) + age ** 2 * 11);
    ctx.rotate(angle + age * (i % 3 - 1));
    ctx.globalAlpha *= Math.min(1, age * 8) * (1 - age * .45);
    if (i % 3 === 0) {
      box(ctx, -size * .5, -size * .95, size, size * 1.9, 1.2, golds[i % golds.length]);
    } else {
      oval(ctx, 0, 0, size * .47, size * .47, golds[i % golds.length]);
    }
    ctx.restore();
  }
  ctx.restore();
}
