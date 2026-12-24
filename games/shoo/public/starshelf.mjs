// ⭐ The star collection: what every place's stars win, how far you are, and the way to a star that's still missing.
// Opened from the stage map. Trying things on and wearing them is the Bird shop's work.
import { drawItem } from './mypigeon.mjs';
import { PLACES, STAGES_A_PLACE } from './stages.mjs';
import { STAR_PRIZES } from './wardrobe.mjs';

const TOP = STAR_PRIZES.filter(({ place }) => place === null);
const prizesOf = place => STAR_PRIZES.filter(item => item.place === place);

/** `goTo(place)`: its map; `fly(n)`: that stage; `show(item)`: in the shop. */
export function createStarShelf(make, { wardrobe, progress, goTo, fly, show }) {
  const total = make('strong');
  const back = make('button', { type: 'button', ariaLabel: 'Back to the map', textContent: '‹' });
  const list = make('div', { id: 'starList' });
  const find = make('button', { type: 'button', id: 'starFind', className: 'choice' });
  const element = make('div', { id: 'starShelf', hidden: true },
    make('div', { id: 'starTop' }, back, make('div', {}, total, make('small', { textContent: 'Win special friends!' }))), list, find);
  let from = 0;
  let missing = 0;
  back.addEventListener('click', () => goTo(from));
  find.addEventListener('click', () => fly(missing));

  const stars = place => progress.golden(place * STAGES_A_PLACE + 1, (place + 1) * STAGES_A_PLACE);

  function prize(item) {
    const has = wardrobe.has(item.id);
    const button = make('button', { type: 'button', className: 'prize', ariaLabel: `${item.name}, ${has ? 'yours' : `for ${item.need} stars`}` });
    button.dataset.got = String(has);
    button.dataset.new = String(wardrobe.isNew(item.id));
    const picture = make('canvas', { width: 180, height: 124 });
    drawItem(picture, item.slot, item.id);
    button.append(picture, make('small', { textContent: has ? '✓ Yours' : `⭐ ${item.need}` }));
    button.addEventListener('click', () => show(item));
    return button;
  }

  return {
    element,
    /** What the stars here win next, or null when they have won everything. */
    next: place => prizesOf(place).find(({ id }) => !wardrobe.has(id)) ?? null,
    stars,
    /** `fresh`: just opened, so from the top. */
    draw(place, fresh = false) {
      const { scrollTop } = list;
      from = place;
      total.textContent = `⭐ ${progress.golden()}/${PLACES.length * STAGES_A_PLACE}`;
      list.replaceChildren(make('div', { className: 'prizes' }, ...TOP.map(prize)), ...PLACES.map(({ name, icon }, i) => {
        const have = stars(i);
        const way = make('progress', { max: STAGES_A_PLACE, value: have });
        way.setAttribute('aria-hidden', 'true');
        const button = make('button', { type: 'button', className: 'place', ariaLabel: `${name}, ${have} of ${STAGES_A_PLACE} stars: go to its map` },
          make('b', { textContent: `${icon} ${name}` }), make('small', { textContent: `⭐ ${have}/${STAGES_A_PLACE}` }), way);
        button.addEventListener('click', () => goTo(i));
        return make('div', { className: 'shelf' }, button, ...prizesOf(i).map(prize));
      }));
      missing = progress.missing(place * STAGES_A_PLACE + 1, (place + 1) * STAGES_A_PLACE);
      find.hidden = !missing;
      find.replaceChildren(make('b', { textContent: 'Find a missing ⭐' }), make('small', { textContent: `Stage ${missing}` }));
      list.scrollTop = fresh ? 0 : scrollTop;
    },
  };
}
