// Name, short name and slug live in app.config.json; the version lives in package.json.
import app from '../app.config.json';

declare const __APP_VERSION__: string;

export const APP = app;
/** "1.0.0" in package.json is shown as 1.0, and "1.2.1" as 1.2.1. */
export const shortVersion = (v: string) => v.replace(/^(\d+\.\d+)\.0$/, '$1');
export const VERSION = shortVersion(typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.0.0');
/** Where the data is kept in this browser. It contains the slug, so never change the slug once you use the app. */
export const STORAGE_KEY = `${app.slug}/data`;
export const NOTES_KEY = `${app.slug}/app-notes`;

/** Is version a newer than version b? 1.10 is newer than 1.9. */
export function isNewer(a: string, b: string): boolean {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}
