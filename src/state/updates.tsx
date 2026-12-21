// New versions: notices when one is ready, and the button "Look for a new version".
// A new version never starts by itself while you are writing. It starts when you press "Update now", or the next time you open the app.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { isNewer, shortVersion, VERSION } from '../config';

export type LookResult = 'looking' | 'newest' | 'cannot' | { found: string } | null;
interface Ctx { ready: boolean; updateNow: () => void; look: () => void; result: LookResult }
const UpdatesContext = createContext<Ctx>({ ready: false, updateNow: () => {}, look: () => {}, result: null });
export const useUpdates = () => useContext(UpdatesContext);

/** The version that is online now. Read from version.json, never from the copy saved for offline use. */
async function onlineVersion(): Promise<string> {
  const r = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('not online');
  return shortVersion(String(((await r.json()) as { version?: unknown }).version));
}

const HOUR = 3_600_000;

export function UpdatesProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [result, setResult] = useState<LookResult>(null);
  const reg = useRef<ServiceWorkerRegistration | undefined>(undefined);
  const apply = useRef<(reload?: boolean) => Promise<void>>(async () => { location.reload(); });
  const lastLook = useRef(Date.now());

  useEffect(() => {
    apply.current = registerSW({
      immediate: true,
      onNeedRefresh: () => setReady(true),
      onRegisteredSW: (_url, r) => { reg.current = r; },
    });
    // An installed app can stay open for days, so look again when you come back to it (at most once an hour).
    const onVisible = () => {
      if (document.visibilityState !== 'visible' || Date.now() - lastLook.current < HOUR) return;
      lastLook.current = Date.now();
      reg.current?.update().catch(() => { /* offline */ });
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  const updateNow = useCallback(() => { void apply.current(true); }, []);

  const look = useCallback(() => {
    setResult('looking');
    lastLook.current = Date.now();
    onlineVersion().then(async (v) => {
      if (!isNewer(v, VERSION)) { setResult('newest'); return; }
      await reg.current?.update().catch(() => undefined);
      setResult({ found: v });
    }).catch(() => setResult('cannot'));
  }, []);

  const value = useMemo(() => ({ ready, updateNow, look, result }), [ready, updateNow, look, result]);
  return <UpdatesContext.Provider value={value}>{children}</UpdatesContext.Provider>;
}
