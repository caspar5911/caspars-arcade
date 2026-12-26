// The game is played sideways. On a phone held upright (perhaps with its rotation locked) the whole page is turned a quarter, so the
// player turns the phone. Everything asks here how big the page is and where a finger is on it. Only `play` turns: choosing a hamster
// needs the keyboard for the name, and that always comes up the way the phone thinks it is held.
let turned = false, w = 844, h = 390;
export const width = () => w, height = () => h, isTurned = () => turned;
export const shouldTurn = (across, down, finger, screen) => finger && down > across && screen === 'play';
/** Where a point of the glass is on the page as the player sees it. */
export const place = (x, y, turn, across) => turn ? { x: y, y: across - x } : { x, y };
export const at = e => place(e.clientX, e.clientY, turned, innerWidth);

/** Fits the page to the window; sends 'fit' on window when its size has changed. */
export function fit() {
  const body = document.body, t = shouldTurn(innerWidth, innerHeight, matchMedia('(pointer:coarse)').matches, body.dataset.screen), a = t ? innerHeight : innerWidth, b = t ? innerWidth : innerHeight;
  if (t === turned && a === w && b === h && body.style.width) return;
  turned = t; w = a; h = b; document.documentElement.classList.toggle('turned', t);
  Object.assign(body.style, { width: w + 'px', height: h + 'px', transform: t ? `translateX(${h}px) rotate(90deg)` : '' }); dispatchEvent(new Event('fit'));
}
export function startFrame() {
  addEventListener('resize', fit); new MutationObserver(fit).observe(document.body, { attributes: true, attributeFilter: ['data-screen'] }); fit();
}

// ---- full screen, where the browser has it (an iPhone does it only for a game opened from the Home Screen)
const root = () => document.documentElement, opener = () => root().requestFullscreen ?? root().webkitRequestFullscreen, on = () => document.fullscreenElement ?? document.webkitFullscreenElement;
export const canFill = () => !!opener() && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled) !== false;
export const filled = () => !!on();
/** Must come from a tap. Then the phone may also turn the picture itself. */
export async function fill() { if (!canFill() || on()) return; try { await opener().call(root(), { navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { /* refused: it goes on as it is */ } }
export const unfill = () => { if (on()) Promise.resolve((document.exitFullscreen ?? document.webkitExitFullscreen).call(document)).catch(() => {}); };
