import { defineConfig } from '@playwright/test';

// Browser checks run against the finished app (npm run build first).
// Set CHROME_PATH to use a browser that is already installed, for example /usr/bin/google-chrome or /usr/bin/chromium-browser.
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  workers: 1,
  reporter: [['list']],
  outputDir: './e2e-results',
  use: {
    baseURL: 'http://localhost:4173/',
    viewport: { width: 390, height: 780 }, // an Android phone
    deviceScaleFactor: 1,
    serviceWorkers: 'allow',
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:4173/',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
