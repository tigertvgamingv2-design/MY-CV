/**
 * One-file launcher for the CV site.
 *
 *   node index.js
 *
 * 1. Installs server and client dependencies if they're missing
 * 2. Builds the React site if it hasn't been built yet or the source has changed
 * 3. Starts the Express server (API + built site) on one port
 *
 * Works on Pterodactyl: it uses the panel's SERVER_PORT automatically.
 * Environment options:
 *   SERVER_PORT / PORT   port to listen on (default 3001)
 *   FORCE_BUILD=1        always rebuild the site on start
 *   SKIP_BUILD=1         never build (use the existing client/dist)
 */
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = __dirname;
const SERVER = path.join(ROOT, 'server');
const CLIENT = path.join(ROOT, 'client');
const DIST_INDEX = path.join(CLIENT, 'dist', 'index.html');
const NPM = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const log = (msg) => console.log(`[cv] ${msg}`);

function run(args, cwd) {
  log(`> npm ${args.join(' ')}  (${path.relative(ROOT, cwd) || '.'})`);
  const res = spawnSync(NPM, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
  if (res.status !== 0) {
    console.error(`[cv] "npm ${args.join(' ')}" failed with code ${res.status}.`);
    process.exit(res.status || 1);
  }
}

function ensureDeps(dir, needDev) {
  const mods = path.join(dir, 'node_modules');
  const lock = path.join(dir, 'package-lock.json');
  const pkg = path.join(dir, 'package.json');
  const stamp = path.join(mods, '.package-lock.json'); // written by npm after install
  const stale =
    !fs.existsSync(stamp) ||
    fs.statSync(pkg).mtimeMs > fs.statSync(stamp).mtimeMs ||
    (fs.existsSync(lock) && fs.statSync(lock).mtimeMs > fs.statSync(stamp).mtimeMs);
  if (!stale) return;
  log(`Installing dependencies in ${path.basename(dir)}/ ...`);
  // Dev dependencies are needed in the client to build with Vite.
  run(needDev ? ['install', '--include=dev', '--no-audit', '--no-fund'] : ['install', '--omit=dev', '--no-audit', '--no-fund'], dir);
}

/** Newest modification time of any file under the given paths. */
function newestMtime(paths) {
  let newest = 0;
  const walk = (p) => {
    if (!fs.existsSync(p)) return;
    const st = fs.statSync(p);
    if (st.isDirectory()) fs.readdirSync(p).forEach((f) => walk(path.join(p, f)));
    else newest = Math.max(newest, st.mtimeMs);
  };
  paths.forEach(walk);
  return newest;
}

function needsBuild() {
  if (process.env.FORCE_BUILD === '1') return true;
  if (process.env.SKIP_BUILD === '1') return false;
  if (!fs.existsSync(DIST_INDEX)) return true;
  const srcTime = newestMtime([
    path.join(CLIENT, 'src'),
    path.join(CLIENT, 'public'),
    path.join(CLIENT, 'index.html'),
    path.join(CLIENT, 'vite.config.js'),
    path.join(CLIENT, 'package.json'),
  ]);
  return srcTime > fs.statSync(DIST_INDEX).mtimeMs;
}

(async () => {
  log(`Node ${process.version}`);
  const [major] = process.versions.node.split('.').map(Number);
  if (major < 18) {
    console.error('[cv] Node.js 18 or newer is required. Change the Docker image in your panel.');
    process.exit(1);
  }

  ensureDeps(SERVER, false);

  if (needsBuild()) {
    ensureDeps(CLIENT, true);
    log('Building the website ...');
    run(['run', 'build'], CLIENT);
  } else {
    log('Website already built, skipping build.');
  }

  process.env.PORT = process.env.SERVER_PORT || process.env.PORT || '3001';
  log(`Starting server on port ${process.env.PORT} ...`);
  await import(pathToFileURL(path.join(SERVER, 'index.js')).href);
})().catch((err) => {
  console.error('[cv] Failed to start:', err);
  process.exit(1);
});
