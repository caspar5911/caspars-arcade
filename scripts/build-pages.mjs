import { copyFile, cp, lstat, mkdir, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { escapeHtml, gameSlug } from './game-files.mjs';

const [, , version, output = '_site'] = process.argv;
const build = Number(version);
if (!Number.isSafeInteger(build) || build <= 0 || String(build) !== version) {
  throw new Error('Pass a positive release number to build-pages.mjs.');
}

const source = fileURLToPath(new URL('../', import.meta.url));
const games = join(source, 'games');
const assetUrl = './assets/' + version;
const manifest = JSON.stringify({ build }) + '\n';
const statuses = { prototype: 'Playable prototype', playable: 'Playable', archived: 'Shelved prototype' };
const versioned = new Map([
  ['will-it-fit', {
    modules: '',
    meta: 'will-it-fit-build',
    files: ['objects.png'],
  }],
  ['rulereaper', { modules: 'src', meta: 'rulereaper-build' }],
  ['snap-ruler', { modules: '', meta: 'snap-ruler-build' }],
  ['ceiling-punch', { modules: '', meta: 'ceiling-punch-build' }], // (each release gets new file addresses: phones never keep an old copy)
  ['kopi-sort', { modules: '', meta: 'kopi-sort-build' }],
  ['hawker-rush', { modules: '', meta: 'hawker-rush-build', worker: 'sw.js' }],
  ['shoo', { modules: '', meta: 'shoo-build', worker: 'sw.js' }],
  ['sorry-ah-renovating', { modules: '', meta: 'sorry-ah-renovating-build', worker: 'sw.js' }],
  ['half-half-lah', { modules: '', meta: 'half-half-lah-build', worker: 'sw.js' }],
  ['one-trip-only', { modules: '', meta: 'one-trip-only-build', worker: 'sw.js' }],
  ['wah-so-looooong', { modules: '', meta: 'wah-so-looooong-build', worker: 'sw.js' }],
]);

async function hasFile(path) {
  try {
    return (await lstat(path)).isFile();
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

async function buildVersionedGame(publicFiles, target, { modules, meta, files = [], worker = null }) {
  const assets = join(target, 'assets', version);
  await mkdir(assets, { recursive: true });
  const moduleDirectory = join(publicFiles, modules);
  const entries = await readdir(moduleDirectory, { withFileTypes: true });
  for (const entry of entries.filter(file => file.isFile() && file.name.endsWith('.mjs'))) {
    await copyFile(join(moduleDirectory, entry.name), join(assets, entry.name));
  }
  await copyFile(join(publicFiles, 'style.css'), join(assets, 'style.css'));
  for (const file of files) {
    await copyFile(join(publicFiles, file), join(assets, file));
  }

  const index = await readFile(join(publicFiles, 'index.html'), 'utf8');
  const app = modules ? './' + modules + '/app.mjs' : './app.mjs';
  const page = index
    .replace('name="' + meta + '" content="development"', 'name="' + meta + '" content="' + build + '"')
    .replace('./style.css', assetUrl + '/style.css')
    .replace(app, assetUrl + '/app.mjs');
  await writeFile(join(target, 'index.html'), page);
  await writeFile(join(target, 'version.json'), manifest);
  // (an installable game's home-screen icons and its web app manifest sit beside its page)
  const beside = [];
  for (const entry of await readdir(publicFiles, { withFileTypes: true })) {
    if (entry.isFile() && /^(icon-\d+\.png|manifest\.webmanifest)$/.test(entry.name)) {
      await copyFile(join(publicFiles, entry.name), join(target, entry.name));
      beside.push('./' + entry.name);
    }
  }
  // 📴 a game that plays offline: its offline worker, told this release and every file it needs
  if (worker) {
    const kept = [...(await readdir(assets)).sort().map(name => assetUrl + '/' + name), ...beside.sort()];
    const source = await readFile(join(publicFiles, worker), 'utf8');
    await writeFile(join(target, worker), source.replace("'__BUILD__'", JSON.stringify(String(build))).replace('__FILES__', JSON.stringify(kept)));
  }
}

async function publicAsset(path) {
  const name = basename(path);
  if (name.startsWith('.') || name === 'node_modules') return false;
  const entry = await lstat(path);
  return entry.isFile() || entry.isDirectory();
}

function gameCard(slug, details, cover) {
  const title = escapeHtml(details.title);
  const href = './games/' + slug + '/';
  const art = cover
    ? '<div class="game-art"><img src="' + href + 'cover.png?v=' + version + '" alt=""></div>'
    : '<div class="game-art fallback" aria-hidden="true">' + title + '</div>';
  return '<article class="game">' + art + '<div class="game-info">' +
    '<p class="game-status">' + statuses[details.status] + '</p>' +
    '<h2>' + title + '</h2><p>' + escapeHtml(details.summary) + '</p>' +
    '<a class="play" href="' + href + '">Play ' + title + '</a></div></article>';
}

await mkdir(output, { recursive: true });
const destination = await realpath(output);
const publishedGames = join(destination, 'games');
const marker = join(destination, '.arcade-output');
if (await hasFile(marker)) {
  await rm(publishedGames, { recursive: true, force: true });
}
await mkdir(publishedGames);
await writeFile(marker, 'Generated by build-pages.mjs');

const hubAssets = join(output, 'assets', version);
await mkdir(hubAssets, { recursive: true });
const cards = [];
const gameFolders = await readdir(games, { withFileTypes: true });

for (const entry of gameFolders.sort((a, b) => a.name.localeCompare(b.name))) {
  const slug = entry.name;
  if (!entry.isDirectory() || !gameSlug.test(slug)) continue;
  const folder = join(games, slug);
  const details = JSON.parse(await readFile(join(folder, 'game.json'), 'utf8'));
  if (details.status === 'draft') continue;
  if (!Object.hasOwn(statuses, details.status) || typeof details.title !== 'string' ||
      !details.title.trim() || typeof details.summary !== 'string' || !details.summary.trim()) {
    throw new Error('Check the title, summary and status in games/' + slug + '/game.json.');
  }

  const publicFiles = join(folder, 'public');
  const target = join(publishedGames, slug);
  if (!await hasFile(join(publicFiles, 'index.html'))) {
    throw new Error('Missing games/' + slug + '/public/index.html.');
  }
  const cover = await hasFile(join(publicFiles, 'cover.png'));
  if (versioned.has(slug)) {
    await buildVersionedGame(publicFiles, target, versioned.get(slug));
    if (cover) await copyFile(join(publicFiles, 'cover.png'), join(target, 'cover.png'));
  } else {
    await cp(publicFiles, target, { recursive: true, filter: publicAsset });
  }
  // An unlisted game is published at its address but gets no card in the hub.
  if (details.unlisted !== true) cards.push({ archived: details.status === 'archived', html: gameCard(slug, details, cover) });
}

cards.sort((a, b) => Number(a.archived) - Number(b.archived));
const hub = await readFile(join(source, 'hub', 'index.html'), 'utf8');
await writeFile(join(output, 'index.html'), hub
  .replace('./style.css', assetUrl + '/style.css')
  .replace('./legacy.mjs', assetUrl + '/legacy.mjs')
  .replace('<!-- GAMES -->', () => cards.map(card => card.html).join('\n      ')));
for (const file of ['style.css', 'legacy.mjs']) {
  await copyFile(join(source, 'hub', file), join(hubAssets, file));
}
await writeFile(join(output, 'version.json'), manifest);
await copyFile(join(source, '.nojekyll'), join(output, '.nojekyll'));
// 🏆 Where the arcade's leaderboards live: given at build time (a repository variable), never written in the repo.
// Without it, games simply play without a leaderboard.
const arcadeServer = process.env.ARCADE_SERVER?.trim() ?? '';
if (arcadeServer) {
  const url = new URL(arcadeServer);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error('ARCADE_SERVER must be a plain https:// address.');
  }
  await writeFile(join(output, 'arcade-config.json'), JSON.stringify({ server: url.origin + url.pathname.replace(/\/$/, '') }) + '\n');
} else {
  await rm(join(output, 'arcade-config.json'), { force: true });
}
