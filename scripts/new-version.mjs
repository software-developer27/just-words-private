// Gives this update its own number, and writes down what changed. The number then shows in Settings, in About and in the zip name.
// Use: npm run new-version -- "Clearer texts" "All buttons say what they do" "Three new exercises"
//      npm run new-version -- 2.0 "New structure" "..."       (a number of your own)
// Without a number it takes the next one: 1.0, 1.1, 1.2 ... 1.9, 1.10. A bug repaired the same day can be 1.2.1.
import { readFileSync, writeFileSync } from 'node:fs';

const file = (p) => new URL(`../${p}`, import.meta.url);
const read = (p) => JSON.parse(readFileSync(file(p), 'utf8'));
const write = (p, v) => writeFileSync(file(p), JSON.stringify(v, null, 2) + '\n');

const args = process.argv.slice(2);
const own = /^\d+\.\d+(\.\d+)?$/.test(args[0] ?? '') ? args.shift() : null;
const [title, ...points] = args;
const pkg = read('package.json');
const now = pkg.version.split('.').map(Number);
const next = own ?? `${now[0]}.${now[1] + 1}`;
const parts = next.split('.').map(Number);
const bigger = [0, 1, 2].map((i) => (parts[i] ?? 0) - now[i]).find((d) => d !== 0) > 0;

if (!title || points.length === 0) {
  console.error('Please say what changed: a short title, and at least one point in plain words.\n  npm run new-version -- "Clearer texts" "All buttons now say what they do"');
  process.exit(1);
}
if (!bigger) { console.error(`Version ${next} is not newer than ${pkg.version}.`); process.exit(1); }

const full = parts.length === 2 ? `${next}.0` : next;
const shown = full.replace(/^(\d+\.\d+)\.0$/, '$1');
const d = new Date();
const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

pkg.version = full; write('package.json', pkg);
try { const lock = read('package-lock.json'); lock.version = full; if (lock.packages?.['']) lock.packages[''].version = full; write('package-lock.json', lock); } catch { /* no lock file */ }
write('src/content/versions.json', [{ version: shown, date, title, points }, ...read('src/content/versions.json')]);
console.log(`This is now version ${shown}. Next: npm run check`);
