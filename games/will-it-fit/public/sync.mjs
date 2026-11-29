import {
  exportBackup, importBackup, MAX_PROGRESS_BYTES, mergeProgress, normalizeActive, normalizeProgress,
  parseBoundedJson, parseProgress, sameActive,
} from './progress.mjs';

const GUEST_KEY = 'will-it-fit-v1';
const IDENTITY_KEY = 'caspars-arcade-account';
const GUEST_IMPORTED_KEY = GUEST_KEY + ':imported';
const ACCOUNT_PREFIX = GUEST_KEY + ':account:';
const ACCOUNT = '/ai/arcade/account/';
const PROGRESS = '/ai/arcade/will-it-fit/progress';

const usernameKey = value => typeof value === 'string' && /^[a-z0-9][a-z0-9_.-]{2,19}$/i.test(value.trim())
  ? value.trim().toLowerCase() : null;
const validToken = token => typeof token === 'string' && /^hr_[A-Za-z0-9_-]{1,97}$/.test(token);
const validRev = rev => Number.isSafeInteger(rev) && rev >= 0;
const blankProgress = JSON.stringify(normalizeProgress());
const copy = value => structuredClone(value);

class ArcadeError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.status = status;
  }
}

function createArcadeClient(fetchRequest) {
  let connection;

  async function discover() {
    try {
      const response = await fetchRequest('../../arcade-config.json', {
        cache: 'no-store', signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) return null;
      const { server } = await response.json();
      const url = new URL(server);
      if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return null;
      return url.origin + url.pathname.replace(/\/$/, '');
    } catch {
      return null;
    }
  }

  return async function request(path, body = {}, token, signal) {
    const pending = connection ??= discover();
    const server = await pending;
    if (!server && connection === pending) connection = null;
    const unavailable = 'Can’t reach the arcade server right now. Try again in a moment.';
    if (!server || signal?.aborted) throw new ArcadeError(unavailable);
    let response;
    try {
      const timeout = AbortSignal.timeout(10000);
      response = await fetchRequest(server + path, {
        method: 'POST',
        cache: 'no-store',
        credentials: 'omit',
        redirect: 'error',
        headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) },
        body: JSON.stringify(body),
        signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
      });
    } catch {
      throw new ArcadeError(unavailable);
    }
    let result;
    try {
      result = await response.json();
    } catch {
      if (response.ok) throw new ArcadeError('The arcade server returned unreadable data.');
    }
    if (!response.ok) {
      const detail = response.status < 500 && typeof result?.detail === 'string' && result.detail.length <= 180
        ? result.detail : 'The arcade server couldn’t finish that request. Please try again.';
      throw new ArcadeError(detail, response.status);
    }
    return result;
  };
}

function readIdentity(getStorage) {
  try {
    const value = parseBoundedJson(getStorage().getItem(IDENTITY_KEY), 512);
    if (!usernameKey(value?.username)) return null;
    if (validToken(value.token)) return { username: value.username.trim(), token: value.token };
    if (value.expired === true) return { username: value.username.trim(), token: null };
  } catch { /* No usable signed-in identity in this browser. */ }
  return null;
}

function decodeSnapshot(raw, account) {
  if (!account) return { progress: parseProgress(raw, { legacy: true }), rev: null, dirty: false, baseActive: null };
  const value = parseBoundedJson(raw, MAX_PROGRESS_BYTES + 2048);
  const { version, progress, rev, dirty, baseActive } = value;
  if (version !== 1 || (rev !== null && !validRev(rev)) || typeof dirty !== 'boolean' ||
      (baseActive !== null && !normalizeActive(baseActive))) throw new Error('Invalid account save.');
  return { progress: parseProgress(JSON.stringify(progress)), rev, dirty, baseActive: normalizeActive(baseActive) };
}

function loadSnapshot(getStorage, key, account) {
  let raw;
  let previous;
  try {
    const disk = getStorage();
    raw = disk.getItem(key);
    previous = disk.getItem(key + ':previous');
  } catch {
    return { local: 'blocked' };
  }
  if (raw !== null) {
    try {
      const saved = decodeSnapshot(raw, account);
      return { ...saved, local: 'saved', durableRaw: raw, durableData: JSON.stringify(saved.progress) };
    } catch { /* Try the last valid snapshot. */ }
  }
  if (previous !== null) {
    try {
      const saved = decodeSnapshot(previous, account);
      return { ...saved, local: 'recovered', dirty: account, durableData: JSON.stringify(saved.progress) };
    } catch { /* The older snapshot is damaged too. */ }
  }
  if (raw === null && previous === null) return { local: 'empty' };
  try {
    const value = parseBoundedJson(raw, MAX_PROGRESS_BYTES + (account ? 2048 : 0));
    return {
      local: 'corrupt',
      progress: normalizeProgress(account ? value?.progress : value),
      dirty: account,
    };
  } catch {
    return { local: 'corrupt' };
  }
}

function makeScope(getStorage, identity, earlier, verifyIdentity) {
  const key = identity ? ACCOUNT_PREFIX + usernameKey(identity.username) : GUEST_KEY;
  const saved = earlier ?? loadSnapshot(getStorage, key, Boolean(identity));
  const progress = saved.progress ?? normalizeProgress();
  return {
    ...saved,
    key, identity, scope: Object.freeze({}), controller: new AbortController(),
    progress,
    data: JSON.stringify(progress),
    dirty: saved.dirty === true,
    rev: saved.rev ?? null,
    baseActive: saved.baseActive ?? null,
    loaded: false, verifyIdentity,
    cloud: identity ? identity.token ? 'loading' : 'expired' : 'guest',
    flight: null, timer: null, nextWriteAt: 0, conflict: null, alternate: saved.alternate ?? null,
  };
}

/** The controller owns account-scoped snapshots. Scope tokens reject delayed writes from old views. */
export function createProgressSync({
  storage = () => globalThis.localStorage,
  fetch: fetchRequest = (...args) => globalThis.fetch(...args),
  online = () => globalThis.navigator?.onLine !== false,
  onProgress = () => {},
  onStatus = () => {},
  writeDelay = 2500,
} = {}) {
  const getStorage = typeof storage === 'function' ? storage : () => storage;
  const request = createArcadeClient(fetchRequest);
  const seen = new Map();
  let current = makeScope(getStorage, readIdentity(getStorage), null, true);
  let started = false;
  let authAttempt = 0;
  let importedGuest = false;
  try {
    importedGuest = getStorage().getItem(GUEST_IMPORTED_KEY) === 'yes';
  } catch { /* A guest copy can still stay in memory. */ }

  const read = () => copy(current.progress);
  const currentScope = () => current.scope;
  const currentSession = () => current.identity
    ? { username: current.identity.username, expired: !current.identity.token } : null;
  const status = () => ({
    local: current.local,
    cloud: current.cloud,
    session: currentSession(),
    conflict: current.conflict ? copy(current.conflict.options) : null,
  });

  function cloudState(scope, value) {
    if (scope === current && scope.cloud !== value) {
      scope.cloud = value;
      onStatus(status());
    }
  }

  function rememberIdentity(identity) {
    try {
      if (identity) {
        const { username, token } = identity;
        getStorage().setItem(IDENTITY_KEY, JSON.stringify(token ? { username, token } : { username, expired: true }));
      } else {
        getStorage().removeItem(IDENTITY_KEY);
      }
    } catch { /* Progress and the identity can remain usable for this visit. */ }
  }

  function persist(scope) {
    const serialized = scope.identity
      ? JSON.stringify({ version: 1, progress: scope.progress, rev: scope.rev, dirty: scope.dirty, baseActive: scope.baseActive })
      : scope.data;
    try {
      const disk = getStorage();
      if (scope.durableRaw && scope.durableData !== scope.data) disk.setItem(scope.key + ':previous', scope.durableRaw);
      if (serialized !== scope.durableRaw) disk.setItem(scope.key, serialized);
      scope.durableRaw = serialized;
      scope.durableData = scope.data;
      scope.local = 'saved';
    } catch {
      scope.local = 'blocked';
    }
  }

  function setProgress(scope, value) {
    scope.progress = value;
    scope.data = JSON.stringify(value);
  }

  function updatePage(scope) {
    if (current !== scope) return;
    onProgress(read(), scope.scope);
    onStatus(status());
  }

  function ready(scope) {
    return scope === current && started && Boolean(scope.identity?.token) && !scope.conflict;
  }

  function stopTimer(scope) {
    if (scope.timer === null) return;
    clearTimeout(scope.timer);
    scope.timer = null;
  }

  function queue(scope, delay = writeDelay) {
    if (!ready(scope)) return;
    if (!online()) {
      cloudState(scope, 'offline');
      return;
    }
    if (scope.timer !== null) return;
    scope.timer = setTimeout(() => {
      scope.timer = null;
      run(scope);
    }, Math.max(delay, scope.nextWriteAt - Date.now()));
  }

  function write(value, scopeToken = current.scope) {
    const scope = current;
    if (scopeToken !== scope.scope) return false;
    const progress = normalizeProgress(value);
    if (JSON.stringify(progress) === scope.data) return true;
    setProgress(scope, progress);
    if (scope.identity) scope.dirty = true;
    if (scope.identity && scope.cloud === 'synced') scope.cloud = online() ? 'saving' : 'offline';
    if (scope.conflict) scope.conflict.options.local = progress;
    persist(scope);
    onStatus(status());
    if (!scope.flight) queue(scope);
    return true;
  }

  function expire(scope) {
    if (scope !== current || !scope.identity?.token) return;
    scope.identity = { username: scope.identity.username, token: null };
    rememberIdentity(scope.identity);
    cloudState(scope, 'expired');
  }

  function applyCloud(scope, result) {
    if (!validRev(result?.rev) || !(result.data === null || typeof result.data === 'string')) throw new ArcadeError('Invalid cloud save.');
    const remote = result.data === null ? normalizeProgress() : parseProgress(result.data);
    const prefer = scope.dirty ? 'local' : 'cloud';
    let activeChoice;
    if (!scope.dirty) activeChoice = 'cloud';
    else if (scope.rev !== null) {
      // A dirty bag can be an intentional reset or the only edit since the last common revision.
      if (result.rev === scope.rev || sameActive(remote.active, scope.baseActive)) activeChoice = 'local';
      else if (sameActive(scope.progress.active, scope.baseActive)) activeChoice = 'cloud';
    }
    const merged = mergeProgress(scope.progress, remote, { activeChoice, prefer });
    const before = scope.data;
    const shouldKeepCache = result.data !== null || scope.dirty || scope.local === 'saved' || scope.local === 'recovered';
    setProgress(scope, merged.progress);
    scope.loaded = true;
    scope.dirty = scope.data !== JSON.stringify(remote);
    if (merged.conflict) {
      scope.conflict = { options: { local: scope.progress, cloud: remote }, remote, rev: result.rev };
      scope.cloud = 'conflict';
    } else {
      scope.rev = result.rev;
      scope.baseActive = remote.active;
    }
    if (shouldKeepCache) persist(scope);
    if (before !== scope.data) updatePage(scope);
    else onStatus(status());
  }

  async function pump(scope) {
    const token = scope.identity.token;
    const signal = scope.controller.signal;
    let staleWrites = 0;
    while (ready(scope) && scope.identity.token === token) {
      if (!online()) {
        cloudState(scope, 'offline');
        return;
      }
      try {
        if (scope.verifyIdentity) {
          const identity = await request(ACCOUNT + 'me', {}, token, signal);
          if (scope !== current) return;
          if (usernameKey(identity?.username) !== usernameKey(scope.identity.username)) {
            expire(scope);
            return;
          }
          scope.verifyIdentity = false;
        }
        if (!scope.loaded) {
          cloudState(scope, 'loading');
          const remote = await request(PROGRESS, {}, token, signal);
          if (scope !== current || scope.identity.token !== token) return;
          applyCloud(scope, remote);
          if (!ready(scope) || scope.identity.token !== token) return;
        }
        if (!scope.dirty) {
          cloudState(scope, 'synced');
          return;
        }
        cloudState(scope, 'saving');
        if (scope.nextWriteAt > Date.now()) {
          queue(scope, 0);
          return;
        }
        const { data, progress, rev } = scope;
        scope.nextWriteAt = Date.now() + writeDelay;
        const saved = await request(PROGRESS + '/save', { data, rev }, token, signal);
        if (scope !== current || scope.identity.token !== token) return;
        if (!validRev(saved?.rev) || saved.rev <= rev) throw new ArcadeError('Invalid cloud save revision.');
        scope.rev = saved.rev;
        scope.baseActive = progress.active;
        scope.dirty = scope.data !== data;
        persist(scope);
        onStatus(status());
      } catch (error) {
        if (scope !== current || scope.identity.token !== token) return;
        if (error.status === 409 && scope.loaded && ++staleWrites <= 2) {
          scope.loaded = false;
          continue;
        }
        if (error.status === 401) expire(scope);
        else cloudState(scope, online() ? 'error' : 'offline');
        if (error.status === 409) scope.loaded = false;
        return;
      }
    }
  }

  function run(scope) {
    if (!ready(scope)) return Promise.resolve(status());
    if (scope.flight) return scope.flight;
    stopTimer(scope);
    scope.flight = Promise.resolve().then(() => {
      if (ready(scope)) return pump(scope);
    }).finally(() => {
      scope.flight = null;
      if (scope.dirty && scope.cloud === 'synced') queue(scope);
    }).then(status);
    return scope.flight;
  }

  function start() {
    started = true;
    if (!current.flight && !current.dirty) current.loaded = false;
    return run(current);
  }

  function switchScope(identity) {
    const previous = current;
    stopTimer(previous);
    previous.controller.abort();
    seen.set(previous.key, previous);
    const key = identity ? ACCOUNT_PREFIX + usernameKey(identity.username) : GUEST_KEY;
    // A fresh session always reads the server before it can send this account's cache.
    const earlier = seen.get(key);
    const next = makeScope(getStorage, identity, earlier, false);
    current = next;
    rememberIdentity(identity);
    return next;
  }

  async function authenticate(action, username, password) {
    const attempt = ++authAttempt;
    let identity;
    try {
      identity = await request(ACCOUNT + action, { username, password });
    } catch (error) {
      if (attempt !== authAttempt) return null;
      throw error;
    }
    if (attempt !== authAttempt) return null;
    const name = usernameKey(username);
    if (!name || usernameKey(identity?.username) !== name || !validToken(identity.token)) {
      throw new ArcadeError('The arcade server returned an invalid sign-in.');
    }
    const fromGuest = current.identity === null ? current.progress : null;
    const account = switchScope({ username: identity.username.trim(), token: identity.token });
    if (fromGuest && !importedGuest && account.local === 'empty' && JSON.stringify(fromGuest) !== blankProgress) {
      setProgress(account, fromGuest);
      account.dirty = true;
      persist(account);
      importedGuest = true;
      try {
        getStorage().setItem(GUEST_IMPORTED_KEY, 'yes');
      } catch { /* This browser is keeping the import marker for the current visit. */ }
    }
    updatePage(account);
    started = true;
    await run(account);
    return current === account ? currentSession() : null;
  }

  async function logout() {
    ++authAttempt;
    if (!current.identity) return true;
    const token = current.identity.token;
    updatePage(switchScope(null));
    if (token && online()) {
      try {
        await request(ACCOUNT + 'logout', {}, token);
      } catch { /* Signing out of this browser does not depend on connectivity. */ }
    }
    return true;
  }

  async function editAccount(path, body) {
    const scope = current;
    const token = scope.identity?.token;
    if (!token) throw new ArcadeError('Sign in again to manage your arcade account.', 401);
    let result;
    try {
      result = await request(ACCOUNT + path, body, token);
    } catch (error) {
      if (scope !== current) return false;
      if (error.status === 401 && /log in again/i.test(error.message)) expire(scope);
      throw error;
    }
    if (scope !== current) return false;
    if (result?.ok !== true) throw new ArcadeError('The arcade server returned an unreadable response.');
    if (path === 'delete') {
      ++authAttempt;
      const guest = switchScope(null);
      seen.delete(scope.key);
      try {
        const disk = getStorage();
        for (const suffix of ['', ':previous', ':alternate']) disk.removeItem(scope.key + suffix);
      } catch { /* The server has removed the account and its cloud saves. */ }
      updatePage(guest);
    }
    return true;
  }

  function saveAlternate(scope, progress) {
    const backup = exportBackup(progress);
    scope.alternate = backup;
    let backupSaved = false;
    try {
      getStorage().setItem(scope.key + ':alternate', backup);
      backupSaved = true;
    } catch { /* The backup can still be downloaded this visit. */ }
    return { backup, backupSaved };
  }

  function alternateBackup() {
    if (current.alternate) return current.alternate;
    try {
      const text = getStorage().getItem(current.key + ':alternate');
      importBackup(text);
      return text;
    } catch {
      return null;
    }
  }

  function resolveConflict(choice) {
    const scope = current;
    const conflict = scope.conflict;
    if (!conflict || !['local', 'cloud'].includes(choice)) return null;
    const alternate = choice === 'cloud' ? 'local' : 'cloud';
    const saved = saveAlternate(scope, mergeProgress(scope.progress, conflict.remote, { activeChoice: alternate }).progress);
    const { progress } = mergeProgress(scope.progress, conflict.remote, { activeChoice: choice });
    scope.conflict = null;
    scope.rev = conflict.rev;
    scope.baseActive = conflict.remote.active;
    setProgress(scope, progress);
    scope.dirty = scope.data !== JSON.stringify(conflict.remote);
    scope.cloud = 'saving';
    persist(scope);
    updatePage(scope);
    run(scope);
    return { progress: copy(progress), ...saved };
  }

  function restore(value, scopeToken = current.scope) {
    const scope = current;
    if (scopeToken !== scope.scope) return null;
    const saved = saveAlternate(scope, scope.progress);
    const { progress } = mergeProgress(scope.progress, value, { activeChoice: 'cloud' });
    write(progress, scopeToken);
    updatePage(scope);
    return { progress: copy(progress), ...saved };
  }

  return {
    read, write, currentSession, currentScope, status, start, retry: start,
    signup: (username, password) => authenticate('signup', username, password),
    login: (username, password) => authenticate('login', username, password),
    logout,
    changePassword: (old, next) => editAccount('password', { old, new: next }),
    deleteAccount: password => editAccount('delete', { password }),
    resolveConflict, restore, alternateBackup,
  };
}
