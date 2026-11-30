/** Visual-only settling. Collision coordinates and the saved bag never move. */
export function placementMotion(elapsed, reducedMotion = false) {
  if (reducedMotion || typeof elapsed !== 'number' || !Number.isFinite(elapsed) || elapsed < 0 || elapsed >= 240) {
    return { scaleX: 1, scaleY: 1, lift: 0 };
  }
  const progress = elapsed / 240;
  const settle = Math.sin(Math.PI * progress) * (1 - progress) * .028;
  return { scaleX: 1 + settle, scaleY: 1 - settle, lift: -3 * (1 - progress) ** 3 };
}
