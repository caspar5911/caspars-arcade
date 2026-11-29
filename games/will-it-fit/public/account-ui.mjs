import { exportBackup, importBackup, MAX_PROGRESS_BYTES } from './progress.mjs';
import { journeySummary, saveMessage } from './journey.mjs';

const $ = id => document.getElementById(id);

function download(text, name = 'will-it-fit-progress.json') {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function bagDescription(progress) {
  const bag = progress.active;
  if (!bag) return 'No unfinished bag';
  const count = Object.keys(bag.placements).length;
  return `${['daily', 'daily2', 'daily3'].includes(bag.mode) ? 'Daily bag ' + bag.date : 'Bag ' + (bag.index + 1)} · ${count} items packed · ${bag.moves} moves`;
}

export function createAccountUI({ sync, getProgress }) {
  let tab = 'login';
  let busy = false;
  let lastKey;
  let pendingRestore;
  const dialog = $('accountDialog');
  const body = $('accountBody');

  function notice(message, error = false) {
    $('accountStatus').textContent = message;
    $('accountStatus').dataset.error = String(error);
  }

  async function run(action, message) {
    if (busy) return;
    busy = true;
    notice(message);
    body.querySelectorAll('button,input').forEach(control => control.disabled = true);
    try {
      await action();
    } catch (error) {
      notice(error.message || 'That didn’t work. Your local progress is still here.', true);
    } finally {
      busy = false;
      body.querySelectorAll('button,input').forEach(control => control.disabled = false);
      updateStatus(sync.status());
    }
  }

  function key(state) {
    return `${state?.session?.username ?? ''}:${Boolean(state?.session?.expired)}:${state?.cloud === 'conflict'}`;
  }

  function updateStatus(state) {
    if (!dialog.open) return;
    const message = saveMessage(state);
    $('accountSummary').textContent = message.detail;
    if (lastKey !== key(state) && !busy) render();
    const label = $('accountSaveState');
    if (label) label.textContent = message.short;
  }

  function render() {
    const state = sync.status();
    const session = sync.currentSession();
    lastKey = key(state);
    pendingRestore = null;
    body.replaceChildren();
    notice('');
    $('accountTitle').textContent = session && !session.expired ? 'Your arcade account' : 'Your progress, kept safe.';
    $('accountSummary').textContent = saveMessage(state).detail;
    if (state.cloud === 'conflict' && state.conflict) {
      const section = document.createElement('section');
      section.className = 'account-conflict';
      section.innerHTML = `<h3>Which bag would you like to keep packing?</h3><p>Your best completed bags from both devices will be kept. Choose the unfinished bag to continue. A backup of the other bag stays available below.</p><button id="keepLocalBag" type="button" class="secondary"></button><button id="keepCloudBag" type="button" class="secondary"></button>`;
      body.append(section);
      $('keepLocalBag').textContent = 'This device · ' + bagDescription(state.conflict.local);
      $('keepCloudBag').textContent = 'Cloud save · ' + bagDescription(state.conflict.cloud);
      for (const [id, choice] of [['keepLocalBag', 'local'], ['keepCloudBag', 'cloud']]) {
        $(id).addEventListener('click', () => run(async () => {
          await sync.resolveConflict(choice);
          render();
          notice('Bag selected. Your other bag is available as a backup.');
        }, 'Keeping your chosen bag…'));
      }
    }
    if (!session || session.expired) renderLogin(session);
    else renderSignedIn(session);
    renderBackup();
  }

  function renderLogin(session) {
    const section = document.createElement('section');
    section.innerHTML = `<p class="account-note">One login for Caspar’s Arcade. Use your Hawker Rush username and password here. You can always play as a guest.</p>
      <div class="account-tabs" role="group" aria-label="Sign in or create an account"><button id="loginTab" type="button">Sign in</button><button id="signupTab" type="button">New account</button></div>
      <form id="fitAccountForm" class="account-fields">
        <label>Username<input id="fitUsername" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" minlength="3" maxlength="20" required></label>
        <label>Password<input id="fitPassword" name="password" type="password" minlength="6" maxlength="128" required></label>
        <label id="confirmLabel">Repeat password<input id="fitConfirm" type="password" autocomplete="new-password" minlength="6" maxlength="128"></label>
        <p class="account-note" id="signupHint">Choose 3–20 letters or numbers for your username. Dots, underscores and hyphens are allowed. Keep your password somewhere safe.</p>
        <button id="fitAccountSubmit" class="close-button" type="submit"></button>
      </form><p class="account-note">Your first account save on this device can include your guest progress. Best completed results are kept. To move different progress later, download and restore a backup.</p>`;
    body.append(section);
    const newAccount = tab === 'signup';
    $('loginTab').setAttribute('aria-pressed', String(!newAccount));
    $('signupTab').setAttribute('aria-pressed', String(newAccount));
    $('confirmLabel').hidden = !newAccount;
    $('fitConfirm').required = newAccount;
    $('signupHint').hidden = !newAccount;
    $('fitPassword').autocomplete = newAccount ? 'new-password' : 'current-password';
    $('fitAccountSubmit').textContent = newAccount ? 'Create my arcade account' : 'Sign in & sync';
    if (session) $('fitUsername').value = session.username;
    $('loginTab').addEventListener('click', () => { tab = 'login'; render(); });
    $('signupTab').addEventListener('click', () => { tab = 'signup'; render(); });
    $('fitAccountForm').addEventListener('submit', event => {
      event.preventDefault();
      if (newAccount && $('fitPassword').value !== $('fitConfirm').value) {
        notice('Those passwords don’t match. Please check them.', true);
        $('fitConfirm').focus();
        return;
      }
      const username = $('fitUsername').value.trim();
      const password = $('fitPassword').value;
      run(async () => {
        if (newAccount) await sync.signup(username, password);
        else await sync.login(username, password);
        render();
        notice(sync.status().cloud === 'conflict' ? 'Choose an unfinished bag above to finish syncing.' : 'Signed in. Your progress is ready.');
      }, newAccount ? 'Creating your account…' : 'Signing in…');
    });
    if (session) {
      const out = document.createElement('button');
      out.type = 'button';
      out.className = 'text-button';
      out.textContent = 'Return to my guest progress';
      out.addEventListener('click', () => run(async () => { await sync.logout(); render(); notice('Your guest progress is back. The account’s local copy is kept for your next sign-in.'); }, 'Returning to guest…'));
      body.append(out);
    }
  }

  function renderSignedIn(session) {
    const section = document.createElement('section');
    section.innerHTML = `<div class="account-identity"><span class="account-avatar" aria-hidden="true">✦</span><div><small>CASPAR’S ARCADE</small><strong id="signedInName"></strong><span id="accountSaveState"></span></div></div>
      <div class="account-actions"><button id="retrySync" type="button" class="secondary">Sync now</button><button id="fitSignOut" type="button" class="secondary">Sign out</button></div>
      <p class="account-note">Your login works in Hawker Rush too. Each game keeps its own progress. Signing out brings back the guest progress on this device.</p>
      <details class="account-details"><summary>Change password</summary><form id="fitPasswordForm" class="account-fields">
        <label>Current password<input id="oldPassword" type="password" autocomplete="current-password" maxlength="128" required></label>
        <label>New password<input id="newPassword" type="password" autocomplete="new-password" minlength="6" maxlength="128" required></label>
        <label>Repeat new password<input id="repeatPassword" type="password" autocomplete="new-password" minlength="6" maxlength="128" required></label>
        <p class="account-note">This changes your password for both games and signs out your other devices.</p><button type="submit" class="secondary">Update password</button></form></details>
      <details class="account-details account-danger"><summary>Delete arcade account</summary><p>This permanently deletes your account and the cloud saves for both Will It Fit and Hawker Rush. Your guest progress stays on this device. Download a backup first if you want to keep this game’s account progress.</p>
        <form id="fitDeleteForm" class="account-fields"><label>Password<input id="deletePassword" type="password" autocomplete="current-password" maxlength="128" required></label>
        <label class="account-check"><input id="deleteConfirm" type="checkbox" required>I understand that this deletes my account and both games’ cloud saves.</label><button type="submit" class="secondary">Permanently delete account</button></form></details>`;
    body.append(section);
    $('signedInName').textContent = session.username;
    $('accountSaveState').textContent = saveMessage(sync.status()).short;
    $('retrySync').addEventListener('click', () => run(async () => { await sync.retry(); notice(saveMessage(sync.status()).detail); }, 'Checking your account save…'));
    $('fitSignOut').addEventListener('click', () => run(async () => { await sync.logout(); render(); notice('Signed out. Your guest progress is back, and the account’s local copy is kept.'); }, 'Signing out…'));
    $('fitPasswordForm').addEventListener('submit', event => {
      event.preventDefault();
      if ($('newPassword').value !== $('repeatPassword').value) return notice('Those new passwords don’t match.', true);
      const old = $('oldPassword').value;
      const next = $('newPassword').value;
      run(async () => { await sync.changePassword(old, next); render(); notice('Password updated for your arcade account.'); }, 'Updating password…');
    });
    $('fitDeleteForm').addEventListener('submit', event => {
      event.preventDefault();
      if (!$('deleteConfirm').checked) return;
      const password = $('deletePassword').value;
      run(async () => { await sync.deleteAccount(password); render(); notice('Arcade account deleted. You’re playing with your guest progress.'); }, 'Deleting the account…');
    });
  }

  function renderBackup() {
    const section = document.createElement('section');
    section.className = 'backup-section';
    section.id = 'backupSection';
    section.innerHTML = `<h3>A little extra safekeeping.</h3><p class="account-note">Download a private copy of your progress, then restore it on any device. The file contains your game progress and settings, with no login or password.</p>
      <button id="downloadBackup" type="button" class="secondary">Download progress backup</button>
      <button id="downloadAlternate" type="button" class="text-button">Download previous bag backup</button>
      <label class="backup-picker">Restore from a backup<input id="restoreBackupFile" type="file" accept="application/json,.json"></label>
      <div id="restorePreview" class="restore-preview" hidden><strong>Ready to restore</strong><p id="restoreDescription"></p><p class="account-note">Your best completed bags are kept. The backup’s unfinished bag becomes your current bag. A copy of your current progress will be saved as the previous backup.</p><button id="confirmRestore" type="button" class="secondary">Restore this progress</button><button id="cancelRestore" type="button" class="text-button">Cancel</button></div>`;
    body.append(section);
    $('downloadBackup').addEventListener('click', () => {
      download(exportBackup(getProgress()));
      notice('Backup download started. Keep the file somewhere you can find it.');
    });
    $('downloadAlternate').hidden = !sync.alternateBackup();
    $('downloadAlternate').addEventListener('click', () => {
      const backup = sync.alternateBackup();
      if (backup) download(backup, 'will-it-fit-previous-progress.json');
    });
    $('restoreBackupFile').addEventListener('change', async event => {
      const file = event.target.files?.[0];
      pendingRestore = null;
      $('restorePreview').hidden = true;
      if (!file) return;
      if (file.size > MAX_PROGRESS_BYTES + 4096) return notice('That backup is too large. Choose a Will It Fit progress backup.', true);
      const scope = sync.currentScope();
      try {
        const parsed = importBackup(await file.text());
        if (scope !== sync.currentScope()) return;
        pendingRestore = { ...parsed, scope };
        const summary = journeySummary(parsed.progress);
        $('restoreDescription').textContent = `${summary.count} bags completed · ${summary.stars} stars · ${bagDescription(parsed.progress)}. Downloaded ${new Date(parsed.savedAt).toLocaleDateString('en-SG')}.`;
        $('restorePreview').hidden = false;
        notice('Check this backup, then choose Restore this progress to apply it.');
      } catch (error) { notice(error.message || 'This isn’t a valid progress backup.', true); }
    });
    $('confirmRestore').addEventListener('click', () => run(async () => {
      const restore = pendingRestore;
      if (!restore || restore.scope !== sync.currentScope()) return;
      const result = await sync.restore(restore.progress, restore.scope);
      if (!result) throw new Error('Your account changed. Choose the backup again.');
      render();
      notice('Progress restored. Your best completed bags have been kept.');
    }, 'Restoring your progress…'));
    $('cancelRestore').addEventListener('click', () => { pendingRestore = null; $('restorePreview').hidden = true; $('restoreBackupFile').value = ''; notice(''); });
  }

  $('accountClose').addEventListener('click', () => dialog.close());
  return {
    updateStatus,
    open(section) {
      render();
      if (!dialog.open) dialog.showModal();
      if (section === 'backup') $('backupSection').scrollIntoView({ block: 'start' });
    },
  };
}
