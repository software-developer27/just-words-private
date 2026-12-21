// Holds the data in memory, saves it half a second after the last change, and keeps two open windows in step.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { NOTES_KEY, STORAGE_KEY, VERSION } from '../config';
import { isoLocal } from '../data/dates';
import { emptyStore, type Store } from '../data/schema';
import { readStore } from '../data/read';
import { clearFrom, loadFrom, memoryKV, saveTo, type KV } from '../data/storage';
import { mergeStores } from '../data/merge';
import { markSeen } from '../data/actions';
import { loadNotes, saveNotes, type AppNote } from '../data/appNotes';

interface Ctx {
  store: Store;
  /** Make a change. Returns the new data. */
  update: (f: (s: Store, now: Date) => Store) => Store;
  /** True when the browser does not save. A notice shows on every page. */
  saveFailed: boolean;
  /** Another window saved something, and this window took it over. */
  updatedElsewhere: boolean;
  dismissElsewhere: () => void;
  /** How many old entries could not be read; the untouched old text is kept for saving. */
  leftOut: number;
  oldCopy: string;
  dismissLeftOut: () => void;
  /** Data that cannot be read at all. Nothing is overwritten until you choose. */
  unreadable: string | null;
  startFresh: () => void;
  deleteAll: () => void;
  /** The app has changed since you last used it. */
  wasUpdated: boolean;
  dismissUpdated: () => void;
  notes: AppNote[];
  setNotes: (n: AppNote[]) => void;
}

const AppContext = createContext<Ctx | null>(null);
export const useApp = () => {
  const c = useContext(AppContext);
  if (!c) throw new Error('useApp outside AppProvider');
  return c;
};

function boot() {
  let memoryOnly = false;
  const kv: KV = (() => { try { localStorage.getItem('x'); return localStorage; } catch { memoryOnly = true; return memoryKV(); } })();
  const now = isoLocal(new Date());
  const raw = (() => { try { return kv.getItem(STORAGE_KEY) ?? ''; } catch { return ''; } })();
  const l = loadFrom(kv, now);
  if (l.status === 'unreadable') return { kv, memoryOnly, store: emptyStore(now), unreadable: l.raw, leftOut: 0, raw, wasUpdated: false };
  const wasUpdated = !l.fresh && l.store.seenVersion !== null && l.store.seenVersion !== VERSION;
  const store = l.store.seenVersion === null ? markSeen(l.store, VERSION) : l.store;
  return { kv, memoryOnly, store, unreadable: null, leftOut: l.leftOut, raw, wasUpdated };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const b = useMemo(boot, []);
  const [store, setStore] = useState(b.store);
  const [unreadable, setUnreadable] = useState(b.unreadable);
  const [saveFailed, setSaveFailed] = useState(b.memoryOnly);
  const [updatedElsewhere, setUpdatedElsewhere] = useState(false);
  const [leftOut, setLeftOut] = useState(b.leftOut);
  const [wasUpdated, setWasUpdated] = useState(b.wasUpdated);
  const [notes, keepNotes] = useState(() => loadNotes(b.kv, NOTES_KEY));
  const ref = useRef(store);
  const timer = useRef<number | null>(null);
  const failed = useRef(false);

  const flush = useCallback(() => {
    if (timer.current !== null) { clearTimeout(timer.current); timer.current = null; }
    if (unreadable !== null) return; // never overwrite data that could not be read
    const ok = saveTo(b.kv, ref.current);
    failed.current = !ok;
    setSaveFailed(b.memoryOnly || !ok);
  }, [b, unreadable]);

  const update = useCallback((f: (s: Store, now: Date) => Store) => {
    const next = f(ref.current, new Date());
    if (next !== ref.current) {
      ref.current = next;
      setStore(next);
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = window.setTimeout(flush, 500);
    }
    return next;
  }, [flush]);

  // Colours and text size sit on <html>; "system" removes the setting, so the device decides.
  const { theme, textSize } = store.settings;
  useEffect(() => {
    const d = document.documentElement;
    if (theme === 'system') d.removeAttribute('data-theme'); else d.setAttribute('data-theme', theme);
    if (textSize === 'normal') d.removeAttribute('data-text'); else d.setAttribute('data-text', textSize);
    // The bar at the top of an Android phone takes the colour of the page.
    const bar = () => document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(d).getPropertyValue('--paper').trim());
    bar();
    const m = matchMedia('(prefers-color-scheme: dark)');
    m.addEventListener('change', bar);
    return () => m.removeEventListener('change', bar);
  }, [theme, textSize]);

  useEffect(() => {
    // Another window saved. If this window has changes waiting, join both instead of dropping one.
    const adopt = (raw: string | null) => {
      if (!raw || failed.current || unreadable !== null) return;
      try {
        const r = readStore(JSON.parse(raw), isoLocal(new Date()));
        if (!r.ok || JSON.stringify(r.store) === JSON.stringify(ref.current)) return;
        const waiting = timer.current !== null;
        const next = waiting ? mergeStores(r.store, ref.current) : r.store;
        ref.current = next;
        setStore(next);
        setUpdatedElsewhere(true);
        if (waiting) { clearTimeout(timer.current!); timer.current = window.setTimeout(flush, 500); }
      } catch { /* cannot be read: ignore */ }
    };
    const onStorage = (e: StorageEvent) => { if (e.key === STORAGE_KEY) adopt(e.newValue); };
    // When the page closes, save only if something is waiting. Saving unchanged data could overwrite another window.
    const onHide = () => { if (timer.current !== null || failed.current) flush(); };
    const onVisible = () => {
      if (document.visibilityState === 'hidden') { onHide(); return; }
      try { adopt(b.kv.getItem(STORAGE_KEY)); } catch { /* blocked: the notice already shows */ }
    };
    addEventListener('storage', onStorage);
    addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onVisible);
    return () => { removeEventListener('storage', onStorage); removeEventListener('pagehide', onHide); document.removeEventListener('visibilitychange', onVisible); };
  }, [b, flush, unreadable]);

  const restart = useCallback(() => {
    if (timer.current !== null) { clearTimeout(timer.current); timer.current = null; }
    clearFrom(b.kv);
    const s = markSeen(emptyStore(isoLocal(new Date())), VERSION);
    ref.current = s; setStore(s); setUnreadable(null);
  }, [b]);

  const setNotes = useCallback((n: AppNote[]) => { keepNotes(n); if (!saveNotes(b.kv, NOTES_KEY, n)) setSaveFailed(true); }, [b]);
  const dismissElsewhere = useCallback(() => setUpdatedElsewhere(false), []);
  const dismissLeftOut = useCallback(() => setLeftOut(0), []);
  const dismissUpdated = useCallback(() => { setWasUpdated(false); update((s) => markSeen(s, VERSION)); }, [update]);

  const value = useMemo<Ctx>(() => ({
    store, update, saveFailed, updatedElsewhere, dismissElsewhere, leftOut, oldCopy: b.raw, dismissLeftOut,
    unreadable, startFresh: restart, deleteAll: restart, wasUpdated, dismissUpdated, notes, setNotes,
  }), [store, update, saveFailed, updatedElsewhere, dismissElsewhere, leftOut, b.raw, dismissLeftOut, unreadable, restart, wasUpdated, dismissUpdated, notes, setNotes]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
