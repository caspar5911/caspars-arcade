// 🎨 Where Endless is flown: a place you choose, and the whole flight stays there. Only how things look: the gates, the food,
// the slippers and the scores know nothing about it, and everyone can have every place.
import { paintBackdrop } from './render.mjs';
import { SCENES } from './scenes.mjs';
import { PLACES } from './places.mjs';
import { EVENTS, eventOfDay } from './events.mjs';
import { dressOf } from './stageart.mjs';
import { TRIAL } from './trial.mjs';

const KEY = 'shoo-theme';
const HOME = 'hawker';
const TODAY = 'today';

/** Every place: { id, name, icon, scene, dress }; the hawker centre is what the game looks like by itself. */
export const THEMES = Object.freeze([
  Object.freeze({ id: HOME, name: 'Hawker Centre', icon: '🍜', scene: null, dress: null }),
  ...PLACES.map(({ id, name, icon }) => Object.freeze({ id, name, icon, scene: SCENES[id], dress: dressOf(SCENES[id]) })),
]);
const themeOf = id => THEMES.find(theme => theme.id === id);
const eventOf = id => EVENTS.find(event => event.id === id);

/** Today's place: what's celebrated today, else another place every day, all of them in turn; the same for everyone.
 *  `day`: 2026-12-31. */
export function idOfDay(day, events = true) {
  const event = events && eventOfDay(day);
  if (event) return event;
  const count = Math.floor(Date.parse(day) / 864e5);
  return (THEMES[(count * 7 % THEMES.length + THEMES.length) % THEMES.length] ?? THEMES[0]).id; // (7 on each day: not simply down the list)
}

const fetched = new Map(); // (the events that are here: id -> theme)
const coming = new Map();
/** An event, fetched: a promise of its theme; it fails without internet, and may be asked again. */
export function fetchEvent({ id, name, icon, load }) {
  if (!coming.has(id)) {
    coming.set(id, load().then(module => {
      const scene = module[id];
      const theme = Object.freeze({ id, name, icon, scene, dress: dressOf(scene) });
      fetched.set(id, theme);
      return theme;
    }).catch(error => { coming.delete(id); throw error; }));
  }
  return coming.get(id);
}

/** `day()`: today in Singapore; `onChange()`: another place was chosen, or the chosen one has arrived. The screen is made
 *  when first opened. */
export function createThemes({ read, save, day, onChange, play, events = TRIAL }) {
  let chosen = read(KEY);
  if (chosen !== TODAY && !themeOf(chosen) && !(events && eventOf(chosen))) chosen = HOME;
  let page = null;

  /** The place to fly in now: the chosen one, or the hawker centre while an event isn't here (yet). */
  function now() {
    const id = chosen === TODAY ? idOfDay(day(), events) : chosen;
    const theme = themeOf(id) ?? fetched.get(id);
    if (!theme) fetchEvent(eventOf(id)).then(onChange, () => page?.missing());
    return theme ?? THEMES[0];
  }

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
    const known = id => themeOf(id) ?? eventOf(id);
    const choice = id => {
      const theme = known(id);
      const picture = make('canvas', { width: 312, height: 200, ariaHidden: 'true' });
      const about = make('small', { textContent: theme?.when ?? '' });
      const button = make('button', { type: 'button' }, picture,
        make('span', {}, make('b', { textContent: theme ? `${theme.icon} ${theme.name}` : '📅 Today’s place' }), ...!theme || theme.when ? [about] : []));
      button.addEventListener('click', () => {
        chosen = id;
        save(KEY, id);
        note.textContent = '';
        show();
        play('crumb');
        onChange();
      });
      return { id, picture, about, button, painted: null };
    };
    const list = (label, ids) => {
      const made = ids.map(choice);
      choices.push(...made);
      return make('div', { className: 'themes', role: 'group', ariaLabel: label }, ...made.map(({ button }) => button));
    };
    const choices = [];
    const back = make('button', { type: 'button', textContent: '‹ Back' });
    const note = make('p', { className: 'note', role: 'status' });
    const inside = make('div', { className: 'inside' }, make('p', { textContent: 'Where do you want to fly in Endless? Only the look changes.' }), note,
      list('Today', [TODAY]),
      ...events ? [make('h3', { textContent: 'Places' })] : [], list('Places', THEMES.map(({ id }) => id)),
      ...events ? [make('h3', { textContent: 'Events in Singapore' }), list('Events in Singapore', EVENTS.map(({ id }) => id))] : []);
    const dialog = make('dialog', { id: 'themeRoom', className: 'room', ariaLabel: 'Theme' },
      make('header', {}, back, make('h2', { textContent: '🎨 Theme' }), make('span')), inside);
    back.addEventListener('click', () => dialog.close());
    document.body.append(dialog);

    function show() {
      for (const { id, button } of choices) button.setAttribute('aria-pressed', String(id === chosen));
    }

    /** The small pictures, one after the other: together they'd keep a phone busy for a moment. */
    let painting = false;
    async function paint() {
      if (painting) return;
      painting = true;
      for (const one of choices) {
        const id = one.id === TODAY ? idOfDay(day(), events) : one.id;
        if (one.painted === id) continue;
        if (one.id === TODAY) one.about.textContent = `${known(id).name} · it changes with the days`;
        let scene;
        try { ({ scene } = themeOf(id) ?? await fetchEvent(eventOf(id))); } catch { continue; } // (no internet: next time)
        await new Promise(requestAnimationFrame);
        if (!dialog.open) break;
        const ctx = one.picture.getContext('2d', { alpha: false });
        const scale = one.picture.height / 480; // (from just under the ceiling to the floor)
        ctx.setTransform(scale, 0, 0, scale, 0, -130 * scale);
        ctx.save();
        (scene?.paint ?? paintBackdrop)(ctx, 1920, 680, 20);
        ctx.restore();
        one.painted = id;
      }
      painting = false;
    }

    return {
      open() {
        if (dialog.open) return;
        note.textContent = '';
        show();
        dialog.showModal();
        choices.find(({ id }) => id === chosen).button.scrollIntoView({ block: 'center' });
        paint();
      },
      close() { if (dialog.open) dialog.close(); },
      missing() { note.textContent = 'This one needs the internet the first time. Until then it’s the hawker centre.'; note.scrollIntoView({ block: 'nearest' }); },
    };
  }
}
