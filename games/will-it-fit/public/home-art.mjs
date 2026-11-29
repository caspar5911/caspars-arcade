import { TRIPS } from './campaign.mjs';
import { dimensions, drawPiece, drawSuitcase } from './draw.mjs';

/** Show the actual packing objects on a quiet tabletop, without travel scenes or UI. */
export function paintHome(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const ratio = Math.min(2, globalThis.devicePixelRatio || 1);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const light = ctx.createLinearGradient(0, 0, width, height);
  light.addColorStop(0, '#e8e8d4');
  light.addColorStop(1, '#ded6b7');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, width, height);
  const mobile = width <= 660;
  const available = mobile ? width : width * .52;
  const center = mobile ? width / 2 : width * .72;
  const cell = Math.min(available / 6.4, height / 6.8);
  const puzzle = TRIPS[0];
  const board = { x: center - cell * 2.5, y: cell * .65, width: cell * 5, height: cell * 3, cell };
  drawSuitcase(ctx, board, puzzle, { theme: 'coast' });
  const objects = ['camera', 'book', 'keys'];
  for (const [index, kind] of objects.entries()) {
    const piece = puzzle.pieces.find(item => item.kind === kind);
    const pose = dimensions(piece, 0);
    const scale = cell * .64;
    const x = center + (index - 1) * cell * 1.9 - pose.cols * scale / 2;
    drawPiece(ctx, piece, 0, x, cell * 4.15, scale, { surface: 'tray' });
  }
}
