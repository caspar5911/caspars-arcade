// Drawings for Hawker Rush, all as inline SVG (made here in code; no image files). One soft, rounded style:
// customers, cups and plates (drawn from what's in them, so a half-made dish looks half made), the jars and
// stations of the kitchen, and the stall.

const svg = (w, h, body, cls = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;

// ---------------------------------------------------------------------------------------------------- food
const LIQUID = { kopi: '#4a2614', teh: '#b65a1c', yuan: '#5e2f17', puer: '#7a2e14', chrys: '#e6c04a' };
const MILKY = { kopi: '#8a5634', teh: '#d68a4c', yuan: '#9a5a30' };
const EVAP = { kopi: '#a0714c', teh: '#dc9d63', yuan: '#a8683c' }; // (with evaporated milk: kopi-C, teh-C)

/** A cup (in the side view) from what's in it: kopi or teh, condensed milk, ice. */
export function cup(has = [], size = 60) {
  const kopi = has.includes('kopi'), teh = has.includes('teh');
  const drink = kopi && teh ? 'yuan' : kopi ? 'kopi' : teh ? 'teh' : has.includes('puer') ? 'puer' : has.includes('chrys') ? 'chrys' : null; // (both: yuan yang)
  const milk = has.includes('milk'), evap = has.includes('evap');
  const ice = has.includes('ice');
  let fill = '';
  if (drink) fill = milk ? MILKY[drink] : evap ? EVAP[drink] : LIQUID[drink];
  else if (milk) fill = '#f4ead3';
  else if (evap) fill = '#f8f3ea';
  const level = drink ? 20 : milk || evap ? 46 : 60; // (milk alone: a little at the bottom)
  const liquid = fill
    ? `<path d="M13 ${level} L47 ${level} L44 52 Q30 56 16 52 Z" fill="${fill}"/>` +
      (drink ? '' : `<path d="M13.4 ${level} Q30 ${level + 4} 46.6 ${level}" fill="none" stroke="${milk ? '#c9b07a' : '#cdbfa6'}" stroke-width="1.6"/>`) +
      (milk && drink ? `<path d="M16 50 Q30 54 44 50 L44 52 Q30 56 16 52 Z" fill="#f4ead3" opacity=".7"/>` : '') +
      (evap && drink ? `<path d="M17 ${level + 4} q6 -3 12 0 t12 0" fill="none" stroke="#fbf6ec" stroke-width="2.2" opacity=".75"/>` : '') +
      (drink === 'yuan' ? `<path d="M15 ${level + 9} q8 -6 15 0 t15 -1" fill="none" stroke="${milk ? '#e0a066' : '#c96a26'}" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M17 ${level + 20} q7 -5 13 0 t13 0" fill="none" stroke="${milk ? '#e0a066' : '#c96a26'}" stroke-width="4" stroke-linecap="round" opacity=".8"/>` : '')
    : '';
  const flower = drink === 'chrys' ? '<g fill="#fff6c0" stroke="#d9a400" stroke-width=".8">' + Array.from({ length: 8 }, (_, k) => `<ellipse cx="${30 + 6 * Math.cos(k * Math.PI / 4)}" cy="${level + 4 + 2.4 * Math.sin(k * Math.PI / 4)}" rx="3" ry="1.6" transform="rotate(${k * 45} ${30 + 6 * Math.cos(k * Math.PI / 4)} ${level + 4 + 2.4 * Math.sin(k * Math.PI / 4)})"/>`).join('') + `<circle cx="30" cy="${level + 4}" r="2.4" fill="#ffb03a"/></g>`
    : drink === 'puer' ? `<path d="M17 ${level + 4} q6 -2 12 0" stroke="#b05a30" stroke-width="1.6" fill="none" opacity=".8"/>` : '';
  const cubes = ice
    ? `<rect x="17" y="${level - 3}" width="9" height="9" rx="2" fill="#dff6ff" stroke="#9fd8ef" transform="rotate(-12 21 ${level})"/>` +
      `<rect x="31" y="${level - 1}" width="9" height="9" rx="2" fill="#dff6ff" stroke="#9fd8ef" transform="rotate(10 35 ${level})"/>`
    : '';
  const steam = drink && !ice
    ? '<g class="steam" stroke="#ffffffaa" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M22 14 q-4 -5 0 -10"/><path d="M33 14 q-4 -5 0 -10"/></g>'
    : '';
  return svg(60, 60,
    steam +
    `<path d="M10 16 L50 16 L46 54 Q30 59 14 54 Z" fill="#ffffff22" stroke="#f4f1ea" stroke-width="2.5"/>` +
    liquid + flower + cubes +
    `<path d="M48 24 q12 2 9 14 q-2 9 -11 9" fill="none" stroke="#f4f1ea" stroke-width="3"/>`, 'food');
}

/** A plate from what's on it (toast, kaya, butter, rice, chicken, cucumber, chilli, satay, peanut sauce). */
export function plate(has = []) {
  const on = i => has.includes(i);
  let food = '';
  if (on('rice')) food += '<ellipse cx="25" cy="34" rx="15" ry="9" fill="#fbfaf3" stroke="#e6e1d2"/><path d="M14 33 q11 -9 22 0" fill="#ffffff"/>';
  if (on('chicken')) food += '<g><path d="M33 27 l15 3 l-2 7 l-15 -3 Z" fill="#f2d3a5" stroke="#b97c3f"/><path d="M31 33 l15 3 l-2 6 l-15 -3 Z" fill="#f6dcb1" stroke="#b97c3f"/></g>';
  if (on('roast')) food += '<g><path d="M33 27 l15 3 l-2 7 l-15 -3 Z" fill="#c9773a" stroke="#7a3e14"/><path d="M31 33 l15 3 l-2 6 l-15 -3 Z" fill="#d68a48" stroke="#7a3e14"/>' +
    '<path d="M35 29 l10 2 M33 35 l10 2" stroke="#8f4a1a" stroke-width="1.2" opacity=".7"/></g>';
  if (on('cucumber') && !on('satay')) food += '<circle cx="14" cy="41" r="4.5" fill="#cde9a8" stroke="#3d8b3d" stroke-width="1.6"/><circle cx="21" cy="44" r="4.5" fill="#cde9a8" stroke="#3d8b3d" stroke-width="1.6"/>';
  if (on('chilli')) food += '<ellipse cx="46" cy="44" rx="6" ry="3.5" fill="#fff" stroke="#ccc"/><ellipse cx="46" cy="43.5" rx="4.5" ry="2.5" fill="#e0321f"/>';
  if (on('ginger')) food += '<ellipse cx="48" cy="31" rx="6" ry="3.5" fill="#fff" stroke="#ccc"/><ellipse cx="48" cy="30.5" rx="4.5" ry="2.5" fill="#e6cf6a"/>';
  if (on('toast')) {
    food += '<path d="M12 40 L30 22 L36 40 Z" fill="#e2a24f" stroke="#a0621f" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M28 40 L44 22 L50 40 Z" fill="#e8ad5b" stroke="#a0621f" stroke-width="2" stroke-linejoin="round"/>';
    if (on('kaya')) food += '<path d="M17 37 L29 26 L32 37 Z" fill="#8fb23c" opacity=".95"/><path d="M33 37 L43 26 L46 37 Z" fill="#8fb23c" opacity=".95"/>';
    if (on('butter')) food += '<rect x="25" y="30" width="10" height="7" rx="1.5" fill="#fff3a6" stroke="#d9b94a"/>';
    if (on('sugar')) food += '<g fill="#ffffff">' + [[18, 34], [22, 31], [26, 36], [36, 33], [40, 29], [43, 36], [31, 38]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2.2" height="2.2" rx=".4" transform="rotate(20 ${x} ${y})"/>`).join('') + '</g>';
  } else if (on('kaya') || on('butter') || on('sugar')) {
    if (on('sugar')) food += '<ellipse cx="38" cy="44" rx="8" ry="4" fill="#ffffff" stroke="#a8a090" stroke-width="1.2"/><path d="M33 43.4 q5 -3 10 0" fill="#eef2f6"/>';
    if (on('kaya')) food += '<ellipse cx="24" cy="38" rx="7" ry="4" fill="#8fb23c"/>';
    if (on('butter')) food += '<rect x="32" y="33" width="10" height="7" rx="1.5" fill="#fff3a6" stroke="#d9b94a"/>';
  }
  if (on('satay')) {
    for (let k = 0; k < 3; k++) {
      const y = 28 + k * 5;
      food += `<line x1="10" y1="${y + 6}" x2="46" y2="${y - 4}" stroke="#d8b98a" stroke-width="1.6"/>` +
        [0, 1, 2].map(j => `<circle cx="${18 + j * 7}" cy="${y + 3.6 - j * 2}" r="3.6" fill="#8a4a1e" stroke="#5a2c0e"/>`).join('');
    }
  }
  if (on('peanut')) food += '<ellipse cx="46" cy="42" rx="7" ry="4" fill="#fff" stroke="#ccc"/><ellipse cx="46" cy="41.5" rx="5.5" ry="3" fill="#b5772e"/>';
  // (with satay, the cucumber goes in front, clear of the sticks)
  if (on('cucumber') && on('satay')) food += '<circle cx="12" cy="45" r="4.5" fill="#cde9a8" stroke="#3d8b3d" stroke-width="1.6"/><circle cx="17" cy="50" r="4.5" fill="#cde9a8" stroke="#3d8b3d" stroke-width="1.6"/>';
  if (on('ketupat')) food += [[24, 46], [32, 48]].map(([x, y]) => `<g transform="rotate(45 ${x} ${y})"><rect x="${x - 4}" y="${y - 4}" width="8" height="8" rx="1.5" fill="#cfe39a" stroke="#6f8f2a" stroke-width="1.2"/><path d="M${x - 4} ${y} h8 M${x} ${y - 4} v8" stroke="#6f8f2a" stroke-width=".9"/></g>`).join('');
  return svg(60, 60, '<ellipse cx="30" cy="40" rx="27" ry="13" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/>' +
    '<ellipse cx="30" cy="39" rx="19" ry="8" fill="none" stroke="#e6e0d0" stroke-width="1.5"/>' + food, 'food');
}

/** A bowl: soft-boiled eggs and soy sauce; soups; ban mian (noodles in soup, dry with black sauce, or mala) and toppings. */
export function bowl(has = []) {
  const on = i => has.includes(i);
  let food = '';
  // what it's in first (soup, mala, black sauce), filling the bowl's mouth
  if (on('broth')) food += '<ellipse cx="30" cy="30" rx="23" ry="5.5" fill="#f3d98f"/><g fill="#fff3c4" opacity=".9"><circle cx="18" cy="30" r="1.4"/><circle cx="41" cy="29" r="1.1"/></g>';
  if (on('mala')) food += '<ellipse cx="30" cy="30" rx="23" ry="5.5" fill="#d8431f"/><g fill="#ffae3a" opacity=".85"><circle cx="18" cy="29.5" r="1.6"/><circle cx="40" cy="31" r="1.3"/><circle cx="29" cy="28.5" r="1"/></g>';
  if (on('blackSauce')) food += '<ellipse cx="30" cy="30" rx="21" ry="4.8" fill="#4a2a14"/>';
  // (laksa: orange curry with chilli oil; mee siam: red and tangy; lodeh: yellow vegetable curry)
  if (on('laksaGravy')) food += '<ellipse cx="30" cy="30" rx="23" ry="5.5" fill="#f0902e"/><g fill="#c0391a" opacity=".8"><circle cx="17" cy="30" r="1.8"/><circle cx="40" cy="29" r="1.5"/><circle cx="30" cy="31.5" r="1.2"/></g>' +
    '<path d="M20 28.6 q6 -2 12 0" stroke="#ffc27a" stroke-width="1.4" fill="none"/>';
  if (on('siamGravy')) food += '<ellipse cx="30" cy="30" rx="23" ry="5.5" fill="#e2533a"/><g fill="#ffb08a" opacity=".85"><circle cx="18" cy="29.5" r="1.2"/><circle cx="42" cy="30.5" r="1"/><circle cx="28" cy="31" r=".9"/></g>';
  if (on('lodeh')) food += '<ellipse cx="30" cy="30" rx="23" ry="5.5" fill="#f2c84a"/><g stroke-width="1.8" stroke-linecap="round"><path d="M16 30 l3 -1" stroke="#5cb85c"/><path d="M38 31 l3 -1.2" stroke="#ff8a3a"/><path d="M27 29 l3 .6" stroke="#5cb85c"/><path d="M44 29 l2 1" stroke="#e8e0c0"/></g>';
  if (on('beehoon')) {
    const c = on('siamGravy') ? '#f8b8a4' : on('laksaGravy') ? '#fbe6c4' : '#fbf6ec';
    const d = ['M12 29 q4 -5 8 0 t8 0 t8 0 t8 0 t6 0', 'M14 25 q4 -5 8 0 t8 0 t8 0 t8 0', 'M19 21 q4 -4 8 0 t8 0 t7 0'];
    food += `<g fill="none" stroke-linecap="round"><g stroke="#c9b48a" stroke-width="4">${d.map(x => `<path d="${x}"/>`).join('')}</g><g stroke="${c}" stroke-width="2.6">${d.map(x => `<path d="${x}"/>`).join('')}</g></g>`;
  }
  if (on('lontong')) food += [[16, 28], [25, 25.5], [34, 26], [43, 28], [21, 31], [30, 30.5], [39, 31]].map(([x, y]) => `<rect x="${x - 3.8}" y="${y - 3.2}" width="7.6" height="6.4" rx="1.4" fill="#fbf8ee" stroke="#7fae5a" stroke-width="1.3"/>`).join('');
  if (on('noodles')) {
    const c = on('blackSauce') ? '#b0702e' : on('mala') ? '#e8903e' : '#f2cf6b';
    food += `<g fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"><path d="M12 29 q4 -6 8 0 t8 0 t8 0 t8 0 t6 0"/><path d="M14 25 q4 -6 8 0 t8 0 t8 0 t8 0"/><path d="M19 21 q4 -5 8 0 t8 0 t7 0"/></g>`;
  }
  // toppings
  if (on('eggs')) {
    const y = on('noodles') ? 19 : 25; // (on top of the noodles, or alone in the bowl)
    food += `<ellipse cx="23" cy="${y}" rx="9" ry="6" fill="#fffdf4"/><circle cx="23" cy="${y}" r="3.6" fill="#f6b21b"/>` +
      `<ellipse cx="37" cy="${y + 1}" rx="9" ry="6" fill="#fffdf4"/><circle cx="37" cy="${y + 1}" r="3.6" fill="#f6b21b"/>`;
  }
  if (on('scallion')) food += '<g fill="none" stroke="#5cb85c" stroke-width="1.6">' + [[20, 28], [27, 30], [36, 28], [42, 30], [31, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join('') + '</g>';
  if (on('tofu')) food += [[23, 26], [33, 27], [28, 22]].map(([x, y]) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="7" rx="1.5" fill="#fffdf2" stroke="#bfae80" stroke-width="1.1"/>`).join('');
  if (on('mince')) food += '<g fill="#9a5a34" stroke="#6a3a1c" stroke-width=".6">' + [[22, 20], [26, 18], [30, 21], [25, 23], [33, 19], [20, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join('') + '</g>';
  if (on('anchovy')) food += '<g fill="#d9c7a8" stroke="#8a7656" stroke-width=".8">' + [[14, 23], [40, 22], [34, 26]].map(([x, y]) => `<path d="M${x} ${y} q4 -2 8 0 l2 -2 v4 l-2 -2 q-4 2 -8 0 Z"/>`).join('') + '</g>';
  if (on('spinach')) food += '<path d="M37 23 q6 -10 13 -4 q-4 7 -13 4 Z" fill="#3f9a3f" stroke="#246b24"/><path d="M41 22 q5 -3 8 -3" stroke="#a6dca0" stroke-width="1" fill="none"/>' +
    '<path d="M34 26 q2 -8 9 -6 q-2 6 -9 6 Z" fill="#4aa84a" stroke="#246b24"/>';
  if (on('mushroom')) food += [[38, 19], [44, 23]].map(([x, y]) => `<path d="M${x - 5} ${y} q5 -7 10 0 Z" fill="#8a5a36" stroke="#5a361c"/><rect x="${x - 1.5}" y="${y}" width="3" height="3.5" fill="#efe2c8"/>`).join('');
  if (on('fish')) food += [[18, 21], [27, 19], [22, 25]].map(([x, y]) => `<path d="M${x - 6} ${y + 2} q6 -7 13 -1 q-6 4 -13 1 Z" fill="#fbf7ef" stroke="#c9a090" stroke-width="1.2"/><path d="M${x - 3} ${y + .6} q3 -2 6 -1" stroke="#f0c8b8" stroke-width="1" fill="none"/>`).join('');
  if (on('driedChilli')) food += [[16, 25], [43, 26], [30, 17]].map(([x, y]) => `<path d="M${x - 4} ${y} q4 -3 8 0 q-4 2 -8 0 Z" fill="#a81c12" stroke="#6a0e08" stroke-width=".7"/>`).join('');
  if (on('peppercorn')) food += '<g fill="#7a2a18">' + [[20, 27], [24, 25], [37, 24], [40, 27], [28, 28], [33, 22], [15, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7"/>`).join('') + '</g>';
  if (on('soy')) food += '<path d="M15 28 q15 6 30 0 q-15 4 -30 0" fill="#3a2414" opacity=".85"/>';
  // laksa, mee siam and lontong's toppings
  if (on('fishcake')) food += [[17, 22], [25, 19.5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="2.6" fill="#fffaf2" stroke="#f08aa0" stroke-width="1.3"/>`).join('');
  if (on('taupok')) food += [[38, 19], [44, 23]].map(([x, y]) => `<rect x="${x - 3.6}" y="${y - 3.6}" width="7.2" height="7.2" rx="2.2" fill="#e8a840" stroke="#a0661a" stroke-width="1"/><path d="M${x - 2} ${y - 1.6} l2.4 1" stroke="#ffd27a" stroke-width="1"/>`).join('');
  if (on('taukwa')) food += [[36, 20], [43, 24]].map(([x, y]) => `<rect x="${x - 3.4}" y="${y - 3}" width="6.8" height="6" rx="1.2" fill="#f2deb0" stroke="#b08a4a" stroke-width="1"/>`).join('');
  if (on('cockleL')) food += [[16, 25], [22, 27.5], [28, 25]].map(([x, y]) => `<path d="M${x - 3.4} ${y + 1} q3.4 -5.4 6.8 0 Z" fill="#8a4a2a" stroke="#4a2410" stroke-width=".8"/><ellipse cx="${x}" cy="${y}" rx="1.8" ry="1.2" fill="#c0603a"/>`).join('');
  if (on('prawnL')) food += [[33, 21], [41, 23]].map(([x, y]) => `<path d="M${x} ${y} a4 4 0 1 1 4 4" stroke="#ff7a4a" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M${x + .4} ${y - 1.4} l1.4 1" stroke="#fff0e0" stroke-width=".8"/>`).join('');
  if (on('laksaLeaf')) food += '<g fill="#3f9a3f" stroke="#1e5a1e" stroke-width=".6">' + [[23, 17], [28, 15.5], [33, 18], [27, 20], [36, 15.5], [31, 21.5]].map(([x, y], k) => `<path d="M${x} ${y} l3.6 -1.8 l-.6 3.6 Z" transform="rotate(${k * 47} ${x} ${y})"/>`).join('') + '</g>';
  if (on('calamansi')) food += '<circle cx="46" cy="18" r="5" fill="#7cc35a" stroke="#3f7a2a" stroke-width="1.3"/><circle cx="46" cy="18" r="3.4" fill="#e8f6b0"/><path d="M46 15 v6 M43 18 h6" stroke="#9bd04a" stroke-width=".7"/>';
  if (on('pepper')) { // (sprinkled over the eggs, or into the empty bowl)
    const dy = on('eggs') ? 0 : 9;
    food += '<g fill="#2b2b2b">' + [[20, 24], [26, 22], [35, 25], [39, 23], [30, 27], [16, 27], [43, 27], [31, 21]].map(([x, y]) => `<circle cx="${x}" cy="${y + dy}" r="1.3"/>`).join('') + '</g>';
  }
  // (the bowl first, then what's in it, sitting on top)
  return svg(60, 60,
    '<path d="M6 30 Q30 30 54 30 Q52 52 30 54 Q8 52 6 30 Z" fill="#eaf3fb" stroke="#7fa8cc" stroke-width="2"/>' +
    '<path d="M10 38 Q30 42 50 38" fill="none" stroke="#7fa8cc" stroke-width="2"/>' + food, 'food');
}

/** A tall glass: lime juice, bandung, sugarcane, bubble tea... (the liquid's colour from what's in it), ice and pearls. */
export function glass(has = []) {
  const on = i => has.includes(i);
  // the drink itself (its colour from what's in it); every ingredient also leaves its own mark, so each add shows
  let fill = '';
  if (on('cane')) fill = on('lime') ? '#cfe37c' : '#e2e49a';
  else if (on('milkTea')) fill = '#c99a6b';
  else if (on('rose')) fill = on('freshMilk') ? '#ffb3c9' : '#ff6f9a';
  else if (on('freshMilk')) fill = '#fbf6ee';
  else if (on('lime')) fill = '#c6e97c';
  else if (on('brownSugar')) fill = '#9a5a2a';
  const top = fill ? 16 : 40; // (syrup alone: a layer at the bottom)
  let body = fill ? `<path d="M17.4 16 L42.6 16 L40.6 53 Q30 56 19.4 53 Z" fill="${fill}"/>` +
    `<path d="M17.6 16.5 Q30 20 42.4 16.5" fill="none" stroke="${mix(fill, '#6a4a2a', .28)}" stroke-width="1.6" opacity=".8"/>` : '';
  // syrup: a golden layer sinking to the bottom (the lime juice's sweetness)
  if (on('syrup')) body += `<path d="M18.9 ${Math.max(top, 41)} Q30 ${Math.max(top, 41) + 3} 41.3 ${Math.max(top, 41)} L40.6 53 Q30 56 19.4 53 Z" fill="#f4b223" opacity=".92"/>` +
    `<path d="M20 ${Math.max(top, 41) + 1.5} Q30 ${Math.max(top, 41) + 4.5} 40 ${Math.max(top, 41) + 1.5}" fill="none" stroke="#ffe08a" stroke-width="1.4" opacity=".9"/>`;
  if (on('brownSugar') && fill !== '#9a5a2a') body += '<g fill="none" stroke="#7a4320" stroke-width="3" opacity=".85" stroke-linecap="round"><path d="M19 22 q6 6 12 2 t10 2"/><path d="M19 34 q7 5 13 1 t9 3"/></g>';
  // fresh milk: a creamy swirl through whatever it's poured into
  if (on('freshMilk') && fill !== '#fbf6ee') body += '<path d="M20 30 q5 -4 10 0 t10 0" fill="none" stroke="#fffaf2" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>';
  if (on('freshMilk') && fill === '#fbf6ee') body += '<path d="M35 16.5 L42.6 16 L40.6 53 Q37.6 54.4 34 55 Z" fill="#e3d8c4"/><path d="M20 30 q5 -4 10 0 t10 0" fill="none" stroke="#d9cbb2" stroke-width="1.8" stroke-linecap="round"/>';
  // sugarcane: fresh from the press, with a froth on top
  if (on('cane')) body += '<path d="M17.4 16 L42.6 16 L42.3 21 Q30 23 17.7 21 Z" fill="#f7f6d6"/><g fill="#ffffff" stroke="#dfe0b0" stroke-width=".6">' +
    [[21, 18.5, 1.8], [26, 19.5, 1.4], [31, 18.4, 2], [36, 19.6, 1.5], [40, 18.6, 1.3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('') + '</g>';
  if (on('pearls')) body += '<g fill="#2b1a14">' + [[23, 50], [29, 51], [35, 50], [26, 46], [32, 46], [38, 46], [21, 46], [29, 42], [35, 42]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join('') + '</g>';
  if (on('cubes')) body += '<rect x="21" y="23" width="9" height="9" rx="2" fill="#e8f8ff" stroke="#7fc6e6" opacity=".95" transform="rotate(-12 25 27)"/><rect x="31" y="25" width="9" height="9" rx="2" fill="#e8f8ff" stroke="#7fc6e6" opacity=".95" transform="rotate(10 35 29)"/>';
  const straw = on('pearls') ? '<path d="M37 2 L31 46" stroke="#ff7aa8" stroke-width="5" stroke-linecap="round"/>'
    : fill && on('cubes') ? '<path d="M38 3 L33 40" stroke="#7fd0ff" stroke-width="2.6" stroke-linecap="round"/>' : '';
  const lime = on('lime') ? '<circle cx="44" cy="11" r="7" fill="#9bd04a" stroke="#5b8f1c" stroke-width="1.5"/><circle cx="44" cy="11" r="4.6" fill="#d9f0a5"/><path d="M44 6.4 v9.2 M39.4 11 h9.2" stroke="#9bd04a" stroke-width="1"/>' : '';
  return svg(60, 60, straw + body +
    '<path d="M16 8 L44 8 L41 54 Q30 57 19 54 Z" fill="#ffffff22" stroke="#eef7fb" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M16 8 L44 8 L41 54 Q30 57 19 54 Z" fill="none" stroke="#9fc3d6" stroke-width=".8" stroke-linejoin="round" opacity=".7"/>' + lime, 'food');
}

/** A bowl of shaved ice (ice kachang, chendol): the snowy mound and what goes over it. */
export function icebowl(has = []) {
  const on = i => has.includes(i);
  const ice = on('shaved');
  let food = '';
  if (ice) food += '<path d="M10 35 Q12 9 30 8 Q48 9 50 35 Z" fill="#f4fbff" stroke="#cfe6f2" stroke-width="1.5"/><g fill="#ffffff"><circle cx="22" cy="20" r="1.4"/><circle cx="37" cy="17" r="1.2"/></g>';
  const top = ice ? 0 : 22; // (no ice yet: the toppings sit in the bowl)
  // coconut milk: poured over, pooling round the foot of the ice (or in the bowl)
  if (on('coconut')) food += ice
    ? '<path d="M8 35 Q10 27 18 29 Q24 25 30 29 Q37 25 42 29 Q50 27 52 35 Z" fill="#fffaf0" stroke="#d9c9a0" stroke-width="1.2"/><path d="M19 29 q1 4 0 6 M36 28 q1 4 0 7" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round"/>'
    : '<ellipse cx="30" cy="35" rx="21" ry="4.5" fill="#fffaf0" stroke="#c9b68a" stroke-width="1.2"/>';
  if (on('colourSyrup')) food += ice
    ? '<path d="M14 30 Q18 14 26 10" stroke="#ff5a7a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/><path d="M30 9 Q36 18 34 32" stroke="#4fc87a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/><path d="M40 13 Q46 22 46 32" stroke="#ffd23f" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>'
    : '<ellipse cx="30" cy="34" rx="16" ry="3" fill="#ff7a9a"/>';
  if (on('jelly')) food += '<g fill="none" stroke="#4fbf5a" stroke-width="3" stroke-linecap="round">' + [[16, 33], [26, 34], [36, 33]].map(([x, y]) => `<path d="M${x} ${y - (ice ? 2 : 0)} q3 -3 6 0 t6 0"/>`).join('') + '</g>';
  if (on('beans')) food += '<g fill="#7a1f24">' + [[16, 33], [20, 31], [41, 32], [44, 30], [25, 34]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.6"/>`).join('') + '</g>';
  if (on('corn')) food += '<g fill="#ffd23f" stroke="#d9a400" stroke-width=".6">' + [[24, 14], [30, 12], [36, 15], [27, 18], [33, 19]].map(([x, y]) => `<circle cx="${x}" cy="${y + top}" r="2"/>`).join('') + '</g>';
  if (on('gula')) food += `<path d="M18 ${16 + top} q6 4 12 0 t12 0" stroke="#7a3e14" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M28 ${17 + top} v6" stroke="#7a3e14" stroke-width="2.4" stroke-linecap="round"/>`;
  if (on('sweetMilk')) food += `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M15 ${22 + top} q4 -6 8 0 t8 0 t8 0 t7 0" stroke="#c9a654" stroke-width="4.2"/>` +
    `<path d="M15 ${22 + top} q4 -6 8 0 t8 0 t8 0 t7 0" stroke="#fff1c2" stroke-width="2.6"/></g>`;
  return svg(60, 60,
    '<path d="M6 34 Q30 34 54 34 Q50 52 30 53 Q10 52 6 34 Z" fill="#ffe3ec" stroke="#e58aa8" stroke-width="2"/>' +
    '<rect x="22" y="52" width="16" height="4" rx="2" fill="#e58aa8"/>' + food, 'food');
}

/** Char kway teow: flat rice noodles and toppings, raw on a plate; or (cooked) glossy from the wok. */
export function kwayteow(has = [], cooked = false, colour = null) {
  const on = i => has.includes(i);
  const sauced = on('darkSauce');
  const c = colour ?? (cooked ? (sauced ? '#b8743c' : '#ecd49c') : '#fbf6ea');
  const edge = cooked || colour ? mix(c, '#4a2208', .45) : '#d9ceb4';
  // flat ribbons heaped up: each a soft outline, its colour, and a shine
  const ribbons = ['M12 41 q7 -6 13 0 t13 0 t11 -1', 'M10 35 q7 -6 13 0 t13 0 t13 0', 'M14 29 q7 -6 13 0 t13 0 t9 0', 'M19 23 q6 -5 11 0 t11 0'];
  let food = `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${edge}" stroke-width="6.4">${ribbons.map(d => `<path d="${d}"/>`).join('')}</g>` +
    `<g stroke="${c}" stroke-width="4.6">${ribbons.map(d => `<path d="${d}"/>`).join('')}</g>` +
    `<g stroke="#ffffff" stroke-width="1.2" opacity="${cooked || colour ? .45 : .7}">${ribbons.map(d => `<path d="${d}" transform="translate(0 -1.2)" stroke-dasharray="5 7"/>`).join('')}</g></g>`;
  if (sauced && !cooked && !colour) food += '<path d="M16 30 q8 5 14 -1 t14 2" stroke="#3a1c0a" stroke-width="2.4" fill="none" opacity=".85"/>';
  if (on('eggK')) food += cooked || colour ? '<g fill="#ffd54a">' + [[22, 30], [36, 36], [30, 24]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2.2"/>`).join('') + '</g>'
    : '<ellipse cx="38" cy="29" rx="7" ry="5" fill="#fff" stroke="#eee"/><circle cx="38" cy="29" r="3" fill="#f6b21b"/>';
  if (on('sprouts')) food += '<g stroke="#fbfbf0" stroke-width="2.4" stroke-linecap="round">' + [[14, 36, 8, -3], [40, 40, 7, 2], [24, 22, 7, 3], [44, 30, 6, -2], [30, 44, 7, -2], [10, 30, 6, 2]].map(([x, y, w, d]) => `<path d="M${x} ${y} l${w} ${d}"/>`).join('') + '</g>';
  if (on('cockles')) food += '<g fill="#a9673a" stroke="#6a3a1c" stroke-width=".8">' + [[19, 38], [33, 41], [45, 35]].map(([x, y]) => `<path d="M${x - 3} ${y} q3 -5 6 0 Z"/>`).join('') + '</g>';
  if (on('sausage')) food += '<g fill="#c0392b" stroke="#7a1a10" stroke-width=".8">' + [[26, 34], [40, 26], [18, 28]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2.4"/>`).join('') + '</g>';
  if (on('prawn')) food += '<g fill="none" stroke="#ff8a6a" stroke-width="3" stroke-linecap="round">' + [[28, 40], [44, 24]].map(([x, y]) => `<path d="M${x} ${y} a4 4 0 1 1 4 4"/>`).join('') + '</g>';
  if (cooked && !colour) food += '<path d="M24 22 l2 -3 M34 20 l1 -3" stroke="#5cb85c" stroke-width="1.8" stroke-linecap="round"/>';
  return svg(60, 60, (colour ? '' : PLATE) + food, 'food');
}

/** Fried carrot cake: white cubes of radish cake, raw; or (cooked) fried with egg, white or black (sweet sauce). */
export function carrotcake(has = [], cooked = false, colour = null) {
  const on = i => has.includes(i);
  const fried = cooked || colour;
  const c = colour ?? (cooked ? (on('sweetSauce') ? '#5c3214' : '#efd79a') : '#f7f3e8');
  let food = [[18, 34], [27, 30], [36, 34], [24, 39], [33, 40], [42, 39], [30, 24]].map(([x, y], k) =>
    `<rect x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" rx="${fried ? 3 : 1.5}" fill="${c}" stroke="${fried ? '#8a5a26' : '#d8cfb8'}" stroke-width="1.2" transform="rotate(${(k % 3 - 1) * 9} ${x} ${y})"/>`).join('');
  if (on('eggC')) food += fried ? '<g fill="#ffd54a" opacity=".95">' + [[22, 31], [38, 37], [30, 42]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.4"/>`).join('') + '</g>'
    : '<ellipse cx="44" cy="27" rx="7" ry="5" fill="#fff" stroke="#eee"/><circle cx="44" cy="27" r="3" fill="#f6b21b"/>';
  if (on('radish')) food += '<g fill="#a5692a">' + [[20, 28], [34, 27], [28, 36], [40, 33], [16, 38]].map(([x, y]) => `<rect x="${x}" y="${y}" width="3.2" height="2.6" rx=".6"/>`).join('') + '</g>';
  if (on('sweetSauce') && !fried) food += '<path d="M14 40 q8 -6 16 0 t14 -2" stroke="#3a1c0a" stroke-width="2.4" fill="none"/>';
  if (on('chilliC')) food += '<g fill="#e0321f">' + [[24, 33], [31, 39], [37, 30], [19, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3"/>`).join('') + '</g>';
  if (cooked && !colour) food += '<path d="M26 22 l2 -3 M36 24 l1 -3" stroke="#5cb85c" stroke-width="1.8" stroke-linecap="round"/>';
  return svg(60, 60, (colour ? '' : PLATE) + food, 'food');
}

/** A dish (on a counter, or in an order bubble) from its base and contents. */
export function dish(base, has, { face = false, cooked = false } = {}) {
  const art = base === 'cup' ? cup(has) : base === 'bowl' ? bowl(has) : base === 'pastry' ? pastry(has, cooked)
    : base === 'dough' ? dough(has, cooked) : base === 'glass' ? glass(has) : base === 'icebowl' ? icebowl(has)
      : base === 'kwayteow' ? kwayteow(has, cooked) : base === 'carrotcake' ? carrotcake(has, cooked) : base === 'leaf' ? leaf(has)
        : base === 'basket' ? basket(has, cooked) : base === 'claypot' ? claypot(has, cooked) : base === 'hotplate' ? hotplate(has)
          : base === 'dbowl' ? dbowl(has) : base === 'wafer' ? wafer(has) : base.startsWith('cf') ? caifan(base, has) : plate(has);
  return face ? art.replace('</svg>', (FACE[base] ?? FACE.plate) + '</svg>') : art;
}

const PLATE = '<ellipse cx="30" cy="42" rx="27" ry="12" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/>';

/** A curry puff (or a sardine puff): a pastry sheet with its filling, or (cooked) golden and crimped on a plate. */
export function pastry(has = [], cooked = false, colour = null) {
  const sardine = has.includes('sardine') || has.includes('sambal');
  if (cooked || colour) {
    const c = colour ?? (sardine ? '#d9913c' : '#e2a04a');
    if (sardine) {
      // a sardine puff: a plump triangle, a peek of red sambal at the seam
      return svg(60, 60, (colour ? '' : PLATE) +
        `<path d="M10 42 L30 12 L50 42 Q30 47 10 42 Z" fill="${c}" stroke="#9a5a1c" stroke-width="2" stroke-linejoin="round"/>` +
        Array.from({ length: 6 }, (_, i) => `<path d="M${14 + i * 6.4} ${43} q3 -3.5 6 0" fill="none" stroke="#9a5a1c" stroke-width="1.5"/>`).join('') +
        (colour ? '' : '<path d="M27 26 q3 -2 6 0" stroke="#c8321e" stroke-width="3" stroke-linecap="round"/>') +
        '<path d="M22 32 q4 -9 8 -14" stroke="#fff3c0" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/>', 'food');
    }
    return svg(60, 60, (colour ? '' : PLATE) +
      `<path d="M8 40 Q30 6 52 40 Z" fill="${c}" stroke="#9a5a1c" stroke-width="2" stroke-linejoin="round"/>` +
      Array.from({ length: 7 }, (_, i) => `<path d="M${12 + i * 6} ${40 - Math.sin((i + .5) / 7 * Math.PI) * 4} q3 -4 6 0" fill="none" stroke="#9a5a1c" stroke-width="1.6"/>`).join('') +
      '<path d="M18 30 q6 -10 14 -12" stroke="#fff3c0" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>', 'food');
  }
  let fill = '';
  if (has.includes('curry')) fill += '<ellipse cx="30" cy="34" rx="13" ry="7" fill="#e8a11c"/>';
  if (has.includes('sambal')) fill += '<ellipse cx="30" cy="34" rx="12" ry="6.5" fill="#c8321e"/><g fill="#ff7a5a" opacity=".7"><circle cx="25" cy="33" r="1.2"/><circle cx="34" cy="35" r="1"/></g>';
  if (has.includes('potato')) fill += '<rect x="21" y="29" width="7" height="7" rx="2" fill="#f2d27a" stroke="#c9a23a"/><rect x="31" y="31" width="7" height="7" rx="2" fill="#f2d27a" stroke="#c9a23a"/>';
  if (has.includes('sardine')) fill += '<g fill="#c9d3db" stroke="#7d8b96" stroke-width="1"><path d="M19 32 q6 -4 12 0 l3 -2.5 v5 l-3 -2.5 q-6 4 -12 0 Z"/><path d="M27 37 q6 -4 12 0 l3 -2.5 v5 l-3 -2.5 q-6 4 -12 0 Z"/></g>';
  return svg(60, 60, '<ellipse cx="30" cy="35" rx="25" ry="15" fill="#f6e6c0" stroke="#d6b77a" stroke-width="2"/>' +
    '<g fill="#fffaf0" opacity=".8"><circle cx="14" cy="32" r="1.2"/><circle cx="46" cy="38" r="1.2"/><circle cx="40" cy="27" r="1"/></g>' + fill, 'food');
}

/** Roti prata and friends (telur, bawang, murtabak, cheese, tissue): raw dough with fillings, or (cooked) golden on a plate. */
export function dough(has = [], cooked = false, colour = null) {
  const on = i => has.includes(i);
  const egg = on('egg'), onion = on('onion'), mutton = on('mutton'), cheese = on('cheese'), sugar = on('sugarD');
  if (cooked || colour) {
    const c = colour ?? '#e9b45e';
    const bits = (onion ? '<g fill="none" stroke="#b05aa8" stroke-width="2.2">' + [[21, 32], [33, 29], [40, 36], [27, 38]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2.4"/>`).join('') + '</g>' : '') +
      (mutton ? '<g fill="#7a3a24">' + [[22, 30], [30, 36], [38, 31], [26, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join('') + '</g>' : '');
    let body;
    if (sugar) {
      // roti tissue: a tall, crisp golden cone, dusted with sugar
      body = `<path d="M30 6 L46 44 Q30 49 14 44 Z" fill="${c}" stroke="#a8682a" stroke-width="2" stroke-linejoin="round"/>` +
        '<path d="M30 6 L24 45 M30 6 L36 45" stroke="#a8682a" stroke-width="1.2" opacity=".6"/>' +
        (colour ? '' : '<g fill="#ffffff">' + [[27, 20], [33, 24], [29, 30], [24, 36], [36, 34], [31, 40]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2" height="2" rx=".4"/>`).join('') + '</g>');
    } else if (mutton) {
      // murtabak: a big, thick parcel, cut into squares
      body = `<rect x="8" y="22" width="44" height="24" rx="5" fill="${c}" stroke="#a8682a" stroke-width="2.2"/><path d="M8 29 h44" stroke="#c98a40" stroke-width="1.4"/>` +
        '<path d="M22 22 v24 M38 22 v24 M8 34 h44" stroke="#a8682a" stroke-width="1.6" opacity=".75"/>' + bits +
        (egg ? '<path d="M10 40 h40" stroke="#f6c84a" stroke-width="2.4" opacity=".9"/>' : '');
    } else if (egg) {
      body = `<rect x="12" y="22" width="36" height="22" rx="5" fill="${c}" stroke="#a8682a" stroke-width="2"/><path d="M14 33 h32" stroke="#f6c84a" stroke-width="3"/>` + bits;
    } else {
      body = `<ellipse cx="30" cy="35" rx="22" ry="10" fill="${c}" stroke="#a8682a" stroke-width="2"/><path d="M14 33 q16 -8 32 0 M18 38 q12 -5 24 0" fill="none" stroke="#a8682a" stroke-width="1.4" opacity=".7"/>` + bits +
        (cheese ? '<path d="M16 34 q4 6 8 1 q4 5 8 0 q4 5 8 0 q3 4 6 -1" fill="#ffd23f" stroke="#e0a800" stroke-width="1.2"/>' : '');
    }
    return svg(60, 60, (colour ? '' : PLATE) + body +
      (sugar || mutton ? '' : '<g fill="#a8682a" opacity=".55"><circle cx="22" cy="32" r="1.6"/><circle cx="35" cy="36" r="1.8"/><circle cx="41" cy="31" r="1.3"/></g>'), 'food');
  }
  return svg(60, 60, '<ellipse cx="30" cy="38" rx="20" ry="11" fill="#fbf2dc" stroke="#d9c39a" stroke-width="2"/>' +
    '<ellipse cx="24" cy="34" rx="6" ry="3" fill="#ffffff" opacity=".7"/>' +
    (egg ? '<ellipse cx="32" cy="38" rx="9" ry="5" fill="#fff" stroke="#eee"/><circle cx="32" cy="38" r="3.6" fill="#f6b21b"/>' : '') +
    (onion ? '<g stroke="#b05aa8" stroke-width="1.8" fill="none">' + [[18, 40], [40, 36], [24, 44]].map(([x, y]) => `<path d="M${x} ${y} q2.5 -3 5 0"/>`).join('') + '</g>' : '') +
    (mutton ? '<g fill="#8a3a2a" stroke="#5a2216" stroke-width=".6">' + [[20, 35], [26, 41], [39, 41], [43, 37]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3"/>`).join('') + '</g>' : '') +
    (cheese ? '<rect x="22" y="33" width="14" height="8" rx="1.5" fill="#ffd23f" stroke="#e0a800" transform="rotate(-8 29 37)"/>' : '') +
    (sugar ? '<path d="M18 40 Q22 31 30 30 Q38 31 42 40 Z" fill="#ffffff" stroke="#c9c0aa" stroke-width="1.2"/><g fill="#dfe8f0">' +
      [[25, 36], [31, 34], [36, 37], [28, 38.5]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2" height="2" rx=".4" transform="rotate(20 ${x} ${y})"/>`).join('') + '</g>' : ''), 'food');
}

// ---------------------------------------------------------------------------------------------------- the newer stalls' food
const dots = (pts, r, attrs) => `<g ${attrs}>` + pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('') + '</g>';

/** Nasi lemak on a banana leaf: coconut rice, sambal, ikan bilis and peanuts, and what goes with it. */
export function leaf(has = []) {
  const on = i => has.includes(i);
  let food = '<path d="M3 37 Q12 18 31 16 Q50 17 57 33 Q49 51 30 53 Q11 52 3 37 Z" fill="#4f9a4a" stroke="#2f6b2c" stroke-width="2"/>' +
    '<path d="M6 37 Q30 31 55 33" stroke="#86c56f" stroke-width="1.5" fill="none"/>' +
    '<g stroke="#3f8a3a" stroke-width="1" fill="none">' + [[14, 35, 10, 24], [24, 33, 22, 19], [36, 32, 38, 18], [46, 33, 50, 22], [16, 37, 14, 48], [30, 34, 30, 51], [44, 34, 46, 48]]
      .map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 + 2} ${(y1 + y2) / 2} ${x2} ${y2}"/>`).join('') + '</g>';
  if (on('lemak')) food += '<path d="M10 39 Q11 23 24 21 Q37 22 38 37 Q25 44 10 39 Z" fill="#fffdf6" stroke="#ddd6c2" stroke-width="1.4"/>' +
    dots([[17, 30], [22, 26], [28, 28], [31, 33], [20, 35], [26, 37]], .9, 'fill="#ece6d4"') +
    '<path d="M14 30 q4 -6 10 -7" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round"/>';
  if (on('cucumberL')) food += [[13, 45], [20, 47.5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="3.6" fill="#cde9a8" stroke="#3d8b3d" stroke-width="1.6"/><ellipse cx="${x}" cy="${y}" rx="1.8" ry="1.3" fill="#eef8dc"/>`).join('');
  if (on('nuts')) food += '<g fill="#d9c7a8" stroke="#8a7656" stroke-width=".7">' + [[36, 40], [41, 44], [47, 41]].map(([x, y]) => `<path d="M${x} ${y} q3 -2 6 0 l2 -1.6 v3.2 l-2 -1.6 q-3 2 -6 0 Z"/>`).join('') + '</g>' +
    dots([[40, 39], [45, 45], [50, 44], [37, 45], [49, 38]], 2, 'fill="#b5652e" stroke="#7a3e14" stroke-width=".7"');
  if (on('kangkong')) food += '<g stroke="#246b24" stroke-width=".8">' + [[26, 47, -20], [32, 48, 10], [29, 44, 40]].map(([x, y, a]) => `<path d="M${x - 5} ${y} q5 -5 10 0 q-5 4 -10 0 Z" fill="#3f9a3f" transform="rotate(${a} ${x} ${y})"/>`).join('') + '</g>' +
    dots([[27, 46], [32, 46.5], [30, 49]], 1.1, 'fill="#e0321f"');
  if (on('rendang')) food += '<ellipse cx="45" cy="40" rx="10" ry="6.5" fill="#8a4a1c" opacity=".85"/>' +
    [[41, 39], [47, 37], [46, 43], [51, 41]].map(([x, y], k) => `<rect x="${x - 3.6}" y="${y - 3}" width="7.2" height="6" rx="2.4" fill="#5a2a12" stroke="#3a1a08" stroke-width=".8" transform="rotate(${k * 17 - 20} ${x} ${y})"/>`).join('') +
    '<path d="M40 37 q2 -1.5 4 0" stroke="#b0703a" stroke-width="1" fill="none"/>';
  if (on('otah')) food += '<g transform="rotate(-8 45 20)"><rect x="35" y="15.5" width="20" height="9" rx="2" fill="#7fbf5a" stroke="#3f7a2a" stroke-width="1.2"/>' +
    '<rect x="38" y="17" width="14" height="6" rx="1.6" fill="#ef7a3a" stroke="#b04a1a" stroke-width=".8"/><path d="M40 19 h10" stroke="#ffb07a" stroke-width="1" opacity=".8"/></g>';
  if (on('wing')) food += '<g transform="rotate(-25 49 33)"><path d="M41 33 Q42 26 50 27 Q56 29 55 34 Q53 38 47 37 Q43 37 41 33 Z" fill="#d98a35" stroke="#8a4a12" stroke-width="1.4"/>' +
    '<rect x="53" y="30.5" width="6" height="3.6" rx="1.8" fill="#fff6e6" stroke="#c9b48a" stroke-width=".8"/><path d="M44 30 q3 -2 6 -1" stroke="#f6c070" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>';
  if (on('sambalL')) food += '<path d="M33 27 Q34 21 40 21 Q46 22 46 27 Q41 31 33 27 Z" fill="#c8321e" stroke="#8a1a0c" stroke-width="1.1"/>' +
    dots([[37, 24], [42, 25]], .9, 'fill="#ff8a6a"');
  if (on('friedEgg')) food += '<path d="M12 29 Q13 21 21 21 Q30 20 31 27 Q30 34 21 34 Q12 34 12 29 Z" fill="#ffffff" stroke="#e8dcc0" stroke-width="1.2"/>' +
    '<path d="M13 31 q4 3 9 3" stroke="#e8b96a" stroke-width="1.2" fill="none"/><circle cx="21" cy="27.5" r="4" fill="#f6b21b" stroke="#d98a0a" stroke-width=".8"/><circle cx="19.8" cy="26.3" r="1.1" fill="#ffe08a"/>';
  return svg(60, 60, food, 'food');
}

/** Dim sum in a bamboo steamer basket: dough and fillings, raw; or (cooked) pau, siew mai, har gow, spare ribs. */
export function basket(has = [], cooked = false, colour = null) {
  const on = i => has.includes(i);
  const back = '<ellipse cx="30" cy="34" rx="25" ry="11" fill="#e8c98a" stroke="#a07a3a" stroke-width="2"/><ellipse cx="30" cy="34" rx="21" ry="8" fill="#f3e2b4"/>' +
    '<g stroke="#d9bd84" stroke-width="1">' + [-14, -7, 0, 7, 14].map(dx => `<path d="M${30 + dx} 27 v14"/>`).join('') + '</g>';
  const front = '<path d="M5 34 Q30 47 55 34 L55 40 Q30 53 5 40 Z" fill="#d9ad62" stroke="#a07a3a" stroke-width="2"/><path d="M8 40 Q30 50 52 40" stroke="#b98d48" stroke-width="1.2" fill="none"/>';
  let food = '';
  if (cooked || colour) {
    const c = colour;
    const pau = (x, y, r, top) => `<path d="M${x - r} ${y + r * .45} Q${x - r} ${y - r * .85} ${x} ${y - r * .9} Q${x + r} ${y - r * .85} ${x + r} ${y + r * .45} Q${x} ${y + r * .75} ${x - r} ${y + r * .45} Z" fill="${c ?? '#fffaf0'}" stroke="#ddd0b4" stroke-width="1.2"/>` +
      `<path d="M${x - r * .55} ${y - r * .2} q${r * .3} -${r * .35} ${r * .55} -${r * .45}" stroke="#ffffff" stroke-width="1.5" fill="none" stroke-linecap="round"/>` + (c ? '' : top(x, y - r * .62));
    if (on('bun')) {
      const top = on('charsiew') && !on('pork') ? (x, y) => `<path d="M${x - 3} ${y + 1} l3 -3 l3 3" stroke="#c0392b" stroke-width="2" fill="none" stroke-linejoin="round"/>`
        : on('lotus') ? (x, y) => `<circle cx="${x}" cy="${y + .6}" r="1.8" fill="#8a4a2a"/>`
          : on('custard') ? (x, y) => `<circle cx="${x}" cy="${y + .6}" r="2" fill="#ffb03a"/>`
            : (x, y) => `<circle cx="${x}" cy="${y + .6}" r="1.8" fill="#c0392b"/><circle cx="${x + 3.4}" cy="${y + 1.4}" r="1.4" fill="#ffd23f"/>`;
      food = on('eggS') ? pau(30, 30, 13, top) : pau(21, 32, 9, top) + pau(39, 32, 9, top);
    } else if (on('skin')) {
      food = [[17, 33], [30, 30], [43, 33]].map(([x, y]) => `<path d="M${x - 6.5} ${y - 5} L${x + 6.5} ${y - 5} L${x + 6} ${y + 5} Q${x} ${y + 7} ${x - 6} ${y + 5} Z" fill="${c ?? '#f6d05a'}" stroke="#c99a2a" stroke-width="1.2"/>` +
        (c ? '' : `<ellipse cx="${x}" cy="${y - 5}" rx="6.2" ry="2.4" fill="#f0a08a" stroke="#c97060" stroke-width=".8"/>` +
          (on('prawnS') ? `<path d="M${x - 2.5} ${y - 5.6} q2.5 -2.4 5 0" stroke="#ff7a5a" stroke-width="1.6" fill="none"/>` : '') +
          (on('roe') ? `<circle cx="${x}" cy="${y - 6.5}" r="1.8" fill="#ff8a1a" stroke="#d05a0a" stroke-width=".6"/>` : ''))).join('');
    } else if (on('crystal')) {
      food = [[19, 32], [41, 32]].map(([x, y]) => `<path d="M${x - 11} ${y + 4} Q${x} ${y - 14} ${x + 11} ${y + 4} Q${x} ${y + 7} ${x - 11} ${y + 4} Z" fill="${c ?? '#fbf3ee'}" stroke="#cdb8ae" stroke-width="1.3"/>` +
        (c ? '' : `<path d="M${x - 5} ${y + 1} q5 -6 10 0" stroke="#ff8a6a" stroke-width="3.6" fill="none" stroke-linecap="round" opacity=".7"/>` +
          Array.from({ length: 5 }, (_, k) => `<path d="M${x - 6 + k * 3} ${y - 6 + Math.abs(k - 2) * 1.8} l1.6 -2.4" stroke="#cdb8ae" stroke-width="1.1" stroke-linecap="round"/>`).join('') +
          `<path d="M${x - 6} ${y - 1} q2 -4 5 -5" stroke="#ffffff" stroke-width="1.4" fill="none" stroke-linecap="round"/>`)).join('');
    } else if (on('ribs')) {
      food = '<ellipse cx="30" cy="33" rx="17" ry="7" fill="#fbf7ef" stroke="#d6cfbd" stroke-width="1.2"/>' +
        [[22, 31], [30, 33], [38, 31], [26, 35], [35, 35]].map(([x, y]) => `<rect x="${x - 3.5}" y="${y - 3}" width="7" height="6" rx="2.2" fill="${c ?? '#e8b08a'}" stroke="#a0603a" stroke-width=".8"/>`).join('') +
        (c ? '' : dots([[24, 30], [33, 31], [37, 35], [28, 36]], 1.3, 'fill="#1e1a18"') + '<path d="M20 36 q10 3 20 0" stroke="#c97a2a" stroke-width="1.4" fill="none" opacity=".7"/>');
    }
    return svg(60, 60, back + food + front + (c ? '' : '<g class="steam" stroke="#ffffffcc" stroke-width="2" fill="none" stroke-linecap="round"><path d="M22 14 q-3 -4 0 -8"/><path d="M38 14 q-3 -4 0 -8"/></g>'), 'food');
  }
  // raw: the wrappers laid in the basket, the fillings on top
  if (on('bun')) food += '<ellipse cx="30" cy="33" rx="13" ry="6" fill="#fffaf0" stroke="#ddd0b4" stroke-width="1.2"/><path d="M22 31 q4 -2 8 -2" stroke="#ffffff" stroke-width="1.4" fill="none"/>';
  if (on('skin')) food += '<rect x="17" y="27" width="16" height="12" rx="1.5" fill="#f6d05a" stroke="#c99a2a" stroke-width="1.1" transform="rotate(-8 25 33)"/><rect x="27" y="28" width="16" height="12" rx="1.5" fill="#f8da70" stroke="#c99a2a" stroke-width="1.1" transform="rotate(9 35 34)"/>';
  if (on('crystal')) food += '<circle cx="23" cy="33" r="7.5" fill="#fbf6f2" stroke="#d8c8c0" stroke-width="1.2" opacity=".95"/><circle cx="37" cy="33" r="7.5" fill="#fbf6f2" stroke="#d8c8c0" stroke-width="1.2" opacity=".95"/>';
  if (on('charsiew')) food += [[25, 32], [31, 34], [35, 31]].map(([x, y]) => `<rect x="${x - 3}" y="${y - 2.4}" width="6" height="4.8" rx="1.4" fill="#c0392b" stroke="#7a1a10" stroke-width=".8"/>`).join('');
  if (on('pork')) food += dots([[24, 30], [28, 33], [32, 30], [36, 33], [30, 36]], 2.4, 'fill="#f0a08a" stroke="#b9705a" stroke-width=".7"');
  if (on('prawnS')) food += '<path d="M33 37 a4.2 4.2 0 1 1 4.2 -4.2" stroke="#ff7a5a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 37 a3.6 3.6 0 1 1 3.6 -3.6" stroke="#ff8a6a" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  if (on('lotus')) food += '<ellipse cx="30" cy="32.5" rx="5.5" ry="3.6" fill="#8a4a2a" stroke="#5a2a14" stroke-width=".8"/><path d="M27.5 31.5 q2 -1.4 4 0" stroke="#b0704a" stroke-width="1" fill="none"/>';
  if (on('custard')) food += '<ellipse cx="30" cy="32.5" rx="5.5" ry="3.6" fill="#ffc23a" stroke="#d98a0a" stroke-width=".8"/><circle cx="28.5" cy="31.6" r="1" fill="#fff0a0"/>';
  if (on('roe')) food += dots([[39, 28], [41, 30], [43, 28], [41, 26.5]], 1.4, 'fill="#ff8a1a" stroke="#d05a0a" stroke-width=".5"');
  if (on('eggS')) food += '<ellipse cx="41" cy="31" rx="5" ry="3.6" fill="#ffffff" stroke="#e0d6c0" stroke-width=".8"/><circle cx="41" cy="31" r="2" fill="#f6b21b"/>';
  if (on('ribs')) food += [[23, 31], [30, 34], [37, 31]].map(([x, y]) => `<rect x="${x - 4}" y="${y - 3}" width="8" height="6" rx="2" fill="#f0a890" stroke="#b0604a" stroke-width=".8"/><rect x="${x - 1}" y="${y - 2}" width="2" height="4" fill="#fff6ea"/>`).join('');
  if (on('blackBean')) food += dots([[21, 36], [27, 29], [34, 37], [40, 34], [30, 32]], 1.6, 'fill="#1e1a18"');
  return svg(60, 60, back + food + front, 'food');
}

/** A claypot over charcoal: rice with chicken and lap cheong, or bak kut teh; (cooked) the rice crisp and golden, the soup bubbling. */
export function claypot(has = [], cooked = false, colour = null) {
  const on = i => has.includes(i);
  const soup = on('bktSoup') || on('ribsB');
  let inside = '';
  const pot = '<path d="M8 28 Q8 52 30 53 Q52 52 52 28 Z" fill="#a0522d" stroke="#5e2c12" stroke-width="2"/>' +
    '<path d="M12 40 Q30 47 48 40" stroke="#c0703a" stroke-width="1.6" fill="none" opacity=".7"/>' +
    '<path d="M4 29 q-1 5 4 6 M56 29 q1 5 -4 6" stroke="#5e2c12" stroke-width="3" fill="none" stroke-linecap="round"/>';
  const rim = '<ellipse cx="30" cy="28" rx="22" ry="7" fill="#7a3a1a" stroke="#5e2c12" stroke-width="2"/><ellipse cx="30" cy="29" rx="18" ry="4.6" fill="#5a2810"/>';
  if (colour) return svg(60, 60, pot + rim + `<ellipse cx="30" cy="28" rx="19" ry="5" fill="${colour}"/>`, 'food');
  if (on('riceC')) inside += `<ellipse cx="30" cy="28" rx="19" ry="5" fill="${cooked ? '#f6ead0' : '#fffdf6'}"/>` +
    (cooked ? '<path d="M12 29 Q30 35 48 29" stroke="#c98a3a" stroke-width="2.4" fill="none" opacity=".8"/>' : '') + dots([[20, 27], [28, 26], [37, 28], [43, 27]], .9, 'fill="#ece6d4"');
  if (on('bktSoup')) inside += `<ellipse cx="30" cy="28" rx="19" ry="5" fill="${cooked ? '#b0763a' : '#d9a868'}"/>` + dots([[18, 28], [41, 27], [33, 30]], 1, 'fill="#5a3a1a" opacity=".7"');
  if (on('darkSoyC')) inside += '<path d="M14 28 q8 -4 16 0 t16 -1" stroke="#1e0c04" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M16 27 q7 -3 13 -.6" stroke="#c98a4a" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
    dots([[20, 30], [38, 30.4]], 1.6, 'fill="#1e0c04"');
  if (on('ribsB')) inside += [[20, 25], [30, 23], [40, 25]].map(([x, y]) => `<rect x="${x - 5}" y="${y - 3.5}" width="10" height="7" rx="3" fill="${cooked ? '#a8683a' : '#e8a890'}" stroke="#6a3a1c" stroke-width=".9"/><rect x="${x + 3}" y="${y - 1.5}" width="4" height="3" rx="1.2" fill="#fff6ea" stroke="#c9b48a" stroke-width=".6"/>`).join('');
  if (on('chickenC')) inside += [[21, 26], [29, 24]].map(([x, y]) => `<path d="M${x - 4} ${y + 2} q1 -5 5 -5 q4 0 4 4 q-3 3 -9 1 Z" fill="${cooked ? '#d9a060' : '#f6dcb1'}" stroke="#a0662a" stroke-width=".9"/>`).join('');
  if (on('lapcheongC')) inside += [[36, 25], [42, 27], [38, 29]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2.2" fill="#c0392b" stroke="#7a1a10" stroke-width=".8"/><circle cx="${x - .8}" cy="${y - .4}" r=".6" fill="#f6d6c0"/>`).join('');
  if (on('saltfish')) inside += [[24, 29], [31, 28]].map(([x, y]) => `<path d="M${x - 3} ${y} l3 -2.4 l3 2.4 l-3 2 Z" fill="#e8dcc0" stroke="#a08a5a" stroke-width=".8"/>`).join('');
  if (on('garlicB')) inside += [[17, 27], [45, 28], [25, 30]].map(([x, y]) => `<path d="M${x} ${y - 3} q3 2 2 4.4 q-2 1.6 -4 0 q-1 -2.4 2 -4.4 Z" fill="#fffaf0" stroke="#c9bfa8" stroke-width=".8"/>`).join('');
  if (on('shiitake')) inside += [[34, 30], [42, 24]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.2" ry="2.8" fill="#6a4026" stroke="#3a2010" stroke-width=".8"/><path d="M${x - 2} ${y} l4 0 M${x} ${y - 1.6} v3.2" stroke="#c9a47a" stroke-width=".8"/>`).join('');
  const sticks = on('youtiao') ? '<g transform="rotate(-14 34 20)"><rect x="18" y="16" width="32" height="5.4" rx="2.7" fill="#e8a840" stroke="#a0661a" stroke-width="1"/><rect x="19" y="21" width="30" height="5" rx="2.5" fill="#f0b850" stroke="#a0661a" stroke-width="1"/>' +
    '<path d="M22 18.5 h24 M23 23.5 h22" stroke="#ffd27a" stroke-width="1" opacity=".8"/></g>' : '';
  const steam = cooked ? '<g class="steam" stroke="#ffffffcc" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M22 16 q-3 -5 0 -10"/><path d="M38 16 q-3 -5 0 -10"/></g>' : '';
  return svg(60, 60, steam + pot + rim + inside + sticks, 'food');
}

/** Western food on a sizzling hot plate on its wooden board. */
export function hotplate(has = []) {
  const on = i => has.includes(i);
  let food = '';
  if (on('fries')) food += '<g stroke="#c98a1a" stroke-width=".8">' + [[15, 34, -30], [18, 32, -12], [21, 33, 8], [16, 38, 20], [23, 37, -22], [13, 36, 4], [20, 41, -8]].map(([x, y, a]) => `<rect x="${x - 1.6}" y="${y - 7}" width="3.4" height="14" rx="1" fill="#ffd25a" transform="rotate(${a} ${x} ${y})"/>`).join('') + '</g>';
  if (on('coleslaw')) food += '<path d="M38 43 Q39 36 45 36 Q51 36 52 42 Q45 46 38 43 Z" fill="#f8f4e4" stroke="#c9c0a0" stroke-width="1"/>' +
    '<g stroke-width="1.3" stroke-linecap="round"><path d="M41 40 l3 -1.4 M46 39 l3 1" stroke="#ff9a3a"/><path d="M43 42 l3 -.6 M47 41.5 l2 -1.5" stroke="#7cc35a"/><path d="M40.5 42 l1.8 -2" stroke="#b05aa8"/></g>';
  if (on('bakedBeans')) food += '<ellipse cx="44" cy="40" rx="7.5" ry="4.6" fill="#e0641e" opacity=".9"/>' + dots([[40, 39], [43, 38], [46, 40], [42, 41.5], [48, 38.6], [45, 42]], 1.5, 'fill="#f08a3a" stroke="#b04a10" stroke-width=".5"');
  if (on('garlicBread')) food += '<g transform="rotate(12 46 23)"><rect x="38" y="18" width="16" height="10" rx="3" fill="#e8b860" stroke="#a0661a" stroke-width="1"/><rect x="40" y="20" width="12" height="6" rx="2" fill="#fff0b0"/>' +
    dots([[43, 22], [47, 23.5], [50, 21.6], [45, 24.6]], .7, 'fill="#4a9a3a"') + '</g>';
  if (on('chop')) food += '<path d="M21 26 Q30 19 40 23 Q46 28 41 36 Q32 41 23 37 Q17 32 21 26 Z" fill="#c9782e" stroke="#7a3e10" stroke-width="1.4"/>' +
    '<path d="M24 28 l14 4 M23 33 l13 3" stroke="#7a3e10" stroke-width="1.6" opacity=".55"/><path d="M24 26 q5 -3 10 -2" stroke="#f0b060" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
  if (on('fishW')) food += '<path d="M20 31 Q27 21 38 25 L45 21 L44 32 L38 30 Q28 40 20 31 Z" fill="#f0b850" stroke="#a0661a" stroke-width="1.4"/>' +
    dots([[26, 29], [30, 27], [33, 31], [28, 32.5]], .8, 'fill="#fff0b0"');
  if (on('hotdog')) food += '<g transform="rotate(-12 31 39)"><rect x="19" y="35.5" width="24" height="7" rx="3.5" fill="#c0392b" stroke="#7a1a10" stroke-width="1"/><path d="M24 37 l2 4 M30 37 l2 4 M36 37 l2 4" stroke="#7a1a10" stroke-width="1"/></g>';
  if (on('pepperSauce')) food += '<path d="M22 28 Q30 24 39 27 Q42 31 37 34 Q29 36 24 33 Z" fill="#4a2a14" opacity=".9"/>' + dots([[27, 29], [33, 28.5], [30, 32], [36, 31]], .8, 'fill="#1a0e08"');
  if (on('mushroomSauce')) food += '<path d="M22 28 Q30 24 39 27 Q42 31 37 34 Q29 36 24 33 Z" fill="#b08a62" opacity=".95"/>' +
    [[28, 29], [35, 30.5]].map(([x, y]) => `<path d="M${x - 2.6} ${y} q2.6 -3 5.2 0 Z" fill="#7a5034"/><rect x="${x - .7}" y="${y}" width="1.4" height="1.8" fill="#e8d8b8"/>`).join('');
  if (on('tartar')) food += '<ellipse cx="48" cy="28" rx="5.6" ry="3.4" fill="#ffffff" stroke="#bbb" stroke-width="1"/><ellipse cx="48" cy="27.6" rx="4" ry="2.2" fill="#f8f4dc"/>' + dots([[47, 27.4], [49.3, 28]], .6, 'fill="#7cc35a"');
  if (on('ketchup')) food += '<path d="M24 41 Q26 36 31 37 Q35 39 32 43 Q27 45 24 41 Z" fill="#d42a1a" stroke="#8a1208" stroke-width=".8"/><path d="M26 39.5 q2 -1.5 4 -1" stroke="#ff7a6a" stroke-width="1" fill="none"/>';
  return svg(60, 60,
    '<path d="M3 38 Q4 52 30 53 Q56 52 57 38 L57 42 Q56 56 30 57 Q4 56 3 42 Z" fill="#9a6a3a" stroke="#6a4220" stroke-width="1.6"/>' +
    '<ellipse cx="30" cy="38" rx="27" ry="14" fill="#b07a42" stroke="#6a4220" stroke-width="1.6"/>' +
    '<ellipse cx="30" cy="34" rx="24" ry="12" fill="#2e2e34" stroke="#151518" stroke-width="2"/><ellipse cx="30" cy="34" rx="20" ry="9.4" fill="#3c3c44"/>' +
    '<path d="M10 30 q8 -6 18 -7" stroke="#6a6a74" stroke-width="1.4" fill="none" stroke-linecap="round"/>' + food, 'food');
}

/** A warm dessert in a pretty bowl: tau huay, orh nee, bubur cha cha, cheng tng, pulut hitam. */
export function dbowl(has = []) {
  const on = i => has.includes(i);
  let food = '';
  // what fills the bowl first (the tau huay, yam paste, coconut milk or black rice), then what goes on top
  if (on('beancurd')) food += '<ellipse cx="30" cy="29" rx="21" ry="5.4" fill="#fbf6e4"/><path d="M14 29 q8 -4 16 -1 q8 3 15 -1" stroke="#ece2c4" stroke-width="1.6" fill="none"/><path d="M18 31 q6 -2 12 0" stroke="#ffffff" stroke-width="1.6" fill="none"/>';
  if (on('blackRice')) food += '<ellipse cx="30" cy="29" rx="21" ry="5.4" fill="#3a1830"/>' + dots([[18, 29], [24, 28], [31, 30], [38, 28], [43, 30]], 1, 'fill="#6a3a5a"');
  if (on('yam')) food += '<path d="M10 30 Q12 18 30 17 Q48 18 50 30 Q30 35 10 30 Z" fill="#a37ac0" stroke="#6a4a8a" stroke-width="1.2"/><path d="M20 22 q8 -4 18 -1" stroke="#c9a8e0" stroke-width="2" fill="none" stroke-linecap="round"/>';
  if (on('coconutD')) food += on('blackRice') || on('yam')
    ? '<path d="M17 27 q6 -4 13 0 t13 0" stroke="#fffdf6" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M17 27 q6 -4 13 0 t13 0" stroke="#e8dcc0" stroke-width=".8" fill="none" transform="translate(0 1.8)"/>'
    : '<ellipse cx="30" cy="29" rx="21" ry="5.4" fill="#fffdf6" stroke="#d9cfb0" stroke-width="1"/>';
  if (on('syrupD')) food += on('beancurd') || on('longan') || on('barley') || on('gingko')
    ? '<path d="M14 29 q8 3 16 0 q8 -3 16 0" stroke="#d9901a" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".9"/><ellipse cx="38" cy="29.4" rx="5" ry="1.6" fill="#f0b030" opacity=".85"/>'
    : '<ellipse cx="30" cy="30" rx="18" ry="4.4" fill="#f0b030" opacity=".85"/>';
  if (on('sweetPotato')) food += [[18, 27, '#ff9a3a'], [26, 25, '#9a5ab0'], [34, 27, '#ffb03a'], [41, 25, '#b07ac8']].map(([x, y, c]) => `<rect x="${x - 3}" y="${y - 3}" width="6" height="6" rx="1.6" fill="${c}" stroke="#00000033" stroke-width=".8"/>`).join('');
  if (on('sago')) food += dots([[16, 30], [21, 31.5], [27, 30.6], [33, 31.8], [39, 30.4], [44, 31], [24, 28.6], [37, 28.4], [30, 28]], 1.8, 'fill="#dfeaf2" stroke="#6f8aa0" stroke-width=".9"');
  if (on('barley')) food += dots([[17, 30], [22, 31], [28, 30.4], [34, 31.2], [40, 30], [25, 28.6], [37, 28.8], [44, 30.6]], 1.2, 'fill="#e8d4a0" stroke="#b09a60" stroke-width=".5"');
  if (on('longan')) food += [[22, 27], [33, 26], [42, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.8" fill="#f6f0e0" stroke="#c9b48a" stroke-width=".9" opacity=".95"/><circle cx="${x + .6}" cy="${y + .4}" r="1.5" fill="#8a5a2a"/>`).join('');
  if (on('gingko')) food += [[16, 26], [27, 23], [36, 22.6], [44, 25.6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.8" ry="2.2" fill="#f6d84a" stroke="#b09a1a" stroke-width=".8"/><circle cx="${x - .8}" cy="${y - .7}" r=".7" fill="#fff6b0"/>`).join('');
  return svg(60, 60,
    '<path d="M7 29 Q30 29 53 29 Q51 50 30 52 Q9 50 7 29 Z" fill="#fffaf2" stroke="#7a9acc" stroke-width="2"/>' +
    '<path d="M9 35 Q30 40 51 35" stroke="#7a9acc" stroke-width="1.6" fill="none"/>' +
    dots([[18, 43], [30, 46], [42, 43]], 1.8, 'fill="#9ab8e0"') + '<rect x="23" y="51" width="14" height="3.4" rx="1.7" fill="#7a9acc"/>' + food, 'food');
}

/** An ice cream wafer: a block of ice cream between two crisp wafers (chocolate, durian, sweet corn, or two of them). */
export function wafer(has = []) {
  const on = i => has.includes(i);
  const flavours = [['chocIC', '#7a4a2a', '#5a3018'], ['durianIC', '#f6e6a0', '#c9b060'], ['cornIC', '#ffe066', '#d9b020']].filter(([i]) => on(i));
  const waferAt = (y, top) => `<rect x="12" y="${y}" width="36" height="7" rx="2" fill="#e8b868" stroke="#a0702a" stroke-width="1.3"/>` +
    `<path d="M16 ${y + 2} h28 M16 ${y + 5} h28" stroke="#c9904a" stroke-width=".8"/>` + (top ? '<path d="M15 ' + (y + 1.6) + ' h10" stroke="#fff0c0" stroke-width="1" opacity=".8"/>' : '');
  let block = '';
  const h = 18 / Math.max(1, flavours.length);
  flavours.forEach(([id, c, edge], k) => {
    const y = 22 + k * h;
    block += `<rect x="13.5" y="${y}" width="33" height="${h}" fill="${c}" stroke="${edge}" stroke-width="1"/>`;
    if (id === 'cornIC') block += dots([[20, y + h / 2], [27, y + h / 2 - 2], [34, y + h / 2 + 1.5], [41, y + h / 2 - 1]], 1.4, 'fill="#ffd23f" stroke="#c99a00" stroke-width=".5"');
    if (id === 'durianIC') block += [[22, y + h / 2], [36, y + h / 2 + 1]].map(([x, yy]) => `<path d="M${x - 2} ${yy + 1.4} l2 -3 l2 3" stroke="#a0b040" stroke-width="1" fill="none"/>`).join('');
    if (id === 'chocIC') block += `<path d="M18 ${y + 3} q4 -2 8 0" stroke="#a0704a" stroke-width="1.2" fill="none"/>`;
  });
  return svg(60, 60, (flavours.length ? waferAt(15, true) : '') + block + waferAt(flavours.length ? 40 : 30, !flavours.length) +
    (flavours.length ? '' : waferAt(22, true)), 'food');
}

// a finished dish smiles (so you can see at a glance it's done)
const smile = (x, y, ink = '#2b1a10') => `<g class="dish-face"><circle cx="${x - 6}" cy="${y}" r="2.9" fill="#fff"/><circle cx="${x + 6}" cy="${y}" r="2.9" fill="#fff"/>` +
  `<circle cx="${x - 6}" cy="${y + .4}" r="1.8" fill="#2b1a10"/><circle cx="${x + 6}" cy="${y + .4}" r="1.8" fill="#2b1a10"/>` +
  `<path d="M${x - 3} ${y + 4} q3 3 6 0" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>` +
  `<ellipse cx="${x - 11}" cy="${y + 4}" rx="2.8" ry="1.6" fill="#ff7a8a" opacity=".75"/><ellipse cx="${x + 11}" cy="${y + 4}" rx="2.8" ry="1.6" fill="#ff7a8a" opacity=".75"/></g>`;
const FACE = { cup: smile(30, 42, '#fff4e0'), plate: smile(30, 50), bowl: smile(30, 45), glass: smile(30, 44, '#fff4e0'), icebowl: smile(30, 45),
  leaf: smile(30, 47, '#1e4a1c'), basket: smile(30, 44, '#5a3a10'), claypot: smile(30, 42, '#fff0e0'), hotplate: smile(30, 51, '#3a2010'),
  dbowl: smile(30, 42), wafer: smile(30, 30, '#fff4e0'),
  cfRice: smile(30, 51), cfBox: smile(30, 50, '#5a3a10'), cfPorridge: smile(30, 50), cfBeehoon: smile(30, 51) };

// ---------------------------------------------------------------------------------------------------- the kitchen's jars and things
const ICONS = {
  cup: () => svg(60, 60, '<path d="M14 22 L46 22 L43 50 Q30 54 17 50 Z" fill="#ffffff22" stroke="#f4f1ea" stroke-width="2.5"/><path d="M17 16 L43 16" stroke="#f4f1ea" stroke-width="3"/><path d="M19 10 L41 10" stroke="#f4f1ea" stroke-width="3"/><path d="M44 28 q10 2 7 12 q-2 6 -9 7" fill="none" stroke="#f4f1ea" stroke-width="2.5"/>'),
  plate: () => svg(60, 60, '<ellipse cx="30" cy="42" rx="25" ry="9" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><ellipse cx="30" cy="34" rx="25" ry="9" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><ellipse cx="30" cy="26" rx="25" ry="9" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/>'),
  bowl: () => svg(60, 60, '<path d="M6 26 Q30 26 54 26 Q52 46 30 48 Q8 46 6 26 Z" fill="#eaf3fb" stroke="#7fa8cc" stroke-width="2"/><path d="M8 18 Q30 18 52 18 Q50 36 30 38 Q10 36 8 18 Z" fill="#eaf3fb" stroke="#7fa8cc" stroke-width="2"/>'),
  kopi: () => pot('#4a2614', 'K'),
  teh: () => pot('#b65a1c', 'T'),
  milk: () => svg(60, 60, '<rect x="16" y="14" width="28" height="36" rx="4" fill="#d8dde3" stroke="#8a939c" stroke-width="2"/><rect x="16" y="22" width="28" height="18" fill="#c8102e"/><text x="30" y="35" text-anchor="middle" font-size="9" font-weight="900" fill="#fff" font-family="system-ui">MILK</text><ellipse cx="30" cy="14" rx="14" ry="3" fill="#eef1f4" stroke="#8a939c" stroke-width="2"/>'),
  ice: () => svg(60, 60, '<path d="M10 24 L50 24 L46 52 L14 52 Z" fill="#3f8fd2" stroke="#1f5f99" stroke-width="2"/><rect x="16" y="14" width="11" height="11" rx="2" fill="#dff6ff" stroke="#9fd8ef" transform="rotate(-10 21 19)"/><rect x="28" y="12" width="11" height="11" rx="2" fill="#dff6ff" stroke="#9fd8ef" transform="rotate(12 33 17)"/><rect x="36" y="18" width="9" height="9" rx="2" fill="#dff6ff" stroke="#9fd8ef"/>'),
  kaya: () => jar('#8fb23c', 'KAYA'),
  butter: () => svg(60, 60, '<path d="M8 36 L30 26 L52 36 L30 46 Z" fill="#fff3a6" stroke="#d9b94a" stroke-width="2"/><path d="M8 36 L8 42 L30 52 L30 46 Z" fill="#f2df7a" stroke="#d9b94a" stroke-width="2"/><path d="M52 36 L52 42 L30 52 L30 46 Z" fill="#e8d067" stroke="#d9b94a" stroke-width="2"/>'),
  soy: () => svg(60, 60, '<path d="M24 10 L36 10 L36 18 Q46 22 46 32 L46 52 L14 52 L14 32 Q14 22 24 18 Z" fill="#2d1a0e" stroke="#120a05" stroke-width="2"/><rect x="18" y="32" width="24" height="12" rx="2" fill="#e9e2cf"/><text x="30" y="41" text-anchor="middle" font-size="7.5" font-weight="900" fill="#2d1a0e" font-family="system-ui">SOY</text>'),
  rice: () => svg(60, 60, '<rect x="10" y="22" width="40" height="28" rx="10" fill="#f2f2f2" stroke="#b7b7b7" stroke-width="2"/><path d="M12 24 Q30 12 48 24" fill="#fbfaf3" stroke="#e0dccd"/><rect x="25" y="34" width="10" height="6" rx="2" fill="#5fd38a"/>'),
  chicken: () => svg(60, 60, '<ellipse cx="30" cy="36" rx="20" ry="13" fill="#f2d3a5" stroke="#b97c3f" stroke-width="2"/><path d="M14 34 q16 -6 32 0" fill="none" stroke="#e0b47a" stroke-width="2"/><path d="M46 28 l7 -6 l3 4 l-6 6" fill="#f2d3a5" stroke="#b97c3f" stroke-width="2"/>'),
  cucumber: () => svg(60, 60, '<rect x="8" y="22" width="44" height="16" rx="8" fill="#3d8b3d" stroke="#2a632a" stroke-width="2" transform="rotate(-12 30 30)"/><circle cx="40" cy="44" r="8" fill="#cde9a8" stroke="#3d8b3d" stroke-width="2.5"/>'),
  chilli: () => svg(60, 60, '<path d="M14 22 Q34 18 46 34 Q50 44 42 46 Q38 34 16 30 Z" fill="#e0321f" stroke="#9a1d10" stroke-width="2"/><path d="M14 22 l-4 -6" stroke="#3d8b3d" stroke-width="3" stroke-linecap="round"/>'),
  pastry: () => svg(60, 60, '<ellipse cx="30" cy="36" rx="24" ry="14" fill="#f6e6c0" stroke="#d6b77a" stroke-width="2"/><ellipse cx="30" cy="31" rx="24" ry="14" fill="#f9ecd0" stroke="#d6b77a" stroke-width="2"/><g fill="#fffaf0"><circle cx="20" cy="28" r="1.4"/><circle cx="38" cy="33" r="1.4"/></g>'),
  dough: () => svg(60, 60, '<ellipse cx="30" cy="38" rx="20" ry="15" fill="#fbf2dc" stroke="#d9c39a" stroke-width="2"/><ellipse cx="23" cy="32" rx="6" ry="4" fill="#fff" opacity=".8"/>'),
  potato: () => svg(60, 60, '<ellipse cx="30" cy="34" rx="20" ry="14" fill="#c89a5a" stroke="#8a6330" stroke-width="2" transform="rotate(-12 30 34)"/><g fill="#8a6330"><circle cx="22" cy="30" r="1.6"/><circle cx="34" cy="38" r="1.6"/><circle cx="38" cy="28" r="1.4"/></g>'),
  curry: () => svg(60, 60, '<path d="M8 30 Q30 30 52 30 Q50 48 30 50 Q10 48 8 30 Z" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><ellipse cx="30" cy="31" rx="20" ry="5" fill="#e8a11c"/><circle cx="24" cy="30" r="2" fill="#c0392b" opacity=".6"/>'),
  egg: () => svg(60, 60, '<ellipse cx="30" cy="34" rx="14" ry="18" fill="#fffaf0" stroke="#d9cfb8" stroke-width="2"/><ellipse cx="25" cy="27" rx="4" ry="6" fill="#fff" opacity=".9"/>'),
  peanut: () => svg(60, 60, '<path d="M8 30 Q30 30 52 30 Q50 48 30 50 Q10 48 8 30 Z" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><ellipse cx="30" cy="31" rx="20" ry="5" fill="#b5772e"/>'),
  // ---- the stalls' own
  glass: () => svg(60, 60, '<path d="M14 14 L32 14 L30 52 L16 52 Z" fill="#ffffff22" stroke="#eef7fb" stroke-width="2.5" stroke-linejoin="round"/><path d="M28 10 L46 10 L44 48 L30 48 Z" fill="#ffffff22" stroke="#eef7fb" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 20 v24 M32 16 v24" stroke="#ffffff" stroke-width="1.6" opacity=".55"/>'),
  icebowl: () => svg(60, 60, '<path d="M6 30 Q30 30 54 30 Q50 48 30 49 Q10 48 6 30 Z" fill="#ffe3ec" stroke="#e58aa8" stroke-width="2"/><path d="M8 22 Q30 22 52 22 Q48 38 30 39 Q12 38 8 22 Z" fill="#ffeef3" stroke="#e58aa8" stroke-width="2"/><rect x="22" y="48" width="16" height="4" rx="2" fill="#e58aa8"/>'),
  kwayteow: () => svg(60, 60, PLATE + '<g fill="none" stroke-linecap="round"><g stroke="#d9ceb4" stroke-width="7"><path d="M13 40 q8 -7 16 0 t16 0"/><path d="M11 33 q8 -7 16 0 t16 0"/><path d="M17 26 q7 -6 13 0 t13 0"/></g><g stroke="#fbf6ea" stroke-width="5"><path d="M13 40 q8 -7 16 0 t16 0"/><path d="M11 33 q8 -7 16 0 t16 0"/><path d="M17 26 q7 -6 13 0 t13 0"/></g></g>'),
  carrotcake: () => svg(60, 60, '<rect x="10" y="22" width="40" height="26" rx="5" fill="#f7f3e8" stroke="#d8cfb8" stroke-width="2"/><path d="M10 30 h40 M23 22 v26 M37 22 v26" stroke="#e6dcc4" stroke-width="1.6"/><path d="M14 26 q3 -2 6 0" stroke="#ffffff" stroke-width="1.6" fill="none"/>'),
  evap: () => svg(60, 60, '<rect x="16" y="14" width="28" height="36" rx="4" fill="#dfe4ea" stroke="#8a939c" stroke-width="2"/><rect x="16" y="22" width="28" height="18" fill="#2f6fc0"/><text x="30" y="35" text-anchor="middle" font-size="9" font-weight="900" fill="#fff" font-family="system-ui">EVAP</text><ellipse cx="30" cy="14" rx="14" ry="3" fill="#eef1f4" stroke="#8a939c" stroke-width="2"/>'),
  sugar: () => svg(60, 60, '<path d="M10 30 Q30 30 50 30 Q48 50 30 52 Q12 50 10 30 Z" fill="#f2f7fb" stroke="#9ab3c6" stroke-width="2"/><path d="M14 30 Q20 18 30 17 Q40 18 46 30 Z" fill="#ffffff" stroke="#dfe6ec" stroke-width="1.4"/><g fill="#e6edf2"><circle cx="24" cy="25" r="1.2"/><circle cx="33" cy="22" r="1.2"/><circle cx="38" cy="27" r="1.1"/></g><path d="M38 16 l10 -8" stroke="#c9a46a" stroke-width="3" stroke-linecap="round"/>'),
  pepper: () => svg(60, 60, '<path d="M20 22 Q20 12 30 12 Q40 12 40 22 L42 50 Q30 54 18 50 Z" fill="#f0ece4" stroke="#8a8378" stroke-width="2"/><path d="M20 22 h20" stroke="#8a8378" stroke-width="2"/><g fill="#5a544c"><circle cx="26" cy="16" r="1.3"/><circle cx="30" cy="15" r="1.3"/><circle cx="34" cy="16" r="1.3"/></g><g fill="#3a3530"><circle cx="25" cy="38" r="1.4"/><circle cx="31" cy="34" r="1.4"/><circle cx="35" cy="41" r="1.4"/><circle cx="28" cy="44" r="1.4"/></g>'),
  onion: () => svg(60, 60, '<path d="M30 10 q2 6 0 10" stroke="#5c9a3a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M30 18 Q50 26 46 42 Q40 54 30 54 Q20 54 14 42 Q10 26 30 18 Z" fill="#c26ab9" stroke="#80347a" stroke-width="2"/><path d="M30 20 Q22 34 26 52 M30 20 Q38 34 34 52" stroke="#e7a6df" stroke-width="1.6" fill="none"/>'),
  mutton: () => svg(60, 60, '<path d="M8 30 Q30 30 52 30 Q50 48 30 50 Q10 48 8 30 Z" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><g fill="#8a3a2a" stroke="#5a2216" stroke-width="1">' + [[20, 28], [28, 25], [36, 28], [24, 33], [33, 32], [42, 31], [17, 33]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6"/>`).join('') + '</g>'),
  cheese: () => svg(60, 60, '<path d="M8 40 L48 22 L52 40 Z" fill="#ffd23f" stroke="#d9a400" stroke-width="2" stroke-linejoin="round"/><path d="M8 40 L52 40 L52 48 L8 48 Z" fill="#f5c22a" stroke="#d9a400" stroke-width="2" stroke-linejoin="round"/><g fill="#e8b10f"><circle cx="38" cy="32" r="2.6"/><circle cx="26" cy="36" r="2"/><circle cx="44" cy="44" r="2"/><circle cx="20" cy="44" r="1.6"/></g>'),
  sugarD: () => ICONS.sugar(),
  sardine: () => svg(60, 60, '<rect x="8" y="20" width="44" height="26" rx="9" fill="#cfd6dc" stroke="#7d8b96" stroke-width="2"/><rect x="12" y="24" width="36" height="18" rx="6" fill="#e9583c"/><path d="M17 33 q9 -7 18 0 l5 -4 v8 l-5 -4 q-9 7 -18 0 Z" fill="#dfe6ec" stroke="#7d8b96" stroke-width="1.2"/><circle cx="21" cy="32" r="1.1" fill="#2b2b2b"/>'),
  sambal: () => jar('#c8321e', 'SAMBAL'),
  ketupat: () => svg(60, 60, '<g transform="rotate(45 30 32)"><rect x="16" y="18" width="28" height="28" rx="4" fill="#cfe39a" stroke="#6f8f2a" stroke-width="2"/><path d="M16 27 h28 M16 37 h28 M25 18 v28 M35 18 v28" stroke="#8fb23c" stroke-width="2"/></g><path d="M30 8 q-6 -4 -10 -2" stroke="#6f8f2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>'),
  ginger: () => jar('#e6cf6a', 'GINGER'),
  broth: () => pot('#e9c766', 'S'),
  scallion: () => svg(60, 60, '<g stroke-linecap="round"><path d="M20 52 L24 12" stroke="#3f9a3f" stroke-width="5"/><path d="M30 52 L30 8" stroke="#4aa84a" stroke-width="5"/><path d="M40 52 L36 14" stroke="#3f9a3f" stroke-width="5"/><path d="M20 52 L22 38 M30 52 L30 38 M40 52 L38 38" stroke="#f3f7e8" stroke-width="5"/></g>'),
  tofu: () => svg(60, 60, '<path d="M10 28 L30 20 L50 28 L30 36 Z" fill="#fffdf2" stroke="#d6cba8" stroke-width="2" stroke-linejoin="round"/><path d="M10 28 L10 42 L30 50 L30 36 Z" fill="#f6efd8" stroke="#d6cba8" stroke-width="2" stroke-linejoin="round"/><path d="M50 28 L50 42 L30 50 L30 36 Z" fill="#efe6c8" stroke="#d6cba8" stroke-width="2" stroke-linejoin="round"/>'),
  anchovy: () => svg(60, 60, '<path d="M8 30 Q30 30 52 30 Q50 48 30 50 Q10 48 8 30 Z" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><g fill="#d9c7a8" stroke="#8a7656" stroke-width="1">' + [[14, 27], [26, 24], [34, 29], [20, 32], [38, 24]].map(([x, y]) => `<path d="M${x} ${y} q5 -3 10 0 l3 -2.5 v5 l-3 -2.5 q-5 3 -10 0 Z"/>`).join('') + '</g>'),
  spinach: () => svg(60, 60, '<path d="M30 54 L30 30" stroke="#d9f0c0" stroke-width="3"/><path d="M30 34 Q10 30 14 10 Q32 14 30 34 Z" fill="#3f9a3f" stroke="#246b24" stroke-width="2"/><path d="M30 38 Q50 34 46 14 Q28 18 30 38 Z" fill="#4aa84a" stroke="#246b24" stroke-width="2"/><path d="M30 34 L20 18 M30 38 L40 20" stroke="#a6dca0" stroke-width="1.4"/>'),
  mince: () => svg(60, 60, '<path d="M8 30 Q30 30 52 30 Q50 48 30 50 Q10 48 8 30 Z" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><g fill="#9a5a34" stroke="#6a3a1c" stroke-width=".8">' + [[16, 28], [21, 25], [27, 27], [33, 24], [39, 27], [44, 29], [24, 31], [31, 30], [37, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('') + '</g>'),
  blackSauce: () => bottle('#3a2010', 'BLACK'),
  mushroom: () => svg(60, 60, '<path d="M10 30 Q30 2 50 30 Q30 36 10 30 Z" fill="#8a5a36" stroke="#5a361c" stroke-width="2"/><g fill="#c49a72"><circle cx="22" cy="22" r="2.4"/><circle cx="34" cy="16" r="2"/><circle cx="40" cy="25" r="1.8"/></g><path d="M24 31 L22 50 Q30 54 38 50 L36 31" fill="#efe2c8" stroke="#bda57a" stroke-width="2"/>'),
  mala: () => svg(60, 60, '<rect x="14" y="18" width="32" height="34" rx="6" fill="#d8431f" stroke="#8a1f0c" stroke-width="2"/><rect x="12" y="12" width="36" height="8" rx="3" fill="#2b2b2b"/><rect x="17" y="28" width="26" height="11" rx="2" fill="#fff8e1"/><text x="30" y="36.5" text-anchor="middle" font-size="7.5" font-weight="900" fill="#8a1f0c" font-family="system-ui">MALA</text><path d="M20 46 q4 -3 8 0 M32 46 q4 -3 8 0" stroke="#ffae3a" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  driedChilli: () => svg(60, 60, '<g stroke="#6a0e08" stroke-width="1.6"><path d="M10 34 Q24 22 40 26 Q34 32 10 34 Z" fill="#a81c12"/><path d="M18 44 Q32 34 50 38 Q42 44 18 44 Z" fill="#b8251a"/><path d="M14 24 Q26 14 42 16 Q36 22 14 24 Z" fill="#9a170e"/></g><path d="M40 26 l5 -3 M50 38 l5 -2 M42 16 l5 -3" stroke="#5c8a2a" stroke-width="2.4" stroke-linecap="round"/>'),
  fish: () => svg(60, 60, '<path d="M8 30 Q30 30 52 30 Q50 48 30 50 Q10 48 8 30 Z" fill="#eaf3fb" stroke="#7fa8cc" stroke-width="2"/>' + [[19, 26], [31, 23], [41, 27]].map(([x, y]) => `<path d="M${x - 8} ${y + 3} q8 -9 16 -2 q-8 5 -16 2 Z" fill="#fbf7ef" stroke="#d9cfbf" stroke-width="1.4"/>`).join('')),
  peppercorn: () => svg(60, 60, '<path d="M8 30 Q30 30 52 30 Q50 48 30 50 Q10 48 8 30 Z" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><g fill="#8a2a18" stroke="#5a160a" stroke-width=".8">' + [[17, 27], [23, 24], [29, 27], [35, 24], [41, 27], [20, 31], [26, 30], [32, 31], [38, 30], [44, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join('') + '</g>'),
  cubes: () => ICONS.ice(),
  lime: () => svg(60, 60, '<circle cx="30" cy="32" r="20" fill="#9bd04a" stroke="#5b8f1c" stroke-width="2.4"/><circle cx="30" cy="32" r="15.5" fill="#d9f0a5"/>' + Array.from({ length: 8 }, (_, k) => `<path d="M30 32 L${30 + 15 * Math.cos(k * Math.PI / 4)} ${32 + 15 * Math.sin(k * Math.PI / 4)}" stroke="#9bd04a" stroke-width="1.6"/>`).join('') + '<circle cx="30" cy="32" r="2" fill="#f4fbe6"/>'),
  syrup: () => bottle('#f3e3b0', 'SYRUP', '#8a6a1c'),
  rose: () => bottle('#ff5a8a', 'ROSE'),
  freshMilk: () => svg(60, 60, '<path d="M18 20 L30 10 L42 20 L42 52 L18 52 Z" fill="#ffffff" stroke="#8fb3d9" stroke-width="2" stroke-linejoin="round"/><path d="M18 20 L42 20" stroke="#8fb3d9" stroke-width="2"/><rect x="18" y="30" width="24" height="12" fill="#5aa0e6"/><text x="30" y="39.5" text-anchor="middle" font-size="7.5" font-weight="900" fill="#fff" font-family="system-ui">MILK</text>'),
  milkTea: () => pot('#c99a6b', 'MT'),
  brownSugar: () => jar('#8a4b1e', 'BROWN'),
  colourSyrup: () => svg(60, 60, [['#ff5a7a', 12], ['#4fc87a', 25], ['#ffd23f', 38]].map(([c, x]) => `<rect x="${x}" y="22" width="11" height="30" rx="3" fill="${c}" stroke="#00000033" stroke-width="1.4"/><rect x="${x + 3}" y="14" width="5" height="9" rx="1.5" fill="${c}" stroke="#00000033" stroke-width="1.2"/>`).join('') + '<path d="M15 28 v18 M28 28 v18 M41 28 v18" stroke="#ffffff" stroke-width="1.6" opacity=".55"/>'),
  corn: () => svg(60, 60, '<path d="M30 8 Q44 18 40 46 Q30 52 20 46 Q16 18 30 8 Z" fill="#ffd23f" stroke="#d9a400" stroke-width="2"/><g fill="#ffe680">' + [[26, 18], [32, 18], [24, 26], [30, 25], [36, 26], [24, 34], [30, 33], [36, 34], [26, 42], [33, 41]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3"/>`).join('') + '</g><path d="M20 46 Q10 36 14 24 Q20 34 26 48 Z M40 46 Q50 36 46 24 Q40 34 34 48 Z" fill="#7cc35a" stroke="#4a8a2a" stroke-width="1.6"/>'),
  beans: () => svg(60, 60, '<path d="M8 30 Q30 30 52 30 Q50 48 30 50 Q10 48 8 30 Z" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><g fill="#7a1f24" stroke="#4a0e12" stroke-width=".6">' + [[16, 28], [22, 25], [28, 28], [34, 25], [40, 28], [45, 30], [19, 32], [25, 31], [31, 32], [37, 31]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="2.4"/>`).join('') + '</g>'),
  jelly: () => svg(60, 60, '<path d="M8 30 Q30 30 52 30 Q50 48 30 50 Q10 48 8 30 Z" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><g fill="none" stroke="#4fbf5a" stroke-width="4" stroke-linecap="round"><path d="M14 28 q4 -4 8 0 t8 0"/><path d="M26 24 q4 -4 8 0 t8 0"/><path d="M20 33 q4 -4 8 0 t8 0 t6 0"/></g>'),
  coconut: () => svg(60, 60, '<path d="M8 28 Q30 28 52 28 Q50 52 30 52 Q10 52 8 28 Z" fill="#7a4a24" stroke="#4a2a10" stroke-width="2"/><ellipse cx="30" cy="28" rx="22" ry="6" fill="#ffffff" stroke="#4a2a10" stroke-width="2"/><ellipse cx="30" cy="28" rx="16" ry="3.6" fill="#f6f1e4"/><g stroke="#5a3214" stroke-width="1.4"><path d="M16 38 l4 6 M28 40 l2 7 M40 38 l-3 6"/></g>'),
  gula: () => svg(60, 60, '<ellipse cx="30" cy="42" rx="18" ry="7" fill="#6a3410" stroke="#3a1a06" stroke-width="2"/><path d="M12 42 L12 26 Q30 33 48 26 L48 42" fill="#8a4a1a" stroke="#3a1a06" stroke-width="2"/><ellipse cx="30" cy="26" rx="18" ry="7" fill="#a5612a" stroke="#3a1a06" stroke-width="2"/><path d="M20 24 q10 -4 20 0" stroke="#c98a50" stroke-width="1.6" fill="none"/>'),
  sweetMilk: () => ICONS.milk(),
  darkSauce: () => bottle('#2e1608', 'DARK'),
  eggK: () => ICONS.egg(),
  sprouts: () => svg(60, 60, '<path d="M8 30 Q30 30 52 30 Q50 48 30 50 Q10 48 8 30 Z" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><g stroke="#fbfbf0" stroke-width="2.4" stroke-linecap="round">' + [[12, 28, 14, -4], [20, 30, 12, 3], [28, 26, 14, -2], [24, 24, 10, 5], [34, 29, 12, -5], [16, 25, 9, 4]].map(([x, y, w, d]) => `<path d="M${x} ${y} l${w} ${d}"/>`).join('') + '</g><g fill="#e8d85a">' + [[26, 24], [38, 33], [12, 28], [33, 21]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join('') + '</g>'),
  cockles: () => svg(60, 60, '<path d="M8 30 Q30 30 52 30 Q50 48 30 50 Q10 48 8 30 Z" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/>' + [[18, 28], [30, 25], [42, 28], [24, 33], [36, 33]].map(([x, y]) => `<path d="M${x - 6} ${y + 2} Q${x} ${y - 9} ${x + 6} ${y + 2} Z" fill="#c9905a" stroke="#6a3a1c" stroke-width="1.2"/><path d="M${x} ${y - 5} v6 M${x - 3} ${y - 3} l1 5 M${x + 3} ${y - 3} l-1 5" stroke="#8a5a2a" stroke-width=".9"/>`).join('')),
  sausage: () => svg(60, 60, '<g stroke="#7a1a10" stroke-width="2"><rect x="8" y="18" width="40" height="11" rx="5.5" fill="#c0392b" transform="rotate(-8 28 24)"/><rect x="12" y="32" width="40" height="11" rx="5.5" fill="#d0463a" transform="rotate(6 32 38)"/></g><g fill="#f6d6c0">' + [[18, 23], [28, 21], [38, 20], [22, 37], [32, 38], [42, 39]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4"/>`).join('') + '</g>'),
  prawn: () => svg(60, 60, '<path d="M40 16 a16 16 0 1 0 -4 30" fill="none" stroke="#ff8a6a" stroke-width="10" stroke-linecap="round"/><path d="M40 16 a16 16 0 1 0 -4 30" fill="none" stroke="#ffb59a" stroke-width="3" stroke-dasharray="3 5"/><path d="M36 46 l8 4 l-2 -8 Z" fill="#ff6a4a"/><circle cx="41" cy="18" r="1.6" fill="#2b2b2b"/><path d="M42 14 q8 -6 12 -2 M41 13 q6 -9 12 -8" stroke="#ff6a4a" stroke-width="1.2" fill="none"/>'),
  eggC: () => ICONS.egg(),
  radish: () => svg(60, 60, '<path d="M8 30 Q30 30 52 30 Q50 48 30 50 Q10 48 8 30 Z" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><g fill="#a5692a" stroke="#6a3a14" stroke-width=".7">' + [[15, 27], [21, 24], [27, 27], [33, 24], [39, 27], [44, 29], [18, 31], [25, 30], [31, 31], [37, 30]].map(([x, y]) => `<rect x="${x - 2.4}" y="${y - 2}" width="4.8" height="4" rx="1"/>`).join('') + '</g>'),
  sweetSauce: () => bottle('#5a2a10', 'SWEET'),
  chilliC: () => ICONS.chilli(),
  // (the newer stalls)
  leaf: () => svg(60, 60, '<path d="M4 40 Q14 24 32 22 Q50 23 56 38 Q46 50 30 51 Q12 50 4 40 Z" fill="#3f8a3a" stroke="#245a20" stroke-width="2"/><path d="M6 32 Q16 16 32 14 Q50 15 56 30 Q46 42 30 43 Q12 42 6 32 Z" fill="#4f9a4a" stroke="#2f6b2c" stroke-width="2"/><path d="M9 32 Q30 26 53 29" stroke="#86c56f" stroke-width="1.5" fill="none"/>'),
  lemak: () => svg(60, 60, '<rect x="10" y="22" width="40" height="28" rx="10" fill="#f2f2f2" stroke="#b7b7b7" stroke-width="2"/><path d="M12 24 Q30 12 48 24" fill="#fffdf6" stroke="#e0dccd"/><path d="M34 14 q10 -6 16 2 q-8 4 -16 -2 Z" fill="#4f9a4a" stroke="#2f6b2c" stroke-width="1.4"/><rect x="25" y="34" width="10" height="6" rx="2" fill="#5fd38a"/>'),
  sambalL: () => ICONS.sambal(),
  nuts: () => tray(dots([[18, 28], [24, 32], [34, 31], [42, 28], [29, 27]], 3, 'fill="#b5652e" stroke="#7a3e14" stroke-width="1"') +
    '<g fill="#d9c7a8" stroke="#8a7656" stroke-width="1">' + [[12, 34], [30, 35], [36, 25]].map(([x, y]) => `<path d="M${x} ${y} q5 -3 10 0 l3 -2.5 v5 l-3 -2.5 q-5 3 -10 0 Z"/>`).join('') + '</g>'),
  cucumberL: () => ICONS.cucumber(),
  otah: () => svg(60, 60, [[10, 18, -8], [14, 32, 6]].map(([x, y, a]) => `<g transform="rotate(${a} ${x + 18} ${y + 7})"><rect x="${x}" y="${y}" width="36" height="14" rx="3" fill="#7fbf5a" stroke="#3f7a2a" stroke-width="1.8"/><rect x="${x + 5}" y="${y + 3}" width="26" height="8" rx="2" fill="#ef7a3a" stroke="#b04a1a"/><path d="M${x + 2} ${y + 2} v10 M${x + 34} ${y + 2} v10" stroke="#2f6b2c" stroke-width="1.6"/></g>`).join('')),
  rendang: () => tray('<ellipse cx="30" cy="31" rx="20" ry="5" fill="#8a4a1c"/>' + [[19, 29], [27, 26], [35, 29], [42, 27], [30, 32]].map(([x, y], k) => `<rect x="${x - 4.4}" y="${y - 3.6}" width="8.8" height="7.2" rx="2.8" fill="#5a2a12" stroke="#3a1a08" transform="rotate(${k * 19 - 20} ${x} ${y})"/>`).join('')),
  kangkong: () => svg(60, 60, '<g stroke="#246b24" stroke-width="1.4">' + [[18, 30, -40], [30, 22, 0], [42, 30, 40], [24, 40, -15], [37, 40, 15]].map(([x, y, a]) => `<path d="M${x - 9} ${y} q9 -9 18 0 q-9 7 -18 0 Z" fill="#3f9a3f" transform="rotate(${a} ${x} ${y})"/>`).join('') + '</g>' +
    '<path d="M30 52 L30 30" stroke="#a6dca0" stroke-width="3" stroke-linecap="round"/>' + dots([[22, 34], [36, 34], [30, 44]], 2, 'fill="#e0321f"')),
  laksaGravy: () => pot('#f0902e', 'L'),
  siamGravy: () => pot('#e2533a', 'MS'),
  lodeh: () => pot('#e8b830', 'LD'),
  laksaLeaf: () => svg(60, 60, '<g stroke="#1e5a1e" stroke-width="1.2">' + [[30, 30, 0], [30, 30, 45], [30, 30, -45], [30, 30, 90], [30, 30, 135], [30, 30, -135]].map(([x, y, a]) => `<path d="M${x} ${y} Q${x + 8} ${y - 6} ${x + 22} ${y} Q${x + 8} ${y + 6} ${x} ${y} Z" fill="#3f9a3f" transform="rotate(${a} ${x} ${y})"/>`).join('') + '</g><circle cx="30" cy="30" r="3" fill="#7a5a2a"/>'),
  calamansi: () => svg(60, 60, [[20, 36], [40, 36], [30, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#7cc35a" stroke="#3f7a2a" stroke-width="2"/><circle cx="${x}" cy="${y}" r="7" fill="#e8f6b0"/><path d="M${x} ${y - 7} v14 M${x - 7} ${y} h14" stroke="#9bd04a" stroke-width="1.2"/>`).join('')),
  fishcake: () => tray([[18, 30], [30, 27], [42, 30], [24, 35], [37, 35]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="3.6" fill="#fffaf2" stroke="#f08aa0" stroke-width="1.8"/>`).join('')),
  taupok: () => tray([[18, 29], [30, 26], [42, 29], [24, 35], [37, 35]].map(([x, y]) => `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" rx="3" fill="#e8a840" stroke="#a0661a" stroke-width="1.4"/>`).join('')),
  cockleL: () => tray([[16, 30], [27, 27], [38, 29], [22, 35], [34, 35], [44, 34]].map(([x, y]) => `<path d="M${x - 5} ${y + 2} q5 -8 10 0 Z" fill="#8a4a2a" stroke="#4a2410" stroke-width="1"/><path d="M${x - 2} ${y - 2} v3.6 M${x + 2} ${y - 2} v3.6" stroke="#b07050" stroke-width=".8"/>`).join('')),
  prawnL: () => ICONS.prawn(),
  taukwa: () => tray([[18, 29], [30, 26], [42, 29], [24, 35], [37, 35]].map(([x, y]) => `<rect x="${x - 5}" y="${y - 4.4}" width="10" height="8.8" rx="1.6" fill="#f2deb0" stroke="#b08a4a" stroke-width="1.4"/>`).join('')),
  lontong: () => tray([[18, 29], [30, 26], [42, 29], [24, 35], [37, 35]].map(([x, y]) => `<rect x="${x - 5}" y="${y - 4.4}" width="10" height="8.8" rx="1.6" fill="#fbf8ee" stroke="#7fae5a" stroke-width="2"/>`).join('')),
  basket: () => svg(60, 60, [40, 26].map(y => `<path d="M8 ${y} L52 ${y} L52 ${y + 12} Q30 ${y + 17} 8 ${y + 12} Z" fill="#d9ad62" stroke="#a07a3a" stroke-width="2"/><path d="M10 ${y + 5} Q30 ${y + 10} 50 ${y + 5}" stroke="#b98d48" stroke-width="1.2" fill="none"/>`).join('') +
    '<path d="M8 26 Q30 8 52 26 Z" fill="#e8c98a" stroke="#a07a3a" stroke-width="2"/><rect x="26" y="12" width="8" height="4" rx="2" fill="#a07a3a"/>'),
  bun: () => svg(60, 60, [[20, 38], [40, 38], [30, 24]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="9" fill="#fffaf0" stroke="#d6c8a8" stroke-width="2"/><path d="M${x - 6} ${y - 3} q4 -3 8 -3" stroke="#ffffff" stroke-width="2" fill="none"/>`).join('')),
  charsiew: () => svg(60, 60, '<rect x="8" y="30" width="44" height="16" rx="4" fill="#d9b47a" stroke="#8a6a3a" stroke-width="2"/>' + [[14, 22], [25, 21], [36, 22]].map(([x, y]) => `<rect x="${x}" y="${y}" width="10" height="13" rx="2" fill="#e8a090" stroke="#8a1a10" stroke-width="2.4" transform="rotate(8 ${x + 5} ${y + 6})"/>`).join('')),
  skin: () => svg(60, 60, [[14, 32, -6], [16, 26, 4], [18, 20, -3]].map(([x, y, a]) => `<rect x="${x}" y="${y}" width="28" height="20" rx="2" fill="#f6d05a" stroke="#c99a2a" stroke-width="1.8" transform="rotate(${a} ${x + 14} ${y + 10})"/>`).join('')),
  pork: () => tray(dots([[16, 30], [21, 27], [27, 29], [33, 26], [39, 28], [44, 30], [24, 33], [31, 32], [38, 33]], 3, 'fill="#f0a08a" stroke="#b9705a" stroke-width="1"')),
  prawnS: () => ICONS.prawn(),
  crystal: () => svg(60, 60, [44, 36, 28].map(y => `<ellipse cx="30" cy="${y}" rx="20" ry="8" fill="#fbf6f2" stroke="#c8b8b0" stroke-width="1.8"/>`).join('') + '<path d="M18 26 q6 -3 12 -3" stroke="#ffffff" stroke-width="2" fill="none"/>'),
  lotus: () => jar('#8a4a2a', 'LOTUS'),
  custard: () => tray('<ellipse cx="30" cy="31" rx="19" ry="5" fill="#ffc23a" stroke="#d98a0a" stroke-width="1.4"/><path d="M20 30 q5 -2 10 0" stroke="#fff0a0" stroke-width="1.6" fill="none"/>'),
  roe: () => svg(60, 60, '<path d="M14 30 Q30 30 46 30 Q44 46 30 48 Q16 46 14 30 Z" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/>' + dots([[22, 28], [27, 26], [33, 26], [38, 28], [25, 31], [30, 30], [35, 31], [30, 25.5]], 2.6, 'fill="#ff8a1a" stroke="#d05a0a" stroke-width=".7"')),
  ribs: () => tray([[18, 28], [30, 26], [42, 28], [24, 34], [36, 34]].map(([x, y]) => `<rect x="${x - 5}" y="${y - 4}" width="10" height="8" rx="3" fill="#f0a890" stroke="#b0604a" stroke-width="1.2"/><rect x="${x - 1.2}" y="${y - 3}" width="2.4" height="6" fill="#fff6ea"/>`).join('')),
  blackBean: () => tray(dots([[16, 30], [21, 27], [27, 29], [33, 26], [39, 28], [44, 30], [24, 33], [31, 32], [38, 33]], 2.6, 'fill="#1e1a18" stroke="#000" stroke-width=".6"') + dots([[20, 26.4], [32, 25.4], [38, 27.4]], .8, 'fill="#6a6a6a"')),
  eggS: () => ICONS.egg(),
  puer: () => teapot('#6a3a1c'),
  chrys: () => teapot('#e8c85a', true),
  claypot: () => svg(60, 60, '<path d="M8 30 Q8 54 30 55 Q52 54 52 30 Z" fill="#a0522d" stroke="#5e2c12" stroke-width="2"/><path d="M4 31 q-1 5 4 6 M56 31 q1 5 -4 6" stroke="#5e2c12" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M8 30 Q30 12 52 30 Z" fill="#b8643a" stroke="#5e2c12" stroke-width="2"/><circle cx="30" cy="18" r="3.4" fill="#5e2c12"/><path d="M14 27 q8 -8 16 -9" stroke="#d98a5a" stroke-width="1.6" fill="none"/>'),
  riceC: () => ICONS.rice(),
  chickenC: () => ICONS.chicken(),
  lapcheongC: () => ICONS.sausage(),
  saltfish: () => svg(60, 60, '<rect x="8" y="34" width="44" height="12" rx="3" fill="#d9b47a" stroke="#8a6a3a" stroke-width="2"/>' + [[12, 20, -6], [16, 28, 4]].map(([x, y, a]) => `<path d="M${x} ${y + 5} Q${x + 14} ${y - 4} ${x + 28} ${y + 5} L${x + 35} ${y} L${x + 34} ${y + 10} L${x + 28} ${y + 6} Q${x + 14} ${y + 13} ${x} ${y + 5} Z" fill="#e8dcc0" stroke="#a08a5a" stroke-width="1.6" transform="rotate(${a} ${x + 17} ${y + 5})"/>`).join('')),
  darkSoyC: () => bottle('#2e1608', 'SOY'),
  ribsB: () => ICONS.ribs(),
  bktSoup: () => pot('#b0763a', 'BKT'),
  garlicB: () => svg(60, 60, '<path d="M30 12 q3 6 2 10" stroke="#a6b88a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M30 20 Q12 24 14 38 Q18 50 30 50 Q42 50 46 38 Q48 24 30 20 Z" fill="#fffaf0" stroke="#c9bfa8" stroke-width="2"/><path d="M30 22 Q22 34 30 50 M30 22 Q38 34 30 50 M22 25 Q16 36 24 48 M38 25 Q44 36 36 48" stroke="#ddd2b8" stroke-width="1.4" fill="none"/>'),
  shiitake: () => ICONS.mushroom(),
  youtiao: () => svg(60, 60, [[12, 20, -12], [12, 32, -12]].map(([x, y, a]) => `<g transform="rotate(${a} 30 ${y + 4})"><rect x="${x}" y="${y}" width="38" height="8" rx="4" fill="#e8a840" stroke="#a0661a" stroke-width="1.6"/><path d="M${x + 4} ${y + 3} h30" stroke="#ffd27a" stroke-width="1.4"/></g>`).join('')),
  hotplate: () => svg(60, 60, '<ellipse cx="30" cy="42" rx="26" ry="11" fill="#b07a42" stroke="#6a4220" stroke-width="2"/><ellipse cx="30" cy="36" rx="22" ry="10" fill="#2e2e34" stroke="#151518" stroke-width="2"/><ellipse cx="30" cy="36" rx="17" ry="7" fill="#3c3c44"/><path d="M14 32 q8 -6 18 -7" stroke="#6a6a74" stroke-width="1.6" fill="none"/>'),
  coleslaw: () => tray('<path d="M12 31 Q16 22 30 22 Q44 22 48 31 Q30 36 12 31 Z" fill="#f8f4e4" stroke="#c9c0a0" stroke-width="1.4"/><g stroke-width="2" stroke-linecap="round"><path d="M18 28 l5 -2 M32 26 l5 1.4" stroke="#ff9a3a"/><path d="M25 29 l5 -1 M38 29 l4 -2" stroke="#7cc35a"/><path d="M22 25 l3 -2" stroke="#b05aa8"/></g>'),
  bakedBeans: () => svg(60, 60, '<rect x="16" y="14" width="28" height="36" rx="4" fill="#d9dee3" stroke="#8a939c" stroke-width="2"/><rect x="16" y="22" width="28" height="20" fill="#1f6fb2"/>' + dots([[24, 32], [30, 30], [36, 32], [27, 36], [33, 36]], 2.4, 'fill="#f08a3a" stroke="#b04a10" stroke-width=".7"') + '<ellipse cx="30" cy="14" rx="14" ry="3" fill="#eef1f4" stroke="#8a939c" stroke-width="2"/>'),
  pepperSauce: () => gravy('#4a2a14', true),
  mushroomSauce: () => gravy('#b08a62'),
  tartar: () => tray('<ellipse cx="30" cy="31" rx="19" ry="5" fill="#fbf8e8" stroke="#c9c0a0" stroke-width="1.4"/>' + dots([[24, 30], [31, 32], [37, 30], [28, 29]], 1, 'fill="#7cc35a"')),
  garlicBread: () => svg(60, 60, [[10, 26, -8], [18, 20, 6]].map(([x, y, a]) => `<g transform="rotate(${a} ${x + 16} ${y + 10})"><rect x="${x}" y="${y}" width="32" height="20" rx="5" fill="#e8b860" stroke="#a0661a" stroke-width="1.8"/><rect x="${x + 3}" y="${y + 3}" width="26" height="14" rx="3" fill="#fff0b0"/></g>`).join('') + dots([[26, 28], [32, 31], [38, 27], [30, 34], [36, 33]], 1.1, 'fill="#4a9a3a"')),
  hotdog: () => svg(60, 60, [[10, 20, -8], [12, 33, 6]].map(([x, y, a]) => `<g transform="rotate(${a} ${x + 19} ${y + 5})"><rect x="${x}" y="${y}" width="38" height="11" rx="5.5" fill="#c0392b" stroke="#7a1a10" stroke-width="2"/><path d="M${x + 9} ${y + 2} l2 7 M${x + 18} ${y + 2} l2 7 M${x + 27} ${y + 2} l2 7" stroke="#7a1a10" stroke-width="1.4"/></g>`).join('')),
  ketchup: () => svg(60, 60, '<path d="M20 18 L40 18 L42 52 Q30 56 18 52 Z" fill="#d42a1a" stroke="#8a1208" stroke-width="2"/><path d="M26 18 L28 8 L32 8 L34 18 Z" fill="#fff8e1" stroke="#8a1208" stroke-width="1.6"/><rect x="21" y="30" width="18" height="10" rx="2" fill="#fff8e1"/><path d="M26 35 q4 -5 8 0" stroke="#3f9a3f" stroke-width="2" fill="none"/><path d="M23 22 v6" stroke="#ff8a7a" stroke-width="2" stroke-linecap="round"/>'),
  dbowl: () => svg(60, 60, [40, 26].map(y => `<path d="M8 ${y} Q30 ${y} 52 ${y} Q50 ${y + 16} 30 ${y + 18} Q10 ${y + 16} 8 ${y} Z" fill="#fffaf2" stroke="#7a9acc" stroke-width="2"/>` + dots([[20, y + 9], [30, y + 11], [40, y + 9]], 1.6, 'fill="#9ab8e0"')).join('')),
  syrupD: () => bottle('#f0b030', 'SYRUP', '#8a5a0a'),
  gingko: () => tray(dots([[16, 30], [22, 27], [28, 29], [34, 26], [40, 28], [44, 31], [25, 33], [33, 32], [39, 34]], 3, 'fill="#f6d84a" stroke="#b09a1a" stroke-width="1"')),
  coconutD: () => ICONS.coconut(),
  sweetPotato: () => tray([[17, 29, '#ff9a3a'], [26, 26, '#9a5ab0'], [35, 28, '#ffb03a'], [43, 30, '#b07ac8'], [23, 34, '#b07ac8'], [33, 34, '#ff9a3a']].map(([x, y, c]) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" rx="2" fill="${c}" stroke="#00000033" stroke-width="1"/>`).join('')),
  sago: () => tray('<ellipse cx="30" cy="31" rx="19" ry="5" fill="#eef4f8"/>' + dots([[16, 30], [21, 28], [26, 31], [31, 28], [36, 31], [41, 29], [44, 32], [23, 33.6], [33, 33.6], [29, 30]], 2.2, 'fill="#ffffff" stroke="#b9c8d4" stroke-width=".8"')),
  longan: () => tray([[18, 29], [30, 26], [42, 29], [24, 35], [36, 35]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.4" fill="#f6f0e0" stroke="#c9b48a" stroke-width="1.2"/><circle cx="${x + .8}" cy="${y + .6}" r="2.2" fill="#8a5a2a"/>`).join('')),
  barley: () => tray(dots([[16, 30], [21, 27], [26, 30], [31, 27], [36, 30], [41, 28], [44, 31], [23, 33.6], [33, 33.6], [29, 30.5], [39, 33]], 2, 'fill="#e8d4a0" stroke="#b09a60" stroke-width=".8"')),
  blackRice: () => tray('<ellipse cx="30" cy="31" rx="19" ry="5.5" fill="#3a1830"/>' + dots([[20, 30], [27, 28.5], [34, 31], [40, 29], [30, 32.5]], 1.4, 'fill="#7a4a6a"')),
  wafer: () => svg(60, 60, [40, 31, 22].map(y => `<rect x="10" y="${y}" width="40" height="8" rx="2" fill="#e8b868" stroke="#a0702a" stroke-width="1.6"/><path d="M14 ${y + 2.5} h32 M14 ${y + 5.5} h32" stroke="#c9904a" stroke-width="1"/>`).join('')),
  chocIC: () => tub('#7a4a2a', 'CHOC'),
  durianIC: () => tub('#f6e6a0', 'DURIAN', '#7a6a10'),
  cornIC: () => tub('#ffe066', 'CORN', '#8a6a00'),
};
function bottle(color, label, ink = '#fff') {
  return svg(60, 60, `<path d="M25 6 L35 6 L35 16 Q44 20 44 30 L44 52 Q30 56 16 52 L16 30 Q16 20 25 16 Z" fill="${color}" stroke="#00000055" stroke-width="2"/>` +
    '<rect x="24" y="4" width="12" height="5" rx="1.5" fill="#d23a2a"/>' +
    `<rect x="18" y="32" width="24" height="11" rx="2" fill="#fff8e1"/><text x="30" y="40.3" text-anchor="middle" font-size="${labelSize(label)}" font-weight="900" fill="${ink === '#fff' ? color : ink}" font-family="system-ui">${label}</text>` +
    '<path d="M20 22 q2 -2 4 -2" stroke="#ffffff" stroke-width="1.6" fill="none" opacity=".5"/>');
}
function pot(color, letter) {
  return svg(60, 60, '<path d="M16 18 L44 18 L46 50 Q30 55 14 50 Z" fill="#c9ced4" stroke="#7d858d" stroke-width="2"/>' +
    '<path d="M14 26 L4 20" stroke="#7d858d" stroke-width="4" stroke-linecap="round"/>' +
    `<rect x="20" y="28" width="20" height="14" rx="3" fill="${color}"/>` +
    `<text x="30" y="39" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="system-ui">${letter}</text>` +
    '<path d="M44 24 q8 2 6 12 q-1 5 -6 6" fill="none" stroke="#7d858d" stroke-width="3"/>');
}
const labelSize = label => (label.length <= 4 ? 7.5 : label.length === 5 ? 6.3 : 5.3);
function jar(color, label) {
  return svg(60, 60, `<rect x="14" y="18" width="32" height="34" rx="6" fill="${color}" stroke="#4f6a1c" stroke-width="2"/>` +
    '<rect x="12" y="12" width="36" height="8" rx="3" fill="#d23a2a"/>' +
    `<rect x="17" y="28" width="26" height="11" rx="2" fill="#fff8e1"/><text x="30" y="36.3" text-anchor="middle" font-size="${labelSize(label)}" font-weight="900" fill="#4f6a1c" font-family="system-ui">${label}</text>`);
}
// (a small dish holding something; a ceramic teapot; a gravy boat; a tub of ice cream)
const tray = inside => svg(60, 60, '<path d="M8 30 Q30 30 52 30 Q50 48 30 50 Q10 48 8 30 Z" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/>' + inside);
function teapot(color, flower = false) {
  return svg(60, 60, `<path d="M14 28 Q12 50 30 51 Q48 50 46 28 Z" fill="${color}" stroke="#00000066" stroke-width="2"/>` +
    `<path d="M46 32 q10 -2 10 -12" stroke="${color}" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M46 32 q10 -2 10 -12" stroke="#00000044" stroke-width="1" fill="none"/>` +
    `<path d="M14 32 q-9 2 -8 10 q1 6 8 6" stroke="#00000066" stroke-width="3" fill="none"/>` +
    `<ellipse cx="30" cy="28" rx="15" ry="4.4" fill="${mix(color, '#ffffff', .25)}" stroke="#00000066" stroke-width="1.6"/><circle cx="30" cy="23" r="3" fill="${mix(color, '#000000', .2)}"/>` +
    (flower ? '<g fill="#fff6c0" stroke="#d9a400" stroke-width=".8">' + Array.from({ length: 6 }, (_, k) => `<ellipse cx="${30 + 5 * Math.cos(k * Math.PI / 3)}" cy="${40 + 4 * Math.sin(k * Math.PI / 3)}" rx="2.6" ry="1.8" transform="rotate(${k * 60} ${30 + 5 * Math.cos(k * Math.PI / 3)} ${40 + 4 * Math.sin(k * Math.PI / 3)})"/>`).join('') + '<circle cx="30" cy="40" r="2" fill="#ffb03a"/></g>'
      : '<path d="M20 36 q4 -3 8 -3" stroke="#ffffff66" stroke-width="2" fill="none" stroke-linecap="round"/>'));
}
function gravy(color, specks = false) {
  return svg(60, 60, '<path d="M10 30 Q30 26 44 30 L54 24 Q52 34 46 38 Q40 50 26 50 Q12 48 10 30 Z" fill="#f7f4ec" stroke="#b9b0a0" stroke-width="2"/>' +
    `<ellipse cx="27" cy="31" rx="15" ry="3.6" fill="${color}"/>` + (specks ? dots([[22, 31], [28, 30], [33, 32]], .8, 'fill="#000"') : '') +
    '<path d="M12 34 q-6 4 -2 10" stroke="#b9b0a0" stroke-width="3" fill="none"/>');
}
function tub(color, label, ink = '#fff') {
  return svg(60, 60, `<path d="M12 22 L48 22 L45 52 Q30 55 15 52 Z" fill="#ffffff" stroke="#9ab3c6" stroke-width="2"/><path d="M14 30 L46 30 L44.5 44 L15.5 44 Z" fill="${color}"/>` +
    `<text x="30" y="40.4" text-anchor="middle" font-size="${labelSize(label)}" font-weight="900" fill="${ink}" font-family="system-ui">${label}</text>` +
    `<path d="M14 22 Q20 10 30 12 Q40 10 46 22 Z" fill="${color}" stroke="${mix(color, '#000000', .35)}" stroke-width="1.6"/>`);
}
export function icon(id) {
  if (CF[id]) return cfTray(CF[id]);
  if (id === 'cfCurry') return cfPot('#e8a020', '#f8d070');
  if (id === 'cfBraise') return cfPot('#5a2a10', '#a0603a');
  if (id === 'cfRice' || id === 'cfBeehoon') return svg(60, 60, '<ellipse cx="30" cy="46" rx="25" ry="8" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><ellipse cx="30" cy="40" rx="25" ry="8" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/>' +
    g(-1, 4, id === 'cfRice' ? RICE : BEEHOON));
  if (id === 'cfBox' || id === 'cfPorridge') return caifan(id, []).replace('class="food"', '');
  return (ICONS[id] ?? ICONS.cup)();
}
// ---------------------------------------------------------------------------------------------------- 🍚 cai fan
// Each dish a little portion, drawn around (x, y): on a plate of rice, in a ta pao box, on porridge or bee hoon, and
// (bigger) in its tray in the display. Every one its own colours, so a plate's dishes can be told apart at a glance.
const g = (x, y, body, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
const CF = {
  cfPork: '<ellipse rx="9" ry="5.6" fill="#e8582a" opacity=".55"/>' + [[-5, -1, -12], [1, -2.6, 10], [4.6, 2, -6], [-2, 2.6, 18]].map(([x, y, a]) => `<rect x="${x - 2.8}" y="${y - 2.6}" width="5.6" height="5.2" rx="1.8" fill="#d8452a" stroke="#8a2010" stroke-width=".8" transform="rotate(${a} ${x} ${y})"/>`).join('') +
    '<rect x="5" y="-4.6" width="3.6" height="3" rx=".8" fill="#5aa83a" stroke="#2f6a1c" stroke-width=".5"/><rect x="-8.6" y="1.6" width="3.4" height="3" rx=".8" fill="#f6d84a" stroke="#b0901a" stroke-width=".5"/><path d="M-4 -2.6 q1.4 -1 2.8 0" stroke="#ffb08a" stroke-width=".8" fill="none"/>',
  cfCurryChk: '<ellipse rx="9.4" ry="6" fill="#e89a1a" stroke="#b06a0a" stroke-width=".8"/>' + [[-3.4, -1, 4.2], [3.6, .6, 3.8]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .8}" fill="#f4dcb0" stroke="#b08050" stroke-width=".8"/>`).join('') +
    '<rect x="-1" y="1.6" width="3.6" height="3.2" rx="1" fill="#fbe7a0" stroke="#c9a040" stroke-width=".5"/><path d="M-8 -3 q4 -2 7 -1" stroke="#f6c860" stroke-width=".9" fill="none"/>',
  cfBelly: '<ellipse rx="10.4" ry="6.6" fill="#3a1808" opacity=".3"/>' + [[-3.8, -1.2, -8], [3.6, 1.6, 6]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 5.6}" y="${y - 3.6}" width="11.2" height="7.2" rx="1.6" fill="#5a2810" stroke="#1e0a02" stroke-width="1"/><path d="M${x - 5} ${y - 1} h10 M${x - 5} ${y + 1.6} h10" stroke="#f6e2c0" stroke-width="1.3"/></g>`).join(''),
  cfWing: '<g transform="rotate(-20)"><path d="M-8 0 Q-7 -7 1 -6 Q7 -4 6 1 Q4 5 -2 4 Q-6 4 -8 0 Z" fill="#d98a35" stroke="#8a4a12" stroke-width="1.1"/><rect x="5" y="-2.6" width="5.6" height="3.4" rx="1.7" fill="#fff6e6" stroke="#c9b48a" stroke-width=".7"/><path d="M-5 -3 q3 -2 6 -1" stroke="#f6c070" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>',
  cfFish: '<ellipse rx="10.4" ry="6" fill="#c89048" opacity=".55"/>' + '<path d="M-9 0 Q-5 -5.6 2 -4.8 Q6 -4 7 0 Q6 4 2 4.8 Q-5 5.6 -9 0 Z" fill="#fbfaf2" stroke="#9a9078" stroke-width="1.2"/><path d="M6.4 0 L11 -4.6 L10 0 L11 4.6 Z" fill="#fbfaf2" stroke="#9a9078" stroke-width="1.1" stroke-linejoin="round"/><circle cx="-5.4" cy="-1.2" r="1.1" fill="#2b1a10"/>' +
    '<path d="M-4 -1.8 l8 -.6 M-3.4 1.6 l7 -.4" stroke="#f0b020" stroke-width="1.3" stroke-linecap="round"/><path d="M-2 0 l7 .3" stroke="#2f8a1f" stroke-width="1.4" stroke-linecap="round"/>',
  cfLuncheon: [[-4, 1, -10], [0, -1.6, 4], [4.4, 1.4, 12]].map(([x, y, a]) => `<rect x="${x - 4}" y="${y - 3}" width="8" height="6" rx="1" fill="#f6a49a" stroke="#a8401a" stroke-width="1.5" transform="rotate(${a} ${x} ${y})"/>`).join('') +
    '<path d="M-2 -3 h3" stroke="#ffd0c8" stroke-width=".9"/>',
  cfSambalFish: '<path d="M-9 0 Q-5 -5.6 2 -4.8 Q6 -4 7 0 Q6 4 2 4.8 Q-5 5.6 -9 0 Z" fill="#d9a050" stroke="#7a4a12" stroke-width="1.2"/><path d="M6.4 0 L11 -4.6 L10 0 L11 4.6 Z" fill="#d9a050" stroke="#7a4a12" stroke-width="1.1" stroke-linejoin="round"/><circle cx="-5.4" cy="-1.2" r="1.1" fill="#2b1a10"/>' +
    '<path d="M-5.6 -.6 Q-3 -6 2.6 -4.4 Q6 -2.6 4 1.2 Q-.6 3.4 -5.6 -.6 Z" fill="#d42a16" stroke="#7a1408" stroke-width=".9"/>' + dots([[-2, -2.4], [1.6, -1.2]], .8, 'fill="#ff9a7a"'),
  cfCharSiew: [[-4.4, 0, -10], [.4, -.6, 4], [5, .6, 14]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 3.2}" y="${y - 4}" width="6.4" height="8" rx="1.2" fill="#f0b0a0" stroke="#9a1a10" stroke-width="1.8"/></g>`).join('') +
    '<path d="M-7 4 q7 3 14 0" stroke="#c8402a" stroke-width="1.2" fill="none" opacity=".8"/>',
  cfTomatoEgg: dots([[-5, -1, 0], [0, -3, 0], [4.6, -.6, 0], [-2, 2.8, 0], [3, 3, 0]].map(([x, y]) => [x, y]), 3.4, 'fill="#f8cc30" stroke="#d99a0a" stroke-width=".7"') +
    [[-2.6, -.4, 20], [3, .6, -30], [-6.4, 2.4, 40]].map(([x, y, a]) => `<path d="M${x - 2.4} ${y} q2.4 -3.4 4.8 0 Z" fill="#e0321f" stroke="#9a1a0a" stroke-width=".6" transform="rotate(${a} ${x} ${y})"/>`).join(''),
  cfSteamEgg: '<ellipse rx="10" ry="6.6" fill="#ffffff" stroke="#9ab8e0" stroke-width="1.4"/><ellipse rx="8" ry="5" fill="#f8e27a" stroke="#d9b030" stroke-width=".8"/>' +
    '<path d="M-4 -1.6 q3 -2.2 7 -1.4" stroke="#fffbe0" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse cx="1" cy="1.2" rx="3.6" ry="1.8" fill="#7a4418" opacity=".85"/>' + dots([[-4, 1.6], [4.4, -.6]], .9, 'fill="#2f8a1f"'),
  cfBraisedEgg: [[-4.2, 0], [4.4, .4]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="4.4" fill="#8a4a1c" stroke="#3a1a06" stroke-width="1"/><ellipse cx="${x}" cy="${y - .2}" rx="3.6" ry="3" fill="#f4ead0"/><circle cx="${x}" cy="${y - .1}" r="2.1" fill="#f6a81b" stroke="#c07a0a" stroke-width=".5"/>`).join(''),
  cfTofu: [[-4.6, .6, -8], [.4, -2, 6], [4.8, 1.4, 16], [-.6, 3, -4]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 3}" y="${y - 3}" width="6" height="6" rx="1.2" fill="#e8b040" stroke="#a0701a" stroke-width=".8"/><rect x="${x - 2}" y="${y - 2.2}" width="4" height="1.6" rx=".6" fill="#f8d880"/></g>`).join(''),
  cfCabbage: [[-4.6, 0, -20], [1, -2, 15], [4.6, 1.6, -5], [-1, 2.6, 30]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})"><path d="M${x - 4.4} ${y} q4.4 -4.4 8.8 0 q-4.4 3.6 -8.8 0 Z" fill="#bfe38a" stroke="#5a8f2e" stroke-width="1"/><path d="M${x - 3.4} ${y} h6.8" stroke="#f2ffe0" stroke-width=".9"/></g>`).join(''),
  cfKangkong: '<g stroke="#1e5a1e" stroke-width=".7">' + [[-4.6, .6, -25], [1, -2.4, 15], [4.4, 1.4, 40], [-.6, 2.8, -5]].map(([x, y, a]) => `<path d="M${x - 4.8} ${y} q4.8 -4.4 9.6 0 q-4.8 3.8 -9.6 0 Z" fill="#2a7a22" transform="rotate(${a} ${x} ${y})"/>`).join('') + '</g>' +
    '<path d="M-6 -1 q6 4 12 -1" stroke="#9ad07a" stroke-width="1" fill="none"/>' + dots([[-2, 0], [3, -1.4], [1, 2.4]], 1, 'fill="#e0321f"'),
  cfBeans: '<g stroke-linecap="round" fill="none">' + [[-8, -3, 7, -1.4], [-7, 0, 8, 1.6], [-8, 3, 6, 4.6], [-5, -4.6, 8, -4]].map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${y1 - 2} ${x2} ${y2}" stroke="#2f7a24" stroke-width="2.4"/><path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${y1 - 2} ${x2} ${y2}" stroke="#6ab84a" stroke-width="1"/>`).join('') + '</g>' +
    dots([[-3, 1.2], [3, -2.4], [0, 3.6]], 1, 'fill="#ff7a3a"'),
  cfBrinjal: [[-4.4, 0, -14], [1.4, -1.6, 10], [5, 2, -4], [-.6, 3, 20]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 3.8}" y="${y - 2.6}" width="7.6" height="5.2" rx="2.4" fill="#6a2f8a" stroke="#3a1050" stroke-width=".8"/><rect x="${x - 2.6}" y="${y - 1.4}" width="5.2" height="2.8" rx="1.2" fill="#e6d3a8"/></g>`).join('') +
    dots([[-1.6, -.6], [3.4, 1.6]], .9, 'fill="#e0321f"'),
};
// (the gravies, poured over the rice; the carbs underneath)
const CF_GRAVY = {
  cfCurry: '<path d="M8 38 Q12 31 22 32 Q32 31 36 37 Q34 45 24 46 Q12 46 8 38 Z" fill="#e8a020" opacity=".82"/><path d="M12 36 q6 -3 14 -2" stroke="#f8d070" stroke-width="1.4" fill="none" opacity=".9"/>',
  cfBraise: '<path d="M8 38 Q12 31 22 32 Q32 31 36 37 Q34 45 24 46 Q12 46 8 38 Z" fill="#5a2a10" opacity=".7"/><path d="M12 36 q6 -3 14 -2" stroke="#a0603a" stroke-width="1.4" fill="none" opacity=".9"/>',
};
const RICE = '<path d="M7 39 Q8 27 21 26 Q34 27 35 38 Q22 44 7 39 Z" fill="#fffdf6" stroke="#ddd6c2" stroke-width="1.3"/>' + dots([[13, 33], [18, 30], [24, 30], [29, 33], [16, 37], [24, 37]], .9, 'fill="#ece6d4"') +
  '<path d="M11 32 q4 -5 10 -5" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round"/>';
const BEEHOON = '<path d="M6 40 Q7 27 22 26 Q36 27 37 39 Q22 46 6 40 Z" fill="#e8c27a"/>' + '<g fill="none" stroke-width="1" stroke-linecap="round">' +
  [[8, 37, 34, 34], [9, 33, 33, 37], [12, 30, 30, 40], [10, 40, 32, 30], [15, 28, 26, 42], [20, 27, 35, 36], [8, 35, 24, 28]].map(([x1, y1, x2, y2], k) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 + (k % 2 ? 5 : -5)} ${(y1 + y2) / 2} ${x2} ${y2}" stroke="${k % 2 ? '#c8902a' : '#f6dc9a'}"/>`).join('') + '</g>' +
  dots([[14, 34], [27, 31], [22, 39]], 1, 'fill="#3f9a2f"') + dots([[19, 32], [30, 36]], 1, 'fill="#e05a2a"');
/** A cai fan order: the rice, box, porridge or bee hoon, the gravy poured over, and each dish scooped on. */
export function caifan(base, has = []) {
  const dishes = has.filter(i => CF[i]);
  let art;
  if (base === 'cfBox') {
    art = '<path d="M9 22 L13 9 L47 9 L51 22 Z" fill="#c99a5a" stroke="#8a6030" stroke-width="1.6"/><path d="M15 12 h30" stroke="#dcb47a" stroke-width="1.2"/>' +
      '<rect x="7" y="21" width="46" height="33" rx="3" fill="#d8ad6a" stroke="#8a6030" stroke-width="1.8"/><rect x="10" y="24" width="40" height="27" rx="2" fill="#f6efe0"/>' +
      RICE.replace('M7 39 Q8 27 21 26 Q34 27 35 38 Q22 44 7 39 Z', 'M11 42 Q11 30 21 29 Q31 30 32 41 Q21 47 11 42 Z');
  } else if (base === 'cfPorridge') {
    art = '<ellipse cx="30" cy="38" rx="27" ry="16" fill="#fffaf2" stroke="#7a9acc" stroke-width="2"/><ellipse cx="30" cy="37" rx="22" ry="12" fill="#f4eedc" stroke="#ddd2b6" stroke-width="1"/>' +
      dots([[16, 36], [22, 31], [29, 34], [36, 30], [42, 36], [25, 41], [35, 42], [20, 40]], 1, 'fill="#fffdf6" stroke="#e2d9c0" stroke-width=".4"') +
      '<path d="M15 33 q8 -5 18 -4" stroke="#ffffff" stroke-width="1.8" fill="none" stroke-linecap="round"/>' + dots([[18, 51], [30, 53.6], [42, 51]], 1.6, 'fill="#9ab8e0"');
  } else {
    art = '<ellipse cx="30" cy="41" rx="28" ry="14" fill="#f7f4ec" stroke="#d6cfbd" stroke-width="2"/><ellipse cx="30" cy="40" rx="22" ry="10" fill="none" stroke="#e8e2d4" stroke-width="1"/>' +
      (base === 'cfBeehoon' ? BEEHOON : RICE);
  }
  for (const gv of ['cfCurry', 'cfBraise']) if (has.includes(gv)) art += base === 'cfPorridge' ? CF_GRAVY[gv].replace(/M8 38 Q12 31 22 32 Q32 31 36 37 Q34 45 24 46 Q12 46 8 38 Z/, 'M14 38 Q18 32 28 33 Q40 32 44 37 Q40 44 30 45 Q18 45 14 38 Z') : CF_GRAVY[gv];
  const SLOTS = base === 'cfPorridge' ? [[21, 34], [39, 34], [24, 43], [38, 43]] : base === 'cfBox' ? [[41, 31], [40, 43], [22, 44], [24, 33]] : [[42, 33], [41, 45], [24, 47], [12, 44]];
  dishes.forEach((id, k) => { const [x, y] = SLOTS[k % 4]; art += g(x, y, CF[id], dishes.length > 3 ? 1 : 1.15); });
  // (and a drizzle of the gravy over the top, so it shows however full the plate is)
  for (const [gv, c, light] of [['cfCurry', '#e89a10', '#f8d070'], ['cfBraise', '#4a2008', '#a0603a']]) {
    if (has.includes(gv)) art += `<path d="M14 ${base === 'cfBox' ? 27 : 29} q5 4 10 0 t10 0 t10 0" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<path d="M15 ${base === 'cfBox' ? 26.4 : 28.4} q4 3 8 0" stroke="${light}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  }
  return svg(60, 60, art, 'food');
}
/** 🎫 A cai fan order, big enough to read: one dish alone (on a little white plate), the base as a small mark, and
 * the gravy as a ladle. */
export function cfChip(id) {
  if (CF[id]) return svg(24, 18, `<ellipse cx="12" cy="9.6" rx="11.4" ry="8" fill="#ffffff" stroke="#d6cfbd" stroke-width=".8"/>` + g(12, 9, CF[id], .98), 'chip');
  if (id === 'cfCurry' || id === 'cfBraise') return svg(16, 18, `<path d="M2 6 L14 6 L13 15 Q8 17 3 15 Z" fill="#c9ced4" stroke="#7d858d" stroke-width="1"/><ellipse cx="8" cy="6.4" rx="5.6" ry="1.8" fill="${id === 'cfCurry' ? '#f0a818' : '#5a2a10'}"/><path d="M11 6 L14 1" stroke="#7d858d" stroke-width="1.4" stroke-linecap="round"/>`, 'chip');
  return icon(id);
}
// (in the display: each dish in its steel tray; the bases in a stack; the gravies in a pot with a ladle)
const cfTray = body => svg(60, 60, '<path d="M5 26 L55 26 L51 50 L9 50 Z" fill="#c9ced4" stroke="#7d858d" stroke-width="2"/><path d="M8 29 L52 29 L49 47 L11 47 Z" fill="#e8ebee"/>' + g(30, 37, body, 1.9));
const cfPot = (color, light) => svg(60, 60, '<path d="M10 24 L50 24 L47 50 Q30 55 13 50 Z" fill="#c9ced4" stroke="#7d858d" stroke-width="2"/>' +
  `<ellipse cx="30" cy="25" rx="19" ry="4.6" fill="${color}"/><path d="M18 24 q6 -2 12 0" stroke="${light}" stroke-width="1.4" fill="none"/>` +
  '<path d="M38 26 L48 6" stroke="#8a939c" stroke-width="3" stroke-linecap="round"/><ellipse cx="37" cy="26.6" rx="5" ry="2.2" fill="#8a939c"/>');



// ---------------------------------------------------------------------------------------------------- the kitchen's machines
// Each has a little face: calm while cooking, sparkly when the food is ready, sweating when it's about to burn,
// dizzy when it has burnt something.

function machineFace(slots, x, y) {
  const st = slots.filter(Boolean);
  const burnt = st.some(s => s.state === 'burnt');
  const danger = st.some(s => s.state === 'ready' && s.p > .55);
  const ready = st.some(s => s.state === 'ready');
  const cooking = st.some(s => s.state === 'cooking');
  let eyes, mouth, extra = '';
  if (burnt) {
    eyes = `<path d="M${x - 9} ${y - 3} l5 5 m0 -5 l-5 5 M${x + 4} ${y - 3} l5 5 m0 -5 l-5 5" stroke="#2b1a10" stroke-width="2" stroke-linecap="round"/>`;
    mouth = `<path d="M${x - 4} ${y + 6} q2 -2 4 0 q2 2 4 0" fill="none" stroke="#2b1a10" stroke-width="1.8" stroke-linecap="round"/>`;
  } else if (danger) {
    eyes = `<circle cx="${x - 6}" cy="${y}" r="3.2" fill="#fff" stroke="#2b1a10" stroke-width="1.2"/><circle cx="${x + 6}" cy="${y}" r="3.2" fill="#fff" stroke="#2b1a10" stroke-width="1.2"/><circle cx="${x - 6}" cy="${y}" r="1.4" fill="#2b1a10"/><circle cx="${x + 6}" cy="${y}" r="1.4" fill="#2b1a10"/>`;
    mouth = `<ellipse cx="${x}" cy="${y + 7}" rx="2.6" ry="3" fill="#2b1a10"/>`;
    extra = `<path class="sweat" d="M${x + 13} ${y - 8} q3 5 0 7 q-3 -2 0 -7 Z" fill="#7fd0ff" stroke="#3a8fc4" stroke-width=".8"/>`;
  } else if (ready) {
    eyes = `<path d="M${x - 9} ${y + 1} q3 -5 6 0 M${x + 3} ${y + 1} q3 -5 6 0" stroke="#2b1a10" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    mouth = `<path d="M${x - 4} ${y + 5} q4 5 8 0 Z" fill="#c0392b" stroke="#2b1a10" stroke-width="1.4"/>`;
    extra = `<g class="twinkle" fill="#fff6a0"><path d="M${x - 16} ${y - 9} l1.5 3.5 l3.5 1.5 l-3.5 1.5 l-1.5 3.5 l-1.5 -3.5 l-3.5 -1.5 l3.5 -1.5 Z"/><path d="M${x + 16} ${y - 11} l1.2 2.8 l2.8 1.2 l-2.8 1.2 l-1.2 2.8 l-1.2 -2.8 l-2.8 -1.2 l2.8 -1.2 Z"/></g>`;
  } else {
    eyes = `<g class="blink" style="transform-origin:${x}px ${y}px"><circle cx="${x - 6}" cy="${y}" r="2" fill="#2b1a10"/><circle cx="${x + 6}" cy="${y}" r="2" fill="#2b1a10"/></g>`;
    mouth = cooking
      ? `<path d="M${x - 3} ${y + 5} q3 2 6 0" fill="none" stroke="#2b1a10" stroke-width="1.6" stroke-linecap="round"/>`
      : `<path d="M${x - 3} ${y + 5} h6" stroke="#2b1a10" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  return `<g class="machine-face">${eyes}${mouth}<ellipse cx="${x - 11}" cy="${y + 4}" rx="2.6" ry="1.5" fill="#ff8a8a" opacity=".6"/><ellipse cx="${x + 11}" cy="${y + 4}" rx="2.6" ry="1.5" fill="#ff8a8a" opacity=".6"/>${extra}</g>`;
}

function smoke(slots, w) {
  return slots.some(s => s && s.state === 'burnt')
    ? `<g class="smoke" fill="#6b6b6b99"><circle cx="${w * .3}" cy="9" r="6"/><circle cx="${w * .5}" cy="5" r="7"/><circle cx="${w * .7}" cy="10" r="5"/></g>`
    : '';
}

function mix(a, b, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join('');
}

// fire under the stove line: glowing coals and flickering flames
let flameBoost = 1; // (Faster stoves: taller, hotter flames)
function flames(x0, x1, y, lit = true, n = 5) {
  if (!lit) return `<rect x="${x0}" y="${y - 3}" width="${x1 - x0}" height="6" rx="3" fill="#5a3a2a"/>`;
  const w = (x1 - x0) / n, f = flameBoost;
  const blue = f > 1.4 ? `<g fill="#7fd0ff" opacity=".85">${Array.from({ length: n }, (_, k) => `<path d="M${x0 + k * w + w * .38} ${y} q${w * .12} -${4 * f} ${w * .24} 0 Z"/>`).join('')}</g>` : '';
  return `<rect x="${x0}" y="${y - 2}" width="${x1 - x0}" height="7" rx="3.5" fill="#ff6a2a" opacity=".85"/>` +
    `<g class="flicker">${Array.from({ length: n }, (_, k) => `<path d="M${x0 + k * w + w * .15} ${y} q${w * .35} -${(12 + (k % 2) * 5) * f} ${w * .7} 0 Z" fill="#ff8a2a"/><path d="M${x0 + k * w + w * .3} ${y} q${w * .2} -${(7 + (k % 2) * 3) * f} ${w * .4} 0 Z" fill="#ffd23f"/>`).join('')}${blue}</g>`;
}
function coals(x0, x1, y) {
  return `<g>${Array.from({ length: Math.floor((x1 - x0) / 9) }, (_, k) => `<circle cx="${x0 + 5 + k * 9}" cy="${y + (k % 2) * 2}" r="4.2" fill="${k % 3 ? '#e2401c' : '#ff8a2a'}" class="${k % 3 ? '' : 'glow'}"/>`).join('')}</g>`;
}

/** A cooking station with its slots: null | {state: 'cooking'|'flip'|'ready'|'burnt', p, has}. Drawn big and lively. */
export function station(id, slots, { fast = 0 } = {}) {
  flameBoost = 1 + .22 * fast;
  const busy = slots.some(Boolean);
  const W = 110;
  if (id === 'toaster' || id === 'grill') {
    // a charcoal brazier: food on the grate, coals and flames below
    const food = slots.map((s, k) => {
      if (!s) return '';
      const x = 14 + k * (82 / slots.length);
      if (id === 'toaster') {
        const c = s.state === 'burnt' ? '#2a1c14' : s.state === 'ready' ? '#d88f35' : mix('#f6e3b8', '#d99a45', s.p);
        return `<g class="${s.state === 'ready' ? 'pop-up' : ''}"><rect x="${x}" y="12" width="${82 / slots.length - 8}" height="24" rx="7" fill="${c}" stroke="#8a5a26" stroke-width="1.6"/>` +
          (s.p > .4 || s.state !== 'cooking' ? `<path d="M${x + 4} 20 h${82 / slots.length - 16} M${x + 4} 27 h${82 / slots.length - 16}" stroke="#7a4a1a" stroke-width="2" opacity=".6"/>` : '') + '</g>';
      }
      const meat = s.state === 'burnt' ? '#1d120b' : s.state === 'ready' ? '#9a5222' : mix('#f0a090', '#9a5222', s.p);
      const n = slots.length, gap = n > 2 ? 24 / (n - 1) : 12, size = n > 2 ? 9 : 12;
      const y = (n > 2 ? 9 : 15) + k * gap;
      return `<line x1="6" y1="${y}" x2="${W - 6}" y2="${y}" stroke="#e0c08a" stroke-width="2.4" stroke-linecap="round"/>` +
        [0, 1, 2, 3, 4].map(j => `<rect x="${18 + j * 15}" y="${y - size / 2}" width="${size}" height="${size}" rx="${size * .4}" fill="${meat}" stroke="#5a2c0e" stroke-width="1"/>`).join('');
    }).join('');
    return svg(W, 80, food +
      '<path d="M6 36 h98" stroke="#555" stroke-width="2.4"/>' +
      Array.from({ length: 9 }, (_, k) => `<path d="M${12 + k * 11} 34 v6" stroke="#555" stroke-width="2"/>`).join('') +
      `<path d="M4 40 L106 40 L98 74 Q55 80 12 74 Z" fill="#3c3c44" stroke="#22222a" stroke-width="2.4"/>` +
      coals(14, 96, 46) + flames(12, 98, 46, busy, 7) +
      machineFace(slots, 55, 62) + smoke(slots, W), 'station-art');
  }
  if (id === 'pot') {
    const eggs = slots.map((s, k) => {
      if (!s) return '';
      const step = slots.length > 2 ? 54 / (slots.length - 1) : 20;
      const x = 55 + (k - (slots.length - 1) / 2) * step;
      const c = s.state === 'burnt' ? '#8a7f70' : s.state === 'ready' ? '#fffdf4' : '#f6eedb';
      return `<ellipse cx="${x}" cy="26" rx="${slots.length > 2 ? 7 : 8}" ry="${slots.length > 2 ? 9 : 10}" fill="${c}" stroke="#c9b88f" stroke-width="1.5" class="${s.state === 'cooking' ? 'bob' : ''}"/>`;
    }).join('');
    const boiling = slots.some(s => s && s.state === 'cooking');
    return svg(W, 80, eggs +
      '<path d="M20 30 L90 30 L86 62 Q55 70 24 62 Z" fill="#9fd8e8" stroke="#4f97ad" stroke-width="2.5"/>' +
      '<rect x="16" y="26" width="78" height="8" rx="4" fill="#bfe6f1" stroke="#4f97ad" stroke-width="2"/>' +
      '<path d="M8 34 h10 M92 34 h10" stroke="#4f97ad" stroke-width="5" stroke-linecap="round"/>' +
      (boiling ? '<g class="steam" stroke="#ffffffcc" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M38 18 q-4 -6 0 -12"/><path d="M70 18 q-4 -6 0 -12"/></g>' : '') +
      '<rect x="22" y="70" width="66" height="6" rx="3" fill="#555"/>' + flames(26, 84, 70, busy, 6) +
      machineFace(slots, 55, 48) + smoke(slots, W), 'station-art');
  }
  if (id === 'wok') {
    // a big wok of hot oil: curry puffs go in pale and come out golden
    const puffs = slots.map((s, k) => {
      if (!s) return '';
      const c = s.state === 'burnt' ? '#2a1a10' : s.state === 'ready' ? '#d98a2a' : mix('#f6e6c0', '#d98a2a', s.p);
      const x = 22 + k * (66 / slots.length);
      return `<g transform="translate(${x} 14) scale(.62)" class="${s.state === 'cooking' ? 'bob' : ''}">${pastry(s.has ?? [], false, c).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
    }).join('');
    const frying = slots.some(s => s && s.state === 'cooking');
    return svg(W, 80,
      '<path d="M6 30 Q55 76 104 30 Z" fill="#2c2c30" stroke="#151518" stroke-width="2.4"/>' +
      '<path d="M12 32 Q55 66 98 32 Z" fill="#e8a34a" opacity=".85"/>' +
      (frying ? '<g class="sizzle" fill="#fff3c0">' + [24, 40, 56, 72, 86].map((x, k) => `<circle cx="${x}" cy="${38 + (k % 2) * 4}" r="${1.6 + (k % 3) * .6}"/>`).join('') + '</g>' : '') +
      puffs +
      '<path d="M104 30 q6 -2 6 -8" stroke="#151518" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      flames(24, 86, 74, busy, 6) +
      machineFace(slots, 55, 56) + smoke(slots, W), 'station-art');
  }
  const inner = markup => markup.replace(/^<svg[^>]*>|<\/svg>$/g, '');
  const spoilt = st => st.state === 'burnt';
  if (id === 'roaster') {
    // a roast oven: a glowing window, chickens turning golden inside
    const birds = slots.map((s, k) => {
      if (!s) return '';
      const x = 32 + k * (46 / Math.max(1, slots.length - 1 || 1)) - (slots.length === 1 ? -23 : 0);
      const c = s.state === 'burnt' ? '#2a1a10' : s.state === 'ready' ? '#c9773a' : mix('#f6d6b8', '#c9773a', s.p);
      return `<g class="${s.state === 'cooking' ? 'bob' : ''}"><ellipse cx="${x}" cy="36" rx="12" ry="9" fill="${c}" stroke="#7a3e14" stroke-width="1.6"/>` +
        `<path d="M${x + 9} 31 l6 -4 M${x + 9} 41 l6 3" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M${x - 6} 32 q5 -3 10 0" stroke="#fff3c0" stroke-width="1.6" fill="none" opacity=".6"/></g>`;
    }).join('');
    return svg(W, 80, '<rect x="8" y="10" width="94" height="62" rx="10" fill="#c0392b" stroke="#7a1a10" stroke-width="2.4"/>' +
      '<rect x="16" y="18" width="78" height="40" rx="7" fill="#3a1c10" stroke="#7a1a10" stroke-width="2"/>' +
      `<rect x="18" y="20" width="74" height="36" rx="6" fill="${busy ? '#ff9a3a' : '#5a2a18'}" opacity="${busy ? .55 : 1}" class="${busy ? 'glow' : ''}"/>` +
      '<path d="M18 28 h74" stroke="#d9b06a" stroke-width="1.6"/>' + birds +
      '<rect x="20" y="62" width="70" height="5" rx="2.5" fill="#7a1a10"/>' +
      machineFace(slots, 55, 66).replace('class="machine-face"', 'class="machine-face" transform="translate(0 -2) scale(.85) translate(10 12)"') + smoke(slots, W), 'station-art');
  }
  if (id === 'noodlepot' || id === 'pearlpot') {
    // a deep pot of boiling water: noodle baskets (or black pearls) bobbing
    const pearls = id === 'pearlpot';
    const food = slots.map((s, k) => {
      if (!s) return '';
      const step = slots.length > 2 ? 54 / (slots.length - 1) : 26;
      const x = 55 + (k - (slots.length - 1) / 2) * step;
      if (pearls) {
        const c = spoilt(s) ? '#7a6a62' : s.state === 'ready' ? '#2b1a14' : mix('#e8d8c8', '#2b1a14', s.p);
        return `<g class="${s.state === 'cooking' ? 'bob' : ''}">` + [[-8, 2], [0, -2], [8, 2], [-4, -5], [4, -5], [-4, 3], [4, 3]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${25 + dy}" r="3.6" fill="${c}" stroke="#00000033" stroke-width=".8"/><circle cx="${x + dx - 1.2}" cy="${25 + dy - 1.2}" r="1" fill="#ffffff66"/>`).join('') + '</g>';
      }
      const c = spoilt(s) ? '#d8d2c0' : s.state === 'ready' ? '#f2cf6b' : mix('#fff6da', '#f2cf6b', s.p);
      return `<g class="${s.state === 'cooking' ? 'bob' : ''}"><path d="M${x - 11} 16 h22 l-3 14 h-16 Z" fill="#a9b3bb" stroke="#6d7780" stroke-width="1.4"/>` +
        `<path d="M${x - 9} 20 q3 -5 6 0 t6 0 t6 0 M${x - 8} 25 q3 -5 6 0 t6 0 t5 0" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${x} 16 v-8" stroke="#6d7780" stroke-width="2.4" stroke-linecap="round"/></g>`;
    }).join('');
    const boiling = slots.some(s => s && s.state === 'cooking');
    return svg(W, 80, (pearls ? '' : food) +
      `<path d="M16 28 L94 28 L90 64 Q55 72 20 64 Z" fill="${pearls ? '#e8c9a8' : '#c9ced4'}" stroke="${pearls ? '#9a6a3a' : '#7d858d'}" stroke-width="2.5"/>` +
      `<rect x="12" y="24" width="86" height="8" rx="4" fill="${pearls ? '#f2dcc2' : '#e1e5e9'}" stroke="${pearls ? '#9a6a3a' : '#7d858d'}" stroke-width="2"/>` +
      `<path d="M4 32 h10 M96 32 h10" stroke="${pearls ? '#9a6a3a' : '#7d858d'}" stroke-width="5" stroke-linecap="round"/>` +
      (pearls ? '<ellipse cx="55" cy="28" rx="39" ry="4.5" fill="#8a5a36"/>' + food : '') +
      (boiling ? '<g class="steam" stroke="#ffffffcc" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M34 14 q-4 -6 0 -12"/><path d="M76 14 q-4 -6 0 -12"/></g>' : '') +
      '<rect x="22" y="70" width="66" height="6" rx="3" fill="#555"/>' + flames(26, 84, 70, busy, 6) +
      machineFace(slots, 55, 48) + smoke(slots, W), 'station-art');
  }
  if (id === 'juicer') {
    // a sugarcane press: green canes go through the rollers, juice fills the jugs below
    const jugs = slots.map((s, k) => {
      const x = 30 + k * (50 / Math.max(1, slots.length - 1 || 1)) - (slots.length === 1 ? -25 : 0);
      const level = !s ? 0 : s.state === 'cooking' ? s.p : 1;
      const c = s && spoilt(s) ? '#c9c19a' : '#d9e29a';
      return `<path d="M${x - 9} 50 h18 l-2 20 h-14 Z" fill="#ffffff55" stroke="#cfe6f2" stroke-width="1.6"/>` +
        (level ? `<path d="M${x - 8.6 + 1.4 * (1 - level)} ${70 - 19 * level} h${17.2 - 2.8 * (1 - level)} L${x + 7} 69.5 h-14 Z" fill="${c}"/>` : '') +
        (s && spoilt(s) ? `<ellipse cx="${x}" cy="74" rx="12" ry="2.6" fill="#d9e29a" opacity=".8"/>` : '');
    }).join('');
    const pressing = slots.some(s => s && s.state === 'cooking');
    const roller = (x, y) => `<g class="${pressing ? 'spin' : ''}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="7" fill="#d9dee3" stroke="#6d7780" stroke-width="1.8"/><path d="M${x - 5} ${y} h10 M${x} ${y - 5} v10" stroke="#6d7780" stroke-width="1.6"/></g>`;
    return svg(W, 80, (pressing ? '<rect x="0" y="5" width="110" height="6" rx="3" fill="#9bd04a" stroke="#5b8f1c" stroke-width="1.3"/>' : '') +
      '<rect x="14" y="8" width="82" height="36" rx="10" fill="#3f9a5a" stroke="#226b38" stroke-width="2.4"/>' +
      '<rect x="20" y="4" width="70" height="10" rx="5" fill="#2f7a46" stroke="#226b38" stroke-width="2"/>' + roller(28, 9) + roller(82, 9) +
      '<path d="M48 44 v5 M62 44 v5" stroke="#226b38" stroke-width="3"/><path d="M53 44 q2 4 0 7" stroke="#d9e29a" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="' + (pressing ? 1 : 0) + '"/>' + jugs +
      machineFace(slots, 55, 28) + smoke(slots, W), 'station-art');
  }
  if (id === 'shaver') {
    // an ice shaver: a block of ice turning on top, snowy mounds piling up in the bowls below
    const bowls = slots.map((s, k) => {
      const x = 30 + k * (50 / Math.max(1, slots.length - 1 || 1)) - (slots.length === 1 ? -25 : 0);
      const h = !s ? 0 : s.state === 'cooking' ? s.p : 1;
      const melted = s && spoilt(s);
      return (h && !melted ? `<path d="M${x - 12} 64 C${x - 12} ${64 - 15 * h} ${x - 5} ${63 - 17 * h} ${x} ${63 - 17 * h} C${x + 5} ${63 - 17 * h} ${x + 12} ${64 - 15 * h} ${x + 12} 64 Z" fill="#f4fbff" stroke="#cfe6f2" stroke-width="1.4"/>` +
        (h > .6 ? `<g fill="#ffffff"><circle cx="${x - 4}" cy="${60 - 10 * h}" r="1.2"/><circle cx="${x + 4}" cy="${62 - 8 * h}" r="1"/></g>` : '') : '') +
        (melted ? `<ellipse cx="${x}" cy="62" rx="11" ry="3" fill="#bfe6f6"/>` : '') +
        `<path d="M${x - 13} 63 Q${x} 63 ${x + 13} 63 Q${x + 11} 73 ${x} 74 Q${x - 11} 73 ${x - 13} 63 Z" fill="#ffe3ec" stroke="#e58aa8" stroke-width="1.6"/>`;
    }).join('');
    const going = slots.some(s => s && s.state === 'cooking');
    return svg(W, 80, '<rect x="30" y="4" width="50" height="16" rx="4" fill="#dff6ff" stroke="#9fd8ef" stroke-width="2" class="' + (going ? 'bob' : '') + '"/>' +
      '<rect x="22" y="20" width="66" height="22" rx="8" fill="#5aa0e6" stroke="#2f6fc0" stroke-width="2.4"/>' +
      '<path d="M18 42 h74 M26 42 v8 M84 42 v8" stroke="#2f6fc0" stroke-width="3" stroke-linecap="round"/>' +
      (going ? '<g fill="#ffffff" class="fall">' + [40, 52, 64, 72].map((x, k) => `<circle cx="${x}" cy="${46 + (k % 2) * 4}" r="1.4"/>`).join('') + '</g>' : '') +
      bowls + machineFace(slots, 55, 31) + smoke(slots, W), 'station-art');
  }
  if (id === 'bigwok') {
    // the big wok, roaring: kway teow tossed high (halfway through: toss it!)
    const plates = slots.map((s, k) => {
      if (!s) return '';
      const x = 14 + k * (70 / slots.length);
      const done = s.state === 'burnt' ? '#2a1a10' : s.state === 'flip' ? '#b06a32' : s.state === 'ready' ? '#8a4b22' : mix('#fbf6ea', '#8a4b22', s.p);
      const toss = s.state === 'flip' ? `<g class="flip-me"><circle cx="${x + 24}" cy="9" r="9" fill="#ffd23f" stroke="#c99400"/><path d="M${x + 19} 12 q5 -9 10 0 l-3 -1 M${x + 29} 12 l1 -3" stroke="#6a4200" stroke-width="2" fill="none" stroke-linecap="round"/></g>` : '';
      return `<g transform="translate(${x} 12) scale(.7)" class="${s.state === 'cooking' ? 'bob' : ''}">${inner(kwayteow(s.has ?? [], false, done))}</g>` + toss;
    }).join('');
    const frying = slots.some(s => s && (s.state === 'cooking' || s.state === 'flip'));
    return svg(W, 80,
      '<path d="M4 30 Q55 80 106 30 Z" fill="#2c2c30" stroke="#151518" stroke-width="2.4"/>' +
      '<path d="M10 32 Q55 70 100 32 Z" fill="#3e3e44"/>' + plates +
      (frying ? '<g class="sizzle" fill="#ffb03a">' + [20, 36, 52, 68, 86].map((x, k) => `<circle cx="${x}" cy="${36 + (k % 2) * 5}" r="${1.4 + (k % 3) * .6}"/>`).join('') + '</g>' : '') +
      '<path d="M4 30 q-3 -6 -2 -12" stroke="#151518" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      flames(18, 92, 74, busy, 7) + machineFace(slots, 55, 58) + smoke(slots, W), 'station-art');
  }
  if (id === 'pan') {
    // a big flat pan: carrot cake frying with egg
    const cakes = slots.map((s, k) => {
      if (!s) return '';
      const x = 8 + k * (94 / slots.length);
      const c = s.state === 'burnt' ? '#2a1a10' : s.state === 'ready' ? (s.has?.includes('sweetSauce') ? '#5c3214' : '#efd79a') : mix('#f7f3e8', s.has?.includes('sweetSauce') ? '#5c3214' : '#efd79a', s.p);
      return `<g transform="translate(${x} 8) scale(.75)" class="${s.state === 'cooking' ? 'bob' : ''}">${inner(carrotcake(s.has ?? [], false, c))}</g>`;
    }).join('');
    return svg(W, 80, cakes +
      '<path d="M4 44 h102 l-4 9 h-94 Z" fill="#3a3a40" stroke="#1e1e22" stroke-width="2"/>' +
      '<path d="M106 47 h4" stroke="#1e1e22" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M12 53 L16 74 M98 53 L94 74" stroke="#3a3a40" stroke-width="4"/>' +
      flames(20, 90, 68, busy, 6) +
      machineFace(slots, 55, 64).replace('class="machine-face"', 'class="machine-face" transform="translate(0 -6) scale(1)"') + smoke(slots, W), 'station-art');
  }
  if (id === 'wingfryer' || id === 'fryer' || id === 'fishfryer') {
    // a deep fryer: a steel tank of bubbling oil, a basket for each slot (wings, fries or battered fish)
    const food = slots.map((s, k) => {
      const x = 55 + (k - (slots.length - 1) / 2) * (slots.length > 2 ? 30 : 36);
      const raw = id === 'fryer' ? '#f6ecc0' : id === 'fishfryer' ? '#f4ead8' : '#f6d0b8';
      const done = id === 'fryer' ? '#ffd25a' : id === 'fishfryer' ? '#f0b850' : '#d98a35';
      const c = !s ? null : spoilt(s) ? '#2a1a10' : s.state === 'ready' ? done : mix(raw, done, s.p);
      const up = !s || s.state !== 'cooking';
      const y = up ? 14 : 24;
      const inBasket = !c ? '' : id === 'fryer'
        ? [-8, -4, 0, 4, 8].map((dx, j) => `<rect x="${x + dx - 1.6}" y="${y - 8 + (j % 2) * 2}" width="3.2" height="12" rx="1" fill="${c}" stroke="#a0661a" stroke-width=".7" transform="rotate(${(j - 2) * 8} ${x + dx} ${y})"/>`).join('')
        : id === 'fishfryer'
          ? `<path d="M${x - 11} ${y} Q${x - 3} ${y - 8} ${x + 6} ${y - 4} L${x + 11} ${y - 8} L${x + 10} ${y + 2} L${x + 6} ${y} Q${x - 3} ${y + 7} ${x - 11} ${y} Z" fill="${c}" stroke="#8a5a1a" stroke-width="1.2"/>`
          : [-6, 5].map(dx => `<path d="M${x + dx - 6} ${y} Q${x + dx - 5} ${y - 7} ${x + dx + 1} ${y - 6} Q${x + dx + 6} ${y - 4} ${x + dx + 5} ${y + 1} Q${x + dx} ${y + 4} ${x + dx - 6} ${y} Z" fill="${c}" stroke="#7a3e12" stroke-width="1.1"/>`).join('');
      return `<g class="${s && s.state === 'cooking' ? 'bob' : ''}">${inBasket}<path d="M${x - 13} ${y - 2} h26 l-3 10 h-20 Z" fill="none" stroke="#8a939c" stroke-width="1.6"/>` +
        `<path d="M${x - 10} ${y + 2} h20 M${x - 11} ${y + 5} h22" stroke="#8a939c" stroke-width=".9"/><path d="M${x} ${y - 2} v-9" stroke="#6d7780" stroke-width="2.4" stroke-linecap="round"/></g>`;
    }).join('');
    const frying = slots.some(s => s && s.state === 'cooking');
    // (each fryer its own colour, and a picture of what it fries on the front, so two side by side are easy to tell apart)
    const body = id === 'fishfryer' ? '#a9cde6' : id === 'wingfryer' ? '#f2c9a0' : '#c9ced4';
    const sign = id === 'fryer' ? '<g transform="translate(14 46)">' + [0, 3, 6].map(dx => `<rect x="${dx}" y="0" width="2.4" height="9" rx=".8" fill="#ffd25a" stroke="#a0661a" stroke-width=".6"/>`).join('') + '</g>'
      : id === 'fishfryer' ? '<path d="M13 52 q5 -6 11 -2 l4 -3 v7 l-4 -3 q-6 4 -11 1 Z" fill="#f0b850" stroke="#8a5a1a" stroke-width=".8"/>'
        : '<path d="M14 52 q1 -6 7 -5 q5 1 4 5 q-2 3 -6 3 q-4 0 -5 -3 Z" fill="#d98a35" stroke="#7a3e12" stroke-width=".8"/>';
    return svg(W, 80, `<rect x="10" y="26" width="90" height="42" rx="6" fill="${body}" stroke="#6d7780" stroke-width="2.4"/>` + sign +
      '<rect x="15" y="26" width="80" height="12" rx="3" fill="#e8a34a" stroke="#a0661a" stroke-width="1.4"/>' +
      (frying ? '<g class="sizzle" fill="#fff3c0">' + [24, 38, 52, 66, 82].map((x, k) => `<circle cx="${x}" cy="${31 + (k % 2) * 3}" r="${1.5 + (k % 3) * .5}"/>`).join('') + '</g>' : '') + food +
      '<rect x="14" y="68" width="82" height="6" rx="2" fill="#6d7780"/><circle cx="88" cy="58" r="3.4" fill="#ff6a3a" class="' + (busy ? 'glow' : '') + '"/>' +
      machineFace(slots, 55, 54) + smoke(slots, W), 'station-art');
  }
  if (id === 'eggpan') {
    // a little black pan: eggs fry sunny side up
    const eggs = slots.map((s, k) => {
      if (!s) return '';
      const x = 55 + (k - (slots.length - 1) / 2) * (slots.length > 2 ? 24 : 30);
      const white = spoilt(s) ? '#3a2a1a' : s.state === 'ready' ? '#ffffff' : mix('#f4f0e6', '#ffffff', s.p);
      return `<g class="${s.state === 'cooking' ? 'bob' : ''}"><path d="M${x - 11} 40 Q${x - 10} 31 ${x} 31 Q${x + 11} 31 ${x + 11} 39 Q${x + 9} 46 ${x} 46 Q${x - 11} 46 ${x - 11} 40 Z" fill="${white}" stroke="${spoilt(s) ? '#1a0e08' : '#e0c890'}" stroke-width="1.4"/>` +
        `<circle cx="${x}" cy="38.6" r="4.6" fill="${spoilt(s) ? '#5a3a1a' : '#f6b21b'}"/>${s.state === 'ready' ? `<circle cx="${x - 1.4}" cy="37.2" r="1.3" fill="#ffe08a"/>` : ''}</g>`;
    }).join('');
    return svg(W, 80, '<ellipse cx="55" cy="40" rx="40" ry="12" fill="#2c2c30" stroke="#151518" stroke-width="2.4"/><ellipse cx="55" cy="39" rx="34" ry="9" fill="#3e3e44"/>' +
      '<path d="M94 38 L108 32" stroke="#5a3a1a" stroke-width="5" stroke-linecap="round"/>' + eggs +
      flames(26, 84, 70, busy, 6) + machineFace(slots, 55, 60) + smoke(slots, W), 'station-art');
  }
  if (id === 'dipper') {
    // a pot of boiling water: bee hoon blanched in a long-handled basket
    const food = slots.map((s, k) => {
      if (!s) return '';
      const x = 55 + (k - (slots.length - 1) / 2) * (slots.length > 2 ? 27 : 30);
      const c = spoilt(s) ? '#cfc8b4' : s.state === 'ready' ? '#fbf6ec' : mix('#efe6cc', '#fbf6ec', s.p);
      return `<g class="${s.state === 'cooking' ? 'bob' : ''}"><path d="M${x - 10} 14 Q${x} 34 ${x + 10} 14 Z" fill="#a9b3bb" stroke="#6d7780" stroke-width="1.4"/>` +
        `<path d="M${x - 7} 17 q2.3 -4 4.6 0 t4.6 0 t4.6 0 M${x - 6} 21 q2 -3.4 4 0 t4 0 t4 0" stroke="#c9b48a" stroke-width="3.6" fill="none" stroke-linecap="round"/>` +
        `<path d="M${x - 7} 17 q2.3 -4 4.6 0 t4.6 0 t4.6 0 M${x - 6} 21 q2 -3.4 4 0 t4 0 t4 0" stroke="${c}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
        `<path d="M${x + 8} 14 L${x + 18} 2" stroke="#8a5a2a" stroke-width="2.6" stroke-linecap="round"/></g>`;
    }).join('');
    const boiling = slots.some(s => s && s.state === 'cooking');
    return svg(W, 80, food + '<path d="M16 28 L94 28 L90 64 Q55 72 20 64 Z" fill="#c9ced4" stroke="#7d858d" stroke-width="2.5"/>' +
      '<rect x="12" y="24" width="86" height="8" rx="4" fill="#e1e5e9" stroke="#7d858d" stroke-width="2"/>' +
      (boiling ? '<g class="steam" stroke="#ffffffcc" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M30 14 q-4 -6 0 -12"/><path d="M80 14 q-4 -6 0 -12"/></g>' : '') +
      '<rect x="22" y="70" width="66" height="6" rx="3" fill="#555"/>' + flames(26, 84, 70, busy, 6) +
      machineFace(slots, 55, 48) + smoke(slots, W), 'station-art');
  }
  if (id === 'steamer') {
    // a tower of bamboo steamers over a wok of boiling water: the lid lifts when it's ready
    const n = slots.length, w = Math.min(32, 96 / n);
    const baskets = slots.map((s, k) => {
      const x = 55 + (k - (n - 1) / 2) * (w + 2);
      const open = s && s.state !== 'cooking';
      const c = !s ? null : spoilt(s) ? '#bdb6a8' : null;
      const food = s && open ? `<g transform="translate(${x - w / 2} 12) scale(${w / 60})">${inner(basket(s.has ?? [], true, c))}</g>` : '';
      return `<rect x="${x - w / 2}" y="34" width="${w}" height="14" rx="3" fill="#d9ad62" stroke="#a07a3a" stroke-width="1.6"/><path d="M${x - w / 2 + 2} 41 h${w - 4}" stroke="#b98d48" stroke-width="1"/>` +
        (s && !open ? `<path d="M${x - w / 2} 34 Q${x} 20 ${x + w / 2} 34 Z" fill="#e8c98a" stroke="#a07a3a" stroke-width="1.6"/><rect x="${x - 3}" y="24" width="6" height="3" rx="1.5" fill="#a07a3a"/>` +
          `<rect x="${x - w / 2 + 3}" y="45" width="${(w - 6) * s.p}" height="2" rx="1" fill="#ff8a3a"/>` : '') + food;
    }).join('');
    const going = slots.some(s => s && s.state === 'cooking');
    return svg(W, 80, (going ? '<g class="steam" stroke="#ffffffcc" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M30 18 q-4 -6 0 -12"/><path d="M80 18 q-4 -6 0 -12"/></g>' : '') +
      baskets + '<path d="M14 48 L96 48 L92 68 Q55 74 18 68 Z" fill="#c9ced4" stroke="#7d858d" stroke-width="2.4"/><rect x="10" y="46" width="90" height="5" rx="2.5" fill="#e1e5e9" stroke="#7d858d" stroke-width="1.6"/>' +
      flames(24, 86, 74, busy, 6) + machineFace(slots, 55, 59) + smoke(slots, W), 'station-art');
  }
  if (id === 'charcoal') {
    // claypots on a charcoal stove: slow, but they come out crackling
    const n = slots.length, w = Math.min(40, 100 / n);
    const pots = slots.map((s, k) => {
      const x = 55 + (k - (n - 1) / 2) * (w - 2);
      if (!s) return `<ellipse cx="${x}" cy="40" rx="${w / 2 - 2}" ry="3" fill="#5a3a2a" opacity=".6"/>`;
      const c = spoilt(s) ? '#1a0e08' : null;
      const cooking = s.state === 'cooking';
      return `<g transform="translate(${x - w / 2} ${46 - w * .9}) scale(${w / 60})" class="${cooking ? 'bob' : ''}">${inner(claypot(s.has ?? [], !cooking, c))}</g>` +
        (cooking ? `<rect x="${x - w / 2 + 3}" y="44" width="${(w - 6) * s.p}" height="2.4" rx="1.2" fill="#ffb03a"/>` : '');
    }).join('');
    return svg(W, 80, pots + '<path d="M6 44 L104 44 L96 74 Q55 80 14 74 Z" fill="#3c3c44" stroke="#22222a" stroke-width="2.4"/>' +
      coals(14, 96, 50) + flames(14, 96, 50, busy, 7) + machineFace(slots, 55, 64) + smoke(slots, W), 'station-art');
  }
  if (id === 'chopgrill') {
    // a ridged grill plate: chicken chops turn golden with grill marks
    const chops = slots.map((s, k) => {
      if (!s) return '';
      const x = 55 + (k - (slots.length - 1) / 2) * (slots.length > 2 ? 28 : 34);
      const c = spoilt(s) ? '#1d120b' : s.state === 'ready' ? '#c9782e' : mix('#f2c8a8', '#c9782e', s.p);
      return `<g class="${s.state === 'cooking' ? 'bob' : ''}"><path d="M${x - 13} 30 Q${x - 6} 20 ${x + 6} 22 Q${x + 14} 27 ${x + 9} 36 Q${x} 41 ${x - 9} 38 Q${x - 15} 35 ${x - 13} 30 Z" fill="${c}" stroke="#7a3e10" stroke-width="1.4"/>` +
        (s.p > .4 || s.state !== 'cooking' ? `<path d="M${x - 8} 27 l14 5 M${x - 9} 33 l13 4" stroke="#5a2a0a" stroke-width="1.8" opacity=".6"/>` : '') + '</g>';
    }).join('');
    return svg(W, 80, '<rect x="6" y="38" width="98" height="10" rx="3" fill="#3a3a40" stroke="#1e1e22" stroke-width="2"/>' +
      Array.from({ length: 12 }, (_, k) => `<path d="M${12 + k * 8} 39 v8" stroke="#55555c" stroke-width="2"/>`).join('') + chops +
      '<path d="M12 48 L16 72 M98 48 L94 72" stroke="#3a3a40" stroke-width="4"/>' + flames(20, 90, 66, busy, 6) +
      machineFace(slots, 55, 62).replace('class="machine-face"', 'class="machine-face" transform="translate(0 -4)"') + smoke(slots, W), 'station-art');
  }
  if (id === 'soypail') {
    // the wooden tau huay pail: a flat scoop lifts out the silky beancurd
    const bowls = slots.map((s, k) => {
      const x = 30 + k * (50 / Math.max(1, slots.length - 1 || 1)) - (slots.length === 1 ? -25 : 0);
      const h = !s ? 0 : s.state === 'cooking' ? s.p : 1;
      const cold = s && spoilt(s);
      return `<path d="M${x - 12} 62 Q${x} 62 ${x + 12} 62 Q${x + 10} 73 ${x} 74 Q${x - 10} 73 ${x - 12} 62 Z" fill="#fffaf2" stroke="#7a9acc" stroke-width="1.6"/>` +
        (h ? `<ellipse cx="${x}" cy="62.4" rx="${10.6 * Math.min(1, .4 + h * .6)}" ry="2.6" fill="${cold ? '#d8d4c4' : '#fbf6e4'}" stroke="#e0d6b8" stroke-width=".8"/>` : '') +
        (cold ? `<path d="M${x - 3} 56 l2 2 l-2 2 M${x + 3} 56 l-2 2 l2 2" stroke="#7fd0ff" stroke-width="1.2" fill="none"/>` : '');
    }).join('');
    const going = slots.some(s => s && s.state === 'cooking');
    return svg(W, 80, '<path d="M24 10 L86 10 L82 50 Q55 56 28 50 Z" fill="#c98a4a" stroke="#7a4a1a" stroke-width="2.4"/>' +
      '<path d="M26 22 L84 22 M27 38 L83 38" stroke="#7a4a1a" stroke-width="3"/><ellipse cx="55" cy="10" rx="31" ry="5" fill="#fbf6e4" stroke="#7a4a1a" stroke-width="2"/>' +
      `<g class="${going ? 'bob' : ''}"><path d="M70 2 L58 10" stroke="#8a5a2a" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="56" cy="10.5" rx="6" ry="2" fill="#c9ced4" stroke="#6d7780"/></g>` +
      bowls + machineFace(slots, 55, 30) + smoke(slots, W), 'station-art');
  }
  if (id === 'yamsteamer') {
    // a big steamer pot: yam steams soft, then is mashed into purple orh nee
    const yams = slots.map((s, k) => {
      if (!s) return '';
      const x = 55 + (k - (slots.length - 1) / 2) * (slots.length > 2 ? 24 : 30);
      const c = spoilt(s) ? '#3a2a3a' : s.state === 'ready' ? '#a37ac0' : mix('#e8dcc8', '#a37ac0', s.p);
      return `<g class="${s.state === 'cooking' ? 'bob' : ''}"><path d="M${x - 11} 26 Q${x - 10} 14 ${x} 13 Q${x + 10} 14 ${x + 11} 26 Z" fill="${c}" stroke="#5a3a6a" stroke-width="1.4"/>` +
        (s.state === 'ready' ? `<path d="M${x - 6} 19 q5 -4 11 -1" stroke="#c9a8e0" stroke-width="2" fill="none" stroke-linecap="round"/>` : '') + '</g>';
    }).join('');
    const going = slots.some(s => s && s.state === 'cooking');
    return svg(W, 80, (going ? '<g class="steam" stroke="#ffffffcc" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M28 12 q-4 -6 0 -12"/><path d="M84 12 q-4 -6 0 -12"/></g>' : '') +
      yams + '<rect x="14" y="26" width="82" height="7" rx="3" fill="#e1e5e9" stroke="#7d858d" stroke-width="2"/>' +
      Array.from({ length: 7 }, (_, k) => `<circle cx="${22 + k * 11}" cy="29.5" r="1.4" fill="#7d858d"/>`).join('') +
      '<path d="M18 33 L92 33 L88 64 Q55 71 22 64 Z" fill="#c9ced4" stroke="#7d858d" stroke-width="2.5"/>' +
      '<rect x="22" y="70" width="66" height="6" rx="3" fill="#555"/>' + flames(26, 84, 70, busy, 6) +
      machineFace(slots, 55, 50) + smoke(slots, W), 'station-art');
  }
  // the prata griddle: a flat iron plate over the fire; pratas flip halfway
  const pratas = slots.map((s, k) => {
    if (!s) return '';
    const x = 8 + k * (94 / slots.length);
    const c = s.state === 'burnt' ? '#2a1a10' : s.state === 'flip' ? '#f3d9a0' : s.state === 'ready' ? '#e9b45e' : mix('#fbf2dc', '#e9b45e', s.p);
    const flipMe = s.state === 'flip' ? `<g class="flip-me"><circle cx="${x + 22}" cy="10" r="9" fill="#ffd23f" stroke="#c99400"/><path d="M${x + 17} 12 q5 -8 10 0 l-3 -1 M${x + 27} 12 l1 -3" stroke="#6a4200" stroke-width="2" fill="none" stroke-linecap="round"/></g>` : '';
    return `<g transform="translate(${x} 10) scale(.75)">${dough(s.has ?? [], false, c).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>` + flipMe;
  }).join('');
  return svg(W, 80, pratas +
    '<rect x="4" y="44" width="102" height="9" rx="3" fill="#3a3a40" stroke="#1e1e22" stroke-width="2"/>' +
    '<path d="M10 53 L14 74 M100 53 L96 74" stroke="#3a3a40" stroke-width="4"/>' +
    flames(18, 92, 68, busy, 6) +
    machineFace(slots, 55, 64).replace('class="machine-face"', 'class="machine-face" transform="translate(0 -6) scale(1)"') + smoke(slots, W), 'station-art');
}

// ---------------------------------------------------------------------------------------------------- customers
/**
 * A customer as they sit at the counter: their face, plus what makes them special (the food critic's beret and
 * notepad, the friends of a big group behind them, a regular's heart badge).
 */
export function customer(c, mood = 'ok') {
  const face = person(c.who, mood);
  if (c.kind === 'critic') {
    return face.replace(/<\/svg>$/, '<g class="critic-kit"><ellipse cx="40" cy="20" rx="23" ry="7.5" fill="#3a2a4a"/><circle cx="40" cy="13" r="3" fill="#3a2a4a"/>' +
      '<g transform="rotate(-8 64 74)"><rect x="57" y="62" width="15" height="20" rx="2" fill="#fffdf4" stroke="#8a7a6a" stroke-width="1.4"/>' +
      '<path d="M60 68 h9 M60 72 h9 M60 76 h6" stroke="#9a8a7a" stroke-width="1.2"/></g>' +
      '<path d="M50 84 l16 -14" stroke="#e8b04a" stroke-width="3" stroke-linecap="round"/></g></svg>');
  }
  if (c.kind === 'group') {
    const pal = ['#ffb3c6', '#b8e0ff'];
    const friend = (x, k) => `<g opacity=".95"><path d="M${x - 13} 100 Q${x - 13} 76 ${x} 75 Q${x + 13} 76 ${x + 13} 100 Z" fill="${pal[k]}"/>` +
      `<circle cx="${x}" cy="62" r="12" fill="#f2c9a5"/><path d="M${x - 12} 58 Q${x} 44 ${x + 12} 58 Z" fill="#3a2a22"/>` +
      `<circle cx="${x - 4}" cy="63" r="1.6" fill="#2b1a10"/><circle cx="${x + 4}" cy="63" r="1.6" fill="#2b1a10"/></g>`;
    return face.replace(/(<svg[^>]*>)/, `$1${friend(9, 0)}${friend(71, 1)}`);
  }
  if (c.kind === 'regular') {
    return face.replace(/<\/svg>$/, '<g class="heart-up" style="animation-duration:2.4s"><path d="M66 22 c-4 -6 -12 -2 -8 4 l8 7 l8 -7 c4 -6 -4 -10 -8 -4 Z" fill="#ff5a7a" stroke="#fff" stroke-width="1.4"/></g></svg>');
  }
  return face;
}

// Round, big-headed and blinking. Each kind of customer has their own look; moods show on the face.
const LOOKS = {
  uncle: { skin: '#f0c49a', hair: '#e8e8e8', shirt: '#f4f4f4', trim: '#9ad0f5', style: 'bald' },
  auntie: { skin: '#f6cfa8', hair: '#3a2a22', shirt: '#ff8fb8', trim: '#ffd23f', style: 'perm' },
  office: { skin: '#f5d3b4', hair: '#262626', shirt: '#6f9df2', trim: '#e33b4c', style: 'neat' },
  student: { skin: '#efc6a2', hair: '#2e2018', shirt: '#ffffff', trim: '#ff6b5a', style: 'cap' },
  worker: { skin: '#d79c70', hair: '#1a1a1a', shirt: '#ffa53a', trim: '#ffe066', style: 'hardhat' },
  kid: { skin: '#fad9bb', hair: '#5a341d', shirt: '#6fd39a', trim: '#ffe066', style: 'kid' },
  tourist: { skin: '#f8dccb', hair: '#e3b257', shirt: '#4fd0dc', trim: '#ff8fb8', style: 'sunhat' },
};
const BLINK = { uncle: 0, auntie: 1.3, office: 2.2, student: .7, worker: 3.1, kid: 1.8, tourist: 2.7 };

function hairOf(L) {
  const h = L.hair;
  switch (L.style) {
    case 'bald':
      return `<path d="M15 44 q-3 -12 5 -18 M65 44 q3 -12 -5 -18" stroke="${h}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
        '<ellipse cx="33" cy="22" rx="8" ry="4" fill="#ffffff66" transform="rotate(-20 33 22)"/>';
    case 'perm':
      return `<g fill="${h}">${[[18, 26], [28, 17], [40, 14], [52, 17], [62, 26], [14, 38], [66, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</g>`;
    case 'neat':
      return `<path d="M13 42 Q12 14 40 13 Q68 14 67 42 Q62 26 46 24 Q30 30 16 40 Z" fill="${h}"/><path d="M44 16 q10 2 14 10" stroke="#ffffff33" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'cap':
      return `<path d="M14 40 Q14 18 40 17 Q66 18 66 40 Q50 30 14 40 Z" fill="${h}"/>` +
        `<path d="M13 32 Q14 9 40 9 Q66 9 67 32 Z" fill="#ff5a4a"/><path d="M40 28 L76 31 Q70 37 40 34 Z" fill="#d93a2a"/><circle cx="40" cy="10" r="3" fill="#d93a2a"/>`;
    case 'hardhat':
      return `<path d="M14 40 Q14 22 40 21 Q66 22 66 40 Z" fill="${h}"/>` +
        '<path d="M12 33 Q13 7 40 7 Q67 7 68 33 Z" fill="#ffd23f" stroke="#e0a800" stroke-width="2"/><rect x="8" y="31" width="64" height="6" rx="3" fill="#ffd23f" stroke="#e0a800" stroke-width="1.5"/><rect x="36" y="9" width="8" height="22" rx="3" fill="#ffe680"/>';
    case 'kid':
      return `<path d="M13 42 Q12 15 40 14 Q68 15 67 42 Q60 28 50 30 Q44 22 36 30 Q24 26 13 42 Z" fill="${h}"/>` +
        `<path d="M40 15 q-2 -10 7 -11" stroke="${h}" stroke-width="4" fill="none" stroke-linecap="round"/>` +
        `<circle cx="13" cy="44" r="6" fill="${h}"/><circle cx="67" cy="44" r="6" fill="${h}"/><circle cx="13" cy="44" r="2.4" fill="#ff5a8a"/><circle cx="67" cy="44" r="2.4" fill="#ff5a8a"/>`;
    case 'sunhat':
      return `<path d="M12 60 Q8 20 40 18 Q72 20 68 60 L62 60 Q64 30 40 28 Q16 30 18 60 Z" fill="${h}"/>` +
        '<ellipse cx="40" cy="24" rx="38" ry="8" fill="#fbe6b0" stroke="#d8b45c" stroke-width="2"/><path d="M22 24 Q24 4 40 4 Q56 4 58 24 Z" fill="#fbe6b0" stroke="#d8b45c" stroke-width="2"/><rect x="22" y="18" width="36" height="5" fill="#ff7aa8"/><circle cx="57" cy="18" r="4" fill="#ffd23f"/>';
    default:
      return '';
  }
}

/** A customer (head and shoulders), with a mood: 'happy' | 'ok' | 'cross' | 'angry' | 'eating'. */
// 👕 A cook's outfit (the shop): a hat (instead of a cap or sun hat of their own), an apron or jacket, and an extra.
const HATS = {
  chefHat: '<g><path d="M18 22 Q12 6 26 6 Q30 -2 40 2 Q50 -2 54 6 Q68 6 62 22 Z" fill="#ffffff" stroke="#c9c2b4" stroke-width="2"/><rect x="18" y="18" width="44" height="9" rx="3" fill="#f4f1ea" stroke="#c9c2b4" stroke-width="2"/><path d="M30 8 q4 -3 8 -1" stroke="#e8e2d4" stroke-width="2" fill="none"/></g>',
  redCap: '<g><path d="M14 30 Q14 10 40 10 Q66 10 66 30 Z" fill="#e33b3b" stroke="#a81f1f" stroke-width="2"/><path d="M40 30 Q60 26 76 32 Q60 36 40 33 Z" fill="#c42a2a" stroke="#a81f1f" stroke-width="1.6"/><circle cx="40" cy="11" r="2.4" fill="#a81f1f"/></g>',
  headband: '<g><path d="M13 30 Q40 18 67 30 L67 36 Q40 24 13 36 Z" fill="#e33b3b" stroke="#a81f1f" stroke-width="1.4"/><path d="M66 32 l9 -4 l-2 7 Z M66 33 l8 6 l-9 1 Z" fill="#e33b3b" stroke="#a81f1f" stroke-width="1.2"/></g>',
  strawHat: '<g><ellipse cx="40" cy="24" rx="36" ry="8" fill="#e8c46a" stroke="#a88430" stroke-width="2"/><path d="M22 24 Q24 4 40 4 Q56 4 58 24 Z" fill="#f0d07a" stroke="#a88430" stroke-width="2"/><rect x="22" y="18" width="36" height="5" fill="#d9483a"/><path d="M10 24 h60" stroke="#c9a450" stroke-width="1" opacity=".6"/></g>',
  paperHat: '<g><path d="M14 28 L20 10 L60 10 L66 28 Z" fill="#ffffff" stroke="#b9c0c8" stroke-width="2"/><path d="M16 22 h48" stroke="#3a8fd8" stroke-width="3"/><path d="M24 14 h32" stroke="#e8eef4" stroke-width="2"/></g>',
  partyHat: '<g><path d="M28 18 L40 -6 L52 18 Z" fill="#ff7aa8" stroke="#c94a7a" stroke-width="2"/><path d="M33 8 l12 4 M30 14 l18 3" stroke="#ffd23f" stroke-width="2.4"/><circle cx="40" cy="-6" r="4" fill="#ffd23f" stroke="#c99400" stroke-width="1.2"/></g>',
};
const APRONS = {
  redApron: { fill: '#e33b3b', ink: '#a81f1f' },
  stripeApron: { fill: '#3a8fd8', ink: '#1f5f9a', stripes: '#ffffff' },
  floralApron: { fill: '#ff8fb8', ink: '#c94a7a', dots: ['#ffd23f', '#ffffff'] },
  batikApron: { fill: '#7a4a2a', ink: '#4a2a12', batik: true },
};
function apronOf(id) {
  if (id === 'chefJacket') return '<g><path d="M16 100 Q16 78 40 76 Q64 78 64 100 Z" fill="#ffffff" stroke="#c9c2b4" stroke-width="2"/><path d="M36 78 L40 100 M44 78 L40 100" stroke="#c9c2b4" stroke-width="1.4"/>' +
    [84, 92].map(y => `<circle cx="34" cy="${y}" r="1.8" fill="#8a939c"/><circle cx="46" cy="${y}" r="1.8" fill="#8a939c"/>`).join('') + '</g>';
  if (id === 'singlet') return '<g><path d="M22 100 Q22 84 28 78 L32 78 Q40 88 48 78 L52 78 Q58 84 58 100 Z" fill="#ffffff" stroke="#d6d0c4" stroke-width="2"/></g>';
  const a = APRONS[id];
  if (!a) return '';
  let body = `<path d="M30 84 L50 84 L54 100 L26 100 Z" fill="${a.fill}" stroke="${a.ink}" stroke-width="1.6"/>` +
    `<path d="M30 84 L33 77 M50 84 L47 77" stroke="${a.ink}" stroke-width="2"/><rect x="35" y="90" width="10" height="6" rx="1.5" fill="none" stroke="${a.ink}" stroke-width="1.2"/>`;
  if (a.stripes) body += [33, 40, 47].map(x => `<path d="M${x} 85 L${x + (x - 40) * .15} 99" stroke="${a.stripes}" stroke-width="1.6"/>`).join('');
  if (a.dots) body += [[33, 88], [46, 87], [38, 95], [49, 96], [30, 97]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${a.dots[k % 2]}"/>`).join('');
  if (a.batik) body += '<path d="M29 89 q3 -3 6 0 t6 0 t6 0 t6 0 M28 95 q3 -3 6 0 t6 0 t6 0 t6 0" stroke="#e8b04a" stroke-width="1.2" fill="none"/>' + [[34, 86], [46, 86]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#e8b04a"/>`).join('');
  return `<g>${body}</g>`;
}
const EXTRAS = {
  towel: '<g><path d="M22 78 Q30 74 36 80 L34 100 L24 100 Z" fill="#ffffff" stroke="#cfc8b8" stroke-width="1.4"/><path d="M24 90 h10 M24 94 h10" stroke="#e33b3b" stroke-width="1.6"/></g>',
  shades: '<g><rect x="24" y="38" width="14" height="9" rx="3" fill="#1e1e24"/><rect x="42" y="38" width="14" height="9" rx="3" fill="#1e1e24"/><path d="M38 41 h4 M24 40 l-9 -3 M56 40 l9 -3" stroke="#1e1e24" stroke-width="2"/><path d="M27 40 l4 -1" stroke="#ffffff88" stroke-width="1.4"/></g>',
  flowerClip: '<g transform="translate(18 22)"><circle r="4" fill="#ffd23f"/>' + [0, 72, 144, 216, 288].map(a => `<circle cx="${(6 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(6 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="3.6" fill="#ffffff" stroke="#e6a0c0" stroke-width=".8"/>`).join('') + '</g>',
  nameBadge: '<g><rect x="45" y="82" width="12" height="7" rx="1.5" fill="#ffd23f" stroke="#b08a10" stroke-width="1"/><path d="M47 85.5 h8" stroke="#7a5a10" stroke-width="1"/></g>',
};

export function person(who, mood = 'ok', look = {}) {
  const base = LOOKS[who] ?? LOOKS.student;
  // (a hat of the shop's replaces a cap or sun hat of their own)
  const L = look.hat && (base.style === 'cap' || base.style === 'sunhat') ? { ...base, style: 'neat' } : base;
  const s = who === 'kid' ? .86 : 1;
  const hx = 40, hy = 44; // the middle of the face
  let eyes;
  if (mood === 'happy' || mood === 'eating') {
    eyes = `<path d="M${hx - 14} ${hy + 1} q5 -7 10 0 M${hx + 4} ${hy + 1} q5 -7 10 0" stroke="#2b1a10" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  } else {
    const narrow = mood === 'angry' ? 3.2 : 5.2;
    const eye = x => `<ellipse cx="${x}" cy="${hy}" rx="4.4" ry="${narrow}" fill="#2b1a10"/>` +
      (mood === 'angry' ? '' : `<circle cx="${x - 1.4}" cy="${hy - 2}" r="1.7" fill="#fff"/><circle cx="${x + 1.5}" cy="${hy + 1.6}" r=".8" fill="#fff"/>`);
    eyes = `<g class="blink" style="transform-origin:${hx}px ${hy}px;animation-delay:-${BLINK[who] ?? 0}s">${eye(hx - 9)}${eye(hx + 9)}</g>`;
  }
  const brows = mood === 'cross'
    ? `<path d="M${hx - 15} ${hy - 10} l8 3 M${hx + 15} ${hy - 10} l-8 3" stroke="#2b1a10" stroke-width="2.4" stroke-linecap="round"/>`
    : mood === 'angry'
      ? `<path d="M${hx - 15} ${hy - 11} l10 5 M${hx + 15} ${hy - 11} l-10 5" stroke="#2b1a10" stroke-width="3" stroke-linecap="round"/>`
      : '';
  const mouth = {
    happy: `<path d="M${hx - 6} ${hy + 9} q6 9 12 0 Z" fill="#e0475a" stroke="#2b1a10" stroke-width="2" stroke-linejoin="round"/><path d="M${hx - 3} ${hy + 13} q3 2 6 0" fill="#ff9aa8"/>`,
    eating: `<ellipse cx="${hx}" cy="${hy + 11}" rx="5" ry="4" fill="#e0475a" stroke="#2b1a10" stroke-width="2" class="chew"/>`,
    ok: `<path d="M${hx - 5} ${hy + 9} q2.5 3 5 0 q2.5 3 5 0" fill="none" stroke="#2b1a10" stroke-width="2.2" stroke-linecap="round"/>`,
    cross: `<path d="M${hx - 6} ${hy + 12} q3 -3 6 0 q3 3 6 0" fill="none" stroke="#2b1a10" stroke-width="2.2" stroke-linecap="round"/>`,
    angry: `<path d="M${hx - 7} ${hy + 14} q7 -8 14 0" fill="#7a1c1c" stroke="#2b1a10" stroke-width="2.2" stroke-linecap="round"/>`,
  }[mood] ?? '';
  const blush = mood === 'angry' ? '#ff3a3a' : '#ff8a9a';
  const cheeks = `<ellipse cx="${hx - 16}" cy="${hy + 7}" rx="5.5" ry="3.4" fill="${blush}" opacity="${mood === 'angry' ? .55 : .6}"/><ellipse cx="${hx + 16}" cy="${hy + 7}" rx="5.5" ry="3.4" fill="${blush}" opacity="${mood === 'angry' ? .55 : .6}"/>`;
  const glasses = L.style === 'bald' ? `<g fill="#ffffff33" stroke="#4a3a30" stroke-width="2"><circle cx="${hx - 9}" cy="${hy}" r="7.5"/><circle cx="${hx + 9}" cy="${hy}" r="7.5"/><path d="M${hx - 1.5} ${hy} h3" fill="none"/></g>` +
    `<path d="M${hx - 9} ${hy + 7} q4.5 -3 9 0 q4.5 -3 9 0 q-4.5 5 -9 1 q-4.5 4 -9 -1 Z" fill="#eaeaea"/>` : '';
  const flower = L.style === 'perm' && !look.hat ? `<g transform="translate(62 20)"><circle r="4.5" fill="#ffd23f"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(6.5 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(6.5 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="4" fill="#ff7aa8"/>`).join('')}</g>` : '';
  const tie = L.style === 'neat' ? '<path d="M40 76 l-5 5 l5 17 l5 -17 Z" fill="#e33b4c"/>' : '';
  const collar = `<path d="M30 76 L40 84 L50 76" fill="none" stroke="${L.trim}" stroke-width="3" stroke-linejoin="round"/>`;
  const extras = {
    happy: '<g class="heart-up" fill="#ff5a7a"><path d="M68 22 c-2 -4 -8 -2 -6 3 l6 6 l6 -6 c2 -5 -4 -7 -6 -3 Z"/></g>',
    eating: '<g class="twinkle" fill="#ffd23f"><path d="M10 26 l1.6 3.6 l3.6 1.6 l-3.6 1.6 l-1.6 3.6 l-1.6 -3.6 l-3.6 -1.6 l3.6 -1.6 Z"/><path d="M70 30 l1.3 3 l3 1.3 l-3 1.3 l-1.3 3 l-1.3 -3 l-3 -1.3 l3 -1.3 Z"/></g>',
    cross: '<path class="sweat" d="M66 30 q4 7 0 10 q-4 -3 0 -10 Z" fill="#7fd0ff" stroke="#3a8fc4" stroke-width="1"/>',
    angry: '<g class="fume" fill="#ffffffdd"><circle cx="10" cy="20" r="6"/><circle cx="70" cy="18" r="6"/></g><path d="M60 20 l4 4 m0 -4 l-4 4 M66 14 l3 3" stroke="#ff3a3a" stroke-width="2.4" stroke-linecap="round"/>',
  }[mood] ?? '';
  return svg(80, 100,
    `<g transform="translate(${40 - 40 * s} ${100 - 100 * s}) scale(${s})">` +
    `<path d="M16 100 Q16 78 40 76 Q64 78 64 100 Z" fill="${L.shirt}" stroke="#00000022" stroke-width="2"/>` +
    (look.apron === 'chefJacket' ? apronOf('chefJacket') : collar + tie + apronOf(look.apron)) + (look.extra === 'towel' ? EXTRAS.towel : '') +
    (look.extra === 'nameBadge' ? EXTRAS.nameBadge : '') +
    `<circle cx="${hx}" cy="${hy}" r="28" fill="${L.skin}"/>` +
    (mood === 'angry' ? `<circle cx="${hx}" cy="${hy}" r="28" fill="#ff3a3a" opacity=".18"/>` : '') +
    `<ellipse cx="13" cy="${hy + 2}" rx="4" ry="5.5" fill="${L.skin}"/><ellipse cx="67" cy="${hy + 2}" rx="4" ry="5.5" fill="${L.skin}"/>` +
    hairOf(L) + cheeks + eyes + brows + glasses + mouth + flower + (HATS[look.hat] ?? '') +
    (look.extra === 'shades' ? EXTRAS.shades : '') + (look.extra === 'flowerClip' ? EXTRAS.flowerClip : '') + extras +
    '</g>', 'person');
}

// ---------------------------------------------------------------------------------------------------- Mochi, the stall cat
/** The stall's cat (a round ginger-and-white cat). mood: 'idle' | 'sleep' | 'cheer' | 'worried'. */
const CAT_WEAR = {
  catBow: '<g transform="translate(40 63)"><path d="M0 0 l-9 -5 v10 Z M0 0 l9 -5 v10 Z" fill="#e33b3b" stroke="#a81f1f" stroke-width="1"/><circle r="2.6" fill="#ff6b6b" stroke="#a81f1f" stroke-width="1"/></g>',
  catChef: '<g transform="translate(40 20)"><path d="M-12 6 Q-17 -6 -7 -7 Q-4 -13 0 -10 Q4 -13 7 -7 Q17 -6 12 6 Z" fill="#fff" stroke="#c9c2b4" stroke-width="1.4"/><rect x="-12" y="3" width="24" height="6" rx="2" fill="#f4f1ea" stroke="#c9c2b4" stroke-width="1.4"/></g>',
  catBandana: '<g><path d="M22 30 Q40 20 58 30 L40 38 Z" fill="#e33b3b" stroke="#a81f1f" stroke-width="1.2"/>' + [[34, 29], [44, 28], [39, 33]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#fff"/>`).join('') + '</g>',
  catApron: '<g><path d="M30 60 L50 60 L52 76 L28 76 Z" fill="#3a8fd8" stroke="#1f5f9a" stroke-width="1.2"/><path d="M30 60 L33 56 M50 60 L47 56" stroke="#1f5f9a" stroke-width="1.6"/><rect x="36" y="66" width="8" height="5" rx="1" fill="none" stroke="#fff" stroke-width="1"/></g>',
  catShades: '<g><rect x="26" y="42" width="11" height="7" rx="2.4" fill="#1e1e24"/><rect x="43" y="42" width="11" height="7" rx="2.4" fill="#1e1e24"/><path d="M37 44 h6" stroke="#1e1e24" stroke-width="1.6"/><path d="M28 44 l3 -1" stroke="#ffffff88" stroke-width="1.2"/></g>',
  catCrown: '<g transform="translate(40 22)"><path d="M-11 4 L-11 -6 L-5 -1 L0 -9 L5 -1 L11 -6 L11 4 Z" fill="#ffd23f" stroke="#c99400" stroke-width="1.4"/><circle cx="0" cy="-1" r="1.8" fill="#e33b3b"/></g>',
  catScarf: '<g><path d="M18 60 Q40 70 62 60 L62 66 Q40 76 18 66 Z" fill="#3fbf9a" stroke="#23896c" stroke-width="1.2"/><path d="M50 66 l3 12 l6 -1 l-2 -12" fill="#3fbf9a" stroke="#23896c" stroke-width="1.2"/><path d="M22 63 h4 M30 65 h4 M38 66 h4 M46 65 h4" stroke="#effff8" stroke-width="1.2"/></g>',
  catBell: '<g transform="translate(40 64)"><path d="M-14 -2 Q0 4 14 -2" stroke="#e33b3b" stroke-width="2.4" fill="none"/><circle cy="3" r="3.6" fill="#ffd23f" stroke="#c99400" stroke-width="1"/><path d="M-1.2 4 h2.4" stroke="#7a5a10" stroke-width="1"/></g>',
  latte: '<g transform="translate(52 22)"><path d="M0 0 l-9 -6 v12 Z M0 0 l9 -6 v12 Z" fill="#ff6b6b" stroke="#c94a4a" stroke-width="1"/><circle r="3" fill="#ff8a8a" stroke="#c94a4a" stroke-width="1"/></g>',
  pandan: '<g transform="translate(40 24)"><path d="M0 0 q-2 -10 4 -16" stroke="#4f8f58" stroke-width="2" fill="none"/><path d="M3 -15 q8 -6 12 2 q-7 4 -12 -2Z" fill="#7fcf8a"/><path d="M2 -10 q-8 -6 -12 1 q7 4 12 -1Z" fill="#9fdca8"/></g>',
  ocean: '<g transform="translate(40 25)"><path d="M-14 0 q14 -14 28 0 Z" fill="#fff" stroke="#3a9ad8" stroke-width="1.6"/><rect x="-15" y="-2" width="30" height="5" rx="2" fill="#3a9ad8"/><circle cx="0" cy="-9" r="2.2" fill="#ff6b6b"/></g>',
  sakura: '<g transform="translate(25 25)">' + [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-5" rx="3.6" ry="5" fill="#ffb3cc" stroke="#ff8fb3" stroke-width=".8" transform="rotate(${a})"/>`).join('') + '<circle r="2.4" fill="#ffd86b"/></g>',
  lavender: '<g transform="translate(55 24)"><path d="M0 -8 l2.4 5 l5.4 .6 l-4 3.6 l1.2 5.4 l-5 -3 l-5 3 l1.2 -5.4 l-4 -3.6 l5.4 -.6z" fill="#ffd86b" stroke="#e0a800" stroke-width=".8"/></g>',
};

export function cat(mood = 'idle', wear = '') {
  const cls = mood;
  if (mood === 'party') mood = 'cheer'; // (Fever: the cheer, danced faster)
  const eyes = {
    alert: '<circle cx="32" cy="45" r="5.2" fill="#fff" stroke="#2b1a10" stroke-width="1.4"/><circle cx="48" cy="45" r="5.2" fill="#fff" stroke="#2b1a10" stroke-width="1.4"/><circle cx="33" cy="46" r="2.6" fill="#2b1a10"/><circle cx="49" cy="46" r="2.6" fill="#2b1a10"/>',
    idle: '<g class="blink" style="transform-origin:40px 46px"><ellipse cx="32" cy="46" rx="3" ry="3.8" fill="#2b1a10"/><ellipse cx="48" cy="46" rx="3" ry="3.8" fill="#2b1a10"/><circle cx="31" cy="44.5" r="1.1" fill="#fff"/><circle cx="47" cy="44.5" r="1.1" fill="#fff"/></g>',
    sleep: '<path d="M28 47 q4 3 8 0 M44 47 q4 3 8 0" stroke="#2b1a10" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    cheer: '<path d="M28 47 q4 -5 8 0 M44 47 q4 -5 8 0" stroke="#2b1a10" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    worried: '<ellipse cx="32" cy="46" rx="3.4" ry="4.4" fill="#2b1a10"/><ellipse cx="48" cy="46" rx="3.4" ry="4.4" fill="#2b1a10"/><circle cx="31" cy="44.5" r="1.4" fill="#fff"/><circle cx="47" cy="44.5" r="1.4" fill="#fff"/><path d="M27 39 l7 2 M53 39 l-7 2" stroke="#2b1a10" stroke-width="1.8" stroke-linecap="round"/>',
  }[mood] ?? '';
  const mouth = mood === 'alert' ? '<ellipse cx="40" cy="54" rx="3" ry="3.6" fill="#e0475a" stroke="#2b1a10" stroke-width="1.4"/>'
    : mood === 'cheer'
    ? '<path d="M36 52 q4 6 8 0 Z" fill="#e0475a" stroke="#2b1a10" stroke-width="1.5"/>'
    : '<path d="M36 52 q2 2 4 0 q2 2 4 0" fill="none" stroke="#2b1a10" stroke-width="1.6" stroke-linecap="round"/>';
  const paws = mood === 'alert' // (one paw up, pointing: 'look, over there!')
    ? '<ellipse cx="30" cy="74" rx="6" ry="4" fill="#fffaf0" stroke="#e0a060" stroke-width="1.5"/><ellipse cx="68" cy="38" rx="6" ry="5" fill="#fffaf0" stroke="#e0a060" stroke-width="1.5" transform="rotate(-20 68 38)"/>'
    : mood === 'cheer'
    ? '<ellipse cx="16" cy="40" rx="6" ry="5" fill="#fffaf0" stroke="#e0a060" stroke-width="1.5"/><ellipse cx="64" cy="40" rx="6" ry="5" fill="#fffaf0" stroke="#e0a060" stroke-width="1.5"/>'
    : '<ellipse cx="30" cy="74" rx="6" ry="4" fill="#fffaf0" stroke="#e0a060" stroke-width="1.5"/><ellipse cx="50" cy="74" rx="6" ry="4" fill="#fffaf0" stroke="#e0a060" stroke-width="1.5"/>';
  const zzz = mood === 'sleep' ? '<g class="zzz" fill="#7a5a40" font-family="system-ui" font-weight="900"><text x="58" y="26" font-size="10">z</text><text x="66" y="16" font-size="13">Z</text></g>' : '';
  const sparkle = mood === 'cheer' ? '<g class="twinkle" fill="#ffd23f"><path d="M8 18 l2 4.5 l4.5 2 l-4.5 2 l-2 4.5 l-2 -4.5 l-4.5 -2 l4.5 -2 Z"/><path d="M72 22 l1.6 3.6 l3.6 1.6 l-3.6 1.6 l-1.6 3.6 l-1.6 -3.6 l-3.6 -1.6 l3.6 -1.6 Z"/></g>' : '';
  const bang = mood === 'alert' ? '<g class="bang"><path d="M70 4 l-3 16 h5 Z" fill="#ff4a3d" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/><circle cx="68.5" cy="25" r="2.6" fill="#ff4a3d" stroke="#fff" stroke-width="1"/></g>' : '';
  const sweat = mood === 'worried' ? '<path class="sweat" d="M60 32 q3 6 0 8 q-3 -2 0 -8 Z" fill="#7fd0ff" stroke="#3a8fc4" stroke-width=".8"/>' : '';
  return svg(80, 80,
    '<path class="tail" d="M60 70 q18 -2 14 -22 q-2 -6 -6 -3 q2 14 -10 17" fill="#f2a24a" stroke="#c97a2a" stroke-width="1.5" style="transform-origin:60px 70px"/>' +
    '<ellipse cx="40" cy="64" rx="24" ry="14" fill="#fffaf0" stroke="#e0a060" stroke-width="1.5"/>' +
    '<path d="M18 30 L22 12 L34 24 Z" fill="#f2a24a" stroke="#c97a2a" stroke-width="1.5" stroke-linejoin="round"/><path d="M62 30 L58 12 L46 24 Z" fill="#f2a24a" stroke="#c97a2a" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<path d="M22 28 L24 17 L31 25 Z" fill="#ffb0c0"/><path d="M58 28 L56 17 L49 25 Z" fill="#ffb0c0"/>' +
    '<ellipse cx="40" cy="44" rx="24" ry="20" fill="#fffaf0" stroke="#e0a060" stroke-width="1.5"/>' +
    '<path d="M24 32 Q40 18 56 32 Q50 36 40 30 Q30 36 24 32 Z" fill="#f2a24a"/>' +
    '<path d="M38 49 l2 2 l2 -2 Z" fill="#ff7a9a"/>' +
    '<ellipse cx="27" cy="52" rx="4.5" ry="2.6" fill="#ff9aaa" opacity=".6"/><ellipse cx="53" cy="52" rx="4.5" ry="2.6" fill="#ff9aaa" opacity=".6"/>' +
    '<path d="M18 50 h-9 M18 54 l-8 3 M62 50 h9 M62 54 l8 3" stroke="#c9a080" stroke-width="1.2" stroke-linecap="round"/>' +
    eyes + mouth + paws + zzz + sparkle + sweat + bang + (CAT_WEAR[wear] ?? ''), 'cat cat-' + cls);
}

// ---------------------------------------------------------------------------------------------------- the stall
/** The stall's awning and front, with any decorations bought. */
export function stallTop(decor = {}, w = 400, awning = null, festive = []) {
  // (the colours follow the theme: CSS variables, with the classic red and cream as the fallback; or a makeover's)
  const colours = Array.isArray(awning) ? awning : awning?.colours ?? null;
  const [ca, cb, ct] = colours ?? ['var(--awning-a, #ff5a5f)', 'var(--awning-b, #fff6e6)', 'var(--awning-top, #d8342a)'];
  const stripes = Array.from({ length: Math.ceil(w / 40) }, (_, i) => `<path d="M${i * 40} 0 h40 v24 q-20 16 -40 0 Z" style="fill:${i % 2 ? cb : ca}"/>`).join('') +
    `<rect x="0" y="0" width="${w}" height="6" style="fill:${ct}"/>` +
    Array.from({ length: Math.ceil(w / 40) }, (_, i) => `<circle cx="${i * 40 + 20}" cy="33" r="2.4" style="fill:${i % 2 ? (colours ? ca : 'var(--awning-a, #ffb0b5)') : '#fff'}"/>`).join('');
  const lanterns = decor.lanterns ? [44, w - 44].map((x, k) => `<g class="sway" style="transform-origin:${x}px 26px;animation-delay:-${k}s"><line x1="${x}" y1="26" x2="${x}" y2="40" stroke="#5a2c0e" stroke-width="2"/><ellipse cx="${x}" cy="54" rx="13" ry="15" fill="#ff4a4a" stroke="#b81c1c" stroke-width="2"/><path d="M${x - 13} 54 h26 M${x} 39 v30" stroke="#ffd23f" stroke-width="1.2" opacity=".7"/><rect x="${x - 7}" y="38" width="14" height="4" rx="1" fill="#ffd23f"/><rect x="${x - 7}" y="67" width="14" height="4" rx="1" fill="#ffd23f"/><path d="M${x} 71 v8" stroke="#ffd23f" stroke-width="2"/></g>`).join('') : '';
  const sign = decor.sign ? `<g><rect x="${w / 2 - 92}" y="34" width="184" height="30" rx="10" fill="#4a2a1a" stroke="#ffd23f" stroke-width="3"/><text x="${w / 2}" y="55" text-anchor="middle" font-size="16" font-weight="900" fill="#ffd23f" font-family="system-ui">HAWKER RUSH</text></g>` : '';
  const neon = decor.neon ? `<text x="${w / 2}" y="84" text-anchor="middle" font-size="15" font-weight="900" fill="#ff5ad6" stroke="#ffd6f6" stroke-width=".6" font-family="system-ui" class="neon">★ OPEN ★</text>` : '';
  // (earned by levelling up the stall)
  const flagColours = ['#ff8a8a', '#ffd86b', '#7fcf8a', '#6ec1f0', '#c3a6ff'];
  const bunting = decor.bunting ? '<path d="M0 40 Q' + w / 2 + ' 52 ' + w + ' 40" stroke="#c98f5a" stroke-width="1.4" fill="none"/>' +
    Array.from({ length: Math.floor(w / 26) }, (_, i) => {
      const x = 8 + i * 26, y = 40 + 12 * (1 - ((x - w / 2) / (w / 2)) ** 2) * .9;
      return `<path d="M${x} ${y} l10 0 l-5 9 Z" fill="${flagColours[i % flagColours.length]}"/>`;
    }).join('') : '';
  const fairy = decor.fairy ? '<path d="M0 44 Q' + w / 4 + ' 58 ' + w / 2 + ' 44 T ' + w + ' 44" stroke="#5a4a3a" stroke-width="1" fill="none" opacity=".6"/>' +
    Array.from({ length: Math.floor(w / 20) }, (_, i) => {
      const x = 10 + i * 20, t = (x % (w / 2)) / (w / 2), y = 44 + 14 * Math.sin(Math.PI * t) * (Math.floor(x / (w / 2)) % 2 ? -.2 : 1) * .6;
      return `<circle cx="${x}" cy="${y + 2}" r="2.6" fill="${['#fff3a0', '#ffd0e0', '#c8f0ff'][i % 3]}" class="twinkle" style="animation-delay:-${(i * .37) % 1.2}s"/>`;
    }).join('') : '';
  const box = x => `<g><rect x="${x}" y="80" width="46" height="12" rx="3" fill="#b07a45" stroke="#7a4f27" stroke-width="1.4"/>` +
    [0, 1, 2].map(k => `<g transform="translate(${x + 9 + k * 14} 76)"><circle r="5" fill="${['#ff8fb3', '#ffd86b', '#c3a6ff'][k]}"/><circle r="2" fill="#fff6d0"/></g>`).join('') + '</g>';
  const flowers = decor.flowers ? box(6) + box(w - 52) : '';
  const star = decor.star ? `<g transform="translate(${w / 2} 16)" class="twinkle" style="animation-duration:1.6s"><path d="M0 -12 l3.5 7.5 l8.2 1 l-6 5.6 l1.6 8.1 l-7.3 -4 l-7.3 4 l1.6 -8.1 l-6 -5.6 l8.2 -1 Z" fill="#ffd23f" stroke="#c99400" stroke-width="1.4"/></g>` : '';
  // (a makeover's awning pattern, over its stripes)
  const n = Math.ceil(w / 40), pattern = awning?.pattern;
  const pat = pattern === 'dots' ? Array.from({ length: n }, (_, i) => i % 2 ? '' : [[10, 8], [24, 6], [30, 16], [14, 18], [20, 26]].map(([x, y]) => `<circle cx="${i * 40 + x}" cy="${y}" r="2.6" fill="#ffffff" opacity=".9"/>`).join('')).join('')
    : pattern === 'sailor' ? Array.from({ length: n }, (_, i) => i % 2 ? `<path d="M${i * 40 + 4} 8 h32 M${i * 40 + 4} 16 h32" stroke="#1f5f9a" stroke-width="2.4"/>` : `<path d="M${i * 40 + 6} 10 h28" stroke="#ffffff" stroke-width="2"/>`).join('')
      : pattern === 'twotone' ? `<rect x="0" y="6" width="${w}" height="7" fill="#ffffff" opacity=".35"/>` + Array.from({ length: n }, (_, i) => `<path d="M${i * 40} 24 q20 16 40 0" stroke="${ct}" stroke-width="2.4" fill="none"/>`).join('')
        : pattern === 'tassels' ? Array.from({ length: n }, (_, i) => `<g transform="translate(${i * 40 + 20} 32)"><path d="M0 0 v6" stroke="${ct}" stroke-width="1.6"/><path d="M-3 6 h6 l-1.4 9 h-3.2 Z" fill="${ca}" stroke="${ct}" stroke-width="1"/><circle cy="5" r="2.4" fill="#ffd23f"/></g>`).join('') : '';
  // (each stall's own things to hang up, bought in the shop)
  const fans = decor.fans ? [w * .3, w * .7].map((x, k) => `<g transform="translate(${x} 58) rotate(${k ? 14 : -14})">` +
    Array.from({ length: 7 }, (_, j) => `<path d="M0 0 L${(16 * Math.cos(Math.PI * (1 + j / 6))).toFixed(1)} ${(16 * Math.sin(Math.PI * (1 + j / 6))).toFixed(1)}" stroke="#7a4a2a" stroke-width="1"/>`).join('') +
    `<path d="M-16 0 A16 16 0 0 1 16 0 L0 0 Z" fill="${k ? '#3a8fd8' : '#e33b3b'}" opacity=".9"/><path d="M-10 -6 q10 -8 20 0" stroke="#ffd23f" stroke-width="1.6" fill="none"/><circle r="2" fill="#7a4a2a"/></g>`).join('') : '';
  const chimes = decor.chimes ? [w * .18, w * .82].map((x, k) => `<g class="sway" style="transform-origin:${x}px 30px;animation-delay:-${k * .6}s"><path d="M${x} 30 v8" stroke="#7a4a2a" stroke-width="1.2"/><path d="M${x - 9} 38 h18 l-3 4 h-12 Z" fill="#ffd23f" stroke="#b08a10" stroke-width="1"/>` +
    [-6, -2, 2, 6].map((d, j) => `<rect x="${x + d - 1}" y="42" width="2" height="${10 + (j % 2) * 5}" rx="1" fill="#c9ced4" stroke="#7d858d" stroke-width=".5"/>`).join('') + `<path d="M${x} 42 v18" stroke="#7a4a2a" stroke-width=".8"/><rect x="${x - 4}" y="60" width="8" height="10" rx="1" fill="#e33b3b"/></g>`).join('') : '';
  const vines = decor.vines ? Array.from({ length: n }, (_, i) => i % 3 ? '' : `<g transform="translate(${i * 40 + 20} 30)"><path d="M0 0 q-4 12 2 24 q-3 10 0 18" stroke="#2f7a24" stroke-width="1.6" fill="none"/>` +
    [[-3, 8], [3, 15], [-2, 23], [3, 31], [-1, 39]].map(([x, y], j) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.4" fill="${j % 2 ? '#3f9a2f' : '#5ab84a'}" transform="rotate(${j % 2 ? 30 : -30} ${x} ${y})"/>`).join('') + '</g>').join('') : '';
  const chillies = decor.chillies ? '<path d="M0 46 Q' + w / 2 + ' 60 ' + w + ' 46" stroke="#7a5a2a" stroke-width="1.2" fill="none"/>' +
    Array.from({ length: Math.floor(w / 18) }, (_, i) => { const x = 8 + i * 18, y = 46 + 14 * (1 - ((x - w / 2) / (w / 2)) ** 2) * .95;
      return `<path d="M${x} ${y} q3 1 2 9 q-1 4 -3 5 q1 -6 -2 -10 Z" fill="#e3261b" stroke="#9a1408" stroke-width=".7"/><path d="M${x} ${y} l1 -3" stroke="#3f7a2a" stroke-width="1.4"/>`; }).join('') : '';
  return svg(w, 92, stripes + pat + bunting + fairy + vines + chillies + lanterns + chimes + fans + sign + neon + flowers + star + festive.map(f => FESTIVE_ART[f]?.(w) ?? '').join(''), 'stall-top');
}

// 🎉 The festive sets (the shop: on sale in their season), hung on the awning.
const FESTIVE_ART = {
  xmasSet: w => '<path d="M0 34 Q' + w / 2 + ' 48 ' + w + ' 34" stroke="#2f8a3a" stroke-width="5" fill="none"/>' +
    Array.from({ length: Math.floor(w / 34) }, (_, i) => { const x = 16 + i * 34, y = 34 + 12 * (1 - ((x - w / 2) / (w / 2)) ** 2) * .95; return `<circle cx="${x}" cy="${y + 4}" r="4" fill="${['#e33b3b', '#ffd23f', '#3a8fd8'][i % 3]}" stroke="#00000033" stroke-width="1"/>`; }).join('') +
    `<g transform="translate(${w - 30} 56)"><path d="M0 -20 L12 4 L-12 4 Z M0 -10 L14 12 L-14 12 Z" fill="#2f8a3a" stroke="#1e5a24" stroke-width="1.2"/><rect x="-3" y="12" width="6" height="6" fill="#7a4a2a"/><path d="M0 -24 l1.6 3.4 l3.6 .4 l-2.7 2.4 l.8 3.6 l-3.3 -1.9 l-3.3 1.9 l.8 -3.6 l-2.7 -2.4 l3.6 -.4 Z" fill="#ffd23f"/></g>`,
  cnySet: w => [30, w / 2, w - 30].map((x, k) => `<g class="sway" style="transform-origin:${x}px 28px;animation-delay:-${k * .7}s"><line x1="${x}" y1="28" x2="${x}" y2="38" stroke="#7a3a0e" stroke-width="2"/><ellipse cx="${x}" cy="52" rx="15" ry="14" fill="#e3261b" stroke="#a8160e" stroke-width="2"/><rect x="${x - 8}" y="37" width="16" height="4" rx="1" fill="#ffd23f"/><rect x="${x - 8}" y="63" width="16" height="4" rx="1" fill="#ffd23f"/><rect x="${x - 5}" y="47" width="10" height="10" fill="#ffd23f" transform="rotate(45 ${x} 52)"/><rect x="${x - 2.4}" y="49.6" width="4.8" height="4.8" fill="#e3261b" transform="rotate(45 ${x} 52)"/><path d="M${x} 67 v9" stroke="#ffd23f" stroke-width="2"/></g>`).join(''),
  rayaSet: w => [40, w - 40].map(x => `<g transform="translate(${x} 50)"><path d="M0 -14 L12 0 L0 14 L-12 0 Z" fill="#7fbf5a" stroke="#3f7a2a" stroke-width="1.6"/><path d="M-6 -7 L6 7 M6 -7 L-6 7" stroke="#e8d48a" stroke-width="2"/><path d="M0 -14 v-10" stroke="#3f7a2a" stroke-width="1.6"/></g>`).join('') +
    `<g transform="translate(${w / 2} 52)"><path d="M-8 -10 a12 12 0 1 0 12 18 a9 9 0 1 1 -12 -18 Z" fill="#ffd23f" stroke="#c99400" stroke-width="1.2"/><path d="M10 -6 l1.6 3.2 l3.4 .4 l-2.5 2.3 l.7 3.4 l-3.2 -1.8 l-3.2 1.8 l.7 -3.4 l-2.5 -2.3 l3.4 -.4 Z" fill="#ffd23f"/></g>`,
  nationalSet: w => '<path d="M0 40 Q' + w / 2 + ' 54 ' + w + ' 40" stroke="#8a8a8a" stroke-width="1" fill="none"/>' +
    Array.from({ length: Math.floor(w / 30) }, (_, i) => { const x = 10 + i * 30, y = 40 + 13 * (1 - ((x - w / 2) / (w / 2)) ** 2) * .95; return `<g transform="translate(${x} ${y})"><rect width="14" height="5" fill="#e3261b"/><rect y="5" width="14" height="5" fill="#ffffff" stroke="#dddddd" stroke-width=".5"/><circle cx="3.4" cy="2.5" r="1.6" fill="#fff"/></g>`; }).join(''),
  deepavaliSet: w => [30, 90, w - 90, w - 30].map(x => `<g transform="translate(${x} 74)"><path d="M-9 0 Q0 9 9 0 Z" fill="#d9601a" stroke="#8a3a0a" stroke-width="1.2"/><path d="M0 -1 Q-4 -8 0 -14 Q4 -8 0 -1 Z" fill="#ffd23f" class="twinkle"/></g>`).join('') +
    `<g transform="translate(${w / 2} 60)">` + Array.from({ length: 8 }, (_, k) => `<ellipse rx="3" ry="8" transform="rotate(${k * 45}) translate(0 -9)" fill="${['#e3261b', '#ffd23f', '#3fbf9a', '#8a5ad0'][k % 4]}"/>`).join('') + '<circle r="4" fill="#ffffff"/></g>',
};

/** Things bought in the shop, standing in the stall: the standing fan, the tip jar, the kitchen timer. */
export function props(upgrades = {}) {
  const out = [];
  if (upgrades.fan) {
    const speed = [0, 1.1, .7, .45][upgrades.fan] ?? .45;
    out.push(`<span class="prop prop-fan">${svg(40, 64, '<rect x="18" y="30" width="4" height="28" rx="2" fill="#8a96a0"/><ellipse cx="20" cy="60" rx="12" ry="3.5" fill="#6c7780"/>' +
      '<circle cx="20" cy="20" r="17" fill="#e9f6fb" stroke="#8a96a0" stroke-width="2"/>' +
      `<g class="spin" style="transform-origin:20px 20px;animation-duration:${speed}s">` + [0, 120, 240].map(a => `<ellipse cx="20" cy="11" rx="4.5" ry="9" fill="#7fc8e8" transform="rotate(${a} 20 20)"/>`).join('') + '</g>' +
      '<circle cx="20" cy="20" r="3" fill="#5a6670"/>' +
      '<path d="M5 20 a15 15 0 0 1 30 0 M7 27 a14 14 0 0 0 26 0" stroke="#b8c6ce" stroke-width="1" fill="none"/>')}</span>`);
  }
  if (upgrades.tipjar) {
    const coinsIn = 2 + 3 * upgrades.tipjar;
    out.push(`<span class="prop prop-jar">${svg(34, 44, '<path d="M7 12 h20 v4 q4 4 4 12 v8 q0 6 -6 6 h-16 q-6 0 -6 -6 v-8 q0 -8 4 -12 Z" fill="#dff3ffcc" stroke="#8ab8d0" stroke-width="2"/>' +
      Array.from({ length: coinsIn }, (_, k) => `<ellipse cx="${10 + (k * 7) % 15}" cy="${38 - Math.floor(k / 3) * 4}" rx="4" ry="2" fill="#ffd23f" stroke="#c99400" stroke-width=".8"/>`).join('') +
      '<rect x="6" y="6" width="22" height="7" rx="2" fill="#c98f5a"/><text x="17" y="30" text-anchor="middle" font-size="7" font-weight="900" fill="#4f7a90" font-family="system-ui">TIPS</text>')}</span>`);
  }
  if (upgrades.timer) {
    out.push(`<span class="prop prop-timer">${svg(34, 36, '<circle cx="17" cy="20" r="14" fill="#ff8fb8" stroke="#c9507a" stroke-width="2"/><circle cx="17" cy="20" r="9.5" fill="#fff"/>' +
      '<rect x="14" y="2" width="6" height="5" rx="2" fill="#c9507a"/>' +
      '<g class="spin" style="transform-origin:17px 20px;animation-duration:6s"><path d="M17 20 v-7" stroke="#2b1a10" stroke-width="2" stroke-linecap="round"/></g>' +
      (upgrades.timer > 1 ? '<circle cx="28" cy="9" r="3" fill="#ffd23f"/>' : ''))}</span>`);
  }
  return out.join('');
}

/** Behind the customers: the hawker centre (other stalls, hanging lamps, a ceiling fan, a crowd that grows in a rush).
 * `w` widens it for the sideways screen (more stalls, more lamps, a bigger crowd). */
/** 🏙️ The hawker centre behind your stall: the ceiling (beam, tube lights, fans), a row of other stalls (shutters,
 * signboards, lit menu boards, steaming pots on steel counters, tiled fronts), pillars, marble tables with green
 * stools, the passing crowd, and a soft haze so the customers in front stand out. 240 high, drawn once a size. */
export function backdrop(w = 400, h = 240) {
  const H = Math.max(240, Math.round(h)), dy = H - 240; // (a taller scene: more wall between the ceiling and the stalls)
  const signs = ['#e2463b', '#2f8f5b', '#2f6fbf', '#e08a1e', '#8a4fc0', '#c23b6e'];
  const glyphs = [
    x => `<path d="M${x - 9} 63 h18 q-2 9 -9 9 q-7 0 -9 -9 Z" fill="#fff"/><path d="M${x - 5} 59 q2 -4 0 -6 M${x + 1} 59 q2 -4 0 -6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>`, // (a bowl, steaming)
    x => `<rect x="${x - 6}" y="56" width="12" height="15" rx="2" fill="#fff"/><path d="M${x + 6} 59 q5 0 5 4 q0 4 -5 4" stroke="#fff" stroke-width="2" fill="none"/>`, // (a cup)
    x => `<circle cx="${x}" cy="64" r="8" fill="#fff"/><circle cx="${x}" cy="64" r="4.2" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".5"/>`, // (a plate)
    x => `<path d="M${x - 8} 70 l3 -14 h10 l3 14 Z" fill="#fff"/><path d="M${x - 2} 56 v-4 M${x + 2} 56 v-5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`, // (a skewer cup)
  ];
  const n = Math.max(3, Math.round(w / 128));
  const step = w / n;
  let stalls = '', pillars = '';
  for (let k = 0; k < n; k++) {
    const x = k * step + 7, sw = step - 14, cx = x + sw / 2, sign = signs[k % signs.length];
    stalls += `<g>` +
      // (the roller shutter, rolled up; the signboard with its picture and its name, as bars)
      `<rect x="${x}" y="36" width="${sw}" height="13" fill="#c9ced3"/><path d="M${x} 40 h${sw} M${x} 44 h${sw}" stroke="#a9afb5" stroke-width="1"/>` +
      `<rect x="${x + 2}" y="49" width="${sw - 4}" height="29" rx="4" fill="${sign}" style="color:${sign}"/><rect x="${x + 2}" y="49" width="${sw - 4}" height="6" rx="3" fill="#ffffff33"/>` +
      glyphs[k % glyphs.length](x + 20) +
      `<rect x="${x + 34}" y="57" width="${Math.max(10, sw - 46)}" height="5" rx="2.5" fill="#fff" opacity=".92"/><rect x="${x + 34}" y="66" width="${Math.max(8, (sw - 46) * .62)}" height="4" rx="2" fill="#fff" opacity=".7"/>` +
      // (inside: the warm-lit stall, its menu board)
      `<rect x="${x + 2}" y="78" width="${sw - 4}" height="62" fill="url(#bdInside)"/>` +
      `<rect x="${cx - 26}" y="84" width="52" height="27" rx="3" fill="#2d2a26"/>` +
      [0, 1, 2].map(r => `<circle cx="${cx - 17}" cy="${90 + r * 8}" r="2.6" fill="${['#ffb347', '#ff7a6b', '#8fd18a'][(r + k) % 3]}"/><rect x="${cx - 11}" y="${88.6 + r * 8}" width="${22 - ((r + k) % 2) * 6}" height="2.8" rx="1.4" fill="#f4eee4" opacity=".85"/><rect x="${cx + 14}" y="${88.6 + r * 8}" width="7" height="2.8" rx="1.4" fill="#ffd36b"/>`).join('') +
      // (the steel counter, a pot steaming on it, a stack of bowls; the tiled front)
      `<rect x="${x + 6}" y="122" width="18" height="16" rx="3" fill="#8a9097"/><ellipse cx="${x + 15}" cy="122" rx="10" ry="3" fill="#b5bbc2"/>` +
      `<g class="steam" stroke="#ffffffcc" stroke-width="2" fill="none" stroke-linecap="round" style="animation-delay:-${k * .55}s"><path d="M${x + 11} 116 q-3 -5 0 -10"/><path d="M${x + 19} 116 q-3 -5 0 -10"/></g>` +
      `<path d="M${x + sw - 26} 136 h16 l-2 -5 h-12 Z M${x + sw - 25} 130 h14 l-2 -4 h-10 Z" fill="#f4f1ea" stroke="#d8d2c6" stroke-width=".8"/>` +
      `<rect x="${x}" y="138" width="${sw}" height="6" rx="1.5" fill="#dfe3e7"/><rect x="${x}" y="138" width="${sw}" height="1.6" fill="#ffffff"/>` +
      `<rect x="${x}" y="144" width="${sw}" height="26" fill="url(#bdTiles)"/>` +
      `</g>`;
    pillars += `<rect x="${k * step - 5}" y="14" width="10" height="${H - 14}" fill="#ece4d8"/><rect x="${k * step + 2}" y="14" width="3" height="${H - 14}" fill="#d6ccbd"/>`;
  }
  pillars += `<rect x="${w - 5}" y="14" width="10" height="${H - 14}" fill="#ece4d8"/>`;
  // (the ceiling: a beam, tube lights with their glow, two fans)
  const tubes = Array.from({ length: Math.max(2, Math.round(w / 150)) }, (_, k) => (k + .5) * w / Math.max(2, Math.round(w / 150))).map(x =>
    `<ellipse cx="${x}" cy="20" rx="46" ry="12" fill="#fffbe0" opacity=".55"/><rect x="${x - 30}" y="15" width="60" height="5" rx="2.5" fill="#fffef6" stroke="#e6e0cc" stroke-width=".8"/>`).join('');
  const fan = x => `<g transform="translate(${x} 22)"><line x1="0" y1="-10" x2="0" y2="-2" stroke="#9c8a74" stroke-width="2"/><g class="spin">` +
    [0, 120, 240].map(a => `<ellipse cx="0" cy="-12" rx="4.5" ry="13" fill="#efe6d6" stroke="#bfae96" stroke-width=".8" transform="rotate(${a})"/>`).join('') + '</g><circle r="4" fill="#bfae96"/></g>';
  const ceiling = `<rect x="0" y="0" width="${w}" height="14" fill="#cdbda6"/><rect x="0" y="12" width="${w}" height="3" fill="#b5a48b"/>` + tubes + fan(w * .3) + fan(w * .72);
  // (marble tables, green stools; on one, a packet of tissues: chope!)
  const tables = Array.from({ length: Math.max(2, Math.round(w / 135)) }, (_, k) => (k + .5) * w / Math.max(2, Math.round(w / 135)) + (k % 2 ? 14 : -10)).map((x, k) =>
    `<g><ellipse cx="${x - 30}" cy="222" rx="9" ry="4" fill="#2f9a62"/><rect x="${x - 32}" y="222" width="4" height="14" fill="#257c4f"/>` +
    `<ellipse cx="${x + 30}" cy="222" rx="9" ry="4" fill="#2f9a62"/><rect x="${x + 28}" y="222" width="4" height="14" fill="#257c4f"/>` +
    `<rect x="${x - 3}" y="206" width="6" height="30" fill="#8f969d"/><ellipse cx="${x}" cy="236" rx="13" ry="3" fill="#7c838a"/>` +
    `<ellipse cx="${x}" cy="205" rx="27" ry="8" fill="#f3f0ea"/><ellipse cx="${x}" cy="203.5" rx="27" ry="6.5" fill="#fbfaf7"/><path d="M${x - 16} 203 q8 3 18 -1" stroke="#ddd6ca" stroke-width=".8" fill="none"/>` +
    (k === 1 ? `<rect x="${x + 6}" y="199" width="11" height="6" rx="1.5" fill="#fff" stroke="#9fd3f0" stroke-width="1"/><rect x="${x + 9}" y="201" width="5" height="1.6" fill="#7fc2ea"/>` : '') +
    (k === 0 ? `<ellipse cx="${x - 9}" cy="201" rx="6" ry="2.2" fill="#d98a3a"/><ellipse cx="${x - 9}" cy="200" rx="5" ry="1.6" fill="#8a4a1a"/>` : '') + `</g>`).join('');
  const tints = ['#ffb3c6', '#b8e0ff', '#ffe0a3', '#c6f0c0', '#e0c8ff', '#ffd0b0'];
  const crowd = Array.from({ length: Math.round(w / 65) }, (_, k) => [30 + k * 65, tints[k % tints.length]]).map(([x, c], k) =>
    `<g class="walker ${k % 2 ? 'rush-only' : ''}" style="animation-delay:-${k * 1.7}s"><circle cx="${x}" cy="188" r="11" fill="${c}"/><path d="M${x - 14} 222 Q${x - 14} 200 ${x} 199 Q${x + 14} 200 ${x + 14} 222 Z" fill="${c}"/></g>`).join('');
  const defs = `<defs>` +
    `<linearGradient id="bdInside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3d2"/><stop offset=".55" stop-color="#ffe6b8"/><stop offset="1" stop-color="#f3cf95"/></linearGradient>` +
    `<pattern id="bdTiles" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#7fc9a9"/><rect width="3.6" height="3.6" fill="#a6dcc4"/><rect x="4" y="4" width="3.6" height="3.6" fill="#a6dcc4"/></pattern>` +
    `<linearGradient id="bdHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--wall-1, #f7e6c2)" stop-opacity=".35"/><stop offset=".5" stop-color="var(--wall-1, #f7e6c2)" stop-opacity=".25"/><stop offset="1" stop-color="var(--wall-1, #f7e6c2)" stop-opacity=".5"/></linearGradient>` +
    `</defs>`;
  const wall = `<rect x="0" y="14" width="${w}" height="${H - 14}" fill="var(--wall-2, #edcf98)"/><rect x="0" y="${dy + 170}" width="${w}" height="70" fill="url(#bdTiles)" opacity=".55"/>`;
  // (up the wall, in a tall scene: banners strung between the pillars)
  const banners = dy > 60 ? Array.from({ length: n }, (_, k) => k * step + step / 2).map((x, k) =>
    `<path d="M${x - step / 2 + 6} ${dy * .45} q${step / 2 - 6} 16 ${step - 12} 0" stroke="#a88f70" stroke-width="1" fill="none"/>` +
    Array.from({ length: 5 }, (_, j) => { const t = (j + .5) / 5, bx = x - step / 2 + 6 + t * (step - 12), by = dy * .45 + 16 * 4 * t * (1 - t) * .5;
      return `<path d="M${bx - 5} ${by} h10 l-5 9 Z" fill="${signs[(k + j) % signs.length]}" opacity=".85"/>`; }).join('')).join('') : '';
  return svg(w, H, defs + wall + banners + pillars + `<g transform="translate(0 ${dy})">${stalls}${crowd}${tables}</g>` + ceiling + `<rect x="0" y="0" width="${w}" height="${H}" fill="url(#bdHaze)"/>`, 'backdrop-art')
    .replace('<svg ', '<svg preserveAspectRatio="xMidYMax meet" ');
}
