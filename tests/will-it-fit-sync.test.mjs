import assert from 'node:assert/strict';
import test from 'node:test';
import { TRIPS } from '../games/will-it-fit/public/campaign.mjs';
import { importBackup, normalizeProgress } from '../games/will-it-fit/public/progress.mjs';
import { createProgressSync } from '../games/will-it-fit/public/sync.mjs';

const guestKey = 'will-it-fit-v1';
const sessionKey = 'caspars-arcade-account';
const previousKey = guestKey + ':previous';
const config = '../../arcade-config.json';
const accountPath = '/ai/arcade/account/';
const savePath = '/ai/arcade/will-it-fit/progress';
const first = TRIPS[0];
const second = TRIPS[1];
const done = (puzzle, extra = 0) => ({ [puzzle.id]: { moves: puzzle.par + extra, hints: 0, seconds: 12 } });
const progress = (puzzle = first, moves = 1) => normalizeProgress({
  completed: done(puzzle),
  active: { id: puzzle.id, index: TRIPS.indexOf(puzzle), mode: 'campaign', moves, hints: 0, placements: {} },
});
const data = value => JSON.stringify(value);
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status });

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
}

function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

function rig({ disk = storage(), handler, me, ...options } = {}) {
  const calls = [];
  const onProgress = [];
  const onStatus = [];
  const sync = createProgressSync({
    storage: disk,
    writeDelay: 0,
    fetch: async (href, request) => {
      if (href === config) return reply({ server: 'https://arcade.example' });
      const url = new URL(href);
      assert.equal(url.origin, 'https://arcade.example');
      assert.equal(url.search, '');
      assert.equal(request.method, 'POST');
      const call = { path: url.pathname, body: JSON.parse(request.body), token: request.headers.authorization };
      calls.push(call);
      if (call.path === accountPath + 'me') return me?.(call) ?? reply({ username: call.token.slice('Bearer hr_'.length) });
      return handler?.(call) ?? reply({});
    },
    onProgress: (save, scope) => onProgress.push({ save, scope }),
    onStatus: status => onStatus.push(status),
    ...options,
  });
  return { sync, calls, onProgress, onStatus, disk };
}

test('an edited account save stops claiming it is synced before its queued upload begins', async () => {
  const disk = storage({ [sessionKey]: data({ username: 'Alice', token: 'hr_alice' }) });
  const { sync } = rig({ disk, writeDelay: 10000, handler: ({ path }) =>
    path === savePath ? reply({ data: null, rev: 0 }) : reply({ ok: true }),
  });
  try {
    await sync.start();
    assert.equal(sync.status().cloud, 'synced');
    sync.write(progress());
    assert.equal(sync.status().local, 'saved');
    assert.equal(sync.status().cloud, 'saving');
  } finally { await sync.logout(); }
});

test('migrates guest, deduplicates writes, and recovers a previous valid snapshot', () => {
  const original = progress();
  const next = progress(second);
  const disk = storage({ [guestKey]: data(original) });
  const { sync } = rig({ disk });
  assert.deepEqual(sync.read(), original);
  assert.equal(sync.status().local, 'saved');
  sync.write(original);
  assert.equal(disk.getItem(previousKey), null);
  sync.write(next);
  assert.deepEqual(JSON.parse(disk.getItem(previousKey)), original);
  disk.setItem(guestKey, '{"version":2');
  const reloaded = rig({ disk }).sync;
  assert.equal(reloaded.status().local, 'recovered');
  assert.deepEqual(reloaded.read(), original);
  reloaded.write(next);
  assert.deepEqual(JSON.parse(disk.getItem(previousKey)), original);
  assert.equal(reloaded.status().local, 'saved');
});

test('reports corruption and denied storage honestly while preserving in-memory guest play', () => {
  const broken = rig({ disk: storage({ [guestKey]: 'null' }) }).sync;
  assert.equal(broken.status().local, 'corrupt');
  const disk = storage();
  disk.setItem = () => { throw new Error('storage denied'); };
  const { sync } = rig({ disk });
  sync.write(progress());
  assert.equal(sync.status().local, 'blocked');
  assert.deepEqual(sync.read(), progress());
  assert.equal(disk.getItem(guestKey), null);
  const noStorage = rig({ storage: () => { throw new Error('blocked'); } }).sync;
  assert.equal(noStorage.status().local, 'blocked');
});

test('loads the account before writing and keeps the guest and each account in its own scope', async () => {
  const loadA = deferred();
  const loadingA = deferred();
  const disk = storage({ 'hawker-rush-account': 'old-identity', [guestKey]: data(progress()) });
  const { sync, calls } = rig({ disk, handler: ({ path, body, token }) => {
    if (path === accountPath + 'login') return reply({ username: body.username.trim(), token: 'hr_' + body.username.trim().toLowerCase() });
    if (path === savePath && token === 'Bearer hr_alice') {
      loadingA.resolve();
      return loadA.promise;
    }
    if (path === savePath) return reply({ data: null, rev: 0 });
    if (path === savePath + '/save') return reply({ rev: body.rev + 1 });
    return reply({ ok: true });
  } });
  const guest = sync.currentScope();
  const alice = sync.login(' Alice ', 'password');
  await loadingA.promise;
  assert.deepEqual(sync.currentSession(), { username: 'Alice', expired: false });
  assert.deepEqual(sync.read(), progress());
  sync.write(progress(first, 2));
  assert.equal(calls.filter(call => call.path.endsWith('/save')).length, 0);
  await sync.login('Bob', 'password');
  assert.equal(sync.currentSession().username, 'Bob');
  assert.equal(sync.write(progress(), guest), false);
  assert.deepEqual(sync.read(), normalizeProgress());
  loadA.resolve(reply({ data: null, rev: 0 }));
  await alice;
  assert.equal(calls.filter(call => call.path.endsWith('/save')).length, 0);
  await sync.logout();
  assert.deepEqual(sync.read(), progress());
  assert.equal(disk.getItem('hawker-rush-account'), 'old-identity');
  assert.equal(disk.getItem(sessionKey), null);
});

test('persists offline account edits across reload and writes only the latest pending value', async () => {
  const firstWrite = deferred();
  const firstWriting = deferred();
  let connected = false;
  const disk = storage({ [sessionKey]: data({ username: 'Alice', token: 'hr_alice' }) });
  const testRig = { disk, online: () => connected, handler: ({ path, body }) => {
    if (path === savePath) return reply({ data: null, rev: 0 });
    if (path === savePath + '/save' && body.rev === 0) {
      firstWriting.resolve();
      return firstWrite.promise;
    }
    return reply({ rev: body.rev + 1 });
  } };
  const beforeReload = rig(testRig).sync;
  await beforeReload.start();
  beforeReload.write(progress());
  assert.equal(beforeReload.status().cloud, 'offline');
  assert.equal(beforeReload.status().local, 'saved');
  const { sync, calls } = rig(testRig);
  assert.deepEqual(sync.read(), progress());
  connected = true;
  const syncing = sync.start();
  await firstWriting.promise;
  sync.write(progress(first, 2));
  sync.write(progress(first, 4));
  firstWrite.resolve(reply({ rev: 1 }));
  await syncing;
  const writes = calls.filter(call => call.path.endsWith('/save'));
  assert.deepEqual(writes.map(call => call.body.rev), [0, 1]);
  assert.deepEqual(writes.map(call => JSON.parse(call.body.data).active.moves), [1, 4]);
  assert.equal(sync.status().cloud, 'synced');
});

test('retries a stale write, presents differing bags, and retains the unchosen bag backup', async () => {
  let connected = true;
  let loadCount = 0;
  const initial = normalizeProgress();
  const cloud = progress(second);
  const { sync, calls } = rig({
    disk: storage({ [sessionKey]: data({ username: 'alice', token: 'hr_alice' }) }),
    online: () => connected,
    handler: ({ path, body }) => {
      if (path === savePath) return ++loadCount === 1
        ? reply({ data: data(initial), rev: 1 })
        : reply({ data: data(cloud), rev: 2 });
      if (path === savePath + '/save') return body.rev === 1
        ? reply({ detail: 'Stale save' }, 409)
        : reply({ rev: 3 });
      return reply({ ok: true });
    },
  });
  await sync.start();
  connected = false;
  sync.write(progress());
  connected = true;
  await sync.retry();
  assert.equal(sync.status().cloud, 'conflict');
  assert.equal(sync.status().conflict.cloud.active.id, second.id);
  const result = sync.resolveConflict('local');
  assert.deepEqual(sync.read(), result.progress);
  assert.equal(result.progress.active.id, first.id);
  assert.deepEqual(Object.keys(result.progress.completed), [first.id, second.id].sort());
  assert.equal(importBackup(result.backup).progress.active.id, second.id);
  assert.equal(sync.alternateBackup(), result.backup);
  await sync.retry();
  assert.equal(sync.status().cloud, 'synced');
  assert.deepEqual(calls.filter(call => call.path.endsWith('/save')).map(call => call.body.rev), [1, 2]);
});

test('ignores late authentication, save and status replies after switching and logging out', async () => {
  const auth = deferred();
  const writing = deferred();
  const write = deferred();
  const { sync, onProgress, onStatus } = rig({ handler: ({ path, body }) => {
    if (path === accountPath + 'login' && body.username === 'Older') return auth.promise;
    if (path === accountPath + 'login') return reply({ username: body.username, token: 'hr_newer' });
    if (path === savePath) return reply({ data: null, rev: 0 });
    if (path === savePath + '/save') {
      writing.resolve();
      return write.promise;
    }
    return reply({ ok: true });
  } });
  const older = sync.login('Older', 'password');
  await sync.login('Newer', 'password');
  auth.resolve(reply({ username: 'Older', token: 'hr_older' }));
  await older;
  assert.equal(sync.currentSession().username, 'Newer');
  const scope = sync.currentScope();
  sync.write(progress(), scope);
  await writing.promise;
  await sync.logout();
  const count = [onProgress.length, onStatus.length];
  write.resolve(reply({ detail: 'Please log in again.' }, 401));
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual([onProgress.length, onStatus.length], count);
  assert.equal(sync.currentSession(), null);
  assert.equal(sync.status().cloud, 'guest');
  assert.equal(sync.write(progress(), scope), false);
  assert.deepEqual(sync.read(), normalizeProgress());
});

test('expires a revoked session while retaining its offline account cache and guest scope', async () => {
  let connected = false;
  const disk = storage({ [sessionKey]: data({ username: 'Alice', token: 'hr_alice' }), [guestKey]: data(progress(second)) });
  const options = { disk, online: () => connected, handler: ({ path }) => {
    if (path === savePath) return reply({ detail: 'Please log in again.' }, 401);
    return reply({ ok: true });
  } };
  const { sync } = rig(options);
  await sync.start();
  assert.deepEqual(sync.read(), normalizeProgress());
  sync.write(progress());
  connected = true;
  await sync.retry();
  assert.deepEqual(sync.currentSession(), { username: 'Alice', expired: true });
  assert.equal(sync.status().cloud, 'expired');
  assert.deepEqual(sync.read(), progress());
  assert.deepEqual(JSON.parse(disk.getItem(sessionKey)), { username: 'Alice', expired: true });
  const reloaded = rig(options).sync;
  assert.deepEqual(reloaded.currentSession(), { username: 'Alice', expired: true });
  assert.deepEqual(reloaded.read(), progress());
  await reloaded.logout();
  assert.deepEqual(reloaded.read(), progress(second));
});

test('checks the stored identity before account updates can be uploaded', async () => {
  const disk = storage({ [sessionKey]: data({ username: 'Alice', token: 'hr_bob' }) });
  const { sync, calls } = rig({ disk, me: () => reply({ username: 'Bob' }) });
  sync.write(progress());
  await sync.start();
  assert.deepEqual(calls.map(call => call.path), [accountPath + 'me']);
  assert.equal(sync.status().cloud, 'expired');
  assert.deepEqual(sync.read(), progress());
});

test('restores a backup into its current scope, retaining previous progress as a separate download', () => {
  const original = progress();
  const next = progress(second);
  const { sync } = rig({ disk: storage({ [guestKey]: data(original) }) });
  const { progress: restored, backup, backupSaved } = sync.restore(next, sync.currentScope());
  assert.equal(backupSaved, true);
  assert.deepEqual(importBackup(backup).progress, original);
  assert.deepEqual(sync.read(), restored);
  assert.deepEqual(Object.keys(restored.completed), [first.id, second.id].sort());
  assert.equal(restored.active.id, second.id);
  assert.equal(sync.alternateBackup(), backup);
});

test('uses the shared identity lifecycle and clears only deleted account files after success', async () => {
  const disk = storage({ [guestKey]: data(progress(second)), 'hawker-rush-account': 'old-identity' });
  const { sync, calls } = rig({ disk, handler: ({ path, body }) => {
    if (path === accountPath + 'signup') return reply({ username: 'Alice', token: 'hr_alice' });
    if (path === savePath) return reply({ data: data(progress()), rev: 1 });
    if (path === savePath + '/save') return reply({ rev: body.rev + 1 });
    if (path === accountPath + 'password' && body.old === 'wrong') {
      return reply({ detail: "Your current password isn't right." }, 401);
    }
    return reply({ ok: true });
  } });
  await sync.signup('Alice', 'signup password');
  assert.deepEqual(sync.currentSession(), { username: 'Alice', expired: false });
  await assert.rejects(sync.changePassword('wrong', 'next'), /current password/i);
  assert.equal(sync.currentSession().expired, false);
  await sync.changePassword('signup password', 'next');
  if (sync.status().conflict) {
    sync.resolveConflict('cloud');
    await sync.retry();
  }
  assert.equal(await sync.deleteAccount('next'), true);
  assert.deepEqual(sync.read(), progress(second));
  assert.equal(sync.currentSession(), null);
  assert.equal(disk.getItem(guestKey + ':account:alice'), null);
  assert.equal(disk.getItem(guestKey + ':account:alice:alternate'), null);
  assert.equal(disk.getItem('hawker-rush-account'), 'old-identity');
  assert.deepEqual(calls.filter(call => call.path.startsWith(accountPath)).map(call => call.path.slice(accountPath.length)),
    ['signup', 'password', 'password', 'delete']);
});

test('HTTP config is rejected before sending passwords or tokens', async () => {
  let calls = 0;
  const sync = createProgressSync({
    storage: storage(),
    fetch: async () => {
      calls++;
      return reply({ server: 'http://arcade.example' });
    },
  });
  await assert.rejects(sync.login('Alice', 'password'), /reach the arcade server/i);
  assert.equal(calls, 1);
  assert.equal(sync.currentSession(), null);
});

test('reauthentication to the same account uses a fresh token, scope and cancellation signal', async () => {
  const oldWrite = deferred();
  const writing = deferred();
  let logins = 0;
  const { sync, calls } = rig({ handler: ({ path, body, token }) => {
    if (path === accountPath + 'login') return reply({ username: 'Alice', token: 'hr_alice' + ++logins });
    if (path === savePath) return reply({ data: null, rev: 0 });
    if (path === savePath + '/save' && token === 'Bearer hr_alice1') {
      writing.resolve();
      return oldWrite.promise;
    }
    if (path === savePath + '/save') return reply({ rev: body.rev + 1 });
    return reply({ ok: true });
  } });
  await sync.login('Alice', 'password');
  const oldScope = sync.currentScope();
  sync.write(progress(), oldScope);
  await writing.promise;
  await sync.logout();
  await sync.login('ALICE', 'password');
  assert.notEqual(sync.currentScope(), oldScope);
  assert.equal(sync.write(progress(second), oldScope), false);
  assert.deepEqual(sync.read(), progress());
  assert.equal(sync.status().cloud, 'synced');
  assert.equal(calls.at(-1).token, 'Bearer hr_alice2');
  oldWrite.resolve(reply({ detail: 'Old token revoked' }, 401));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(sync.status().cloud, 'synced');
});

test('a manual sync pulls progress changed by another device when this account cache is clean', async () => {
  let remote = progress();
  let rev = 1;
  const { sync, calls } = rig({
    disk: storage({ [sessionKey]: data({ username: 'alice', token: 'hr_alice' }) }),
    handler: ({ path }) => {
      if (path === savePath + '/save') return reply({ rev: ++rev });
      assert.equal(path, savePath);
      return reply({ data: data(remote), rev });
    },
  });
  await sync.start();
  assert.deepEqual(sync.read(), remote);
  remote = progress(second);
  rev++;
  await sync.retry();
  assert.equal(sync.read().active.id, second.id);
  assert.equal(calls.filter(call => call.path === savePath).length, 2);
  assert.equal(sync.status().cloud, 'synced');
});

test('a rate-limited write keeps local data and retries after a bounded delay', async () => {
  const writingAgain = deferred();
  const rateLimited = deferred();
  let writes = 0;
  const { sync } = rig({
    disk: storage({ [sessionKey]: data({ username: 'alice', token: 'hr_alice' }) }),
    rateLimitDelay: 20,
    handler: ({ path, body }) => {
      if (path === savePath) return reply({ data: null, rev: 0 });
      assert.equal(path, savePath + '/save');
      if (++writes === 1) {
        rateLimited.resolve();
        return reply({ detail: 'Too many requests.' }, 429);
      }
      writingAgain.resolve(JSON.parse(body.data));
      return reply({ rev: 1 });
    },
  });
  await sync.start();
  sync.write(progress());
  await rateLimited.promise;
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(sync.status().cloud, 'error');
  sync.write(progress(first, 4));
  const sent = await Promise.race([
    writingAgain.promise,
    new Promise(resolve => setTimeout(() => resolve(null), 160)),
  ]);
  assert.deepEqual(sent, progress(first, 4));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(sync.status().cloud, 'synced');
  assert.equal(writes, 2);
});
