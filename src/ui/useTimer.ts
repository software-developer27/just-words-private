// A timer for one step: time left, start, pause, and a soft sound and a short vibration at the end.
// While it runs, the screen stays on (Android and most computers).
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Timer } from '../data/schema';
import { changeOpen } from '../data/actions';
import { goOn, isRunning, leftMs, newTimer, pause } from '../engine/timer';
import { useApp } from '../state/app';

let audio: AudioContext | null = null;
/** Browsers allow sound only after a tap, so this is called when you press Start. */
const wakeSound = () => { try { audio ??= new AudioContext(); void audio.resume(); } catch { /* no sound here */ } };

function softBell() {
  if (!audio) return;
  const t = audio.currentTime;
  for (const [hz, loud] of [[440, 0.16], [880, 0.05]] as const) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(loud, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + 3);
  }
}

export function useTimer(key: string, minutes: number) {
  const { store, update } = useApp();
  const saved = store.open?.timer;
  const timer: Timer = saved?.step === key ? saved : newTimer(key, minutes);
  const running = isRunning(timer);
  const [now, setNow] = useState(() => Date.now());
  const sound = store.settings.sound;
  const left = leftMs(timer, now);
  const over = timer.endsAt !== null && left === 0;
  const rang = useRef(over); // do not ring again when the page is opened after the end

  useEffect(() => {
    if (!running || over) return;
    const i = window.setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(i);
  }, [running, over]);

  useEffect(() => {
    if (!over) { rang.current = false; return; }
    if (rang.current) return;
    rang.current = true;
    if (sound) softBell();
    navigator.vibrate?.([200, 120, 200]);
  }, [over, sound]);

  useEffect(() => {
    if (!running || over) return;
    let lock: WakeLockSentinel | undefined, stopped = false;
    const ask = () => navigator.wakeLock?.request('screen').then((l) => { if (stopped) void l.release(); else lock = l; }).catch(() => undefined);
    void ask();
    const again = () => { if (document.visibilityState === 'visible') void ask(); };
    document.addEventListener('visibilitychange', again);
    return () => { stopped = true; document.removeEventListener('visibilitychange', again); void lock?.release().catch(() => undefined); };
  }, [running, over]);

  const set = useCallback((t: Timer) => { setNow(Date.now()); update((s, n) => changeOpen(s, { timer: t }, n)); }, [update]);
  return {
    left, running: running && !over, over, started: running || timer.left < timer.total, elapsed: timer.total - left, total: timer.total,
    go: () => { wakeSound(); set(goOn(timer, Date.now())); },
    pause: () => set(pause(timer, Date.now())),
    again: () => { wakeSound(); set(goOn(newTimer(key, minutes), Date.now())); },
  };
}
