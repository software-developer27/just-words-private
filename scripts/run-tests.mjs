// Runs every tests/*.test.ts, once for each time zone (dates are where apps like this go wrong).
// Use: npm run test        or: npm run test -- content     (only files with "content" in the name)
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv.slice(2);
const files = readdirSync(join(root, 'tests'))
  .filter((f) => f.endsWith('.test.ts') && (only.length === 0 || only.some((o) => f.includes(o))))
  .sort().map((f) => join(root, 'tests', f));

const zones = ['Europe/Ljubljana', 'America/New_York'];
for (const tz of zones) {
  console.log(`\nTests in time zone ${tz}`);
  const r = spawnSync(process.execPath, ['--import', 'tsx', '--test', '--test-reporter=dot', ...files], { cwd: root, stdio: 'inherit', env: { ...process.env, TZ: tz } });
  if (r.status !== 0) { console.error(`\nSome tests failed (time zone ${tz}).`); process.exit(r.status ?? 1); }
}
console.log(`\nAll tests passed in ${zones.join(' and ')}.`);
