import { STEP_MS, DISH_COUNT, clipPolygon, makeRun, makeTraining, platePose, resultSquare,
  portionValue, previewSwipe, step, summarize, swipe } from './engine.mjs';
import { currentStreak, dateLabel, dayKey, linkedDay, loadProgress, recordResult, saveProgress,
  shareResult } from './progress.mjs';
import { boardPoint, boardScale, keyboardLine } from './controls.mjs';

const $ = id => document.getElementById(id);
const canvas = $('plate');
const ctx = canvas.getContext('2d');
const bounds = [[-400,-400],[400,-400],[400,400],[-400,400]];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ease = t => 1 - (1 - Math.min(1, t)) ** 3;
const historyDay = linkedDay(location.href);
const progress = loadProgress();
let motion = progress.motion ?? reducedMotion.matches;
let sound = progress.sound;
reducedMotion.addEventListener('change', event => {
  if (progress.motion === null) setMotion(event.matches);
});
let audio;
let run;
let mode;
let session;
let dragging;
let keyboard;
let paused = false;
let resumeFocus;
let shareText;
let midnightTimer;
let previousFrame;
let accumulator = 0;
let trauma = 0;
let feedbackTime = Infinity;
let feedbackKind;

function soundCue(kind) {
  if (!sound || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const notes = { serve: [310], seam: [460], miss: [210], cut: [540, 700], perfect: [523, 659, 784] };
    notes[kind].forEach((frequency, i) => {
      const time = audio.currentTime + i * 0.065;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.07, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(time);
      oscillator.stop(time + 0.13);
    });
  } catch { /* Audio is optional. */ }
}

function feedback(kind) {
  trauma = Math.min(1, trauma + ({ serve: 0, seam: 0.16, miss: 0.32, cut: 0.45, perfect: 0.72 })[kind]);
  feedbackKind = kind;
  feedbackTime = 0;
  soundCue(kind);
}

function show(panel) {
  for (const id of ['menu', 'play', 'results']) $(id).hidden = id !== panel;
  const heading = $(panel).querySelector('h1, h2');
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

function start(kind, day = null) {
  mode = kind;
  session = { day };
  shareText = null;
  progress.seen = true;
  saveProgress(progress);
  const seed = day ? Number(day) : Math.floor(Math.random() * 4294967296);
  run = mode === 'training' ? makeTraining() : makeRun(seed, Boolean(day));
  clearInput();
  setPaused(false);
  trauma = 0;
  show('play');
  announceServe();
  canvas.focus({ preventScroll: true });
}

function updateModifier(dish) {
  const changes = [];
  if (dish.drift && !motion) changes.push('Drifting plate');
  else if (dish.angle && !dish.bonus) changes.push('Tilted plate');
  if (dish.limit === Infinity) changes.push('Untimed');
  if (dish.topping) changes.push(`${dish.topping.name} counts ×${1 + dish.topping.shapes[0].extra}`);
  if (dish.bonus) changes.push('Two swipes');
  $('dish-rules').textContent = changes.join(' · ') || 'Even shares, please';
  $('topping-swatch').hidden = !dish.topping;
  $('topping-swatch').style.backgroundColor = dish.topping?.fill ?? '';
}

function announceServe() {
  const dish = run.menu[run.index];
  $('round').textContent = mode === 'training' ? `Training ${run.index + 1} / ${run.menu.length}`
    : dish.bonus ? 'Bonus · 3 portions' : `Dish ${run.index + 1} / ${DISH_COUNT}`;
  $('progress').textContent = run.results.slice(0, DISH_COUNT).map(result => resultSquare(result.error)).join('');
  $('dish').textContent = dish.name;
  $('guest').hidden = !dish.bonus;
  updateModifier(dish);
  $('timer').hidden = dish.limit === Infinity;
  if (dish.limit !== Infinity) {
    $('timer').max = dish.limit;
    $('timer').value = dish.limit;
  }
  $('timer').classList.remove('urgent');
  $('face-mei').textContent = '😋';
  $('face-kor').textContent = '😏';
  for (const id of ['share-mei', 'share-guest', 'share-kor']) $(id).textContent = '—';
  $('hint').textContent = dish.bonus ? 'First cut off about a third. Then split the bigger piece.' : 'Get ready…';
  $('pop').textContent = '';
  feedback('serve');
}

function announceReveal(result) {
  const bonus = run.menu[run.index].bonus;
  $('pop').textContent = result.missed ? 'Miss!' : result.perfect ? 'Perfect!' : `+${result.score} points`;
  const meiWins = result.shares[0] > result.shares.at(-1);
  $('face-mei').textContent = result.perfect ? '🥳' : meiWins ? '😏' : '😤';
  $('face-kor').textContent = result.perfect ? '🥳' : meiWins ? '😤' : '😏';
  $('hint').textContent = result.missed ? (bonus ? 'No valid three-way split. The bonus earns 0.' : 'No valid split. This dish counts as 50 pp off.')
    : result.perfect ? 'Both: Steady lah! Next one also like this, okay?'
    : bonus ? 'Kor: Wah, now even the guest has opinions.'
    : meiWins ? 'Mei: Bigger piece? I help you finish lah.' : 'Kor: Aiyoh, this side got more shiok!';
  if (!result.missed && !result.perfect && result.error < 1) $('hint').textContent += ' Less than 1 pp off!';
  const dish = run.menu[run.index];
  if (dish.topping && !result.missed) {
    const base = { ...dish, topping: null };
    const plainShare = 100 * portionValue(base, run.portions[0]) / portionValue(base);
    const change = result.shares[0] - plainShare;
    const explanation = Math.abs(change) < 0.05 ? 'Topping value was shared evenly.'
      : `${dish.topping.name} shifted ${Math.abs(change).toFixed(1)} pts to ${change > 0 ? 'Mei' : 'Kor'}.`;
    $('hint').textContent += ` ${explanation}`;
  }
  feedback(result.missed ? 'miss' : result.perfect ? 'perfect' : 'cut');
}

function finish() {
  const training = mode === 'training';
  $('dish-results').replaceChildren(...run.results.map((result, index) => {
    const row = document.createElement('li');
    const dish = run.menu[index];
    const grade = result.missed ? 'missed' : result.perfect ? 'Perfect' : `${result.error.toFixed(1)} pp off`;
    row.textContent = `${dish.name}${dish.bonus ? ' (three-way)' : ''} · ${grade}`;
    return row;
  }));
  $('share').hidden = training;
  $('tiles').hidden = training;
  $('result-best').hidden = training;
  $('restart').textContent = training ? 'Train again' : mode === 'daily' ? 'Retry Daily Plate' : 'New practice run';
  if (training) {
    $('result-score').textContent = 'Training complete';
    $('result-detail').textContent = 'Try the Daily Plate or a timed practice run from the menu.';
  } else {
    const summary = summarize(run);
    const { squares, average, perfect, total, bonus } = summary;
    const previous = progress.bestAverage;
    const difference = previous === null ? 0 : previous - average;
    recordResult(progress, summary, session.day);
    saveProgress(progress);
    $('result-score').textContent = `${total - bonus} / 500`;
    $('tiles').textContent = squares;
    $('result-detail').textContent = `${average.toFixed(1)} pp off on average · ${perfect}/5 Perfect · Three-way bonus ${bonus}/100`;
    $('result-best').textContent = previous === null ? 'First personal best!'
      : difference > 0 ? `New personal best · ${difference.toFixed(2)} pp closer`
      : `Personal best ${progress.bestAverage.toFixed(2)} pp off · ${(-difference).toFixed(2)} pp from your best`;
    shareText = shareResult(summary, location.href, session.day);
  }
  $('share-copy').hidden = true;
  $('share-status').textContent = '';
  show('results');
}

function polygon(points) {
  if (!points.length) return;
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
}

function foodPath(dish) {
  ctx.beginPath();
  polygon(dish.outer);
  if (dish.hole) polygon(dish.hole);
}

function drawFood(dish) {
  foodPath(dish);
  ctx.fillStyle = dish.fill;
  ctx.fill('evenodd');
  ctx.save();
  ctx.clip('evenodd');
  ctx.strokeStyle = dish.rim;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.fillStyle = dish.rim;
  ctx.globalAlpha = 0.34;
  for (let i = 0; i < 43; i++) {
    const x = (i * 73 % 179) - 89;
    const y = (i * 47 % 142) - 71;
    ctx.fillRect(x, y, 2 + i % 5, 2);
  }
  if (dish.name === 'Pandan waffle' || dish.name === 'Kuih lapis') {
    ctx.strokeStyle = dish.rim;
    ctx.lineWidth = 3;
    for (let i = -100; i < 100; i += 17) {
      ctx.beginPath();
      ctx.moveTo(-100, i);
      ctx.lineTo(100, i);
      if (dish.name === 'Pandan waffle') {
        ctx.moveTo(i, -100);
        ctx.lineTo(i, 100);
      }
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  if (dish.topping) {
    ctx.fillStyle = dish.topping.fill;
    for (const shape of dish.topping.shapes) {
      ctx.beginPath();
      if (shape.radius) ctx.arc(...shape.center, shape.radius, 0, Math.PI * 2);
      else polygon(shape.outer);
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = dish.rim;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBoard(now) {
  const dish = run.menu[run.index];
  const rect = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;
  const width = Math.round(rect.width * pixelRatio);
  const height = Math.round(rect.height * pixelRatio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const scale = boardScale(rect);
  ctx.setTransform(pixelRatio * scale, 0, 0, pixelRatio * scale,
    (width - 360 * pixelRatio * scale) / 2, (height - 286 * pixelRatio * scale) / 2);
  ctx.clearRect(-180, -140, 720, 566);
  ctx.fillStyle = '#cd825c';
  ctx.fillRect(-180, -140, 720, 566);
  ctx.strokeStyle = '#e5a278';
  ctx.lineWidth = 2;
  for (let y = 20; y < 286; y += 35) {
    ctx.beginPath();
    ctx.moveTo(-180, y);
    ctx.lineTo(540, y);
    ctx.stroke();
  }
  const pose = platePose(run);
  const shake = motion || paused || run.stage === 'aim' ? 0 : trauma ** 2 * 8;
  ctx.save();
  ctx.translate(pose.x + shake * Math.sin(now * 0.056), pose.y + shake * Math.sin(now * 0.073));
  ctx.beginPath();
  ctx.arc(0, 4, 121, 0, Math.PI * 2);
  ctx.fillStyle = '#9b563e';
  ctx.fill();
  for (const [radius, fill] of [[121, '#fff1cf'], [108, '#a7ad83'], [105, '#fff7e2']]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.rotate(pose.angle);
  const arriving = run.stage === 'serve' && !motion;
  const arrive = arriving ? ease(run.ticks / 24) : 1;
  ctx.scale(0.82 + arrive * 0.18, 0.82 + arrive * 0.18);
  ctx.globalAlpha = (0.48 + arrive * 0.52);
  const result = run.stage === 'reveal' ? run.results.at(-1) : null;
  const separation = result && !result.missed
    ? (motion ? 11 : 14 * ease(Math.max(0, run.ticks - 3) / 23)) : 0;
  for (const [index, planes] of run.portions.entries()) {
    ctx.save();
    for (const { normal } of planes) ctx.translate(normal[0] * separation, normal[1] * separation);
    const region = planes.reduce(clipPolygon, bounds);
    ctx.beginPath();
    polygon(region);
    ctx.clip();
    drawFood(dish);
    if (planes.length) {
      foodPath(dish);
      ctx.clip('evenodd');
      ctx.strokeStyle = result && !result.missed
        ? ['#a94334', dish.bonus ? '#a47a31' : '#427053', '#427053'][index] : '#783d2c';
      ctx.lineWidth = 4;
      for (const { normal: [nx, ny], offset } of planes) {
        ctx.beginPath();
        ctx.moveTo(nx * offset + ny * 240, ny * offset - nx * 240);
        ctx.lineTo(nx * offset - ny * 240, ny * offset + nx * 240);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  if (!motion && !paused && feedbackTime < 0.36) {
    const fade = 1 - feedbackTime / 0.36;
    ctx.globalAlpha = fade * 0.65;
    ctx.strokeStyle = feedbackKind === 'miss' ? '#ac3025' : '#ffed9c';
    ctx.beginPath();
    ctx.arc(0, 0, 111 + 8 * (1 - fade), 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.stroke();
    const count = feedbackKind === 'perfect' ? 16 : feedbackKind === 'cut' ? 8 : 0;
    ctx.fillStyle = '#fff1b5';
    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * 2 / count;
      const radius = 88 + (32 + i % 3 * 5) * ease(1 - fade);
      ctx.fillRect(Math.cos(angle) * radius, Math.sin(angle) * radius, 3, 3);
    }
  }
  ctx.restore();
  const endpoints = dragging?.moved ? [dragging.from, dragging.to]
    : keyboard ? keyboardLine(keyboard, pose) : null;
  if (endpoints && !paused) {
    const valid = previewSwipe(run, ...endpoints);
    ctx.beginPath();
    ctx.moveTo(...endpoints[0]);
    ctx.lineTo(...endpoints[1]);
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#403024';
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fffaf0';
    ctx.setLineDash(valid ? [] : [5, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineCap = 'butt';
  }
}

function point(event) {
  return boardPoint(canvas.getBoundingClientRect(), event.clientX, event.clientY);
}

function clearInput() {
  const id = dragging?.id;
  dragging = null;
  keyboard = null;
  if (id !== undefined && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
}

function setPaused(value) {
  paused = value;
  $('pause-panel').hidden = !paused;
  previousFrame = undefined;
  accumulator = 0;
}

function pause() {
  clearInput();
  if (!run || run.stage === 'done' || paused) return;
  resumeFocus = document.activeElement;
  setPaused(true);
  audio?.suspend().catch(() => {});
}

function resume() {
  if (document.hidden || !document.hasFocus()) return;
  setPaused(false);
  if (sound) audio?.resume().catch(() => {});
  (resumeFocus?.closest('#play') && resumeFocus !== $('resume') ? resumeFocus : canvas)
    .focus({ preventScroll: true });
}

window.addEventListener('blur', pause);
window.addEventListener('focus', () => {
  if (paused && !document.hidden) $('resume').focus({ preventScroll: true });
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
  else if (paused && document.hasFocus()) $('resume').focus({ preventScroll: true });
});
window.addEventListener('resize', () => {
  if (dragging) clearInput();
});
$('resume').onclick = resume;

function updateAim() {
  if (run.menu[run.index].bonus) {
    $('hint').textContent = run.portions.length === 2
      ? 'Split the bigger piece. You can start or finish at the seam.' : 'Swipe off about a third.';
  } else if (mode === 'training' && run.index === 1) {
    $('hint').textContent = 'Aim closer to the egg so the larger plain piece balances the topping.';
  } else {
    $('hint').textContent = 'Swipe across the whole snack. A solid line means the cut will count.';
  }
}

function tick() {
  const previous = run;
  run = step(run, Boolean(dragging || motion));
  if (run.stage === previous.stage) return;
  clearInput();
  if (run.stage === 'serve') announceServe();
  if (run.stage === 'aim') updateAim();
  if (run.stage === 'reveal') announceReveal(run.results.at(-1));
  if (run.stage === 'done') finish();
}

function frame(now) {
  const elapsed = Math.min(100, now - (previousFrame ?? now));
  previousFrame = now;
  feedbackTime += elapsed / 1000;
  trauma = Math.max(0, trauma - 1.8 * elapsed / 1000);
  if (run && run.stage !== 'done' && !document.hidden) {
    if (!paused) {
      accumulator += elapsed;
      while (accumulator >= STEP_MS && run.stage !== 'done') {
        accumulator -= STEP_MS;
        tick();
      }
    }
    if (run.stage !== 'done') {
      drawBoard(now);
      if (run.stage === 'aim' && !$('timer').hidden) {
        const remaining = run.menu[run.index].limit - run.aimTicks / 60;
        $('timer').value = remaining;
        $('timer').classList.toggle('urgent', remaining <= 3);
      }
      if (run.stage === 'reveal') {
        const result = run.results.at(-1);
        const t = motion ? 1 : ease(run.ticks / 52);
        const ids = result.shares.length === 2 ? ['share-mei', 'share-kor'] : ['share-mei', 'share-guest', 'share-kor'];
        if (!result.missed) result.shares.forEach((share, i) => {
          const origin = 100 / ids.length;
          const label = `${(origin + (share - origin) * t).toFixed(1)}%`;
          if ($(ids[i]).textContent !== label) $(ids[i]).textContent = label;
        });
        const pop = motion ? 1 : ease(run.ticks / 15) + 0.12 * Math.sin(Math.PI * Math.min(1, run.ticks / 24));
        $('pop').style.transform = `scale(${0.75 + 0.25 * pop})`;
      }
    }
  }
  requestAnimationFrame(frame);
}

canvas.addEventListener('pointerdown', event => {
  if (paused || run?.stage !== 'aim' || dragging || event.button !== 0) return;
  keyboard = null;
  try { canvas.setPointerCapture(event.pointerId); }
  catch { return; }
  const from = point(event);
  dragging = { id: event.pointerId, from, to: from, moved: false };
});

canvas.addEventListener('pointermove', event => {
  if (dragging?.id !== event.pointerId) return;
  dragging.to = point(event);
  dragging.moved = true;
});

canvas.addEventListener('pointerup', event => {
  if (dragging?.id !== event.pointerId) return;
  const { from } = dragging;
  clearInput();
  const to = point(event);
  if (Math.hypot(to[0] - from[0], to[1] - from[1]) < 8) return;
  commitCut(from, to);
});

function commitCut(from, to) {
  const previous = run;
  run = swipe(run, from, to);
  if (run.stage === 'reveal') {
    clearInput();
    announceReveal(run.results.at(-1));
  } else if (run.misses > previous.misses) {
    $('hint').textContent = 'Aiyoh, missed! Swipe all the way through. One retry.';
    feedback('miss');
  } else if (run.portions !== previous.portions) {
    updateAim();
    feedback('seam');
  }
}

canvas.addEventListener('keydown', event => {
  if (paused || run?.stage !== 'aim' || dragging || event.altKey || event.ctrlKey || event.metaKey) return;
  const actions = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' ', 'Escape'];
  if (!actions.includes(event.key)) return;
  event.preventDefault();
  if (event.key === 'Escape') {
    keyboard = null;
    return;
  }
  const alreadyAiming = Boolean(keyboard);
  keyboard ??= { angle: 0, offset: run.menu[run.index].bonus ? -25 : 0 };
  if (event.key === 'Enter' || event.key === ' ') {
    if (alreadyAiming && !event.repeat) commitCut(...keyboardLine(keyboard, platePose(run)));
    return;
  }
  if (event.key === 'ArrowUp') keyboard.angle -= Math.PI / 24;
  if (event.key === 'ArrowDown') keyboard.angle += Math.PI / 24;
  if (event.key === 'ArrowLeft') keyboard.offset = Math.max(-90, keyboard.offset - 2);
  if (event.key === 'ArrowRight') keyboard.offset = Math.min(90, keyboard.offset + 2);
});
canvas.addEventListener('blur', () => { keyboard = null; });

for (const eventName of ['pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(eventName, event => {
    if (dragging?.id === event.pointerId) clearInput();
  });
}

function refreshDaily() {
  const now = new Date();
  const today = dayKey(now);
  $('daily').textContent = `Daily Plate · ${dateLabel(today)} (local date)`;
  $('challenge').hidden = !historyDay || historyDay === today;
  if (historyDay) $('challenge').textContent = `Play linked plate · ${dateLabel(historyDay)}`;
  const best = progress.bestAverage === null ? '' :
    `Best ${progress.bestAverage.toFixed(2)} pp off · ${progress.bestPerfect}/5 Perfect · `;
  $('menu-best').textContent = `${best}Daily streak ${currentStreak(progress.daily, today)}`;
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  clearTimeout(midnightTimer);
  midnightTimer = setTimeout(refreshDaily, midnight - now);
}

function showHelp(visible) {
  $('tutorial').hidden = !visible;
  $('help').setAttribute('aria-expanded', visible);
}

function menu() {
  clearInput();
  run = null;
  session = null;
  shareText = null;
  setPaused(false);
  showHelp(!progress.seen);
  refreshDaily();
  const history = Object.keys(progress.daily).sort().reverse();
  $('history').hidden = !history.length;
  $('history-list').replaceChildren(...history.map(day => {
    const result = progress.daily[day];
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `${dateLabel(day)} · ${result.average.toFixed(1)} pp off · ${result.perfect}/5 Perfect · Bonus ${result.bonus}/100`;
    button.setAttribute('aria-label', `Replay daily. ${button.textContent}`);
    button.onclick = () => start('daily', day);
    item.append(button);
    return item;
  }));
  show('menu');
}

$('daily').onclick = () => start('daily', dayKey());
$('challenge').onclick = () => start('daily', historyDay);
$('practice').onclick = () => start('practice');
$('training').onclick = () => start('training');
$('restart').onclick = () => start(mode, session.day);
$('back').onclick = menu;
$('leave').onclick = menu;
$('help').onclick = () => showHelp($('tutorial').hidden);
window.addEventListener('focus', refreshDaily);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshDaily(); });
function setMotion(value) {
  motion = value;
  $('motion').setAttribute('aria-pressed', motion);
  document.documentElement.classList.toggle('reduce-motion', motion);
  if (run && run.stage !== 'done') updateModifier(run.menu[run.index]);
}
setMotion(motion);
$('motion').onclick = () => {
  setMotion(!motion);
  saveProgress(progress, undefined, { motion });
};
$('sound').setAttribute('aria-pressed', sound);
$('sound').onclick = () => {
  sound = !sound;
  $('sound').setAttribute('aria-pressed', sound);
  saveProgress(progress, undefined, { sound });
  if (!sound) audio?.suspend().catch(() => {});
};
$('share').onclick = async () => {
  const text = shareText;
  const receipt = session;
  if (!text) return;
  if (navigator.share) {
    try { await navigator.share({ text }); return; }
    catch (error) { if (error.name === 'AbortError' || session !== receipt) return; }
  }
  try {
    await navigator.clipboard.writeText(text);
    if (session === receipt) $('share-status').textContent = 'Copied!';
  } catch {
    if (session !== receipt) return;
    $('share-copy').value = text;
    $('share-copy').hidden = false;
    $('share-copy').focus();
    $('share-copy').select();
    $('share-status').textContent = 'Copy the selected result.';
  }
};
menu();
requestAnimationFrame(frame);

const build = document.querySelector('meta[name="half-half-lah-build"]')?.content ?? '';
if (/^\d+$/.test(build)) {
  try { navigator.serviceWorker?.register('./sw.js').catch(() => {}); }
  catch { /* Offline installation is optional. */ }
}
