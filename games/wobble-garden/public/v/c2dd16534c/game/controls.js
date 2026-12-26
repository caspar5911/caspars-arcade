// Thumbs, mouse and keys become one command for each step: { x, z, attack, skill }.
// Each finger is followed by its own pointer id, so walking, attacking and a skill work at the same time.
import { at, width } from './frame.js';
export const REACH = 52, DEAD = 0.14;

/** Finger distance from where it landed (page pixels) to a push of 0..1 in each direction; `knob` is where to draw the knob. */
export function stickOf(dx, dy, reach = REACH, dead = DEAD) {
  const d = Math.hypot(dx, dy), far = Math.min(1, d / reach); if (far <= dead) return { x: 0, z: 0, knobX: dx, knobY: dy };
  const push = (far - dead) / (1 - dead), ux = dx / d, uy = dy / d; return { x: ux * push, z: uy * push, knobX: ux * far * reach, knobY: uy * far * reach };
}
/** Keys to a push; two keys at once are not faster than one. */
export function keysOf(has) {
  const k = (...names) => +names.some(n => has(n)), x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), z = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp'), l = Math.hypot(x, z) || 1;
  return { x: x / l, z: z / l };
}

const SKILL_KEYS = { Digit1: 1, Digit2: 2, Digit3: 3, KeyK: 1, KeyL: 2, Semicolon: 3 };
/** `on.skill(n)` hears each press and says false if that skill is closed; `on.key(code)` gets the keys that are not for fighting. */
export function controls({ canvas, stick, attack, skills }, on) {
  const keys = new Set(), hitting = new Set(), knob = stick.firstElementChild; let move = null, push = { x: 0, z: 0 }, active = false, skill = 0;
  const rest = () => { move = null; push = { x: 0, z: 0 }; knob.style.transform = ''; stick.style.cssText = ''; stick.classList.remove('on'); };
  const show = () => attack.classList.toggle('down', hitting.size > 0 || keys.has('KeyJ')), hold = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch { /* the finger is already gone */ } };
  const press = n => { if (active && on.skill(n) !== false) skill = n; }; // sent once; the rules keep a press that came a little too early

  canvas.addEventListener('pointerdown', e => {
    e.preventDefault(); if (!active) return;
    if (e.pointerType === 'mouse') { if (e.button === 0) { hold(canvas, e); hitting.add(e.pointerId); show(); } return; }
    const f = at(e); if (move || f.x > width() * 0.45) return;
    hold(canvas, e); move = { id: e.pointerId, x: f.x, y: f.y }; stick.classList.add('on'); Object.assign(stick.style, { left: f.x + 'px', top: f.y + 'px', bottom: 'auto' });
  });
  canvas.addEventListener('pointermove', e => { if (move?.id !== e.pointerId) return; const f = at(e); push = stickOf(f.x - move.x, f.y - move.y); knob.style.transform = `translate(${push.knobX}px,${push.knobY}px)`; });
  attack.addEventListener('pointerdown', e => { e.preventDefault(); if (!active) return; hold(attack, e); hitting.add(e.pointerId); show(); });
  skills.forEach((b, i) => {
    b.addEventListener('pointerdown', e => { e.preventDefault(); hold(b, e); b.classList.add('down'); press(i + 1); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => b.classList.remove('down'));
  });
  // On window, so a finger that slid off its button is never forgotten.
  const up = e => { if (move?.id === e.pointerId) rest(); if (hitting.delete(e.pointerId)) show(); };
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, up);

  addEventListener('keydown', e => {
    if (e.target?.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return; if (/^Arrow/.test(e.code) && active) e.preventDefault(); if (e.repeat) return;
    keys.add(e.code); show(); if (SKILL_KEYS[e.code]) press(SKILL_KEYS[e.code]); else on.key(e.code);
  });
  addEventListener('keyup', e => { keys.delete(e.code); show(); });
  const reset = () => { keys.clear(); hitting.clear(); skill = 0; rest(); show(); };
  addEventListener('blur', reset); document.addEventListener('contextmenu', e => e.preventDefault());
  return {
    reset, /** Off while a panel is open. */ use(yes) { if (yes !== active) { active = yes; reset(); } },
    /** The command for the next step; a skill press is in it only once. */
    read() { if (!active) return { x: 0, z: 0, attack: false, skill: 0 }; const k = keysOf(n => keys.has(n)), m = k.x || k.z ? k : push, once = skill; skill = 0; return { x: m.x, z: m.z, attack: hitting.size > 0 || keys.has('KeyJ'), skill: once }; },
  };
}

/** Taps on anything with data-do="name:value" inside `root`. Unlike 'click' this also works while other fingers are down. */
export function taps(root, act) {
  const down = new Map(), find = e => { const b = e.target.closest?.('[data-do]'); return b && !b.disabled ? b.dataset.do : null; }, run = text => { const i = text.indexOf(':'); act(i < 0 ? text : text.slice(0, i), i < 0 ? '' : text.slice(i + 1)); };
  root.addEventListener('pointerdown', e => { const what = find(e); if (what && e.button === 0) down.set(e.pointerId, { what, x: e.clientX, y: e.clientY }); });
  root.addEventListener('pointerup', e => { const d = down.get(e.pointerId); down.delete(e.pointerId); if (d && find(e) === d.what && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 24) run(d.what); });
  root.addEventListener('pointercancel', e => down.delete(e.pointerId));
  root.addEventListener('click', e => { if (e.detail === 0) { const what = find(e); if (what) run(what); } }); // Enter on a focused button
}
