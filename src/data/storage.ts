// The only code that reads or writes the browser's storage for your data (apart from the small colour script in index.html).
import { STORAGE_KEY } from '../config';
import { emptyStore, type Store } from './schema';
import { readStore } from './read';
import type { Time } from './dates';

export interface KV { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
/** The untouched text of older data, kept when something in it could not be read. */
export const OLD_COPY_KEY = `${STORAGE_KEY}/old-copy`;

export type Loaded =
  | { status: 'ok'; store: Store; fresh: boolean; leftOut: number }
  /** Nothing is overwritten until you decide. */
  | { status: 'unreadable'; raw: string };

export function loadFrom(kv: KV, now: Time): Loaded {
  let raw: string | null;
  try { raw = kv.getItem(STORAGE_KEY); } catch { raw = null; }
  if (raw === null) return { status: 'ok', store: emptyStore(now), fresh: true, leftOut: 0 };
  let v: unknown;
  try { v = JSON.parse(raw); } catch { return { status: 'unreadable', raw }; }
  const r = readStore(v, now);
  if (!r.ok) return { status: 'unreadable', raw };
  if (r.leftOut > 0) { try { kv.setItem(OLD_COPY_KEY, raw); } catch { /* full: the notice still offers a copy from memory */ } }
  return { status: 'ok', store: r.store, fresh: false, leftOut: r.leftOut };
}

/** The text that was saved; null if the browser refused (storage full or blocked). Then a notice shows on every page. */
export function saveTo(kv: KV, s: Store): string | null {
  const text = JSON.stringify(s);
  try { kv.setItem(STORAGE_KEY, text); return text; } catch { return null; }
}

export function clearFrom(kv: KV): void {
  try { kv.removeItem(STORAGE_KEY); kv.removeItem(OLD_COPY_KEY); } catch { /* nothing to do */ }
}

/** Storage in memory only: for tests, and when the browser blocks storage. */
export function memoryKV(init: Record<string, string> = {}): KV {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, removeItem: (k) => { m.delete(k); } };
}
