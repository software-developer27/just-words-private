// Backup files: the whole data as one JSON file, and reading one back.
import { APP, VERSION } from '../config';
import type { Store } from './schema';
import { readStore } from './read';
import { isoLocal, localDate } from './dates';

export const backupName = (now: Date) => `${APP.slug}-backup_${localDate(now)}.json`;
/** What was here before "Replace everything with it". */
export const nameBeforeReplacing = (now: Date) => `${APP.slug}-backup_before-replacing_${localDate(now)}.json`;

export function makeBackup(s: Store, now: Date): string {
  return JSON.stringify({ app: APP.slug, kind: 'backup', appVersion: VERSION, savedAt: isoLocal(now), data: s }, null, 2);
}

export type Backup = { ok: true; store: Store; leftOut: number } | { ok: false; why: 'not a backup' | 'newer' };

export function readBackup(text: string, now: Date): Backup {
  let f: { app?: unknown; kind?: unknown; data?: unknown };
  try { f = JSON.parse(text); } catch { return { ok: false, why: 'not a backup' }; }
  if (!f || typeof f !== 'object' || f.kind !== 'backup' || f.app !== APP.slug) return { ok: false, why: 'not a backup' };
  const r = readStore(f.data, isoLocal(now));
  return r.ok ? r : { ok: false, why: r.why === 'newer' ? 'newer' : 'not a backup' };
}
