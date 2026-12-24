// Build settings. Name, colours and the key for saved data come from app.config.json; the version comes from package.json.
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';
import { MINUTE_ON_ICON, T } from './src/content/texts';

const read = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const pkg = read('./package.json') as { version: string };
const app = read('./app.config.json') as {
  name: string; shortName: string; slug: string; description: string; themeColor: string; backgroundColor: string;
};

/** Fills in index.html, and writes version.json next to the app, so anyone can see which version is online. */
function appDetails(): Plugin {
  return {
    name: 'app-details',
    transformIndexHtml: (html) => html
      .replaceAll('%APP_NAME%', app.name)
      .replaceAll('%APP_DESCRIPTION%', app.description)
      .replaceAll('%STORAGE_KEY%', `${app.slug}/data`),
    generateBundle() {
      this.emitFile({
        type: 'asset', fileName: 'version.json',
        source: JSON.stringify({ app: app.slug, version: pkg.version }) + '\n',
      });
    },
  };
}

export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    react(),
    appDetails(),
    VitePWA({
      strategies: 'generateSW',
      registerType: 'prompt', // a new version waits until you press "Update now" or close the app, so it never interrupts your writing
      injectRegister: false,
      includeAssets: ['icon.svg'],
      manifest: {
        name: app.name,
        short_name: app.shortName,
        description: app.description,
        lang: 'en',
        id: './',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: app.backgroundColor,
        theme_color: app.themeColor,
        // A long press on the app icon (Android): "A calm minute" opens the minute at once.
        shortcuts: [{ name: T.today.minute, short_name: MINUTE_ON_ICON, url: './#/minute', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }] }],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest,woff2}'], // version.json stays out, so it is always read fresh
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/version\.json$/],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
  ],
});
