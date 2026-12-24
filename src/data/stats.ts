// The numbers on the My changes page. No screen code here, so they are easy to test.
import type { Entry, Store } from './schema';
import { addDays, appDay, appDayOf, daysBetween, ms, type LocalDate } from './dates';

export interface BeforeAfter { exerciseId: string; title: string; times: number; pairs: number; before: number; after: number }

const average = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;

/** For each exercise: how often it was done, and the averages for one question where both numbers were given. */
export function beforeAfter(s: Store, measure: string): BeforeAfter[] {
  const by = new Map<string, Entry[]>();
  for (const e of s.entries) if (e.exerciseId && e.finished) by.set(e.exerciseId, [...(by.get(e.exerciseId) ?? []), e]);
  return [...by].map(([exerciseId, list]) => {
    const both = list.filter((e) => typeof e.before[measure] === 'number' && typeof e.after[measure] === 'number');
    return {
      exerciseId, title: list[list.length - 1].title, times: list.length, pairs: both.length,
      before: both.length ? average(both.map((e) => e.before[measure] as number)) : 0,
      after: both.length ? average(both.map((e) => e.after[measure] as number)) : 0,
    };
  }).sort((a, b) => b.times - a.times || a.title.localeCompare(b.title));
}

/** The last app days for one daily question; days without an answer are left out. */
export function dayLine(s: Store, measure: string, days: number, now: Date): { date: LocalDate; n: number }[] {
  const today = appDay(now), from = addDays(today, -(days - 1));
  return s.days.filter((d) => d.date >= from && d.date <= today && typeof d.values[measure] === 'number').map((d) => ({ date: d.date, n: d.values[measure] as number }));
}


export { daysBetween };

/** App days since the last look back, or since the first entry. null = too early to ask. */
export function lookBackDue(s: Store, every: number, now: Date): { first: boolean; days: number } | null {
  const last = s.lookBacks[s.lookBacks.length - 1];
  const start = last ? appDayOf(last.at) : s.entries[0] ? appDayOf(s.entries[0].at) : null;
  if (!start) return null;
  const days = daysBetween(start, appDay(now));
  return days >= every ? { first: !last, days } : null;
}

/** Everything is in one browser, so Today says it when the last backup is more than this many days old. */
export const BACKUP_DAYS = 30;
/** Is it time for a backup? Without one, the first entry counts. Nothing new since the last backup means no line. */
export function backupDue(s: Store, now: Date): boolean {
  const from = s.lastBackupAt ?? s.entries[0]?.startedAt ?? s.insults[0]?.createdAt, last = s.entries[s.entries.length - 1];
  if (!from || daysBetween(appDayOf(from), appDay(now)) <= BACKUP_DAYS) return false;
  return !s.lastBackupAt || (!!last && ms(last.at) > ms(s.lastBackupAt)) || s.days.some((d) => ms(d.updatedAt) > ms(s.lastBackupAt!));
}

/** 4 stays 4, and 4.25 becomes 4.3 */
export const oneDecimal = (n: number): string => String(Math.round(n * 10) / 10);
