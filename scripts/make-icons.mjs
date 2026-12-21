// Draws public/icon.svg as the PNG icons that Android needs for an installed app.
// Use: npm run icons     (set CHROME_PATH to use a browser that is already installed)
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const svg = readFileSync(join(folder, 'icon.svg'), 'utf8');
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ deviceScaleFactor: 1 });
// "maskable": Android cuts its own shape, so the colour must reach the edges.
for (const [name, size, round] of [['icon-192.png', 192, true], ['icon-512.png', 512, true], ['icon-maskable-512.png', 512, false]]) {
  await page.setViewportSize({ width: size, height: size });
  const picture = (round ? svg : svg.replace(/ rx="\d+"/, '')).replace('<svg ', `<svg width="${size}" height="${size}" `);
  await page.setContent(`<html><body style="margin:0;background:transparent">${picture}</body></html>`);
  await page.screenshot({ path: join(folder, name), omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
}
await browser.close();
console.log('The icons are in public/.');
