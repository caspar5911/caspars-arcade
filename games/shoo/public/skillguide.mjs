// ⚡ The page about the power-ups in a race: a picture and a few words for each.
import { drawSkill } from './render.mjs';

const ATTACKS = [
  ['uncle', 'Uncle Goes Crazy', 'Uncle throws a giant slipper at everyone else.', 'Get out of the red zone.'],
  ['crow', 'Angry Crow', 'A crow goes after the nearest pigeon ahead of you. Nobody ahead? Then the nearest behind.', 'It copies your height, then turns red and dives. Move then!'],
  ['mynah', 'Mynah Mafia', 'Everyone else splits into three for 3 seconds. All three flap when they tap.', 'Fakes go poof when they hit something. The one left is you.'],
  ['blackout', 'Blackout', 'Lights out for everyone else for 2 seconds.', 'Stay in the middle and use the light around you.'],
  ['chope', 'Chope!', 'A giant tissue tower reserves the top or the bottom of everyone else’s way.', 'Follow the green arrow: fly high or fly low.'],
  ['buffet', 'Free Buffet', 'Everyone else blows up to twice their size for 5 seconds, and a bigger body is easier to hit. Fat pigeons get even fatter!', 'Squeeze through the middle of every gap, and stay off the floor.'],
  ['monsoon', 'Monsoon', 'Water rises under everyone else for 4 seconds. Touching it is a crash.', 'Fly high.'],
];
// (not power-ups: always the same, in other places every race, and nothing to hold or press)
const ON_THE_MAP = [
  ['kopi', 'Kopi Boost', 'Touch it and you fly faster for 2 seconds. No button to tap.', 'A crash spills it.'],
  ['wind', 'Fan Wind', 'Stay in the blue wind and you go faster and faster. Leave it and you slow down again.', 'It blows close to the tables or signs, so watch out. Only in solo races for now.'],
];
const HELP = [
  ['ghost', 'Ghost Pigeon', 'Fly through everything for 3 seconds. Attacks go right through you too.', 'The floor still counts!'],
  ['rice', 'Extra Rice', 'Carry a packet of rice. Your next crash costs you no time.', 'One packet at a time.'],
  ['otter', 'Otter Gang', 'Otters bring you 2 more power-ups.', 'Use them one after the other.'],
];

/** Made when it's first opened. */
export function createSkillGuide() {
  let page = null;
  return {
    open() { (page ??= build()).open(); },
    close() { page?.close(); },
  };
}

function build() {
  const make = (tag, props = {}, ...children) => {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...children);
    return element;
  };
  const pictures = [];
  const list = (skills, label) => make('ul', {}, ...skills.map(([kind, name, what, tip]) => {
    const canvas = make('canvas', { width: 360, height: 270, ariaHidden: 'true' });
    pictures.push([canvas, kind]);
    return make('li', {}, canvas, make('div', {}, make('b', { textContent: name }), make('p', { textContent: what }),
      make('small', {}, make('strong', { textContent: label }), ` ${tip}`)));
  }));
  const back = make('button', { type: 'button', textContent: '‹ Back' });
  const inside = make('div', { className: 'inside' },
    make('ol', {}, make('li', { textContent: 'Fly through a bubble to get a power-up.' }),
      make('li', { textContent: 'Tap the round button (or X) to use it.' }),
      make('li', { textContent: 'Pick up another one and the first goes off by itself.' })),
    make('p', { className: 'note', textContent: 'It’s pure luck, and the same luck for everyone.' }),
    make('h3', { textContent: '⚔️ Attack the others' }), list(ATTACKS, 'If it hits you:'),
    make('h3', { textContent: '💪 Help yourself' }), list(HELP, 'Good to know:'),
    make('h3', { textContent: '☕ Around the map' }), make('p', { className: 'note', textContent: 'Four kopi and three fans in a race, in new places each time. The same places for everyone.' }), list(ON_THE_MAP, 'Good to know:'));
  const dialog = make('dialog', { id: 'skillsRoom', className: 'room', ariaLabel: 'Power-ups' },
    make('header', {}, back, make('h2', { textContent: '⚡ Power-ups' }), make('span')), inside);
  back.addEventListener('click', () => dialog.close());
  document.body.append(dialog);
  return {
    open() {
      for (const [canvas, kind] of pictures.splice(0)) drawSkill(canvas, kind); // (once, when first looked at)
      dialog.showModal();
      inside.scrollTop = 0;
    },
    close() { if (dialog.open) dialog.close(); },
  };
}
