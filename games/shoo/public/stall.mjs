// 🏮 The hawker stall look: the start and result cards under an awning, your own pigeon on the Shoo! sign, tiles
// instead of links, and Settings and How to play on screens of their own. Only the look: nothing here flies or scores.
import { drawLook } from './render.mjs';
import { goalText, nameOf } from './wardrobe.mjs';
import { TRIAL } from './trial.mjs';
import { drawItem, progressText } from './mypigeon.mjs';

const svg = body => `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="#26313d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const ICONS = {
  pigeon: svg('<path fill="#fff6e1" d="M8 20c-4-1-5-5-3-8s6-3 7-1c1-4 7-4 8 0 2-2 6-1 7 2s0 6-3 7z"/><path fill="#ab312c" d="M8 20h16v6H8z"/>'),
  board: svg('<path d="M9 8H4c0 6 2 8 6 8M23 8h5c0 6-2 8-6 8"/><path fill="#f8bb56" d="M9 5h14c0 9-1 14-7 14S9 14 9 5z"/><path fill="#ab312c" d="M14 19h4v4h4v4H10v-4h4z"/>'),
  power: svg('<path fill="#f8bb56" d="M18 3 6 18h8l-2 11 13-16h-8z"/>'),
  others: svg('<path fill="#d7ede1" d="M17 22c-3-1-4-4-2-6s5-2 6 0c1-3 6-3 6 1 2 0 3 5-1 5z"/><path fill="#8f8ca6" d="M5 17c-3-1-4-5-1-7s6-1 7 1c1-4 8-3 7 1 3 0 3 5-1 5z"/><path d="M4 27h24"/><circle cx="13" cy="27" r="2.6" fill="#f8bb56"/>'),
  solo: svg('<path fill="#fff6e1" d="M7 5v23"/><path fill="#fffdf6" d="M7 5h19l-4 6 4 6H7z"/><path fill="#26313d" stroke="none" d="M8 6h5v5H8zM18 6h5l-3 5h-2zM13 11h5v5h-5z"/>'),
  friends: svg('<circle cx="11" cy="10" r="5" fill="#fffdf6"/><circle cx="22" cy="12" r="4" fill="#fffdf6"/><path fill="#ab312c" d="M2 27c0-7 4-10 9-10s9 3 9 10z"/><path fill="#216349" d="M20 27h10c0-6-3-9-8-9l-3 1"/>'),
  how: svg('<path fill="#d7ede1" d="M3 7h26v18H3z"/><path fill="#216349" d="m13 11 8 5-8 5z"/>'),
  theme: svg('<path fill="#d7ede1" d="M3 6h26v20H3z"/><circle cx="22" cy="12" r="2.6" fill="#f8bb56"/><path fill="#216349" d="m3 24 8-10 6 7 4-4 8 8v1H3z"/>'),
  ideas: svg('<path fill="#f8bb56" d="M12 22c0-3-5-5-5-11a9 9 0 0 1 18 0c0 6-5 8-5 11z"/><path d="M12.500 26h7M14 29.500h4M13 12l3 3 3-3M16 15v6"/>'),
  settings: svg('<path d="M5 9h22M5 16h22M5 23h22"/><circle cx="12" cy="9" r="3.4" fill="#f8bb56"/><circle cx="21" cy="16" r="3.4" fill="#ab312c"/><circle cx="10" cy="23" r="3.4" fill="#216349"/>'),
  sound: svg('<path fill="#f8bb56" d="M4 12h6l8-7v22l-8-7H4z"/><path d="M22 11c3 3 3 7 0 10M25 7c5 5 5 13 0 18"/>'),
  music: svg('<path d="M12 23V7l14-3v16"/><ellipse cx="8.500" cy="23" rx="4" ry="3.200" fill="#ab312c"/><ellipse cx="22.500" cy="20" rx="4" ry="3.200" fill="#ab312c"/>'),
  vibration: svg('<path fill="#d7ede1" d="M11 4h10v24H11z"/><path d="M6 10v12M26 10v12M2 13v6M30 13v6M15 24h2"/>'),
  reduceMotion: svg('<path fill="#f8bb56" d="M10 4h13l-5 9h6L11 28l3-11H8z"/><path d="M4 4l24 24"/>'),
  largeText: svg('<path stroke-width="3" d="m3 26 8-20 8 20M6 19h10"/><path d="m20 26 4.500-11L29 26M21.500 22h6"/>'),
  ghost: svg('<path fill="#fffdf6" d="M6 27V14a10 10 0 0 1 20 0v13l-4-3-3 3-3-3-3 3-3-3z"/><path stroke-width="3.400" d="M12.500 14v.5M19.500 14v.5"/>'),
};
const ROWS = {
  sound: ['Sound', ''],
  music: ['Music', ''],
  vibration: ['Vibration', 'A buzz on close calls and crashes'],
  largeText: ['Large text', ''],
  reduceMotion: ['Less motion', 'Calmer screen, no shaking'],
  ghost: ['Ghost', 'Fly with your best of today'],
};

/** `wardrobe`: what the pigeon wears and works towards; `sound`: { on(), toggle(), play(event) }; `onSettings()`: the
 *  Settings screen opens; `newHere`: hasn't flown much yet; `onIdeas()` and `onThemes()`: open those
 *  screens, if there are any. */
export function createStall($, { wardrobe, sound, onSettings, newHere, onIdeas, onThemes }) {
  const root = document.documentElement;
  const make = (tag, props = {}, ...children) => {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...children);
    return element;
  };
  const icon = name => make('span', { className: 'icon', innerHTML: ICONS[name] });
  root.classList.add('stall');

  // ---- the card: an awning, and the sign with your pigeon on it
  const card = $('title').parentElement;
  const perch = make('button', { id: 'perch', type: 'button', ariaLabel: 'Your pigeon. Tap to say hello' });
  const portrait = make('canvas', { width: 224, height: 208 });
  perch.append(portrait);
  const sign = make('div', { id: 'sign' }, perch, make('div', { id: 'signText' }, $('title'), $('quip')));
  card.prepend(make('div', { className: 'awning', ariaHidden: 'true' }), sign);
  let mood = '';

  function hop() {
    portrait.classList.remove('hop');
    void portrait.offsetWidth; // (so it starts again)
    portrait.classList.add('hop');
  }
  portrait.addEventListener('animationend', () => portrait.classList.remove('hop'));
  perch.addEventListener('click', () => { hop(); sound.play('coo'); });

  // ---- tiles instead of links
  const tile = (button, name, text) => {
    button.className = 'action';
    button.replaceChildren(icon(name), make('span', { textContent: text }));
    return button;
  };
  const showHow = make('button', { id: 'showHow', type: 'button' });
  const showSettings = make('button', { id: 'showSettings', type: 'button' });
  $('rooms').append(tile($('showPigeon'), 'pigeon', wardrobe.shop ? 'Bird shop' : 'My pigeon'),
    ...onThemes ? [tile(make('button', { id: 'showTheme', type: 'button', onclick: onThemes }), 'theme', 'Theme')] : [], tile($('showBoard'), 'board', 'Leaderboard'),
    tile(showHow, 'how', 'How to play'),
    ...onIdeas ? [tile(make('button', { id: 'showIdeas', type: 'button', onclick: onIdeas }), 'ideas', 'Ideas')] : [], tile(showSettings, 'settings', 'Settings'));
  if (onThemes && TRIAL) $('showTheme').dataset.after = 'true'; // (on the card after a flight too)
  $('showBoard').ariaLabel = 'Leaderboard';
  showHow.dataset.news = String(newHere);

  // ---- the Race tab, made of the same things: the sign with your pigeon, big buttons, tiles
  {
    root.classList.add('raced');
    const raceSign = make('strong', { id: 'raceSign' });
    $('signText').append(raceSign, $('raceTitle')); // (after a race the sign says how it went)
    const names = { menu: 'Race!', entry: 'Party!' };
    const name = () => { raceSign.textContent = names[$('overlay').dataset.race] ?? ''; };
    new MutationObserver(name).observe($('overlay'), { attributes: true, attributeFilter: ['data-race'] });
    name();
    for (const [button, picture, text, small] of [[$('raceSolo'), 'solo', 'Solo', 'Against 3 bots'], [$('raceMulti'), 'friends', 'Multiplayer', 'With your friends']]) {
      button.replaceChildren(icon(picture), make('b', { textContent: text }), make('small', { textContent: small }));
    }
    const starts = make('div', { id: 'raceStarts' }, $('raceSolo'), $('raceMulti'));
    $('raceModeNote').after(starts);
    const others = make('button', { id: 'raceOthers', type: 'button' });
    others.setAttribute('aria-expanded', 'false');
    const raceSettings = make('button', { id: 'raceSettings', type: 'button' });
    $('rivalLook').before(make('div', { id: 'raceRooms' }, tile($('racePigeon'), 'pigeon', 'Bird shop'), tile($('raceSkills'), 'power', 'Power-ups'),
      tile(others, 'others', 'Other players'), tile(raceSettings, 'settings', 'Settings')));
    raceSettings.addEventListener('click', () => showSettings.click());
    others.addEventListener('click', () => {
      const open = $('rivalLook').dataset.open !== 'true';
      $('rivalLook').dataset.open = String(open);
      others.setAttribute('aria-expanded', String(open));
      if (open) $('rivalLook').scrollIntoView({ block: 'nearest' });
    });
  }

  // ---- the goal: a picture of what you're working towards, and how far you are
  const goalCard = $('goalLine');
  const goalPicture = make('canvas', { width: 180, height: 124 });
  const goalName = make('b'), goalFar = make('i'), goalAbout = make('small'), goalBar = make('progress', { max: 1 });
  goalCard.replaceChildren(goalPicture, make('span', {}, goalFar, goalName, goalAbout, goalBar));
  let pictured = '';

  function showGoal(goal) {
    if (!goal) return;
    const progress = wardrobe.progress(goal);
    goalName.textContent = `Next: ${nameOf(goal, false)}`;
    goalAbout.textContent = goalText(goal);
    goalFar.textContent = progressText(progress);
    goalBar.value = progress.have / progress.need;
    if (pictured !== goal.id) drawItem(goalPicture, goal.slot, goal.id, Boolean(goal.egg));
    pictured = goal.id;
  }

  // ---- screens of their own
  function room(id, title, ...inside) {
    const back = make('button', { type: 'button', textContent: '‹ Back' });
    const dialog = make('dialog', { id, className: 'room', ariaLabel: title },
      make('header', {}, back, make('h2', { textContent: title }), make('span')), make('div', { className: 'inside' }, ...inside));
    back.addEventListener('click', () => dialog.close());
    document.body.append(dialog);
    return dialog;
  }

  const badge = make('canvas', { width: 224, height: 208 });
  const settings = $('settings');
  for (const label of settings.querySelectorAll('label:has(input[type="checkbox"])')) dress(label);
  const soundRow = make('label', {}, make('input', { type: 'checkbox', name: 'sound' }));
  dress(soundRow);
  const soundSwitch = soundRow.querySelector('input');
  settings.querySelector('[name="music"]').closest('label').before(soundRow);
  for (const name of ['reduceMotion', 'largeText', 'ghost']) settings.append(settings.querySelector(`[name="${name}"]`).closest('label'));
  if (!('vibrate' in navigator)) settings.querySelector('[name="vibration"]').closest('label').hidden = true; // (iPhone can't)
  $('nameSetting').prepend(badge);
  settings.append(make('div', { className: 'rows' }, ...[...settings.children].filter(({ tagName }) => tagName !== 'SUMMARY')));
  const settingsRoom = room('settingsRoom', 'Settings', settings,
    ...onIdeas ? [make('button', { id: 'settingsIdeas', type: 'button', textContent: '💡 Tell us your ideas', onclick: onIdeas })] : [], $('install'), $('installNote'));
  const howRoom = room('howRoom', 'How to play', $('howto'));
  settings.open = $('howto').open = true;

  function dress(label) {
    const input = label.querySelector('input');
    const [name, about] = ROWS[input.name];
    label.className = 'switch';
    label.replaceChildren(icon(input.name), make('span', {}, make('b', { textContent: name }), ...about ? [make('small', { textContent: about })] : []), input);
    input.setAttribute('role', 'switch');
  }

  settings.addEventListener('change', event => {
    const { name, checked } = event.target;
    if (name === 'sound' && checked !== sound.on()) sound.toggle();
    if (name === 'vibration' && checked) navigator.vibrate?.(30);
    if (event.target.type === 'checkbox') sound.play(name === 'sound' ? 'coo' : 'crumb');
  });
  showSettings.addEventListener('click', () => {
    soundSwitch.checked = sound.on();
    onSettings();
    settingsRoom.showModal();
  });
  showHow.addEventListener('click', () => {
    showHow.dataset.news = 'false';
    howRoom.showModal();
  });

  // ---- the result: the score with a stamp for a best
  const stamp = $('resultBadge');
  $('resultScore').parentElement.append(stamp);

  $('more').addEventListener('toggle', () => { if ($('more').open) $('more').scrollIntoView({ block: 'nearest' }); });

  /** Where in the picture the pigeon stands and how big: smaller with a friend, and as much as a big bird needs to have
   *  everything in it (a trail may run out of the picture). */
  function fit(look, how) {
    const [x, y, size] = (look.buddy ?? 'default') === 'default' ? [112, 142, 3.5] : [134, 156, 2.7];
    if (!TRIAL) return [x, y, size];
    const { width, height } = portrait;
    const ctx = make('canvas', { width, height }).getContext('2d', { willReadFrequently: true });
    const [middle, floor, small] = [width * .6, height * .7, 1.5];
    drawLook(ctx, { ...look, trail: 'default' }, middle, floor, small, null, how);
    const { data } = ctx.getImageData(0, 0, width, height);
    let left = width, right = 0, top = height, bottom = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 20) continue;
      const at = i >> 2;
      left = Math.min(left, at % width);
      right = Math.max(right, at % width + 1);
      top = Math.min(top, Math.floor(at / width));
      bottom = Math.max(bottom, Math.floor(at / width) + 1);
    }
    const fits = Math.min(size, (width - 4) / (right - left) * small, (height - 4) / (bottom - top) * small);
    const within = (wish, from, to, room) => Math.min(room - 2 - to * fits / small, Math.max(2 - from * fits / small, wish));
    return [within(x, left - middle, right - middle, width), within(y, top - floor, bottom - floor, height), fits];
  }

  function paint() {
    const look = wardrobe.look();
    for (const [canvas, how] of [[portrait, mood], [badge, '']]) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawLook(ctx, look, ...fit(look, how), null, how);
    }
  }
  paint();

  return {
    paint, showGoal,
    /** The pigeon on the card: '' at the start, after a flight 'happy' (a new best) or 'ouch'. */
    feel(next) {
      mood = next;
      $('showBoard').lastChild.textContent = mood ? 'Scores' : 'Leaderboard'; // (three in a row: less room)
      paint();
      if (mood === 'happy') hop();
    },
    top() { card.scrollTop = 0; },
    close() { for (const dialog of [settingsRoom, howRoom]) if (dialog.open) dialog.close(); },
  };
}
