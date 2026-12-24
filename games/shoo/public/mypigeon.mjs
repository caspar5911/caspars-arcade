// 🐦 The My pigeon page: a big preview, everything there is to wear, and the private code that keeps it safe.
import { drawEgg } from './birds.mjs';
import { drawBuddy, drawMystery } from './buddies.mjs';
import { CRASH_TIME } from './crashes.mjs';
import { drawCrashLook, drawLook } from './render.mjs';
import { FAMILIES, familyOf, goalText, itemOf, nameOf, setOf, SLOTS, TIERS, titleOf } from './wardrobe.mjs';

const BARE = { bird: 'Pigeon', buddy: 'No friend', face: 'Just me', colour: 'Grey', hat: 'No hat', neck: 'Nothing', trail: 'No trail', crash: 'Just tumble' };
const SAVE_EVERY = 60_000; // (a flight that unlocks something is saved at once)
const count = new Intl.NumberFormat('en-US');

const HATCH = 1.15; // seconds an egg wobbles
export const progressText = ({ have, need }) => `${count.format(have)} / ${count.format(need)}`;

/** 🌱 In the shop the young ones are small, and they grow. (In the air every bird is as big: so is what it can hit.) */
const TALL = { starcollector: [74, 118, 2], hawkeremperor: [104, 84, 1.75] }; // (they need more room)
const YOUNG = [.7, .86, 1];
const grownTo = id => YOUNG[familyOf(id)?.birds.indexOf(id)] ?? 1;

/** A small picture of one thing to wear (canvas 180 × 124). `secret`: only the egg it's in. */
export function drawItem(canvas, slot, id, secret = false) {
  const [x, y, size] = { bird: [92, 72, 2.3], buddy: [92, 72, 2.3], face: [64, 86, 3.4], colour: [92, 74, 2.5], hat: [70, 104, 2.5], neck: [82, 66, 2.9], trail: [128, 66, 1.8] }[TALL[id] ? '' : slot] ?? TALL[id] ?? [90, 62, 1.7]; // (a crash has its own sizes, below)
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (secret) drawMystery(ctx, 90, 64, 2.9);
  else if (slot === 'crash') drawCrashLook(ctx, { crash: id }, ...{ ufo: [84, 104, .8], halo: [84, 92, 1.4], blastoff: [44, 92, 1.5], coconut: [84, 78, 1.7], alamak: [90, 66, .9] }[id] ?? [90, 62, 1.7], ...{ blastoff: [.17], coconut: [.24] }[id] ?? [.5]);
  else if (slot === 'buddy' && id !== 'default') {
    ctx.save();
    ctx.translate(90, 66);
    ctx.scale(4.2, 4.2);
    drawBuddy(ctx, id, 31, 11, null); // (on its own, so you can see it)
    ctx.restore();
  } else drawLook(ctx, { [slot]: id }, x, y + 14 * size * (1 - grownTo(id)), size * grownTo(id), slot === 'trail' ? .4 : null);
}

/** `server(what, body)` asks the game server; `name()` is the player's name; `still()`: reduced motion. */
export function createMyPigeon($, { wardrobe, server, online, device, name, rememberName, still, onChange, onLearn = () => {}, cheer = () => {}, hear = () => {} }) {
  const dialog = $('wardrobe');
  const canvas = $('pigeonPreview');
  let slot = wardrobe.shop ? 'bird' : 'colour';
  let trying = null; // (a locked item on the preview: never worn)
  let frame = 0;
  let sure = false;  // (one more tap buys it)
  let hatching = null; // (just got it: when it began, whether it's out, its slot, and whether it comes out of an egg)
  let act = null; // (what the pal or the crash on the preview is doing: when it began, and what)
  let turn = 0;
  let growers = false; // (the Birds tab shows the families)
  let saving = null;
  let savedAt = -Infinity;

  // ---- keeping the record
  /** Send what's new to the server. Nothing is lost if it can't be reached: the phone keeps it and tries again later. */
  function keep(now = false) {
    const { kept } = wardrobe;
    if (saving || !online() || !kept.dirty || !now && performance.now() - savedAt < SAVE_EVERY) return saving ?? Promise.resolve(false);
    savedAt = performance.now();
    kept.dirty = false; // (a flight that ends meanwhile makes it true again)
    saving = (async () => {
      try {
        const got = await server('save', { ...(kept.code ? { code: kept.code } : {}), name: name(), device: device(), since: kept.since, data: wardrobe.data });
        if (!/^KOPI-/.test(got?.code)) throw new Error('No code came back.');
        kept.code = got.code;
        const more = wardrobe.learn(got.data); // (from another phone, or flights from before the record)
        onLearn();
        if (more) onChange();
        return true;
      } catch {
        kept.dirty = true;
        wardrobe.write();
        return false;
      } finally {
        saving = null;
        if (dialog.open) draw();
      }
    })();
    return saving;
  }

  // ---- the page
  function paint(time = 0) {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#cfe8ee');
    sky.addColorStop(1, '#f6e3bd');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#e7a788';
    ctx.fillRect(0, height * .9, width, height * .1);
    const look = shown();
    const full = height / 88, size = full * grownTo(look.bird);
    const [x, y] = [width * (wardrobe.shop ? .43 : .52), height * .58 + 14 * (full - size)];
    const friend = [x - 34 * size, y - 9 * size]; // (where a friend flies)
    if (hatching) {
      const age = (time - (hatching.at ??= time)) / 1000 + (hatching.egg || hatching.from ? 0 : HATCH);
      const mine = hatching.slot === 'buddy';
      if (age < HATCH) {
        if (hatching.from) { // (it crouches, shivers and begins to shine)
          const far = age / HATCH, low = Math.sin(far * Math.PI) * .16;
          for (const [r, alpha] of [[34, .35], [24, .5]]) {
            ctx.fillStyle = `rgba(255, 246, 190, ${alpha * far})`;
            ctx.beginPath();
            ctx.arc(x, y, r * size * (.7 + .5 * far), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.save();
          ctx.translate(x + Math.sin(age * 44) * 5 * far, y + 14 * size);
          ctx.scale(1 + low, 1 - low);
          const small = size * grownTo(hatching.from);
          drawLook(ctx, { ...look, bird: hatching.from }, 0, -14 * small, small, null);
          ctx.restore();
          return;
        }
        if (mine) drawLook(ctx, { ...look, buddy: 'default' }, x, y, size, time / 1000);
        ctx.save();
        ctx.translate(...mine ? friend : [x, y]);
        ctx.scale(size * (mine ? .7 : 1), size * (mine ? .7 : 1));
        if (mine) {
          ctx.rotate(Math.sin(age * 26) * (.1 + age * .22));
          drawMystery(ctx, 0, 0, 1);
        } else drawEgg(ctx, Math.sin(age * 26) * (.35 + age), age / HATCH);
        ctx.restore();
        return;
      }
      if (!hatching.out) {
        hatching.out = true;
        cheer();
      }
      const pop = age - HATCH;
      if (pop > .9) hatching = null;
      burst(ctx, ...mine ? friend : [x, y], size, pop);
      const grown = 1 + (mine ? .1 : .35) * Math.exp(-pop * 7) * Math.cos(pop * 22);
      drawLook(ctx, look, x, y, size * grown, time / 1000, 'happy');
      return;
    }
    if (titleOf(look)) twinkle(ctx, width, height, still() ? 0 : time / 1000);
    const secret = trying?.egg;
    if (act) act.at ??= time;
    const age = act ? (time - act.at) / 1000 : 0;
    if (act && age > 2.4) act = null;
    if (slot === 'crash' && act) {
      const small = size * ({ ufo: .62, alamak: .54 }[look.crash] ?? .84);
      drawCrashLook(ctx, look, x - 60, height * ({ ufo: .78, alamak: .74 }[look.crash] ?? .62), small, still() ? .5 : Math.min(CRASH_TIME - .02, age - .5), still());
    } else drawLook(ctx, secret ? { ...look, buddy: 'default' } : look, x, y, size, still() ? null : time / 1000, '', act && { kind: act.kind, age: still() ? .3 : age });
    if (secret) drawMystery(ctx, ...friend, size * .7);
  }

  /** What the preview wears: your own things, and what you're trying on. */
  function shown() {
    const look = wardrobe.look();
    return trying ? { ...look, [trying.slot]: trying.id, ...trying.slot === 'colour' ? { bird: 'default' } : {} } : look;
  }

  /** A whole set: little lights all around. */
  function twinkle(ctx, width, height, time) {
    for (let i = 0; i < 16; i++) {
      const on = .5 + .5 * Math.sin(time * 2.4 + i * 1.9);
      ctx.fillStyle = `rgba(255, 246, 190, ${.25 + .7 * on})`;
      const [x, y, r] = [(i * 197 + 40) % width, (i * 83 + 24) % (height * .84), 3 + 5 * on];
      ctx.beginPath();
      for (let k = 0; k < 8; k++) ctx.lineTo(x + Math.cos(k * Math.PI / 4) * r * (k % 2 ? .35 : 1), y + Math.sin(k * Math.PI / 4) * r * (k % 2 ? .35 : 1));
      ctx.fill();
    }
  }

  /** Shell and sparkles flying off. */
  function burst(ctx, x, y, size, age) {
    if (age > .9) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.globalAlpha = 1 - age / .9;
    for (let i = 0; i < 14; i++) {
      const angle = i / 14 * Math.PI * 2 + i % 3 * .2;
      const far = 16 + (60 + i % 4 * 16) * age;
      ctx.fillStyle = ['#fff6de', '#f8bb56', '#ff8f9c', '#8fdcff'][i % 4];
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * far, Math.sin(angle) * far * .75 + 40 * age * age, 3.2 - age * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function animate(time) {
    if (!dialog.open || document.hidden) { frame = 0; return; }
    paint(time);
    frame = still() ? 0 : requestAnimationFrame(animate);
  }

  /** The pal does one of its things, or the crash happens. */
  function show() {
    const kinds = ['cheer', 'scare', 'eat', 'ouch'];
    act = { at: null, kind: kinds[turn++ % kinds.length] };
    if (slot === 'crash') setTimeout(() => { if (dialog.open && slot === 'crash') hear(shown().crash); }, 500);
    restart();
  }

  function restart() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(animate);
  }

  const performs = () => wardrobe.shop && (slot === 'crash' || slot === 'buddy' && shown().buddy !== 'default' && !trying?.egg);

  function tile(id, label) {
    const button = document.createElement('button');
    button.type = 'button';
    const locked = !wardrobe.has(id);
    const worn = wardrobe.look()[slot] === id && (slot !== 'colour' || wardrobe.look().bird === 'default');
    const item = itemOf(id);
    const price = locked && item.price;
    const isNew = wardrobe.isNew(id);
    const secret = Boolean(item?.egg) && (locked || isNew); // (it hatches when you tap it)
    button.className = 'tile';
    if (item?.tier !== undefined) button.dataset.tier = TIERS[item.tier].toLowerCase();
    if (price) button.dataset.price = String(price);
    if (locked && item.rare) button.dataset.rare = 'true';
    if (locked && item.after) button.dataset.grows = 'true'; // (only its shape, until you tap it)
    button.dataset.locked = String(locked);
    button.dataset.new = String(isNew);
    button.dataset.trying = String(trying?.id === id && locked);
    button.setAttribute('aria-pressed', String(worn));
    button.setAttribute('aria-label', `${label}${item?.tier !== undefined ? `, ${TIERS[item.tier]}` : ''}${price ? `, ${count.format(price)} coins` : locked ? ', locked' : worn ? ', wearing' : ''}${isNew ? ', new' : ''}`);
    const picture = document.createElement('canvas');
    picture.width = 180;
    picture.height = 124;
    drawItem(picture, slot, id, secret);
    const text = document.createElement('span');
    text.textContent = label;
    button.append(picture, text);
    if (price) button.append(Object.assign(document.createElement('small'), { textContent: `🪙 ${count.format(price)}` }));
    else if (secret) button.append(Object.assign(document.createElement('small'), { textContent: locked ? `${Math.floor(wardrobe.progress(item).have / item.need * 100)}%` : 'Tap to hatch!' }));
    else if (locked && item.what === 'stars') button.append(Object.assign(document.createElement('small'), { textContent: `⭐ ${progressText(wardrobe.progress(item))}` }));
    else if (locked && item.after) button.append(Object.assign(document.createElement('small'), { textContent: `${count.format(item.need)} gates` }));
    button.addEventListener('click', () => {
      hatching = null;
      note('');
      if (wardrobe.wear(slot, id)) {
        trying = null;
        if (secret) hatch(item);
        else if (isNew && item?.after) grow(item);
        onChange();
      } else trying = item;
      sure = false;
      draw();
      turn = 0;
      act = null;
      if (performs() && !hatching) show();
      else restart();
    });
    return button;
  }

  /** From what it was to what it is now. */
  function grow(item) {
    if (still()) cheer();
    else hatching = { at: null, out: false, slot: item.slot, from: item.after };
    note(`🌱 ${itemOf(item.after).name} has grown! You keep both.`);
  }

  /** A line across the tiles. */
  function heading(text, far) {
    const line = document.createElement('p');
    line.className = 'family';
    line.append(Object.assign(document.createElement('b'), { textContent: text }), Object.assign(document.createElement('span'), { textContent: far }));
    return line;
  }

  /** The Birds tab: those on their own, or the families that grow, three in a row. */
  function birds() {
    const all = wardrobe.items.filter(item => item.slot === 'bird');
    const make = item => tile(item.id, item.name);
    const pick = document.createElement('div');
    pick.className = 'flocks';
    for (const [mine, text] of [[false, '🐦 Birds'], [true, '🌱 Families']]) {
      const button = Object.assign(document.createElement('button'), { type: 'button', textContent: text });
      button.setAttribute('aria-pressed', String(mine === growers));
      button.dataset.news = String(mine !== growers && all.some(({ id }) => wardrobe.isNew(id) && inFamilies(id) === mine));
      button.addEventListener('click', () => {
        growers = mine;
        trying = null;
        sure = false;
        note('');
        draw();
        showNew();
        restart();
      });
      pick.append(button);
    }
    if (!growers) return [pick, tile('default', BARE.bird), ...all.filter(({ id }) => !inFamilies(id)).sort((a, b) => Boolean(b.price) - Boolean(a.price)).map(make)];
    const rows = FAMILIES.map(({ name, icon, birds }) => [heading(`${icon} ${name}`, `${birds.filter(wardrobe.has).length} / 3`), ...birds.map(id => make(itemOf(id)))]);
    return [pick, ...rows.slice(0, 5).flat(), heading('👑 First five all grown up', ''), make(itemOf('fiveplume')), ...rows.slice(5).flat()];
  }

  /** The secret is out. */
  function hatch(item) {
    if (still()) cheer();
    else hatching = { at: null, out: false, slot: item.slot, egg: true };
    note(`🐣 It’s ${item.name}!`);
  }

  function draw() {
    $('pigeonSafe').hidden = !$('pigeonKeep').hidden;
    $('pigeonCount').textContent = `${wardrobe.count()} / ${wardrobe.items.length}`;
    $('pigeonCoins').hidden = !wardrobe.shop;
    $('pigeonCoins').textContent = `🪙 ${count.format(wardrobe.coins())}`;
    for (const name of Object.keys(SLOTS)) {
      $(`slot-${name}`).setAttribute('aria-pressed', String(name === slot));
      $(`slot-${name}`).dataset.news = String(name !== slot && wardrobe.hasNew(name));
    }
    const scrolled = $('pigeonTiles').scrollTop;
    if (slot === 'bird') $('pigeonTiles').replaceChildren(...birds());
    else {
      const all = wardrobe.items.filter(item => item.slot === slot), stars = all.filter(({ what }) => what === 'stars');
      $('pigeonTiles').replaceChildren(tile('default', BARE[slot]), ...all.filter(({ what }) => what !== 'stars')
        .sort((a, b) => Boolean(b.egg) - Boolean(a.egg) || Boolean(b.price) - Boolean(a.price))
        .map(item => tile(item.id, nameOf(item, wardrobe.has(item.id) && !wardrobe.isNew(item.id)))),
      ...stars.length ? [heading('⭐ Won with stars', `${stars.filter(({ id }) => wardrobe.has(id)).length} / ${stars.length}`), ...stars.map(item => tile(item.id, item.name))] : []);
    }
    $('pigeonTiles').scrollTop = scrolled;
    const id = trying?.id ?? wardrobe.look()[slot];
    const item = itemOf(id);
    const other = slot === 'colour' && !trying && itemOf(wardrobe.look().bird); // (the colours are the pigeon's)
    $('pigeonItem').textContent = other ? other.name : item ? nameOf(item, wardrobe.has(id)) : BARE[slot];
    $('pigeonGoal').textContent = other ? 'Pick a colour to be a pigeon again' : item && !item.price && !(item.after && wardrobe.has(id)) ? goalText(item) : '';
    const locked = Boolean(item && !wardrobe.has(id));
    const progress = item && wardrobe.progress(item);
    const price = locked ? item.price ?? 0 : 0;
    const missing = wardrobe.missing(item);
    $('pigeonState').textContent = missing ? `🔒 Needs ${missing.name}` : price ? `🪙 ${count.format(price)}` : locked ? `🔒 ${progressText(progress)}` : item && !other ? '✓ Yours' : '';
    $('pigeonBar').hidden = !locked || Boolean(missing);
    if (locked) $('pigeonBar').value = progress.have / progress.need;
    const enough = price > 0 && wardrobe.coins() >= price;
    $('pigeonBuy').hidden = !enough;
    $('pigeonBuy').textContent = sure ? 'Sure? Tap again' : 'Buy it!';
    $('pigeonBuy').dataset.sure = String(sure);
    if (price && !enough) $('pigeonGoal').textContent = `Eat to earn 🪙 ${count.format(price - wardrobe.coins())} more`;
    else if (price) $('pigeonGoal').textContent = 'You have enough!';
    $('pigeonAim').hidden = !locked || enough || Boolean(missing);
    const aimed = locked && wardrobe.data.target === id;
    $('pigeonAim').setAttribute('aria-pressed', String(aimed));
    $('pigeonAim').textContent = aimed ? '🎯 My goal' : '🎯 Make it my goal';
    const set = item && !other && !(item.egg && locked) ? setOf(item, shown()) : null;
    const family = item && !other && familyOf(id);
    const next = family && !locked && itemOf(family.birds.find(id => !wardrobe.has(id)));
    $('pigeonSet').hidden = !set && !family;
    if (family) $('pigeonSet').textContent = next ? `🌱 ${next.name}: ${progressText(wardrobe.progress(next))} gates` : price ? '🌱 It grows when you wear it!' :
      `${family.icon} ${family.name} family: ${family.birds.filter(wardrobe.has).length} of 3`;
    if (next) { // (how far it has grown)
      $('pigeonBar').hidden = false;
      $('pigeonBar').value = wardrobe.progress(next).have / wardrobe.progress(next).need;
    }
    if (set) $('pigeonSet').textContent = `✨ ${set.title} set: ${set.have} of ${set.need}`;
    $('pigeonTier').hidden = !item || other || item.tier === undefined;
    if (item?.tier !== undefined) $('pigeonTier').textContent = $('pigeonTier').dataset.tier = TIERS[item.tier].toLowerCase();
    $('pigeonTitle').textContent = titleOf(shown());
    $('pigeonTitle').hidden = !titleOf(shown());
    $('pigeonShow').hidden = !performs();
    $('pigeonSafe').dataset.unsafe = String(!wardrobe.kept.safe && wardrobe.count() > 0);
    $('pigeonCode').textContent = wardrobe.kept.code || (online() ? 'Getting your code…' : 'You get a code once you’re online');
    $('pigeonSend').disabled = !wardrobe.kept.code;
  }

  /** A tab opens at its top, or at the first new thing if that's further down. */
  function showNew() {
    $('pigeonTiles').scrollTop = 0;
    ($('pigeonTiles').querySelector('[data-new="true"].tile') ?? (slot === 'bird' && growers ? $('pigeonTiles').querySelector('.tile[aria-pressed="true"]') : null))?.scrollIntoView({ block: 'nearest' });
  }

  function safe(open) {
    $('pigeonKeep').hidden = !open;
    $('pigeonWear').hidden = open;
    note('');
    if (!open) {
      draw();
      restart();
      return;
    }
    $('pigeonName').value = name();
    $('pigeonName').hidden = $('pigeonNameLabel').hidden = Boolean(name()); // (changed in Settings)
    wardrobe.kept.dirty ||= !wardrobe.kept.code;
    keep(true).then(done => { if (!done && !wardrobe.kept.code) note('Can’t reach the game server right now. Your pigeon is still safe on this phone.', true); });
    draw();
  }

  function note(text, bad = false) {
    $('pigeonNote').textContent = text;
    $('pigeonNote').dataset.bad = String(bad);
  }

  for (const name of Object.keys(SLOTS)) $(`slot-${name}`).addEventListener('click', () => {
    if (name !== slot) wardrobe.seen(slot); // (you've had a look at those)
    slot = name;
    pickBirds();
    trying = act = null;
    sure = false;
    hatching = null;
    note('');
    draw();
    showNew();
    if (performs()) show();
    else restart();
  });
  /** The Birds tab opens where this bird is, or else what's new, or the one you wear. */
  const pickBirds = id => { growers = inFamilies(id ?? wardrobe.items.find(item => item.slot === 'bird' && wardrobe.isNew(item.id))?.id ?? wardrobe.look().bird); };
  const inFamilies = id => id === 'fiveplume' || Boolean(familyOf(id));
  for (const name of ['bird', 'buddy', 'face', 'crash']) $(`slot-${name}`).hidden = !wardrobe.shop;
  for (const element of [$('pigeonShow'), canvas]) element.addEventListener('click', () => { if (performs()) show(); });
  dialog.dataset.shop = String(wardrobe.shop);
  if (wardrobe.shop) dialog.querySelector('h2').textContent = $('racePigeon').textContent = '🐦 Bird shop';
  $('pigeonBuy').addEventListener('click', () => {
    const item = trying;
    if (!item) return;
    if (!sure) {
      sure = true;
      draw();
      return;
    }
    sure = false;
    if (!wardrobe.buy(item.id)) return;
    trying = null;
    if (!still()) hatching = { at: null, out: false, slot: item.slot, egg: item.slot === 'bird' };
    else cheer();
    const more = wardrobe.takeUnlocked().sort((a, b) => Boolean(b.after) - Boolean(a.after)).map(({ name }) => name);
    note(more.length ? `🎁 ${more.length > 2 ? `${more[0]} and ${more.length - 1} more things` : more.join(' and ')} unlocked too!` : `${item.name} is yours!`);
    onChange();
    draw();
    restart();
    keep(true);
  });
  $('pigeonAim').addEventListener('click', () => {
    if (!trying) return;
    wardrobe.aim(wardrobe.data.target === trying.id ? '' : trying.id);
    onChange();
    draw();
  });
  $('pigeonSafe').addEventListener('click', () => safe(true));
  $('pigeonBack').addEventListener('click', () => $('pigeonKeep').hidden ? dialog.close() : safe(false));
  dialog.addEventListener('close', () => {
    cancelAnimationFrame(frame);
    trying = hatching = act = null;
    sure = false;
    wardrobe.seen(slot);
    onChange();
    keep(true);
  });
  $('pigeonName').addEventListener('change', () => {
    const typed = $('pigeonName').value.trim();
    if (typed.length < 2) return;
    rememberName(typed);
    wardrobe.kept.dirty = true;
    keep(true);
  });
  $('pigeonSend').addEventListener('click', async () => {
    const { code } = wardrobe.kept;
    const text = `🐦 My Shoo! pigeon code: ${code}\nKeep it private. On another phone: Bird shop → Keep it safe → type the code.`;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        note('Copied! Paste it somewhere safe.');
      }
      wardrobe.kept.safe = true;
      wardrobe.write();
      draw();
    } catch (error) {
      if (error.name !== 'AbortError') note(`Write it down: ${code}`);
    }
  });
  $('pigeonRestore').addEventListener('submit', async event => {
    event.preventDefault();
    const typed = $('pigeonTyped').value.trim();
    if (!typed) return;
    $('pigeonBring').disabled = true;
    note('Looking…');
    try {
      await saving;
      const got = await server('load', { code: typed });
      if (!/^KOPI-/.test(got?.code)) throw new Error('That didn’t work. Try again.');
      // (what this phone has is added to it: nothing on either side is lost)
      Object.assign(wardrobe.kept, { code: got.code, safe: true, dirty: true });
      wardrobe.learn(got.data);
      onLearn();
      wardrobe.kept.news = 0;
      wardrobe.seen(); // (your own things, back again)
      if (!name() && got.name) rememberName(got.name);
      $('pigeonName').value = name();
      $('pigeonTyped').value = '';
      await keep(true);
      onChange();
      note(`Welcome back${got.name ? `, ${got.name}` : ''}! ${wardrobe.count()} of ${wardrobe.items.length} unlocked.`);
    } catch (error) {
      note(error.message, true);
    } finally {
      $('pigeonBring').disabled = false;
      draw();
    }
  });

  return {
    keep,
    /** Open the page, on this item if there is one. */
    open(item = null) {
      slot = item?.slot ?? slot;
      trying = item && !wardrobe.has(item.id) ? item : null;
      pickBirds(item?.id);
      const egg = (item?.egg || item?.after) && wardrobe.has(item.id) && wardrobe.isNew(item.id);
      if (egg) {
        wardrobe.wear(slot, item.id);
        onChange();
      }
      if (!dialog.open) dialog.showModal();
      safe(false);
      if (egg) item.after ? grow(item) : hatch(item);
      showNew();
      if (item?.what === 'stars') $('pigeonTiles').querySelector('[data-trying="true"], [aria-pressed="true"].tile')?.scrollIntoView({ block: 'nearest' });
      if (wardrobe.kept.news) {
        note(`🎁 ${wardrobe.kept.news === 1 ? '1 thing' : `${wardrobe.kept.news} things`} unlocked from your other flights!`);
        wardrobe.kept.news = 0;
        wardrobe.write();
        onChange();
      } else if (!egg && wardrobe.count() && !wardrobe.kept.safe && !wardrobe.kept.told) { // (once)
        wardrobe.kept.told = true;
        wardrobe.write();
        note('Tip: tap 🔑 Keep it safe and send yourself your code, so you never lose your pigeon.');
      }
    },
    close() { if (dialog.open) dialog.close(); },
  };
}
