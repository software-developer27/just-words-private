// Holds the data in memory, saves it half a second after the last change, and keeps two open windows in step.
// Each window remembers what it last saved ("shared"), so when another window saves, only what really changed on each side counts.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { NOTES_KEY, STORAGE_KEY, VERSION } from '../config';
import { isoLocal } from '../data/dates';
import { emptyStore, type Store } from '../data/schema';
import { readStore } from '../data/read';
import { clearFrom, loadFrom, memoryKV, saveTo, type KV } from '../data/storage';
import { joinWindows } from '../data/merge';
import { keepAsUnfinished, markSeen, settleOpen } from '../data/actions';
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
  const store = settleOpen(l.store.seenVersion === null ? markSeen(l.store, VERSION) : l.store);
  return { kv, memoryOnly, store, unreadable: null, leftOut: l.leftOut, raw, wasUpdated };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const b = useMemo(boot, []);
  const [store, setStore] = useState(b.store);
  const [unreadable, setUnreadable] = useState(b.unreadable);
  const [dataFailed, setDataFailed] = useState(false);
  const [notesFailed, setNotesFailed] = useState(false);
  const saveFailed = b.memoryOnly || dataFailed || notesFailed;
  const [updatedElsewhere, setUpdatedElsewhere] = useState(false);
  const [leftOut, setLeftOut] = useState(b.leftOut);
  const [wasUpdated, setWasUpdated] = useState(b.wasUpdated);
  const [notes, keepNotes] = useState(() => loadNotes(b.kv, NOTES_KEY));
  const ref = useRef(store);
  /** What this window last saved, or took over from another window. null after "Delete everything". */
  const shared = useRef<Store | null>(b.unreadable === null ? b.store : null);
  /** The saved text that this window wrote or read last. Another text means that another window saved something. */
  const lastText = useRef(b.raw);
  const timer = useRef<number | null>(null);
  const failed = useRef(false);
  const notesRef = useRef(notes);
  const notesUnsaved = useRef(false);

  const flush = useCallback(() => {
    if (timer.current !== null) { clearTimeout(timer.current); timer.current = null; }
    if (unreadable !== null) return; // never overwrite data that could not be read
    const text = saveTo(b.kv, ref.current), ok = text !== null;
    failed.current = !ok;
    if (ok) { shared.current = ref.current; lastText.current = text; }
    setDataFailed(!ok);
    // A note for the next version that could not be saved is tried again; the notice stays until it is saved.
    if (notesUnsaved.current) { const n = saveNotes(b.kv, NOTES_KEY, notesRef.current); notesUnsaved.current = !n; setNotesFailed(!n); }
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
      if (!raw || raw === lastText.current || failed.current || unreadable !== null) return;
      try {
        const now = new Date();
        const r = readStore(JSON.parse(raw), isoLocal(now));
        if (!r.ok) return;
        lastText.current = raw;
        if (JSON.stringify(r.store) === JSON.stringify(ref.current)) return;
        const waiting = timer.current !== null;
        let next = r.store;
        if (waiting) {
          const j = joinWindows(shared.current, ref.current, r.store);
          next = j.dropped ? keepAsUnfinished(j.store, j.dropped, now) : j.store;
        }
        shared.current = r.store;
        ref.current = next;
        setStore(next);
        setUpdatedElsewhere(true);
        if (waiting) { clearTimeout(timer.current!); timer.current = window.setTimeout(flush, 500); }
      } catch { /* cannot be read: ignore */ }
    };
    // "Delete everything" in another window: this window empties too, and nothing waiting here brings the old data back.
    const emptied = () => {
      if (timer.current !== null) { clearTimeout(timer.current); timer.current = null; }
      const s = markSeen(emptyStore(isoLocal(new Date())), VERSION);
      ref.current = s; shared.current = null; setStore(s);
      notesRef.current = []; notesUnsaved.current = false; keepNotes([]); setNotesFailed(false);
      setUpdatedElsewhere(true);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || (e.key === STORAGE_KEY && e.newValue === null)) { if (unreadable === null) emptied(); return; }
      if (e.key === STORAGE_KEY) adopt(e.newValue);
      if (e.key === NOTES_KEY && e.newValue !== null) { const n = loadNotes(b.kv, NOTES_KEY); notesRef.current = n; keepNotes(n); }
    };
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
    lastText.current = '';
    const s = markSeen(emptyStore(isoLocal(new Date())), VERSION);
    ref.current = s; shared.current = null; setStore(s); setUnreadable(null); setDataFailed(false);
  }, [b]);

  /** "Delete everything": the data, the old copy, and the notes for the next version. */
  const deleteAll = useCallback(() => {
    restart();
    try { b.kv.removeItem(NOTES_KEY); } catch { /* nothing to do */ }
    notesRef.current = []; notesUnsaved.current = false; keepNotes([]); setNotesFailed(false);
  }, [b, restart]);

  const setNotes = useCallback((n: AppNote[]) => {
    notesRef.current = n; keepNotes(n);
    const ok = saveNotes(b.kv, NOTES_KEY, n);
    notesUnsaved.current = !ok; setNotesFailed(!ok);
  }, [b]);
  const dismissElsewhere = useCallback(() => setUpdatedElsewhere(false), []);
  const dismissLeftOut = useCallback(() => setLeftOut(0), []);
  const dismissUpdated = useCallback(() => { setWasUpdated(false); update((s) => markSeen(s, VERSION)); }, [update]);

  const value = useMemo<Ctx>(() => ({
    store, update, saveFailed, updatedElsewhere, dismissElsewhere, leftOut, oldCopy: b.raw, dismissLeftOut,
    unreadable, startFresh: restart, deleteAll, wasUpdated, dismissUpdated, notes, setNotes,
  }), [store, update, saveFailed, updatedElsewhere, dismissElsewhere, leftOut, b.raw, dismissLeftOut, unreadable, restart, deleteAll, wasUpdated, dismissUpdated, notes, setNotes]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
