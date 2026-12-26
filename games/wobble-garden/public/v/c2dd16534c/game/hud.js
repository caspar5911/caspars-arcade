// Everything drawn over the picture: the lines and buttons while playing, the bag, the skills. It reads the state and changes the page
// only where a value is new. What the player wants goes out through `on`: on.order({...}) returns true or false.
import { CLASSES, SKILLS, STEP, PASSIVES, MATS, RARITY, RECIPES, LOOKS, KING, MAX_LEVEL, BAG_MAX, PLUS_MAX, MOBS, need, power, plusCost } from './data.js';

// ---- small things that work without a page
/** Seconds on a skill button: whole ones, tenths in the last. */
export const cdText = left => { if (!(left > 0)) return ''; const tenths = Math.ceil(left * 10 - 1e-6) / 10; return tenths < 1 ? tenths.toFixed(1) : String(Math.ceil(left - 1e-6)); };
export const LINES = 4, STAYS = 3.5;
/** Adds a message to the list; the same one again only counts up. The oldest goes when there are too many. */
export function addLine(list, { key, text, count = 1, cls = 'note' }, now, most = LINES) {
  const old = list.find(m => m.key === key); if (old) { old.count += count; old.t = now; return list; }
  list.push({ key, text, count, cls, t: now }); while (list.length > most) list.splice(list.indexOf(list.reduce((a, m) => m.t < a.t ? m : a)), 1); return list;
}
export const freshLines = (list, now, stays = STAYS) => list.filter(m => now - m.t < stays);
export const lineText = m => m.count > 1 ? `${m.text} x${m.count}` : m.text;
/** The number shown for an item: 100 is a plain one of level 1. */
export const strength = it => Math.round(power(it) * 100);
export const missing = (mats, cost) => Object.entries(cost).filter(([k, n]) => (mats[k] ?? 0) < n).map(([k, n]) => `${n - (mats[k] ?? 0)} ${MATS[k]}`);
/** The king fight is on (then opening the bag does not stop the world). */
export const fighting = s => !!s.king && !s.king.dead;
const percent = n => Math.round(n * 100) + '%';
/** What the next point gives. */
export function nextPoint(what, n, cls) {
  if (n >= STEP.max) return 'As strong as it gets';
  if (PASSIVES[what]) { const each = PASSIVES[what].each; return `Next: +${percent(each * (n + 1))} ${what === 'power' ? 'damage' : 'health'}${n ? ` (now +${percent(each * n)})` : ''}`; }
  const key = CLASSES[cls].skills[what], k = SKILLS[key], wait = m => (k.cd * (1 - STEP.cd * m)).toFixed(1), more = k.x ? `+${percent(STEP.x)} damage` : 'lasts 1 s longer';
  return `Next: ${more}, a bit wider, every ${wait(n + 1)} s (now ${wait(n)} s)`;
}

const ICONS = {
  spin: 'M20 12a8 8 0 1 1-3-6.2M17 2v4h-4M12 8v4l3 2', leap: 'M4 14C6 5 14 4 17 12M13 10l4 3 3-4M4 20h16M7 17l1 3M17 17l-1 3', cry: 'M4 10v4l4 1 8 4V5L8 9zM19 9q2 3 0 6M8 15l1 5',
  fireball: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-4 1-8z', frost: 'M12 3v18M4 7.5l16 9M20 7.5l-16 9M9 4l3 3 3-3M9 20l3-3 3 3', meteor: 'M20 3l-8 7M21 9l-6 5M14 3L9 8M9 21a5.5 5.5 0 1 1 0-11 5.5 5.5 0 0 1 0 11z',
  power: 'M20 4l-1 5-9 8-3-3 8-9zM5 13l6 6M8 16l-4 4', tough: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', weapon: 'M20 4l-1 5-9 8-3-3 8-9zM5 13l6 6M8 16l-4 4', armour: 'M8 4L3 8l2 4 2-1v9h10v-9l2 1 2-4-5-4q-4 4-8 0z',
};
function icon(name) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.classList.add('icon'); p.setAttribute('d', ICONS[name]); s.append(p); return s; }
/** el('div.big', { do: 'x' }, child or text, ...): `off` disables, `aria` is the spoken name, the rest becomes data-. */
export function el(what, more, ...kids) {
  const [tag, ...cls] = what.split('.'), e = document.createElement(tag); if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(more ?? {})) if (k === 'off') e.disabled = !!v; else if (k === 'aria') e.setAttribute('aria-label', v); else e.dataset[k] = v;
  e.append(...kids.filter(k => k != null)); return e;
}

/** `bag` = the functions of game/bag.js. */
export function makeHud({ bag: B, on }) {
  const $ = id => document.getElementById(id), seen = new Map(), PANELS = { bag: 'bagpanel', skills: 'skillpanel', pause: 'pausepanel' };
  // These write only what is new.
  const put = (key, v, write) => { if (!seen.has(key) || seen.get(key) !== v) { seen.set(key, v); write(v); } };
  const text = (id, v) => put(id, v, x => { $(id).textContent = x; }), show = (id, v) => put(id + '?', !!v, x => { $(id).hidden = !x; }), mark = (e, key, cls, v) => put(key + '.' + cls, !!v, x => e.classList.toggle(cls, x));
  const fill = (e, key, share) => put(key, Math.round(Math.max(0, Math.min(1, share || 0)) * 250) / 250, x => { e.style.transform = `scaleX(${x})`; });
  const again = (e, cls) => { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }; // starts its little animation from the front
  const friends = Array.from({ length: 4 }, () => { const name = el('b'), bar = el('i'), li = el('li.friend', null, name, el('div.bar', null, bar)); li.hidden = true; $('friends').append(li); return { li, name, bar }; });
  const lines = Array.from({ length: LINES }, () => { const li = el('li'); li.hidden = true; $('feed').append(li); return li; });
  const buttons = [1, 2, 3].map(n => { const k = { b: $('skill' + n), pic: el('span.pic'), name: el('span.name'), secs: el('span.secs'), lock: el('span.lock'), total: 1, last: 0 }; k.b.append(k.pic, el('span.sweep'), k.name, k.secs, k.lock); return k; });
  let clock = 0, feed = [], signs = [], sign = null, offer = { weapon: 0, armour: 0 }, offered = null, picked = 0, sure = 0, open = '', me = null, s = null;

  const say = line => { feed = addLine(feed, line, clock); }, banner = (words, cls = 'plain', secs = 1.9) => { if (signs.length < 3) signs.push({ words, cls, secs }); };
  const hero = id => s.heroes.find(h => h.id === id), who = id => hero(id)?.name ?? 'A friend', nameOf = it => B.itemName(it, me.cls), skillAt = i => SKILLS[CLASSES[me.cls].skills[i]];
  const TOLD = {
    loot(e) { if (e.hero === me.id) say({ key: e.kind, text: MATS[e.kind] ?? e.kind, count: e.count, cls: 'mat' }); },
    item(e) {
      const mine = e.hero === me.id, name = B.itemName(e.item, hero(e.hero)?.cls ?? me.cls); if (e.item.rarity === 3) banner(mine ? `Legendary! ${name}` : `${who(e.hero)} found ${name}!`, 'legend', 3);
      if (mine) { say({ key: 'item' + e.item.id, text: name, cls: 'r' + e.item.rarity }); if (e.better) offer[e.item.slot] = clock + 6; }
    },
    level(e) { if (e.hero !== me.id) return; const k = e.opens >= 0 && skillAt(e.opens); banner(`Level ${e.level}!${k ? ` New skill: ${k.name}` : ''}`, 'level', k ? 2.6 : 1.9); },
    bonus(e) { if (e.hero === me.id) say({ key: 'bonus' + e.skill, text: `${e.hits} at once! ${skillAt(e.skill).name} is back sooner` }); },
    golden() { banner('Golden Slime!', 'golden', 2.2); }, goldenGone() { say({ key: 'gone', text: 'The Golden Slime got away' }); }, big(e) { say({ key: 'big' + e.kind, text: `A big ${MOBS[e.kind].name} is here` }); },
    gate() { banner('The thorn gate opens!', 'king', 2.4); }, friends() { say({ key: 'friends', text: 'Your friends are here' }); }, king() { banner(KING.name, 'king', 2.4); }, angry() { banner(`${KING.name} is angry!`, 'king'); },
    gulp(e) { if (e.hero !== me.id) banner(`${who(e.hero)} was swallowed! Hit him!`, 'king'); }, free(e) { say({ key: 'free' + e.hero, text: e.hero === me.id ? 'You are free' : `${who(e.hero)} is free` }); },
    up(e) { if (!e.by) return; if (e.hero === me.id) say({ key: 'up', text: `${who(e.by)} pulled you up` }); else if (e.by === me.id) say({ key: 'up' + e.hero, text: `You pulled ${who(e.hero)} up` }); },
    clover(e) { banner(e.left ? `${e.left} lucky ${e.left === 1 ? 'clover' : 'clovers'} left!` : 'No clovers left…', 'king', 1.8); },
    kingdown() { banner(`${KING.name} is beaten!`, 'golden', 3.5); }, kinglost() { banner(`${KING.name} wins this time. Try again!`, 'king', 3); },
  };

  // ---- panels: drawn again only when something in them has changed
  const price = (cost, mats) => el('span.cost', null, ...Object.entries(cost).map(([k, n]) => el(mats[k] >= n ? 'span' : 'span.short', { mat: k }, `${MATS[k]} ${mats[k] ?? 0}/${n}`)));
  const made = r => ({ ...r, plus: 0 }), stronger = (it, worn) => power(it) > power(worn) * 1.001;
  function gear(slot) {
    const it = me.bag[slot], full = it.plus >= PLUS_MAX;
    return el(`div.gear.r${it.rarity}`, { slot }, icon(slot), el('div', null, el('b', null, nameOf(it)), el('small', null, `${RARITY[it.rarity].name}, level ${it.level}`), el('span.strength', null, `${slot === 'weapon' ? 'Damage' : 'Health'} ${strength(it)}`)),
      el('button.plus', { do: 'plus:' + slot, off: full || !B.canPlus(me.bag, slot), aria: `Make ${nameOf(it)} stronger` }, el('b', null, full ? 'Full' : '+1'), full ? null : price(plusCost(it), me.bag.mats)));
  }
  function item(it) { const b = el(`button.item.r${it.rarity}`, { do: 'pick:' + it.id, slot: it.slot, aria: nameOf(it) }, icon(it.slot), el('b', null, String(strength(it)))); b.classList.toggle('on', it.id === picked); b.classList.toggle('up', B.better(it, me.bag[it.slot])); return b; }
  function recipe(r) {
    const { mats } = me.bag, can = B.canCraft(me.bag, r), name = r.slot === 'weapon' ? LOOKS[r.look].weapon[me.cls] : LOOKS[r.look].armour;
    const e = el(`div.recipe.r${r.rarity}`, null, icon(r.slot), el('div', null, el('b', null, `${name} `, el('span.strength', null, String(strength(made(r))))), price(r.cost, mats)), el('button', { do: 'craft:' + r.id, off: !can, aria: can ? `Make ${name}` : `${name}: ${missing(mats, r.cost).join(', ')} missing` }, 'Make'));
    e.classList.toggle('can', can); e.classList.toggle('up', stronger(made(r), me.bag[r.slot])); return e;
  }
  function drawBag() {
    const { bag } = me, it = bag.items.find(i => i.id === picked), cells = bag.items.map(item); while (cells.length < BAG_MAX) cells.push(el('span.none'));
    $('mats').replaceChildren(...Object.entries(MATS).map(([k, name]) => el(bag.mats[k] ? 'span.mat' : 'span.mat.zero', { mat: k }, `${name} `, el('b', null, String(bag.mats[k] ?? 0)))));
    $('worn').replaceChildren(gear('weapon'), gear('armour')); $('items').replaceChildren(...cells); $('recipes').replaceChildren(...RECIPES.map(recipe));
    $('detail').replaceChildren(...it ? [
      el('div', null, el('b', null, nameOf(it)), el('small', null, `${RARITY[it.rarity].name}, level ${it.level}`), el('span.change', null, `${it.slot === 'weapon' ? 'Damage' : 'Health'} ${strength(bag[it.slot])} → `, el(stronger(it, bag[it.slot]) ? 'strong.up' : 'strong.less', null, String(strength(it))))),
      el('button', { do: 'wear:' + it.id }, 'Wear'), el('button.quiet', { do: 'salvage:' + it.id }, sure === it.id ? 'Really?' : 'To materials')] : [el('small', null, bag.items.length ? 'Tap something to compare it.' : 'Things you find land here.')]);
  }
  function drawSkills() {
    $('points').textContent = me.points ? `${me.points} ${me.points === 1 ? 'point' : 'points'} to give` : 'Each new level brings a point';
    const line = (what, key, { name, text: note, at = 1 }, n) => {
      const locked = me.level < at, e = el('div.row', { skill: key }, icon(key), el('div', null, el('b', null, name), el('small', null, note), el('span.next', null, locked ? `Opens at level ${at}` : nextPoint(what, n, me.cls))),
        el('span.dots', null, ...Array.from({ length: STEP.max }, (_, i) => el(i < n ? 'i.on' : 'i'))), el('button.add', { do: 'point:' + what, off: locked || !me.points || n >= STEP.max, aria: `One point for ${name}` }, '+')); e.classList.toggle('locked', locked); return e; };
    $('skilllist').replaceChildren(...CLASSES[me.cls].skills.map((k, i) => line(i, k, SKILLS[k], me.skills[i])), ...Object.entries(PASSIVES).map(([k, p]) => line(k, k, p, me[k])));
  }
  function drawOpen() { if (open === 'bag') put('bagpanel', JSON.stringify([me.bag, picked, sure]), drawBag); else if (open === 'skills') put('skillpanel', JSON.stringify([me.points, me.level, me.skills, me.power, me.tough]), drawSkills); }
  /** The better item on offer, as long as it is really there and really better. */
  function onOffer() { let slot = null; for (const k of ['weapon', 'armour']) if (offer[k] > clock && B.best(me.bag, k) && (!slot || offer[k] > offer[slot])) slot = k; return slot && B.best(me.bag, slot); }

  // ---- what each picture may change
  let most = 0; function clovers(n) { if (s.fight && s.fight.t < 0.5) most = n; most = Math.max(most, n); put('clovers', most * 100 + n, () => $('clovers').replaceChildren(...Array.from({ length: most }, (_, i) => el(i < n ? 'i' : 'i.gone')))); }
  function people() {
    fill($('hp').firstElementChild, 'hp', me.hp / me.maxHp); text('hptext', `${Math.ceil(me.hp)} / ${me.maxHp}`); fill($('exp').firstElementChild, 'exp', me.level >= MAX_LEVEL ? 1 : me.exp / need(me.level)); text('lv', me.level); text('myname', me.name);
    const others = s.heroes.filter(h => h.id !== me.id); friends.forEach((f, i) => { const h = others[i], k = 'friend' + i; put(k + '?', !h, x => { f.li.hidden = x; }); if (!h) return; put(k, h.name, x => { f.name.textContent = x; }); put(k + 'cls', h.cls, x => { f.li.dataset.cls = x; }); mark(f.li, k, 'down', h.down > 0 || h.inside); fill(f.bar, k + 'hp', h.hp / h.maxHp); });
    const fight = fighting(s), low = me.hp / me.maxHp; show('king', fight); if (fight) { text('kingname', `${KING.name}, level ${s.king.level}`); fill($('king').querySelector('i'), 'kinghp', s.king.hp / s.king.maxHp); clovers(s.fight?.clovers ?? 0); mark($('king'), 'king', 'angry', s.king.anger >= 1); }
    mark($('edge'), 'edge', 'on', low < 0.35); mark($('edge'), 'edge', 'deep', low < 0.18);
    const flat = me.down > 0; show('down', flat || me.inside); if (me.inside) { text('downhead', 'Swallowed!'); text('downtext', 'Hold Attack! Your friends are helping'); } else if (flat) { text('downhead', 'Squashed!'); text('downtext', me.rescue > 0 ? 'A friend is pulling you up' : `Up again in ${Math.ceil(me.down)}`); }
    show('rescue', flat && me.rescue > 0); fill($('rescue').firstElementChild, 'rescue', me.rescue);
    text('goaltext', s.goal?.text ?? ''); show('goal', !!s.goal?.text); show('call', !fight && s.goal?.kind === 'king' && !s.heroes.some(h => h.cls === 'tank' || h.cls === 'healer'));
  }
  function skills() {
    buttons.forEach((k, i) => {
      const key = CLASSES[me.cls].skills[i], S = SKILLS[key], left = me.cd[i], closed = me.level < S.at; put('skill' + i, key, x => { k.b.dataset.skill = x; k.pic.replaceChildren(icon(x)); k.name.textContent = S.name; k.b.setAttribute('aria-label', S.name); });
      if (left > k.last + 0.01) k.total = left; if (k.last > 0 && left <= 0) again(k.b, 'fresh'); k.last = left; // when a bonus makes it shorter the sweep only jumps ahead
      mark(k.b, 'skill' + i, 'wait', left > 0); mark(k.b, 'skill' + i, 'locked', closed); put('sweep' + i, Math.ceil(left / k.total * 100) / 100, x => k.b.style.setProperty('--left', x)); put('secs' + i, cdText(left), x => { k.secs.textContent = x; }); put('lock' + i, closed ? `Level ${S.at}` : '', x => { k.lock.textContent = x; });
    });
  }
  function news() {
    feed = freshLines(feed, clock); lines.forEach((li, i) => { const m = feed[i]; put('line' + i, m ? lineText(m) : '', x => { li.hidden = !x; li.textContent = x; }); put('linecls' + i, m?.cls ?? '', x => { li.className = x; }); });
    if (sign && sign.until <= clock) sign = null; if (!sign && signs.length) { sign = signs.shift(); sign.until = clock + sign.secs; }
    put('banner', sign, x => { const b = $('banner'); b.hidden = true; if (x) { void b.offsetWidth; b.textContent = x.words; b.className = x.cls; b.hidden = false; } });
    offered = me.down > 0 ? null : onOffer(); show('better', offered); if (offered) { text('bettername', nameOf(offered)); text('betterold', strength(me.bag[offered.slot])); text('betternew', strength(offered)); put('bettercls', 'r' + offered.rarity, x => { $('better').className = x; }); }
    mark($('bagbtn'), 'bagbtn', 'dot', B.best(me.bag, 'weapon') || B.best(me.bag, 'armour') || RECIPES.some(r => B.canCraft(me.bag, r) && stronger(made(r), me.bag[r.slot]))); mark($('skillbtn'), 'skillbtn', 'dot', me.points > 0);
  }

  const hud = {
    get panel() { return open; },
    /** Open bag, skills or pause; '' closes. */
    show(name) { open = name; picked = sure = 0; document.body.dataset.panel = name; for (const [k, id] of Object.entries(PANELS)) $(id).inert = k !== name; $('hud').inert = !!name; if (me) drawOpen(); },
    /** A skill was pressed: false if it is still closed. */
    skill(n) { const S = skillAt(n - 1), closed = me.level < S.at; if (closed || me.cd[n - 1] > 0.25) again(buttons[n - 1].b, 'no'); if (closed) say({ key: 'closed' + n, text: `${S.name} opens at level ${S.at}` }); return !closed; },
    /** A tap on something with data-do; true if it was for the hud. */
    act(what, v) {
      const pick = me.bag.items.find(i => i.id === +v);
      if (what === 'pick') { picked = picked === +v ? 0 : +v; sure = 0; }
      else if (what === 'better') { if (offered) on.order({ do: 'wear', id: offered.id }); }
      else if (what === 'wear') { if (on.order({ do: 'wear', id: +v })) picked = 0; }
      else if (what === 'salvage' && pick) { if (sure !== pick.id && (pick.rarity > 1 || B.better(pick, me.bag[pick.slot]))) sure = pick.id; else { on.order({ do: 'salvage', id: pick.id }); picked = sure = 0; } } // asks again before something good is gone
      else if (what === 'craft') { const had = new Set(me.bag.items.map(i => i.id)); if (on.order({ do: 'craft', recipe: v })) { picked = me.bag.items.find(i => !had.has(i.id))?.id ?? 0; sure = 0; } }
      else if (what === 'plus') on.order({ do: 'plus', slot: v }); else if (what === 'point') on.order({ do: 'point', what: /^\d$/.test(v) ? +v : v });
      else if (what === 'friends') { if (!on.order({ do: 'friends' })) say({ key: 'notnow', text: 'They can’t come right now' }); } else return false;
      hud.update(s, me, 0); return true;
    },
    event(e, world, mine) { s = world; me = mine; TOLD[e.e]?.(e); },
    /** For each picture; dt = seconds played since the last one (0 while the world stands still). */
    update(world, mine, dt) { s = world; me = mine; clock += dt; people(); skills(); news(); drawOpen(); },
  };
  hud.show(''); return hud;
}
