// 📲 "Install as an app": Android and desktop Chrome/Edge offer an install prompt for this page (it has a web app
// manifest and works offline); this button shows it. iPhone Safari has no prompt, so there the button explains
// Share → Add to Home Screen. Hidden once the game runs as an installed app.
const button = globalThis.document?.getElementById?.('install');
const note = globalThis.document?.getElementById?.('installNote');
if (button && note && typeof matchMedia === 'function') {
  const installed = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches ||
    navigator.standalone === true;
  const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let prompt = null;
  if (!installed) {
    addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      prompt = event;
      button.hidden = false;
    });
    addEventListener('appinstalled', () => {
      button.hidden = true;
      note.textContent = 'Installed! Open Shoo! from your home screen.';
    });
    if (iPhone) button.hidden = false;
    button.addEventListener('click', async () => {
      if (prompt) {
        prompt.prompt();
        const { outcome } = await prompt.userChoice.catch(() => ({}));
        if (outcome === 'accepted') button.hidden = true;
        prompt = null;
      } else if (iPhone) {
        note.textContent = 'In Safari, tap Share (the square with an arrow), then "Add to Home Screen".';
      }
    });
  }
}
