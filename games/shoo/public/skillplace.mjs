// 👍 Where the power-up button is during a race and how big: dragged there in Settings, on a screen that shows it as it will be.
const KEY = 'shoo-skill-place';
const SIZES = { least: 56, usual: 76, most: 116 };  // px across
const EDGE = { left: 6, right: 6, top: 200, bottom: 8 }; // (px kept free; the counters are at the top)

/** Adds the row to `rows`. `read(key)`, `save(key, value)`: this phone's memory; `tick()`: a small sound; `pigeonAt()`: how far
 *  from the left your pigeon flies, in px. */
export function addSkillPlace(rows, { read, save, tick, pigeonAt }) {
  const root = document.documentElement;
  const make = (tag, props, ...children) => {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...children);
    return element;
  };
  /** Its middle, as parts of the screen's width and height (so it's right on any screen), or null for the usual place. */
  let place = null;
  let size = SIZES.usual;
  const show = to => {
    place = to;
    root.style.setProperty('--skill-size', `${size}px`);
    if (!to) delete root.dataset.skill;
    else {
      root.dataset.skill = 'moved';
      root.style.setProperty('--skill-x', to.x);
      root.style.setProperty('--skill-y', to.y);
    }
  };
  const part = value => typeof value === 'number' && value >= 0 && value <= 1;
  try {
    const { x, y, size: wanted } = JSON.parse(read(KEY)) ?? {};
    if (wanted >= SIZES.least && wanted <= SIZES.most) size = wanted;
    show(null);
    if (part(x) && part(y)) show({ x, y });
  } catch { /* (nothing usable: the usual place) */ }

  const knob = make('button', { id: 'skillKnob', type: 'button', ariaLabel: 'Power-up button. Drag it, or use the arrow keys.' }, make('span', { textContent: '⚡' }), make('b', { textContent: 'Drag me' }));
  const lane = make('i', { ariaHidden: 'true' }, make('span', { textContent: 'You fly here' }));
  const done = make('button', { type: 'button', textContent: 'Done' });
  const slider = make('input', { type: 'range', min: SIZES.least, max: SIZES.most, step: 4, ariaLabel: 'Size of the power-up button' });
  const usual = make('button', { type: 'button', textContent: 'Reset' });
  const screen = make('dialog', { id: 'skillMover', ariaLabel: 'Move the power-up button' },
    make('p', { textContent: 'Drag the button to your thumb' }), lane,
    make('label', {}, make('span', { textContent: 'Small' }), slider, make('span', { textContent: 'Big' })), make('div', {}, usual, done), knob);
  document.body.append(screen);
  const put = (x, y) => {
    const { innerWidth: wide, innerHeight: high } = window;
    const within = (value, low, most) => Math.max(low, Math.min(most, value));
    const half = size / 2;
    show({ x: Math.round(within(x, EDGE.left + half, wide - EDGE.right - half) / wide * 1000) / 1000,
      y: Math.round(within(y, EDGE.top + half, high - EDGE.bottom - half) / high * 1000) / 1000 });
  };
  const keep = () => save(KEY, JSON.stringify({ ...place, size }));
  const middle = () => {
    const { left, top, width, height } = knob.getBoundingClientRect();
    return [left + width / 2, top + height / 2];
  };
  let held = null; // { id, dx, dy }: the finger, and how far from the middle it is
  knob.addEventListener('pointerdown', event => {
    event.preventDefault();
    const [x, y] = middle();
    held = { id: event.pointerId, dx: x - event.clientX, dy: y - event.clientY };
    knob.setPointerCapture(event.pointerId);
  });
  knob.addEventListener('pointermove', event => {
    if (held?.id === event.pointerId) put(event.clientX + held.dx, event.clientY + held.dy);
  });
  for (const type of ['pointerup', 'pointercancel']) knob.addEventListener(type, event => {
    if (held?.id !== event.pointerId) return;
    held = null;
    keep();
    tick();
  });
  knob.addEventListener('keydown', event => {
    const by = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[event.key];
    if (!by) return;
    event.preventDefault();
    const [x, y] = middle();
    put(x + by[0], y + by[1]);
    keep();
  });
  slider.addEventListener('input', () => {
    size = Number(slider.value);
    if (place) put(place.x * window.innerWidth, place.y * window.innerHeight); // (still all on the screen)
    else show(null);
    keep();
  });
  usual.addEventListener('click', () => {
    size = SIZES.usual;
    slider.value = String(size);
    show(null);
    keep();
    tick();
  });
  done.addEventListener('click', () => screen.close());

  const move = make('button', { type: 'button', textContent: 'Change' });
  move.addEventListener('click', () => {
    slider.value = String(size);
    lane.style.left = `${pigeonAt()}px`;
    screen.showModal();
  });
  rows.append(make('div', { id: 'skillPlace' },
    make('span', {}, make('b', { textContent: '⚡ Power-up button' }), make('small', { textContent: 'Its place and size' })), move));
}
