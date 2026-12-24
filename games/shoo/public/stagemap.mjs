// 🗺️ The Stages tab: a map for each place, with your friends sitting on the stages you've flown, and the card after one.
import { drawFriend, friendName } from './stageart.mjs';
import { SCENES } from './scenes.mjs';
import { TILE } from './scenekit.mjs';
import { BAG, isBoss, placeOf, PLACES, PLANNED, READY, stageCourse, STAGES_A_PLACE } from './stages.mjs';

const ACROSS = 5;
const OPEN = READY / STAGES_A_PLACE; // (places)
const COMING = ['Wet Market', 'Void Deck', 'East Coast', 'Night Market', 'MRT', 'Gardens', 'Rooftops', 'Airport', 'National Day']; // (what comes after the last one that's ready)

/** `fly(n)`: start that stage; `map()`: back to the map. */
export function createStageMap($, { progress, fly, sound }) {
  const make = (tag, props = {}, ...children) => {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...children);
    return element;
  };
  let place = 0;
  const before = make('button', { type: 'button', ariaLabel: 'The place before', textContent: '‹' });
  const after = make('button', { type: 'button', ariaLabel: 'The next place', textContent: '›' });
  const title = make('strong'), about = make('small');
  const view = make('canvas', { width: 620, height: 512, ariaHidden: 'true' });
  const nodes = make('div', { id: 'stageNodes' });
  const go = make('button', { id: 'stageGo', type: 'button', className: 'choice' });
  const more = make('p', { className: 'note' });
  const menu = make('div', { id: 'stageMenu' },
    make('div', { id: 'stagePlace' }, before, make('div', { ariaLive: 'polite' }, title, about), after),
    make('div', { id: 'stageMap' }, view, nodes), go, more);

  // ---- after a stage
  const portrait = make('canvas', { width: 264, height: 240 });
  const who = make('b'), says = make('span'), golden = make('p', { id: 'stageGold' });
  const next = make('button', { type: 'button', className: 'choice', id: 'stageNext' });
  const again = make('button', { type: 'button', className: 'action', textContent: '↻ Again' });
  const toMap = make('button', { type: 'button', className: 'action', textContent: '🗺️ Map' });
  const coins = make('p', { className: 'coins', hidden: true });
  const unlocks = make('p', { id: 'stageUnlocks', className: 'note' });
  const result = make('div', { id: 'stageResult', hidden: true }, make('div', { id: 'stageFriend' }, portrait, make('p', {}, who, says)), golden, coins, unlocks, next,
    make('div', { id: 'stageAfter' }, again, toMap));
  $('raceMenu').before(menu, result);
  const sign = make('strong', { id: 'stageSign' });
  $('signText').append(sign);

  let news = ''; // (said once, under the map)
  let shown = 0; // (the stage on the card)
  let following = 0;
  before.addEventListener('click', () => { place--; draw(); });
  after.addEventListener('click', () => { place++; draw(); });
  go.addEventListener('click', () => { if (go.dataset.n) fly(Number(go.dataset.n)); });
  next.addEventListener('click', () => { if (following) fly(following); else open(); });
  again.addEventListener('click', () => fly(shown));
  toMap.addEventListener('click', () => open());

  /** Where a stage is on the map, as shares of it: a way that winds from the bottom up. */
  function spot(i) {
    const row = Math.floor(i / ACROSS), along = i % ACROSS;
    const column = row % 2 ? ACROSS - 1 - along : along;
    return { x: (column + .5) / ACROSS + (row % 2 ? -.012 : .012), y: 1 - (row + .5) / 4 + (along % 2 ? -.022 : .022) };
  }

  function paintMap() {
    const ctx = view.getContext('2d');
    const { width, height } = view;
    const scene = SCENES[PLACES[place].id];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.save();
    const size = height / 560;
    ctx.scale(size, size);
    ctx.translate(-60, -60);
    scene.paint(ctx, TILE, 660, 0);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,250,236,.42)';
    ctx.fillRect(0, 0, width, height);
    ctx.lineJoin = ctx.lineCap = 'round';
    const line = (upTo, color, thick, dash) => {
      ctx.beginPath();
      for (let i = 0; i <= upTo; i++) {
        const { x, y } = spot(i);
        const last = i && spot(i - 1);
        if (!i) ctx.moveTo(x * width, y * height);
        else if (i % ACROSS === 0) { // (up to the next row, round the outside)
          const out = x > .5 ? 34 : -34;
          ctx.bezierCurveTo(last.x * width + out, last.y * height, x * width + out, y * height, x * width, y * height);
        } else ctx.lineTo(x * width, y * height);
      }
      ctx.setLineDash(dash);
      ctx.strokeStyle = color;
      ctx.lineWidth = thick;
      ctx.stroke();
      ctx.setLineDash([]);
    };
    line(STAGES_A_PLACE - 1, '#26313d', 21, []);
    line(STAGES_A_PLACE - 1, '#fff6df', 15, []);
    const from = place * STAGES_A_PLACE;
    let done = -1;
    while (done < STAGES_A_PLACE - 1 && (progress.how(from + done + 2) || progress.skipped(from + done + 2))) done++;
    if (done > 0) line(done, '#f8bb56', 15, []);
    line(STAGES_A_PLACE - 1, '#26313d44', 2.5, [3, 11]);
  }

  function node(n) {
    const { x, y } = spot((n - 1) % STAGES_A_PLACE);
    const how = progress.how(n);
    const course = stageCourse(n);
    const state = how === 2 ? 'gold' : how ? 'done' : progress.skipped(n) ? 'skipped' : progress.open(n) ? 'open' : 'locked';
    const button = make('button', { type: 'button', className: 'stage', disabled: state === 'locked',
      ariaLabel: `Stage ${n}, ${state === 'locked' ? 'locked' : course.name}${how === 2 ? ', golden' : how ? ', done' : state === 'skipped' ? ', skipped' : ''}` });
    Object.assign(button.style, { left: `${x * 100}%`, top: `${y * 100}%` });
    button.dataset.state = state;
    if (isBoss(n)) button.dataset.boss = 'true';
    if (n === progress.next()) button.dataset.next = 'true';
    if (how) {
      const face = make('canvas', { width: 96, height: 96 });
      drawFriend(face.getContext('2d'), n, how === 2, 48, 53, 96, null);
      button.append(face);
    }
    button.append(make('span', { textContent: state === 'locked' && isBoss(n) ? '👑' : n }));
    button.addEventListener('click', () => { sound('coo'); fly(n); });
    return button;
  }

  function draw() {
    const { name, icon, about: twist } = PLACES[place];
    const from = place * STAGES_A_PLACE + 1, to = from + STAGES_A_PLACE - 1;
    title.textContent = `${icon} ${name}`;
    const count = `🐦 ${progress.flock(from, to)}/${STAGES_A_PLACE}${progress.golden(from, to) ? ` · ⭐ ${progress.golden(from, to)}` : ''}`;
    // Two pieces, so a narrow screen breaks the line between them and not under the ‹.
    about.replaceChildren(make('span', { textContent: count }), ' ', make('span', { textContent: twist }));
    before.disabled = place === 0;
    after.disabled = place === OPEN - 1;
    paintMap();
    nodes.replaceChildren(...Array.from({ length: STAGES_A_PLACE }, (_, i) => node(from + i)));
    const n = progress.next();
    go.dataset.n = n || '';
    go.hidden = !n;
    go.replaceChildren(make('b', { textContent: `▶ Stage ${n}` }), make('small', { textContent: n ? stageCourse(n).name : '' }));
    more.textContent = news || !n ? news || (READY < PLANNED ? `You’ve flown them all! ${COMING[OPEN - 1]} opens soon.` : 'All 200 are home. Pigeon legend!') : '';
    menu.dataset.told = String(Boolean(news && n));
    sign.textContent = 'Stages!';
  }

  /** The map, at the place where you are. */
  function open(n = progress.next() || progress.at()) {
    place = Math.min(OPEN - 1, placeOf(n));
    result.hidden = true;
    menu.hidden = false;
    $('overlay').dataset.stage = 'map';
    draw();
  }

  return {
    open, coins, unlocks,
    tell(text) { news = text; },
    get showing() { return !result.hidden; },
    /** `got`: { first, gold } from progress.clear, `hoop`: this time through it, `bag`: null or { bag, best (before) }, the gold brought home. */
    showResult(n, { first, gold, hoop, last, bag = null, offer = false }) {
      news = '';
      shown = n;
      following = n < READY ? n + 1 : 0;
      menu.hidden = true;
      result.hidden = false;
      $('overlay').dataset.stage = 'result';
      const isGold = progress.how(n) === 2;
      const ctx = portrait.getContext('2d');
      ctx.clearRect(0, 0, portrait.width, portrait.height);
      drawFriend(ctx, n, isGold, 132, 130, 236, null);
      sign.textContent = n === PLANNED ? 'Everybody, FLY!' : isBoss(n) ? 'You escaped!' : ['Made it lah!', 'Steady lah!', 'Home free!', 'Wah, smooth!'][n % 4];
      who.textContent = friendName(n);
      says.textContent = gold && !first ? ' turned golden!' : first ? ` joined your flock! 🐦 ${progress.flock()}` : ' says hi again!';
      golden.textContent = hoop && bag ? bag.bag === BAG ? '⭐ Bag full!' : `⭐ Bag ${bag.bag}/${BAG}${bag.best > bag.bag ? ` · best ${bag.best}` : ''}` : hoop ? '⭐ Golden hoop!' : isGold ? '⭐ Golden already' : offer ? `The golden hoop is worth up to 🪙\u00a0${BAG}. Go again for it?` : 'There’s a golden hoop in this one. Go again for it?';
      golden.dataset.got = String(hoop);
      next.replaceChildren(make('b', { textContent: following ? `Next: Stage ${following} →` : 'Back to the map' }), ...following ? [make('small', { textContent: last ? `Welcome to ${PLACES[placeOf(following)].name}!` : stageCourse(following).name })] : []);
      toMap.hidden = !following;
      next.focus?.({ preventScroll: true });
    },
    hideResult() { result.hidden = true; },
  };
}
