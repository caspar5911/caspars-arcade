// 🎨 Where Endless is flown: a place you choose, and the whole flight stays there. Only how things look: the gates, the food,
// the slippers and the scores know nothing about it, and everyone can have every place.
import { paintBackdrop } from './render.mjs';
import { SCENES } from './scenes.mjs';
import { PLACES } from './places.mjs';
import { dressOf } from './stageart.mjs';

const KEY = 'shoo-theme';
const HOME = 'hawker';
const TODAY = 'today';

/** Every place: { id, name, icon, scene, dress }; the hawker centre is what the game looks like by itself. */
export const THEMES = Object.freeze([
  Object.freeze({ id: HOME, name: 'Hawker Centre', icon: '🍜', scene: null, dress: null }),
  ...PLACES.map(({ id, name, icon }) => Object.freeze({ id, name, icon, scene: SCENES[id], dress: dressOf(SCENES[id]) })),
]);

/** Today's place: another one every day, all of them in turn, the same for everyone. `day`: 2026-12-31. */
export function themeOfDay(day) {
  const count = Math.floor(Date.parse(day) / 864e5);
  return THEMES[(count * 7 % THEMES.length + THEMES.length) % THEMES.length] ?? THEMES[0]; // (7 on each day: not simply down the list)
}

/** `day()`: today in Singapore; `onChange()`: another place was chosen. The screen is made when first opened. */
export function createThemes({ read, save, day, onChange, play }) {
  let chosen = read(KEY);
  if (chosen !== TODAY && !THEMES.some(({ id }) => id === chosen)) chosen = HOME;
  const now = () => chosen === TODAY ? themeOfDay(day()) : THEMES.find(({ id }) => id === chosen);
  let page = null;
  return {
    now,
    open() { (page ??= build()).open(); },
    close() { page?.close(); },
  };

  function build() {
    const make = (tag, props = {}, ...children) => {
      const element = Object.assign(document.createElement(tag), props);
      element.append(...children);
      return element;
    };
    const choices = [TODAY, ...THEMES.map(({ id }) => id)].map(id => {
      const theme = THEMES.find(known => known.id === id);
      const picture = make('canvas', { width: 312, height: 200, ariaHidden: 'true' });
      const about = make('small');
      const button = make('button', { type: 'button' }, picture,
        make('span', {}, make('b', { textContent: theme ? `${theme.icon} ${theme.name}` : '📅 Today’s place' }), ...theme ? [] : [about]));
      button.addEventListener('click', () => {
        chosen = id;
        save(KEY, id);
        show();
        play('crumb');
        onChange();
      });
      return { id, theme, picture, about, button, painted: null };
    });
    const back = make('button', { type: 'button', textContent: '‹ Back' });
    const inside = make('div', { className: 'inside' }, make('p', { textContent: 'Where do you want to fly in Endless? Only the look changes.' }),
      make('div', { id: 'themeList', role: 'group', ariaLabel: 'Theme' }, ...choices.map(({ button }) => button)));
    const dialog = make('dialog', { id: 'themeRoom', className: 'room', ariaLabel: 'Theme' },
      make('header', {}, back, make('h2', { textContent: '🎨 Theme' }), make('span')), inside);
    back.addEventListener('click', () => dialog.close());
    document.body.append(dialog);

    function show() {
      for (const { id, button } of choices) button.setAttribute('aria-pressed', String(id === chosen));
    }

    /** The small pictures, one a frame: together they'd keep a phone busy for a moment. */
    function paint() {
      const next = choices.find(({ theme, painted }) => painted !== (theme ?? themeOfDay(day())));
      if (!next || !dialog.open) return;
      const { picture } = next;
      const theme = next.theme ?? themeOfDay(day());
      next.painted = theme;
      next.about.textContent = `${theme.name} · a new one every day`;
      const ctx = picture.getContext('2d', { alpha: false });
      const scale = picture.height / 480; // (from just under the ceiling to the floor)
      ctx.setTransform(scale, 0, 0, scale, 0, -130 * scale);
      ctx.save();
      (theme.scene?.paint ?? paintBackdrop)(ctx, 1920, 680, 20);
      ctx.restore();
      requestAnimationFrame(paint);
    }

    return {
      open() {
        if (dialog.open) return;
        show();
        dialog.showModal();
        choices.find(({ id }) => id === chosen).button.scrollIntoView({ block: 'center' });
        paint();
      },
      close() { if (dialog.open) dialog.close(); },
    };
  }
}
