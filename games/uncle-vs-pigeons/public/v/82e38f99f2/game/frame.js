// The game is played sideways. On a phone held upright (perhaps with its rotation locked) the whole page is turned a quarter, so the
// player turns the phone. Everything asks here how big the page is and where a finger is on it.
// Upright stay only the first menu and the party screens, until a round has been played, and the form with the keyboard always.
const root = document.documentElement, body = document.body, touch = matchMedia('(pointer:coarse)'); let turned = false, w = innerWidth, h = innerHeight, played = false;
export const width = () => w, height = () => h, isTurned = () => turned;
/** Where a pointer event is on the page as the player sees it. */
export const at = e => turned ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
export const shouldTurn = (across, down, finger, screen, had, typing) => finger && down > across && !typing && (screen === 'play' || had);
export function fit() {
  const screen = body.dataset.screen, entry = document.getElementById('entry'); if (screen === 'play') played = true;
  const typing = screen === 'party' && !entry.hidden, t = shouldTurn(innerWidth, innerHeight, touch.matches, screen, played, typing), a = t ? innerHeight : innerWidth, b = t ? innerWidth : innerHeight; if (t === turned && a === w && b === h && body.style.width) return;
  turned = t; w = a; h = b; root.classList.toggle('turned', t); Object.assign(body.style, { width: w + 'px', height: h + 'px', transform: t ? `translateX(${h}px) rotate(90deg)` : '' }); dispatchEvent(new Event('fit'));
}
addEventListener('resize', fit); new MutationObserver(fit).observe(body, { attributes: true, attributeFilter: ['data-screen'] }); new MutationObserver(fit).observe(document.getElementById('entry'), { attributes: true, attributeFilter: ['hidden'] }); fit();

// ---- full screen, where the browser has it (an iPhone does it only for a game opened from the Home Screen)
const open = root.requestFullscreen ?? root.webkitRequestFullscreen, close = document.exitFullscreen ?? document.webkitExitFullscreen, on = () => document.fullscreenElement ?? document.webkitFullscreenElement;
export const canFill = !!open && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled) !== false;
export const filled = () => !!on();
/** Must come from a tap. Then the phone may also turn the picture itself. */
export async function fill() { if (!canFill || on()) return; try { await open.call(root, { navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { /* refused: it goes on as it is */ } }
export const unfill = () => { if (on()) Promise.resolve(close.call(document)).catch(() => {}); };
