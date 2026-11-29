import { drawPiece, drawSuitcase, loadArt } from './draw.mjs';

function wrapText(ctx, text, width) {
  const lines = [];
  let line = '';
  for (const character of text) {
    if (line && ctx.measureText(line + character).width > width) {
      lines.push(line);
      line = '';
    }
    line += character;
  }
  if (line) lines.push(line);
  return lines;
}

/** Export the actual packed arrangement independently of the current screen size. */
export async function createPostcard({ puzzle, placements, chapter: _chapter, title, stars, moves, url }) {
  const packed = Object.fromEntries(Object.entries(placements).map(([id, placement]) => [id, { ...placement }]));
  await loadArt();
  if (document.fonts) await document.fonts.ready;
  const card = document.createElement('canvas');
  card.width = 1080;
  card.height = 1440;
  const ctx = card.getContext('2d');
  ctx.fillStyle = '#f6f0e3';
  ctx.fillRect(0, 0, card.width, card.height);

  ctx.fillStyle = '#234d43';
  ctx.font = '800 44px "Bricolage Grotesque", system-ui';
  ctx.fillText('Will it fit?', 64, 105);
  ctx.fillStyle = '#173f38';
  ctx.font = '800 88px "Bricolage Grotesque", system-ui';
  ctx.fillText('Everything fits!', 60, 226, 956);
  ctx.fillStyle = '#52675b';
  ctx.font = '600 34px "DM Sans", system-ui';
  ctx.fillText(String(title ?? 'Packing puzzle'), 64, 287, 952);

  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = '#ded8c6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(44, 335, 992, 825, 30);
  ctx.fill();
  ctx.stroke();

  const cell = 40;
  const width = puzzle.cols * cell + 80;
  const height = puzzle.rows * cell + 80;
  const scale = Math.min(880 / width, 710 / height);
  ctx.save();
  ctx.translate((card.width - width * scale) / 2, 392 + (710 - height * scale) / 2);
  ctx.scale(scale, scale);
  const board = { x: 40, y: 40, width: puzzle.cols * cell, height: puzzle.rows * cell, cell };
  drawSuitcase(ctx, board, puzzle, { theme: 'coast' });
  for (const piece of puzzle.pieces) {
    const placement = packed[piece.id];
    if (!placement) continue;
    drawPiece(ctx, piece, placement.rotation, board.x + placement.x * cell, board.y + placement.y * cell, cell, { surface: 'bag' });
  }
  ctx.restore();

  ctx.fillStyle = '#234d43';
  ctx.font = '700 32px "DM Sans", system-ui';
  ctx.fillText(`${moves} moves`, 64, 1226);
  const earned = Math.max(1, Math.min(3, Number.isInteger(stars) ? stars : 1));
  ctx.textAlign = 'right';
  ctx.fillStyle = '#986c25';
  ctx.fillText('★'.repeat(earned) + '☆'.repeat(3 - earned), 1016, 1226);
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#d8d2c0';
  ctx.beginPath();
  ctx.moveTo(64, 1260);
  ctx.lineTo(1016, 1260);
  ctx.stroke();
  ctx.fillStyle = '#234d43';
  ctx.font = '700 28px "DM Sans", system-ui';
  ctx.fillText('Can you make it fit?', 64, 1313);
  ctx.fillStyle = '#52675b';
  ctx.font = '400 22px "DM Sans", system-ui';
  const link = new URL(url);
  const address = link.hostname + link.pathname + link.search + link.hash;
  const lines = wrapText(ctx, address, 952);
  lines.slice(0, 3).forEach((line, index) => ctx.fillText(line, 64, 1358 + index * 27));
  return new Promise((resolve, reject) => {
    card.toBlob(blob => blob ? resolve(blob) : reject(new Error('Result image could not be created.')), 'image/png');
  });
}
