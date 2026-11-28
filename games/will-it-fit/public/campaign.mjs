import { cellsFor } from './engine.mjs';

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

export const CHAPTERS = freeze([
  { id: 'coast', title: 'Saltwind Coast', place: 'Coastal route', accent: '#f1b367', ink: '#53351f', scene: 'coast', stamp: 'COAST' },
  { id: 'city', title: 'Lantern City', place: 'City break', accent: '#f39986', ink: '#58283a', scene: 'city', stamp: 'CITY' },
  { id: 'alpine', title: 'Pineglass Pass', place: 'Alpine line', accent: '#98d2c6', ink: '#244749', scene: 'alpine', stamp: 'ALPINE' },
]);

// Atlas indices and upright footprints are shared by every trip and illustrated tray item.
const catalog = [
  ['S', 'shoe', 'Sneaker', '#e88476', [[0, 0], [0, 1], [0, 2], [1, 2]]],
  ['C', 'camera', 'Camera', '#e3af63', [[0, 0], [1, 0], [0, 1], [1, 1]]],
  ['B', 'book', 'Paperback', '#6dafaa', [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]]],
  ['H', 'headphones', 'Headphones', '#a599d1', [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]]],
  ['T', 'shirt', 'T-shirt', '#e89cae', [[0, 0], [1, 0], [2, 0], [1, 1]]],
  ['W', 'bottle', 'Water bottle', '#7ebacf', [[0, 0], [0, 1], [0, 2]]],
  ['K', 'keys', 'Keys', '#ddbb68', [[0, 0], [0, 1], [1, 1]]],
  ['M', 'mug', 'Travel mug', '#92b48e', [[0, 0], [0, 1], [1, 1]]],
  ['R', 'brush', 'Hairbrush', '#dc9d76', [[0, 0], [0, 1], [0, 2]]],
];
export const ITEMS = freeze(catalog.map(([, kind, name, color, cells], art) => ({ kind, name, color, cells, art })));
const itemsByLetter = new Map(catalog.map(([letter], art) => [letter, ITEMS[art]]));

// Each letter draws a known upright footprint in one of its four turns. The maps are packing
// witnesses. A # is a pocket and a . is an empty square in the three introductory bags.
const stops = [
  [
    ['Beach Bus', 'Grab a camera and catch the first bus to the beach.', ['BB.CC', 'BBKCC', 'BBKK.']],
    ['Reef Walk', 'Low tide is at noon. The water bottle needs to lie flat in this shallow bag.', ['WWWMCC', '..MMCC']],
    ['Lighthouse Steps', 'There’s a reading bench halfway up. Make room for the paperback.', ['#RRRK', 'BBBKK', 'BBBCC', '#..CC']],
    ['Boardwalk Snacks', 'The snack stand opens just as the boardwalk lights come on.', ['CCT##', 'CCTTW', 'MMTSW', 'MSSSW']],
    ['Tidepool Kit', 'Take the quiet path down to the tidepools before the water comes back.', ['##MM#', '#WMCC', 'HWHCC', 'HWHKK', 'HHHK#']],
    ['Ferry Crossing', 'Pick a seat on the open deck for the shortest crossing of the day.', ['MMBBB', 'MWBBB', 'HWHT#', 'HWHTT', 'HHHT#']],
    ['The Shell Shop', 'Find the little shop that keeps its best shells in jam jars.', ['CCMMKK', 'CCMSKT', 'BBBSTT', 'BBBSST']],
    ['Beachside Breakfast', 'Hot coffee and toast are waiting at the end of the pier.', ['SSTTT', 'HSHTK', 'HSHKK', 'HHHCC', 'WWWCC']],
    ['Last Swim', 'There’s time for one more dip before the beach flags come down.', ['HHH##', 'HWHCC', 'HWHCC', 'SWTBB', 'STTBB', 'SSTBB']],
    ['Sundown Crossing', 'The last ferry leaves just as the windows along the bay turn gold.', ['HHHWKK', 'HRHWK#', 'HRHWBB', 'MRCCBB', 'MMCCBB']],
  ],
  [
    ['Pocket Itinerary', 'Start with the back lanes while the shutters are coming up.', ['BBBT##', 'BBBTTK', 'HHHTKK', 'HWWWCC', 'HHH#CC']],
    ['Night Market', 'Follow the lanterns to the stall with the longest line.', ['BBBT#', 'BBBTT', 'HHHTK', 'HRHKK', 'HRHM#', '#RMM#']],
    ['Museum Morning', 'The first gallery opens before the rest of the city wakes up.', ['SSKKCC', 'HSHKCC', 'HSHRRR', 'HHHBBB', 'WWWBBB']],
    ['After the Rain', 'The rain has cleared and the covered walkways are still dripping.', ['SSSTMM', 'SWTTTM', 'HWHBBB', 'HWHBBB', 'HHHRRR']],
    ['Case of Records', 'Try the listening booth in the tiny record shop by the tram stop.', ['BBBRCC', 'BBBRCC', 'HHHRMM', 'HWWWTM', 'HHHTTT']],
    ['The Long Way Home', 'Take the tram that loops through the old streets before it heads home.', ['HHHBBB', 'HWHBBB', 'HWHKKT', 'SWMKTT', 'SMMCCT', 'SS#CC#']],
    ['Riverside Frames', 'Bring the camera to the footbridge while the light still reaches the water.', ['SCCHHH', 'SCCHRH', 'SSTHRH', 'MTTTRW', 'MMBBBW', '##BBBW']],
    ['Between Stations', 'Your connection leaves from the station across the square.', ['#MMBBB', 'KKMBBB', '#KTHHH', '#TTHSH', 'CCTHSH', 'CC##SS']],
    ['Rooftop Set', 'A friend saved you a spot by the speakers for the rooftop show.', ['WWWRRR', '#HHHM#', 'SSSHMM', 'SHHHBB', 'KKCCBB', '#KCCBB']],
    ['Midnight Train', 'Listen for the platform call when the station clock strikes twelve.', ['S#TKKCC', 'STTTKCC', 'SSHHHBB', 'MRRRHBB', 'MMHHHBB']],
  ],
  [
    ['Valley Transfer', 'Switch to the little mountain bus at the foot of the pass.', ['#MBBB#', 'MMBBB#', 'HHHSCC', 'HSSSCC', 'HHHTTT', '#RRRT#']],
    ['Cabin Radio', 'Pack for a night in the cabin where the forecast comes over the radio.', ['HHHSSS', 'HWHST#', 'HWHTTT', 'KWCCBB', 'KKCCBB', '#RRRBB']],
    ['First Chair', 'The first lift is running and the ridgeline is still in shadow.', ['SSSHHH#', 'SBBHRHW', '#BBHRHW', 'KBBMRTW', 'KKMMTTT']],
    ['Snow Line', 'Follow the path until the first snow starts to stick to the pines.', ['SSSHHH', 'SCCHRH', 'TCCHRH', 'TTBBR#', 'TMBBKK', 'MMBB#K']],
    ['Hot Drinks at Altitude', 'Take your mug up to the hut and warm your hands by the stove.', ['#RMMK#', 'HRHMKK', 'HRHBBB', 'HHHBBB', 'CCSSS#', 'CCSWWW']],
    ['Weather Window', 'A break in the clouds gives you time to cross the exposed saddle.', ['SSHHHCC', '#SHWHCC', 'TSHWHBB', 'TTMWKBB', 'TMMKKBB']],
    ['Ridge Camp', 'The best campsite is tucked behind a low wall of stone.', ['#BBBWWW', '#BBBMM#', 'CCRSSM#', 'CCRHSH#', '#TRHSH#', 'TTTHHH#']],
    ['Blue Hour', 'The pines turn blue just before the first light reaches the ridge.', ['KK#HHH', '#KSHWH', 'CCSHWH', 'CCSSW#', 'BBBRT#', 'BBBRTT', '###RT#']],
    ['Last Lift', 'Get everything zipped before the last lift down shuts its doors.', ['##KBBB#', '#KKBBB#', 'MMCCWWW', 'MTCCHHH', '#TTRRRH', '#T##HHH']],
    ['Summit Post', 'Mail your last postcard from the red box at the top of the pass.', ['##TTT##', 'KKMTBBB', '#KMMBBB', '#HHHSCC', 'RRRHSCC', '#HHHSS#']],
  ],
];

const poses = ITEMS.map(item => Array.from({ length: 4 }, (_, rotation) => cellsFor(item, rotation)));
const mod = (value, base) => ((value % base) + base) % base;

function tripFromLayout({ id, title, story, chapter, layout }, seed = 0) {
  const cols = layout[0].length;
  const rows = layout.length;
  const blocked = [];
  const footprints = new Map();

  for (const [y, line] of layout.entries()) {
    if (line.length !== cols) throw new TypeError(`${id}: uneven suitcase rows`);
    for (const [x, letter] of [...line].entries()) {
      if (letter === '#') {
        blocked.push([x, y]);
      } else if (letter !== '.') {
        if (!footprints.has(letter)) footprints.set(letter, []);
        footprints.get(letter).push([x, y]);
      }
    }
  }

  const pieces = [];
  const solution = [];
  for (const [letter, cells] of footprints) {
    const item = itemsByLetter.get(letter);
    if (!item) throw new TypeError(`${id}: unknown item ${letter}`);
    const x = Math.min(...cells.map(cell => cell[0]));
    const y = Math.min(...cells.map(cell => cell[1]));
    const local = cells.map(([cx, cy]) => [cx - x, cy - y]);
    const solvedTurn = poses[item.art].findIndex(pose => (
      pose.length === local.length && pose.every(([dx, dy], index) => dx === local[index][0] && dy === local[index][1])
    ));
    if (solvedTurn < 0) throw new TypeError(`${id}: invalid ${item.kind} footprint`);

    const pieceId = letter.toLowerCase();
    const artRotation = (seed >>> (item.art * 3)) & 3;
    pieces.push({ ...item, id: pieceId, cells: poses[item.art][artRotation], artRotation });
    solution.push({ id: pieceId, x, y, rotation: mod(solvedTurn - artRotation, 4) });
  }

  return freeze({ id, title, story, chapter, cols, rows, blocked, pieces, solution, par: pieces.length });
}

const routes = stops.flatMap((legs, chapter) => legs.map(([title, story, layout]) => ({
  title, story, layout, chapter: CHAPTERS[chapter].id,
})));
export const TRIPS = freeze(routes.map((route, index) => tripFromLayout({ ...route, id: `trip-${index + 1}` })));

const singaporeCalendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Singapore',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function singaporeDay(date) {
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const parsed = new Date(`${date}T00:00:00Z`);
    if (Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date) return date;
    throw new TypeError('Invalid daily date');
  }
  const instant = new Date(date);
  if (!Number.isFinite(instant.getTime())) throw new TypeError('Invalid daily date');
  return singaporeCalendar.format(instant);
}

function rotateLayout(layout, turns) {
  for (let turn = 0; turn < turns; turn++) {
    layout = Array.from({ length: layout[0].length }, (_, x) => layout.map(line => line[x]).reverse().join(''));
  }
  return layout;
}

// Keep this source pool fixed so a shared daily link always opens the same bag.
const dailyRoutes = routes.slice(3, 30);

export function dailyTrip(date = new Date()) {
  const day = singaporeDay(date);
  const dayNumber = Date.parse(`${day}T00:00:00Z`) / 86_400_000;
  // A stride of 11 visits all 27 routes in the pool before repeating any route.
  const route = dailyRoutes[mod(dayNumber * 11, dailyRoutes.length)];
  const seed = [...day].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619), 2166136261);
  return tripFromLayout({
    ...route,
    id: `daily2-${day}`,
    title: `Daily suitcase · ${day}`,
    story: 'Everyone gets the same suitcase today. See how neatly you can pack it.',
    layout: rotateLayout(route.layout, (seed >>> 28) & 3),
  }, seed);
}

export function rating(puzzle, moves, hints) {
  const par = puzzle.par ?? puzzle.pieces.length;
  if (moves <= par && hints === 0) return 3;
  if (moves <= par + 2 && hints <= 1) return 2;
  return 1;
}

export function nextTripIndex(completed = {}) {
  if (completed instanceof Set) return TRIPS.findIndex(({ id }) => !completed.has(id));
  return TRIPS.findIndex(({ id }) => !completed[id]);
}
