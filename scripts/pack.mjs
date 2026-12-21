// Makes the zip that is handed over: delivery/<slug>-app_v<version>.zip, with everything needed and nothing else.
// Use: npm run pack     (run "npm run check" first)
import { zipSync } from 'fflate';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['node_modules', 'dist', 'dev-dist', 'delivery', '.git', '.wrangler', 'e2e-results', 'test-results', 'playwright-report']);
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const { slug } = json('app.config.json');
const version = json('package.json').version.replace(/^(\d+\.\d+)\.0$/, '$1');

const files = {};
const add = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name) || e.name.endsWith('.log') || e.name === '.DS_Store') continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) add(full);
    else files[`${slug}-app/${relative(root, full).split(sep).join('/')}`] = new Uint8Array(readFileSync(full));
  }
};
add(root);
mkdirSync(join(root, 'delivery'), { recursive: true });
const name = `${slug}-app_v${version}.zip`;
writeFileSync(join(root, 'delivery', name), zipSync(files, { level: 9 }));
console.log(`delivery/${name}: ${Object.keys(files).length} files.`);
