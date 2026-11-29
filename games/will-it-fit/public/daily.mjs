import { ITEMS } from './campaign.mjs';
import { cellsFor } from './engine.mjs';

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

// Immutable daily3 witnesses. These are independent of the campaign and its daily2 pool.
// Generated offline, then named and committed. # = wheel pocket; . = breathing room.
// Future catalogs need a new ID version; changing these maps would change shared links.
const departures = [
  ['Harbour Sketchbook', 'coast', 'Take the early ferry with a book, a camera and a little room to spare.', ['#.MKK', 'BBMMK', 'BB.CC', 'BB#CC']],
  ['Sea Glass Morning', 'coast', 'A quiet corner of the beach is waiting beyond the dunes.', ['#TKK#', 'TTKBB', 'HTHBB', 'H.HBB', 'HHH#.']],
  ['The Painted Pier', 'coast', 'Follow the painted railings to the little café over the water.', ['RHHHT#', 'RH.TTT', 'RHHHBB', 'CC.KBB', 'CCKKBB']],
  ['Radio by the Bay', 'coast', 'Find a bench where the bay is calm enough to hear your favourite song.', ['R#HHH', 'R.H.H', 'RKHMH', 'KKMM#']],
  ['Dune Path Detour', 'coast', 'The sandy path takes longer, but the view is worth packing for.', ['WWW#CC', 'KTTTCC', 'KKTH.H', 'SSSH.H', 'S##HHH']],
  ['Open Deck Afternoon', 'coast', 'Keep your camera close as the ferry rounds the headland.', ['HHHCCW', '#.HCCW', 'HHHSMW', '.SSSMM']],
  ['A Beach Picnic', 'coast', 'Make room for a slow afternoon where the path meets the sand.', ['WWWMMKK', 'RCCMT.K', 'RCCSTT.', 'RSSST##']],
  ['Window Seat West', 'coast', 'The coastal bus follows the water all the way to the final stop.', ['RRRBBB', 'TTTBBB', 'HTH.KK', 'H.HCCK', 'HHHCC#']],
  ['Pebble Beach Pause', 'coast', 'Take the paperback down to the smooth stones by the shore.', ['WBBBT.', 'WBBBTT', 'WCCHTH', 'KCCH.H', 'KK#HHH']],
  ['Golden Jetty', 'coast', 'The jetty turns gold for a few minutes before the lamps come on.', ['BBBWWW', 'BBBRRR', '#HHHSS', 'KK.H.S', 'KHHH#S']],
  ['Tram Stop Tea', 'city', 'There is time for one warm drink before the next tram arrives.', ['WT#M#', 'WTTMM', 'WTHHH', 'CC..H', 'CCHHH']],
  ['A Bookshop Upstairs', 'city', 'Climb the narrow stairs to the bookshop above the old arcade.', ['#KBBBR', 'KKBBBR', 'HHHSMR', 'H..SMM', 'HHHSS#']],
  ['Saturday Side Street', 'city', 'Take comfortable shoes and leave the main road behind.', ['KKBB.', 'KSBB#', '#SBBM', '.SSMM']],
  ['Listening Room', 'city', 'The little music shop keeps its quietest room at the back.', ['HHHKK', 'HWHTK', 'HWHTT', '.W#T.']],
  ['Flowers at the Station', 'city', 'Pause by the flower stall while the morning train rolls in.', ['MMTCC', 'MTTCC', '#KTWR', 'KK.WR', '##.WR']],
  ['Lantern Alley Supper', 'city', 'Follow the warm light between the food stalls and the old shopfronts.', ['MMTSSS#', 'MTTSHHH', 'CCTKK.H', 'CC.KHHH']],
  ['The Courtyard Café', 'city', 'There is a table in the courtyard with just enough shade for reading.', ['CCBBW', 'CCBBW', '.TBBW', 'TTTM#', '.##MM']],
  ['Paper Lantern Walk', 'city', 'Take a gentle loop through the streets as the lanterns light up.', ['HHHT#', 'H.TTT', 'HHHKK', '.WWWK']],
  ['Last Tram Home', 'city', 'Keep a little space for the things you found along the way.', ['WBBB##S', 'WBBBSSS', 'WT.M.KK', 'TTTMM#K']],
  ['Mountain Bus Window', 'alpine', 'The road climbs slowly enough to watch the pines pass the window.', ['W.T#R', 'WTTTR', 'WCCKR', '.CCKK']],
  ['Cabin Reading Light', 'alpine', 'Pack a book and settle in before the last light leaves the valley.', ['MMTRRR', 'MTTTBB', 'WHHHBB', 'WH.HBB', 'WH.H##']],
  ['Trailhead Postbox', 'alpine', 'Post a note at the trailhead before taking the path into the trees.', ['.TTTRRR', 'CCTBBB#', 'CCSBBBK', 'SSS.#KK']],
  ['Pinecone Picnic', 'alpine', 'A sheltered clearing makes a good place to stop and listen.', ['.SSSKK', 'HSHCCK', 'H.HCCM', 'HHH#MM']],
  ['Winding Ridge', 'alpine', 'The ridge path bends around the rocks before opening to the view.', ['T#H#H', 'TTH.H', 'T.HHH', 'KRRRS', 'KKSSS']],
  ['Rain on the Cabin Roof', 'alpine', 'Bring the quiet essentials for a rainy afternoon indoors.', ['HHHBBR', '#.HBBR', 'HHHBBR', '.TMMCC', 'TTTMCC']],
  ['The Lookout Mug', 'alpine', 'Carry something warm to the little lookout above the trees.', ['MMHHH', 'M.HRH', 'CCHRH', 'CC#R.']],
  ['A Clearing at Dawn', 'alpine', 'The forest is still waking up when you reach the clearing.', ['#.#SS', 'THHHS', 'TT.HS', 'THHHK', 'RRRKK']],
  ['Valley Farewell', 'alpine', 'One last photograph, one last page, and the bus back down the valley.', ['RBBBM#', 'RBBBMM', 'R.SCC.', 'SSSCC#']],
];

const letters = 'SCBHTWKMR';
const poses = ITEMS.map(item => Array.from({ length: 4 }, (_, rotation) => cellsFor(item, rotation)));

// Decode the explicit witnesses once. This is bounded shape matching, not puzzle search.
function catalogPuzzle([title, chapter, story, layout], index) {
  const blocked = [];
  const occupied = new Map();
  layout.forEach((row, y) => [...row].forEach((letter, x) => {
    if (letter === '#') blocked.push([x, y]);
    else if (letter !== '.') {
      if (!occupied.has(letter)) occupied.set(letter, []);
      occupied.get(letter).push([x, y]);
    }
  }));
  const pieces = [];
  const solution = [];
  for (const [letter, cells] of occupied) {
    const art = letters.indexOf(letter);
    if (art < 0) throw new TypeError('Unknown daily object');
    const x = Math.min(...cells.map(cell => cell[0]));
    const y = Math.min(...cells.map(cell => cell[1]));
    const local = cells.map(([cx, cy]) => [cx - x, cy - y]);
    const rotation = poses[art].findIndex(pose => pose.length === local.length &&
      pose.every(([cx, cy], i) => cx === local[i][0] && cy === local[i][1]));
    if (rotation < 0) throw new TypeError('Invalid daily footprint');
    const id = letter.toLowerCase();
    pieces.push({ ...ITEMS[art], id, artRotation: 0 });
    solution.push({ id, x, y, rotation });
  }
  return freeze({ id: `daily3-catalog-${index + 1}`, title, story, chapter, cols: layout[0].length,
    rows: layout.length, blocked, pieces, solution, par: pieces.length });
}

export const DAILY_CATALOG = freeze(departures.map(catalogPuzzle));
const calendar = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit' });
const dayMillis = 86400000;
const epochDay = Date.parse('2026-11-29T00:00:00Z') / dayMillis;

export function singaporeDay(date = new Date()) {
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const instant = new Date(`${date}T00:00:00Z`);
    if (Number.isFinite(instant.getTime()) && instant.toISOString().slice(0, 10) === date) return date;
    throw new TypeError('Invalid daily date');
  }
  if (!(date instanceof Date) && typeof date !== 'string' && typeof date !== 'number') throw new TypeError('Invalid daily date');
  const instant = new Date(date);
  if (!Number.isFinite(instant.getTime())) throw new TypeError('Invalid daily date');
  return calendar.format(instant);
}

export function dailyDeparture(date = new Date()) {
  const day = singaporeDay(date);
  const dayNumber = Date.parse(`${day}T00:00:00Z`) / dayMillis - epochDay;
  const index = ((dayNumber % DAILY_CATALOG.length) + DAILY_CATALOG.length) % DAILY_CATALOG.length;
  return freeze({ ...DAILY_CATALOG[index], id: `daily3-${day}` });
}
