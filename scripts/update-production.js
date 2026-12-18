// Updates the production folder on the server from the latest commit of this repo.
// Usage: node scripts/update-production.js
const { execFileSync, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..');
const TARGET = path.resolve(process.env.PRODUCTION_DIR || 'C:/stem-contracting-production');
const APP = 'stem-contracting';
const staging = path.join(TARGET, '.staging');
const previous = path.join(TARGET, '.previous');
// Only these are replaced. .env, ssl/ and logs/ belong to production and are kept.
const ITEMS = ['backend', 'site', 'cards', 'card-assets', 'server.js', 'certificate.js', 'ecosystem.config.js', 'version.txt'];

const git = (...args) => execFileSync('git', ['-C', REPO, ...args], { encoding: 'utf8' }).trim();
const run = (command, cwd) => execSync(command, { cwd, stdio: 'inherit' });
const clear = (dir) => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });

function swapIn() {
  clear(previous);
  fs.mkdirSync(previous);
  const moved = [];
  try {
    for (const item of ITEMS) {
      const live = path.join(TARGET, item);
      const step = { item, hadOld: fs.existsSync(live), placed: false };
      if (step.hadOld) fs.renameSync(live, path.join(previous, item));
      moved.push(step);
      fs.renameSync(path.join(staging, 'ready', item), live);
      step.placed = true;
    }
  } catch (error) {
    for (const { item, hadOld, placed } of moved.reverse()) {
      if (placed) clear(path.join(TARGET, item));
      if (hadOld) fs.renameSync(path.join(previous, item), path.join(TARGET, item));
    }
    throw error;
  }
  clear(previous);
}

// Restarts the site if it is already running. Never starts it, so a first launch stays a deliberate step.
function restart() {
  if (process.env.PRODUCTION_DIR) return console.log('Custom PRODUCTION_DIR: PM2 was not touched.');
  let apps;
  try {
    const output = execSync('pm2 jlist', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    apps = JSON.parse(output.slice(output.search(/\[(\{|\])/)));
  } catch {
    return console.warn(`Could not read PM2. If the site is running, run: pm2 restart ${APP}`);
  }
  const online = apps.some((app) => app.name === APP && app.pm2_env.status === 'online');
  if (!online) return console.log(`"${APP}" is not running in PM2, so nothing was restarted.`);
  run('pm2 startOrRestart ecosystem.config.js --update-env', TARGET);
}

function main() {
  if (git('status', '--porcelain')) {
    throw new Error('The repo has uncommitted changes. Commit them first, so production is never ahead of the repo.');
  }
  const commit = git('rev-parse', 'HEAD');
  const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
  const env = [path.join(TARGET, 'backend', '.env'), path.join(REPO, 'backend', '.env')].find((file) => fs.existsSync(file));
  if (!env) throw new Error('No backend/.env found in production or in the repo.');
  console.log(`Updating ${TARGET} to ${branch} (${commit.slice(0, 7)})`);

  fs.mkdirSync(path.join(TARGET, 'logs'), { recursive: true });
  fs.mkdirSync(path.join(TARGET, 'ssl'), { recursive: true });
  clear(staging);
  try {
    // Build from a clean checkout of the commit, so local files cannot slip in.
    const source = path.join(staging, 'source');
    const ready = path.join(staging, 'ready');
    fs.mkdirSync(ready, { recursive: true });
    execFileSync('git', ['clone', '--quiet', '--no-checkout', REPO, source], { stdio: 'inherit' });
    execFileSync('git', ['-C', source, 'checkout', '--quiet', '--detach', commit], { stdio: 'inherit' });
    run('npm ci --no-audit --no-fund', path.join(source, 'frontend'));
    run('npm run build', path.join(source, 'frontend'));
    run('npm ci --omit=dev --no-audit --no-fund', path.join(source, 'backend'));

    fs.copyFileSync(env, path.join(source, 'backend', '.env'));
    fs.renameSync(path.join(source, 'backend'), path.join(ready, 'backend'));
    fs.renameSync(path.join(source, 'frontend', 'dist'), path.join(ready, 'site'));
    for (const item of ['cards', 'card-assets', 'server.js', 'certificate.js', 'ecosystem.config.js']) {
      fs.renameSync(path.join(source, 'production', item), path.join(ready, item));
    }
    fs.writeFileSync(path.join(ready, 'version.txt'), `${commit}\n${branch}\n`);
    swapIn();
  } finally {
    clear(staging);
  }
  restart();
  console.log(`Production is now at ${commit.slice(0, 7)}.`);
}

try {
  main();
} catch (error) {
  console.error(`Update failed: ${error.message}`);
  process.exitCode = 1;
}
