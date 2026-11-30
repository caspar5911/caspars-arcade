// 🖥️ Hawker Rush on a computer: the game in its own window (Electron). It opens the published game, so it is always
// the newest version, with accounts, parties and leaderboards as on a phone; the game keeps a copy for offline play.
// (A Steam build will carry the game's files inside instead.)
const { app, BrowserWindow, shell, session } = require('electron');
const path = require('node:path');

// (HAWKER_RUSH_URL: another copy of the game, for testing)
const GAME = process.env.HAWKER_RUSH_URL || 'https://caspar5911.github.io/caspars-arcade/games/hawker-rush/';
const HOME = new URL(GAME);

function open() {
  const win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 900, minHeight: 600,
    title: 'Hawker Rush', backgroundColor: '#fff3e4', autoHideMenuBar: true, show: false, icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  win.once('ready-to-show', () => win.show());
  // F11: full screen (and Esc leaves it, as in a browser)
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); event.preventDefault(); }
    if (input.key === 'F5' || (input.control && input.key.toLowerCase() === 'r')) { win.webContents.reload(); event.preventDefault(); }
  });
  // anything outside the game opens in the computer's own browser
  const inside = url => { try { const u = new URL(url); return u.origin === HOME.origin && u.pathname.startsWith(HOME.pathname); } catch { return false; } };
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (event, url) => { if (!inside(url)) { event.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  // no internet and nothing kept yet: say so, and try again in a moment
  win.webContents.on('did-fail-load', (_e, code, _desc, url, isMain) => {
    if (!isMain || code === -3) return;
    win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(
      '<body style="font:18px system-ui;background:#fff3e4;color:#5a3a28;display:grid;place-items:center;height:100vh;margin:0;text-align:center">' +
      '<div><h1>🍜 Hawker Rush</h1><p>Can’t reach the game. Connect to the internet once (after that it also opens offline).</p>' +
      '<p>Trying again…</p></div><script>setTimeout(()=>location.href=' + JSON.stringify(GAME) + ',5000)</script></body>'));
  });
  win.loadURL(GAME);
}

app.whenReady().then(() => {
  // the camera only for pairing a local party; nothing else asked for
  session.defaultSession.setPermissionRequestHandler((_wc, permission, done) => done(['media', 'fullscreen', 'clipboard-sanitized-write'].includes(permission)));
  open();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) open(); });
});
app.on('window-all-closed', () => app.quit());
