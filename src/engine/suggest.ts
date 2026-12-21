// Chooses the exercise on the Today page. It likes variety: first the kinds you have not done for longest, then the exercises.
// It stays the same all day, until you ask for another one.
import type { Exercise } from '../content/types';
import type { Entry } from '../data/schema';
import { localDate, ms } from '../data/dates';

export type Length = 'short' | 'medium' | 'long';
export const lengthOf = (minutes: number): Length => (minutes <= 5 ? 'short' : minutes <= 10 ? 'medium' : 'long');

/** A number that looks random but is always the same for the same text. */
function mix(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function inOrder(all: Exercise[], entries: Entry[], now: Date, length: Length): Exercise[] {
  const fits = all.filter((e) => lengthOf(e.minutes) === length);
  const list = fits.length ? fits : all;
  const lastDone = new Map<string, number>(), lastKind = new Map<string, number>();
  const kindOf = new Map(all.map((e) => [e.id, e.kind]));
  for (const e of entries) {
    if (!e.exerciseId) continue;
    const t = ms(e.at), kind = kindOf.get(e.exerciseId);
    lastDone.set(e.exerciseId, Math.max(lastDone.get(e.exerciseId) ?? 0, t));
    if (kind) lastKind.set(kind, Math.max(lastKind.get(kind) ?? 0, t));
  }
  const today = localDate(now);
  return [...list].sort((a, b) =>
    (lastKind.get(a.kind) ?? 0) - (lastKind.get(b.kind) ?? 0)
    || (lastDone.get(a.id) ?? 0) - (lastDone.get(b.id) ?? 0)
    || mix(today + a.id) - mix(today + b.id));
}

export function suggest(all: Exercise[], entries: Entry[], now: Date, length: Length, another: number): Exercise | null {
  const list = inOrder(all, entries, now, length);
  return list.length ? list[another % list.length] : null;
}
