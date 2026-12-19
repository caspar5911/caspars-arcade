import { CENTER } from './engine.mjs';

export function boardScale({ width, height }) {
  return Math.min(width / (2 * CENTER[0]), height / (2 * CENTER[1]));
}

export function boardPoint(rect, clientX, clientY) {
  const scale = boardScale(rect);
  return [CENTER[0] + (clientX - rect.left - rect.width / 2) / scale,
    CENTER[1] + (clientY - rect.top - rect.height / 2) / scale];
}

export function keyboardLine({ angle, offset }, { x, y }) {
  const nx = Math.cos(angle);
  const ny = Math.sin(angle);
  return [-138, 138].map(t => [x + nx * offset - ny * t, y + ny * offset + nx * t]);
}
