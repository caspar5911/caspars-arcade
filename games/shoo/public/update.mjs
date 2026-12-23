// 🔄 "A new version is ready": a phone can keep an old copy of the game open for days. Now and then (and whenever
// the game comes back on screen) this asks the site which release is live; if it is newer than this page, a small
// banner offers a refresh. It never interrupts a flight: it waits until the result or start card is showing.
const CHECK_EVERY = 10 * 60 * 1000;
const FIRST_CHECK = 60 * 1000;

const build = Number(globalThis.document?.querySelector?.('meta[name="shoo-build"]')?.content);
if (Number.isInteger(build) && build > 0 && typeof fetch === 'function') {
  let banner = null;
  let offered = false;
  let checking = false;
  let lastCheck = 0;
  let timer = 0;

  const page = () => new URL('./', location.href).href;

  async function check() {
    if (offered || checking) return;
    checking = true;
    lastCheck = Date.now();
    try {
      const response = await fetch(page(), { cache: 'no-store' });
      const live = Number((await response.text()).match(/name="shoo-build" content="(\d+)"/)?.[1]);
      if (Number.isInteger(live) && live > build) offer();
    } catch { /* Offline: try again later. */ }
    finally {
      checking = false;
      if (!offered) schedule(CHECK_EVERY);
    }
  }

  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(check, ms);
  }

  function offer() {
    offered = true;
    const overlay = document.getElementById('overlay');
    if (overlay?.hidden) { // (mid-flight: wait for the card)
      const watch = new MutationObserver(() => {
        if (!overlay.hidden) { watch.disconnect(); show(); }
      });
      watch.observe(overlay, { attributes: true, attributeFilter: ['hidden'] });
      return;
    }
    show();
  }

  function show() {
    if (banner) return;
    banner = document.createElement('div');
    banner.setAttribute('role', 'status');
    banner.style.cssText = 'position:fixed;z-index:20;left:50%;bottom:max(calc(var(--tabs,0px) + 14px),env(safe-area-inset-bottom));' +
      'transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:6px 4px 6px 14px;' +
      'border:2px solid var(--ink,#2b2730);border-radius:14px;background:var(--paper,#fff7e6);' +
      'color:var(--ink,#2b2730);box-shadow:0 4px var(--ink,#2b2730);font:700 .95rem/1.2 system-ui,sans-serif;' +
      'white-space:nowrap;max-width:calc(100vw - 24px)';
    const text = document.createElement('span');
    text.textContent = 'New version ready';
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Refresh';
    button.style.cssText = 'min-height:40px;padding:0 14px;border:2px solid var(--ink,#2b2730);border-radius:10px;' +
      'background:#f8bb56;color:inherit;font:inherit;font-weight:850;cursor:pointer';
    button.addEventListener('click', () => location.reload());
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Not now');
    close.style.cssText = 'min-width:40px;min-height:40px;border:0;background:none;color:inherit;' +
      'font:850 1.4rem/1 system-ui,sans-serif;cursor:pointer';
    close.addEventListener('click', () => banner.remove()); // (stays gone until the page is opened again)
    banner.append(text, button, close);
    document.body.append(banner);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - lastCheck > 30 * 1000) check();
  });
  schedule(FIRST_CHECK);
}
