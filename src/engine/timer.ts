// Timers use the clock time at which they end, so they stay right when the phone sleeps or the page is loaded again.
import type { Timer } from '../data/schema';

export const newTimer = (step: string, minutes: number): Timer => ({ step, total: minutes * 60_000, endsAt: null, left: minutes * 60_000 });
export const leftMs = (t: Timer, now: number): number => (t.endsAt === null ? t.left : Math.max(0, t.endsAt - now));
export const isRunning = (t: Timer): boolean => t.endsAt !== null;
export const goOn = (t: Timer, now: number): Timer => ({ ...t, endsAt: now + t.left });
export const pause = (t: Timer, now: number): Timer => ({ ...t, endsAt: null, left: leftMs(t, now) });

/** "4:05" */
export function clock(ms: number): string {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export interface Breath { part: 'in' | 'hold' | 'out'; secondsLeft: number; size: number }

/** Where in the breath you are, after this many milliseconds. size goes from 0 (empty) to 1 (full). */
export function breathAt(elapsed: number, inS: number, holdS: number, outS: number): Breath {
  const t = (elapsed / 1000) % (inS + holdS + outS);
  const soft = (x: number) => 0.5 - Math.cos(Math.PI * x) / 2;
  if (t < inS) return { part: 'in', secondsLeft: Math.ceil(inS - t), size: soft(t / inS) };
  if (t < inS + holdS) return { part: 'hold', secondsLeft: Math.ceil(inS + holdS - t), size: 1 };
  return { part: 'out', secondsLeft: Math.ceil(inS + holdS + outS - t), size: 1 - soft((t - inS - holdS) / outS) };
}
