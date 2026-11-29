const scenes = new Map();

function sceneImage(chapter) {
  const id = ['coast', 'city', 'alpine'].includes(chapter.id) ? chapter.id : 'coast';
  if (!scenes.has(id)) {
    scenes.set(id, new Promise(resolve => {
      const image = new Image();
      const timeout = setTimeout(() => resolve(null), 5000);
      image.onload = () => { clearTimeout(timeout); resolve(image); };
      image.onerror = () => { clearTimeout(timeout); resolve(null); };
      image.src = new URL('./destination-' + id + '.webp', import.meta.url).href;
    }));
  }
  return scenes.get(id);
}

function cover(ctx, image, x, y, width, height) {
  const scale = Math.max(width / image.width, height / image.height);
  const sw = width / scale;
  const sh = height / scale;
  ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, x, y, width, height);
}

function titleLines(ctx, title, width) {
  const lines = [];
  let current = '';
  for (const word of title.split(' ')) {
    const proposed = current ? current + ' ' + word : word;
    if (ctx.measureText(proposed).width > width && current) {
      lines.push(current);
      current = word;
    } else {
      current = proposed;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/** Render the completed arrangement at postcard resolution, independent of the phone display. */
export async function createPostcard({ puzzle, placements, chapter, title, stars, moves, url }) {
  const packed = Object.fromEntries(Object.entries(placements).map(([id, placement]) => [id, { ...placement }]));
  const image = await sceneImage(chapter);
  await loadArt();
  if (document.fonts) await document.fonts.ready;
  const card = document.createElement('canvas');
  card.width = 1080;
  card.height = 1440;
  const ctx = card.getContext('2d');
  ctx.fillStyle = '#f8f2e5';
  ctx.fillRect(0, 0, card.width, card.height);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(32, 32, 1016, 390, 28);
  ctx.clip();
  if (image) cover(ctx, image, 32, 32, 1016, 390);
  else {
    ctx.fillStyle = '#accfc1';
    ctx.fillRect(32, 32, 1016, 390);
  }
  const shade = ctx.createLinearGradient(0, 32, 0, 250);
  shade.addColorStop(0, '#123f4e8c');
  shade.addColorStop(1, '#123f4e00');
  ctx.fillStyle = shade;
  ctx.fillRect(32, 32, 1016, 390);
  ctx.restore();
  ctx.fillStyle = '#fff9e8';
  ctx.font = '800 44px "Bricolage Grotesque", system-ui';
  ctx.fillText('Will it fit?', 66, 102);
  ctx.fillStyle = '#153e3c';
  ctx.font = '700 24px "DM Sans", system-ui';
  ctx.fillText(chapter.title.toUpperCase(), 66, 477);
  ctx.font = '800 64px "Bricolage Grotesque", system-ui';
  const lines = titleLines(ctx, title, 948);
  let y = 558;
  for (const line of lines) {
    ctx.fillText(line, 62, y);
    y += 72;
  }
  ctx.fillStyle = '#c6923e';
  ctx.font = '700 48px system-ui';
  ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), 62, y + 10);
  const roomTop = y + 56;
  const roomHeight = 1240 - roomTop;
  const cell = 40;
  const width = puzzle.cols * cell + 56;
  const height = puzzle.rows * cell + 78;
  const scale = Math.min(920 / width, roomHeight / height);
  ctx.save();
  ctx.translate((card.width - width * scale) / 2, roomTop + (roomHeight - height * scale) / 2);
  ctx.scale(scale, scale);
  const board = { x: 28, y: 42, width: puzzle.cols * cell, height: puzzle.rows * cell, cell };
  drawSuitcase(ctx, board, puzzle, { theme: chapter.id });
  for (const piece of puzzle.pieces) {
    const placement = packed[piece.id];
    if (!placement) continue;
    drawPiece(ctx, piece, placement.rotation, board.x + placement.x * cell, board.y + placement.y * cell, cell, { surface: 'bag' });
  }
  ctx.restore();
  ctx.strokeStyle = '#b5c4b4';
  ctx.setLineDash([5, 7]);
  ctx.beginPath();
  ctx.moveTo(62, 1271);
  ctx.lineTo(1018, 1271);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#24594d';
  ctx.font = '700 30px "DM Sans", system-ui';
  ctx.fillText(moves + ' moves. Can you make it fit?', 62, 1330);
  ctx.fillStyle = '#7f8e7c';
  ctx.font = '400 22px "DM Sans", system-ui';
  const link = new URL(url);
  ctx.fillText(link.hostname + link.pathname, 62, 1380, 956);
  return new Promise((resolve, reject) => {
    card.toBlob(blob => blob ? resolve(blob) : reject(new Error('Postcard image could not be created.')), 'image/png');
  });
}
import { drawPiece, drawSuitcase, loadArt } from './draw.mjs';
