// Puts this version online: checks it, saves it on GitHub (private), and waits until Cloudflare has published it.
// Use: npm run go-live              asks once before it uploads
//      npm run go-live -- --yes     does not ask
//      npm run go-live -- --look    only shows what is online now
// The first time it also creates the GitHub repository and explains how to connect Cloudflare.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const short = (v) => v.replace(/^(\d+\.\d+)\.0$/, '$1');
const app = json('app.config.json');
const version = short(json('package.json').version);
const news = json('src/content/versions.json')[0];
const repo = `${app.slug}-app`;
const address = (app.address || '').replace(/\/+$/, '');
const flags = new Set(process.argv.slice(2));
const MINUTES = Number(process.env.GO_LIVE_MINUTES || 10), PAUSE = Number(process.env.GO_LIVE_PAUSE || 10);

const say = (s = '') => console.log(s);
const stop = (s) => { console.error(`\n${s}\n`); process.exit(1); };
/** Runs a program quietly and gives back what it printed. */
const ask = (cmd, args) => { const r = spawnSync(cmd, args, { cwd: root, encoding: 'utf8' }); return { ok: r.status === 0, out: (r.stdout || '').trim(), err: (r.stderr || '').trim(), missing: r.error?.code === 'ENOENT' }; };
/** Runs a program and shows what it does. */
const run = (cmd, args) => spawnSync(cmd, args, { cwd: root, stdio: 'inherit' }).status === 0;
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };

/** The version that is online now; null if nothing is there yet. */
async function online() {
  if (!address) return null;
  try {
    const r = await fetch(`${address}/version.json?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const v = await r.json();
    return v.app === app.slug ? short(String(v.version)) : null;
  } catch { return null; }
}

const FIRST_TIME = `
Only the first time: connect Cloudflare to GitHub (about 5 minutes)

  1. Open https://dash.cloudflare.com and go to Workers & Pages, Create application, GitHub.
  2. Choose the repository "${repo}".
     Not in the list? On GitHub: Settings, Applications, Cloudflare Workers and Pages, Configure: All repositories.
  3. Fill in exactly:
       Project name     ${app.slug}
       Build command    npm run check
       Deploy command   npx wrangler deploy
  4. Press Save and Deploy, and wait until the build has finished.
  5. The app is now at ${address || `https://${app.slug}.<your Cloudflare name>.workers.dev`}
${address ? '     Check it with: npm run go-live -- --look' : '     Write this address into app.config.json, after "address".'}

After this, "npm run go-live" does everything by itself.`;

say(`${app.name}, version ${version}: ${news.title}`);
const now = await online();
if (address) say(now ? `Online now: version ${now}` : `Online now: nothing yet at ${address}`);
if (flags.has('--look')) process.exit(0);

if (now === version) {
  const changed = ask('git', ['status', '--porcelain']).out !== '' || ask('git', ['log', '--oneline', '@{u}..HEAD']).out !== '';
  if (!changed) { say('\nThis version is already online. There is nothing to do.'); process.exit(0); }
  stop(`You changed something, but the number is still ${version}. Give this update its own number first, then run this again:\n\n  npm run new-version -- "Short title" "What changed"`);
}
if (now && newer(now, version)) stop(`Version ${now} is online, but this folder has the older version ${version}. Is this the right folder?`);

say('\n1. Checking the app');
if (!run('npm', ['run', '--silent', 'check'])) stop('The check found a problem, so nothing was uploaded. Give the red lines above to Claude.');

if (ask('git', ['--version']).missing) stop('Git is missing. Install it once with:\n\n  sudo dnf install git');
if (!existsSync(join(root, '.git')) && !ask('git', ['init', '-b', 'main']).ok) stop('Could not start Git in this folder.');
if (!ask('git', ['config', 'user.email']).out) stop('Git does not know you yet. Do this once, with your own name and address:\n\n  git config --global user.name "Your name"\n  git config --global user.email "you@example.com"');

const hasRemote = ask('git', ['remote', 'get-url', 'origin']).ok;
if (!hasRemote) {
  if (ask('gh', ['--version']).missing) stop('The GitHub program is missing. Do this once, then run this again:\n\n  sudo dnf install gh\n  gh auth login');
  if (!ask('gh', ['auth', 'status']).ok) stop('You are not signed in to GitHub in the terminal. Do this once, then run this again:\n\n  gh auth login');
}

if (!flags.has('--yes')) {
  if (!process.stdin.isTTY) stop('Nothing was uploaded, because nobody could be asked. Use: npm run go-live -- --yes');
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const a = await rl.question(`\n2. Upload version ${version} to ${hasRemote ? 'GitHub' : `a new private repository "${repo}" on GitHub`}? (Y/n) `);
  rl.close();
  if (/^n/i.test(a.trim())) { say('Nothing was uploaded.'); process.exit(0); }
} else say(`\n2. Uploading version ${version} to GitHub`);

ask('git', ['add', '-A']);
if (ask('git', ['status', '--porcelain']).out && !run('git', ['commit', '--quiet', '-m', `Version ${version}: ${news.title}`, '-m', news.points.map((p) => `- ${p}`).join('\n')])) stop('Git could not save this version.');
if (!ask('git', ['rev-parse', '-q', '--verify', `refs/tags/v${version}`]).ok) ask('git', ['tag', `v${version}`]);
if (!hasRemote) {
  if (!run('gh', ['repo', 'create', repo, '--private', '--source=.', '--remote=origin'])) stop(`Could not create the repository "${repo}" on GitHub. Does it exist already? Then connect it:\n\n  git remote add origin https://github.com/<your GitHub name>/${repo}.git`);
}
if (!run('git', ['push', '--quiet', '-u', 'origin', 'HEAD:main'])) stop('GitHub did not accept the upload. Try: gh auth login. Then run this again.');
ask('git', ['push', '--quiet', 'origin', `v${version}`]);
say('   Saved on GitHub.');

if (!now) { say(FIRST_TIME); process.exit(0); }

say('\n3. Cloudflare is publishing it. This usually takes 1 to 3 minutes.');
for (const end = Date.now() + MINUTES * 60_000; Date.now() < end;) {
  await new Promise((r) => setTimeout(r, PAUSE * 1000));
  if ((await online()) === version) {
    say(`\nVersion ${version} is online: ${address}\nIn the app on your phone: Settings, "Look for a new version".`);
    process.exit(0);
  }
  process.stdout.write('.');
}
stop(`Version ${version} is not online after ${MINUTES} minutes. Look at these, in this order:
  1. GitHub, repository "${repo}": is there a red cross next to the newest change? Open it, and copy the end of the build log.
  2. Cloudflare, Workers & Pages, ${app.slug}, Deployments: is the newest one from today?
  3. No new build at all? On GitHub: Settings, Applications, Cloudflare Workers and Pages, Configure: All repositories.
Give what you find to Claude.`);
