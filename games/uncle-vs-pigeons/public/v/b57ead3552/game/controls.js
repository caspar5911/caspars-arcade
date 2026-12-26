// Touch, mouse and keys. Pigeon: a stick that starts wherever the left thumb lands, and dodge (button or a quick tap on the right).
// Uncle: he throws the moment a finger touches the screen, at the bird it touches.
export function controls(canvas, { stick, dodge, mark }) {
  const c = { side: 'pigeon', x: 0, y: 0, dodge: false, onthrow: null, used: false }, keys = new Set(); let move = null; const knob = stick.firstElementChild, R = 52;
  const rest = () => { move = null; c.x = c.y = 0; knob.style.transform = ''; stick.style.cssText = ''; };
  const curve = v => Math.sign(v) * (Math.max(0, Math.abs(v) - .08) / .92) ** 1.5; // gentle near the middle
  canvas.addEventListener('pointerdown', e => { e.preventDefault(); c.used = true; canvas.setPointerCapture?.(e.pointerId);
    if (c.side === 'uncle') { c.onthrow?.({ x: e.clientX, y: e.clientY }); return; }
    if (!move && (e.clientX < innerWidth * .6 || e.pointerType === 'mouse')) { move = { id: e.pointerId, x: e.clientX, y: e.clientY }; const r = 62; Object.assign(stick.style, { left: e.clientX - r + 'px', top: e.clientY - r + 'px', bottom: 'auto' }); } else c.dodge = true; });
  canvas.addEventListener('pointermove', e => {
    if (move?.id === e.pointerId) { let dx = e.clientX - move.x, dy = e.clientY - move.y; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; } c.x = curve(dx / R); c.y = -dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`; } });
  const up = e => { if (move?.id === e.pointerId) rest(); };
  canvas.addEventListener('pointerup', e => up(e)); canvas.addEventListener('pointercancel', e => up(e));
  dodge.addEventListener('pointerdown', e => { e.preventDefault(); c.dodge = c.used = true; });
  addEventListener('keydown', e => { if (e.repeat) return; keys.add(e.code); if (e.code === 'Space') { c.dodge = true; if (document.body.dataset.screen === 'play') e.preventDefault(); } c.used = true; }); addEventListener('keyup', e => keys.delete(e.code));
  const stop = () => { keys.clear(); rest(); mark.hidden = true; }; addEventListener('blur', stop); document.addEventListener('contextmenu', e => e.preventDefault());
  c.reset = side => { c.side = side; stop(); c.dodge = c.used = false; };
  c.read = () => { const k = (a, b) => +(keys.has(a) || keys.has(b)); const kx = k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA'), ky = k('ArrowUp', 'KeyW') - k('ArrowDown', 'KeyS'), o = { x: kx || c.x, y: ky || c.y, dodge: c.dodge }; c.dodge = false; return o; };
  return c;
}
