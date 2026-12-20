import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { availableBuild, reloadUrl } from '../games/rulereaper/public/src/updates.mjs';
import { legacyGameUrl } from '../hub/legacy.mjs';

test('only a newer valid release offers a reload', () => {
  assert.equal(availableBuild('41', { build: 42 }), 42);
  assert.equal(availableBuild('41', { build: 41 }), null);
  assert.equal(availableBuild('41', { build: 40 }), null);
  assert.equal(availableBuild('41', { build: '42' }), null);
  assert.equal(availableBuild('development', { build: 42 }), null);
});

test('the update reload keeps the game path and challenge', () => {
  const current = 'https://example.com/RuleReaper/games/rulereaper/?v=41#v2=tutorial:RR';
  assert.equal(reloadUrl(current, 42), 'https://example.com/RuleReaper/games/rulereaper/?v=42#v2=tutorial:RR');
});

test('old challenge links and reload links reach the game without losing parameters', () => {
  const base = 'https://example.com/RuleReaper/';
  for (const tail of ['#v1=LD', '#v2=tutorial:RR', '?v=10', '?v=42#v2=tutorial:RR']) {
    assert.equal(legacyGameUrl(base + tail), base + 'games/rulereaper/' + tail);
  }
  assert.equal(legacyGameUrl(base), null);
  assert.equal(legacyGameUrl(base + '#games'), null);
});

test('the Pages artifact contains a hub and a versioned RuleReaper game', async t => {
  const output = await mkdtemp(join(tmpdir(), 'arcade-build-'));
  t.after(() => rm(output, { recursive: true }));
  const result = spawnSync(process.execPath, ['scripts/build-pages.mjs', '42', output], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);

  const hub = await readFile(join(output, 'index.html'), 'utf8');
  assert.match(hub, /<h1>Caspar.s Arcade<\/h1>/);
  assert.match(hub, /href="\.\/games\/rulereaper\/"/);
  assert.match(hub, /src="\.\/assets\/42\/legacy\.mjs"/);
  assert.ok((await readFile(join(output, 'games', 'rulereaper', 'cover.png'))).length > 0);

  const game = join(output, 'games', 'rulereaper');
  const index = await readFile(join(game, 'index.html'), 'utf8');
  assert.match(index, /name="rulereaper-build" content="42"/);
  assert.match(index, /src="\.\/assets\/42\/app\.mjs"/);
  assert.match(index, /href="\.\.\/\.\.\/"[^>]*>All games/);
  for (const path of [output, game]) {
    const manifest = JSON.parse(await readFile(join(path, 'version.json'), 'utf8'));
    assert.deepEqual(manifest, { build: 42 });
  }
  for (const asset of ['app.mjs', 'challenges.mjs', 'engine.mjs', 'updates.mjs', 'style.css']) {
    assert.ok((await readFile(join(game, 'assets', '42', asset))).length > 0, asset);
  }
  // 📴 Hawker Rush's offline worker: told its release and every file it keeps
  const worker = await readFile(join(output, 'games', 'hawker-rush', 'sw.js'), 'utf8');
  assert.match(worker, /const BUILD = "42";/);
  const kept = JSON.parse(worker.match(/const FILES = (\[.*\]);/)[1]);
  for (const file of ['./assets/42/app.mjs', './assets/42/engine.mjs', './assets/42/style.css', './icon-192.png', './manifest.webmanifest']) assert.ok(kept.includes(file), file);
  // 📴 Shoo!'s offline worker, and its versioned page
  const shoo = join(output, 'games', 'shoo');
  const shooWorker = await readFile(join(shoo, 'sw.js'), 'utf8');
  assert.match(shooWorker, /const BUILD = "42";/);
  const shooKept = JSON.parse(shooWorker.match(/const FILES = (\[.*\]);/)[1]);
  for (const file of ['./assets/42/app.mjs', './assets/42/engine.mjs', './assets/42/render.mjs', './assets/42/tutorial.mjs', './assets/42/sound.mjs', './assets/42/style.css']) assert.ok(shooKept.includes(file), file);
  for (const file of shooKept) assert.ok((await readFile(join(shoo, file))).length > 0, file);
  const shooIndex = await readFile(join(shoo, 'index.html'), 'utf8');
  assert.match(shooIndex, /name="shoo-build" content="42"/);
  assert.match(shooIndex, /src="\.\/assets\/42\/app\.mjs"/);
  assert.match(hub, /href="\.\/games\/shoo\/"/);
  for (const [slug, extraModules] of [
    ['sorry-ah-renovating', ['progress.mjs', 'timeline.mjs']],
    ['half-half-lah', ['controls.mjs', 'progress.mjs']],
    ['one-trip-only', ['progress.mjs', 'render.mjs']],
    ['wah-so-looooong', ['camera.mjs', 'progress.mjs', 'scene.mjs']],
  ]) {
    const game = join(output, 'games', slug);
    assert.ok(hub.includes(`href="./games/${slug}/"`), slug);
    assert.ok(hub.includes(`src="./games/${slug}/cover.png?v=42"`), slug);
    assert.ok((await readFile(join(game, 'cover.png'))).length > 0, slug);
    assert.deepEqual(JSON.parse(await readFile(join(game, 'version.json'), 'utf8')), { build: 42 }, slug);

    const index = await readFile(join(game, 'index.html'), 'utf8');
    assert.ok(index.includes(`name="${slug}-build" content="42"`), slug);
    assert.match(index, /src="\.\/assets\/42\/app\.mjs"/, slug);
    assert.match(index, /href="\.\/assets\/42\/style\.css"/, slug);

    const worker = await readFile(join(game, 'sw.js'), 'utf8');
    assert.match(worker, /const BUILD = "42";/, slug);
    const fileList = worker.match(/^const FILES = (?:(?:RELEASE|releases) \? )?(\[[^\]\n]*\])(?: : [^;]+)?;$/m)?.[1];
    assert.ok(fileList, slug);
    const injectedFiles = JSON.parse(fileList);
    const expectedFiles = ['app.mjs', 'engine.mjs', 'style.css', ...extraModules]
      .sort().map(file => './assets/42/' + file);
    assert.deepEqual(injectedFiles, expectedFiles, slug);
    for (const file of expectedFiles) assert.ok((await readFile(join(game, file))).length > 0, file);
  }
  for (const file of kept) assert.ok((await readFile(join(output, 'games', 'hawker-rush', file))).length > 0, file);
  const snap = join(output, 'games', 'snap-ruler');
  const snapIndex = await readFile(join(snap, 'index.html'), 'utf8');
  assert.match(snapIndex, /name="snap-ruler-build" content="42"/);
  assert.match(snapIndex, /src="\.\/assets\/42\/app\.mjs"/);
  assert.match(snapIndex, /1,000/);
  for (const asset of ['app.mjs', 'engine.mjs', 'progress.mjs', 'render.mjs', 'style.css']) {
    assert.ok((await readFile(join(snap, 'assets', '42', asset))).length > 0, asset);
  }
  const punch = join(output, 'games', 'ceiling-punch');
  assert.match(hub, /href="\.\/games\/ceiling-punch\/"/);
  assert.match(await readFile(join(punch, 'index.html'), 'utf8'), /<h1>Ceiling <em>Punch<\/em><\/h1>/);
  const punchIndex = await readFile(join(punch, 'index.html'), 'utf8');
  assert.match(punchIndex, /name="ceiling-punch-build" content="42"/);
  assert.match(punchIndex, /src="\.\/assets\/42\/app\.mjs"/, 'a new address each release');
  assert.match(punchIndex, /href="\.\/assets\/42\/style\.css"/);
  for (const asset of ['app.mjs', 'engine.mjs', 'render.mjs', 'feel.mjs', 'leaderboard.mjs', 'style.css']) {
    assert.ok((await readFile(join(punch, 'assets', '42', asset))).length > 0, asset);
  }
  assert.ok((await readFile(join(punch, 'cover.png'))).length > 0);
  const hawker = join(output, 'games', 'hawker-rush');
  const hawkerIndex = await readFile(join(hawker, 'index.html'), 'utf8');
  assert.match(hub, /href="\.\/games\/hawker-rush\/"/);
  assert.match(hawkerIndex, /name="hawker-rush-build" content="42"/);
  assert.match(hawkerIndex, /src="\.\/assets\/42\/app\.mjs"/);
  for (const asset of ['app.mjs', 'art.mjs', 'competition.mjs', 'engine.mjs', 'feel.mjs', 'style.css']) {
    assert.ok((await readFile(join(hawker, 'assets', '42', asset))).length > 0, asset);
  }
  const fit = join(output, 'games', 'will-it-fit');
  assert.match(hub, /href="\.\/games\/will-it-fit\/"/);
  assert.match(await readFile(join(fit, 'index.html'), 'utf8'), /src="\.\/assets\/42\/app\.mjs"/);
  for (const asset of [
    'app.mjs', 'campaign.mjs', 'draw.mjs', 'engine.mjs', 'feel.mjs', 'postcard.mjs', 'style.css',
    'objects.png', 'bag-labels.mjs', 'home-art.mjs', 'opening.mjs', 'learn.mjs',
    'daily.mjs', 'weekly.mjs', 'progress.mjs', 'sync.mjs', 'account-ui.mjs', 'journey.mjs', 'motion.mjs',
  ]) {
    const actual = await readFile(join(fit, 'assets', '42', asset));
    const source = await readFile(join('games', 'will-it-fit', 'public', asset));
    assert.deepEqual(actual, source, asset + ' is published with the same release as its importing modules');
  }
  for (const oldScene of ['destination-coast.webp', 'destination-city.webp', 'destination-alpine.webp']) {
    await assert.rejects(readFile(join(fit, 'assets', '42', oldScene)), { code: 'ENOENT' });
  }
});

test('the leaderboard server comes from the build, never the repo', async t => {
  const output = await mkdtemp(join(tmpdir(), 'arcade-build-'));
  t.after(() => rm(output, { recursive: true }));
  const env = { ...process.env, ARCADE_SERVER: 'https://scores.example.com/' };
  let result = spawnSync(process.execPath, ['scripts/build-pages.mjs', '7', output], { encoding: 'utf8', env });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(await readFile(join(output, 'arcade-config.json'), 'utf8')), { server: 'https://scores.example.com' });
  const plain = { ...process.env };
  delete plain.ARCADE_SERVER;
  result = spawnSync(process.execPath, ['scripts/build-pages.mjs', '8', output], { encoding: 'utf8', env: plain });
  assert.equal(result.status, 0, result.stderr);
  await assert.rejects(readFile(join(output, 'arcade-config.json')), 'no server, no config');
  result = spawnSync(process.execPath, ['scripts/build-pages.mjs', '9', output],
    { encoding: 'utf8', env: { ...plain, ARCADE_SERVER: 'http://insecure.example.com' } });
  assert.notEqual(result.status, 0, 'only https');
});
