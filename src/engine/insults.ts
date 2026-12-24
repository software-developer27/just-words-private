// Old insults, the ways to work on them, the questions after seven days, and the practice for next time. No screens here, so it is easy to test.
import { CALM, MONTH, PRACTICE, REASONS, exerciseById, wayById, type WayStep } from '../content/exercises';
import type { Entry, For, Insult, OpenExercise, Store } from '../data/schema';
import { appDayOf, daysBetween, ms, type LocalDate } from '../data/dates';
import { lastAnswer } from './exercise';
import { cardLines } from './tokens';

/** Lightest first; insults without a number after those with one; Later at the end. */
export function lightestFirst(list: Insult[]): Insult[] {
  const w = (i: Insult) => (i.weight === null ? 11 : i.weight);
  return [...list].sort((a, b) => Number(a.state === 'later') - Number(b.state === 'later') || w(a) - w(b) || ms(a.createdAt) - ms(b.createdAt));
}

export const isHeavy = (i: Insult) => i.weight !== null && i.weight >= 7;

/** Rule 3 and 4: the lightest "On my list" with 2 to 6; if there is none, the lightest under 2. Never one marked Later, never 7 or more. */
export function suggestInsult(s: Store): Insult | null {
  const list = lightestFirst(s.insults.filter((i) => i.state === 'list' && i.weight !== null && i.weight < 7));
  return list.find((i) => i.weight! >= 2) ?? list.find((i) => i.weight! < 2) ?? null;
}

/** The insult on its way, if there is one. */
export const onItsWay = (s: Store): Insult | null => s.insults.find((i) => i.state === 'next' && wayById(i.way)) ?? null;

/** The step a new way starts with: if the sentence was already found, the way skips "Find the sentence it left behind". */
export function firstStep(i: Insult, wayId: string): number {
  const w = wayById(wayId);
  return w && w.steps[0].ex === 'find-the-sentence' && i.sentence.trim() ? 1 : 0;
}

/** The next step of the way of this insult. On the computer, "A truer sentence about me" is offered all at once instead of three parts. */
export function nextStep(i: Insult, wide: boolean): { step: WayStep; index: number; total: number } | null {
  const w = wayById(i.way);
  if (!w || i.state !== 'next' || i.step >= w.steps.length) return null;
  let step = w.steps[i.step];
  if (wide && step.ex === 'truer-sentence' && step.part === 1) step = { ex: 'truer-sentence', form: 'all' };
  return { step, index: i.step, total: w.steps.length };
}

/** After a step of a way is finished: the next step, or the end of the way. */
export function stepAfter(i: Insult, form: string | undefined): { step: number; done: boolean } {
  const w = wayById(i.way);
  if (!w) return { step: i.step, done: false };
  const step = form === 'all' && w.steps[i.step]?.ex === 'truer-sentence' ? w.steps.length : i.step + 1;
  return { step, done: step >= w.steps.length };
}

/** Is this exercise the next step of the way of the insult it is about? Then it counts as that step, also when you opened it from Exercises. */
export function wayStepOf(s: Store, o: Pick<OpenExercise, 'exerciseId' | 'form' | 'part' | 'about' | 'for'>): For | undefined {
  if (o.for) return o.for;
  const i = s.insults.find((x) => x.id === o.about?.insult);
  const step = i?.state === 'next' ? wayById(i.way)?.steps[i.step] : undefined;
  if (!i || !step || step.ex !== o.exerciseId) return undefined;
  const fits = step.part ? o.form === 'all' || (o.form === step.form && (o.part ?? 1) === step.part) : !step.form || step.form === o.form;
  return fits ? { insult: i.id, kind: 'way', step: i.step } : undefined;
}

/** The word you last typed in an exercise about this insult, so that the next step of the way does not ask for it again. */
export function lastWord(s: Store, id: string): string {
  const e = [...s.entries].reverse().find((x) => x.about?.word && (x.about.insult === id || x.for?.insult === id));
  return e?.about?.word ?? '';
}

/** Rule 6: the two questions are due from day 7 after the last step, from 4:00. "Not now" hides them until the next day. */
export function checkDue(s: Store, today: LocalDate): Insult | null {
  const due = s.insults.filter((i) => i.checkDue && i.checkDue <= today && i.checkHidden !== today && i.state !== 'later');
  return due.sort((a, b) => a.checkDue!.localeCompare(b.checkDue!))[0] ?? null;
}

/** Entries about this insult, oldest first. */
export const entriesAbout = (s: Store, id: string): Entry[] => s.entries.filter((e) => e.exerciseId && (e.about?.insult === id || e.for?.insult === id));

/** Rule 7: "The same old insult, one month later" from day 30 after the first finished way, and once more from day 90 (at least 30 days
 *  after the first time), until it is done or skipped with "Not this time". Rule 3: never for an insult marked Later, or one that hurts 7 or more. */
export function monthDue(s: Store, today: LocalDate): Insult | null {
  const due = s.insults.filter((i) => {
    if (!i.firstWayDone || i.state === 'later' || isHeavy(i)) return false;
    const done = entriesAbout(s, i.id).filter((e) => e.exerciseId === MONTH && e.finished);
    const days = daysBetween(i.firstWayDone, today);
    const skippedFrom = (n: number) => !!i.monthSkipped && daysBetween(i.firstWayDone!, i.monthSkipped) >= n;
    if (done.length === 1 && daysBetween(appDayOf(done[0].at), today) < 30) return false;
    return (done.length === 0 && days >= 30 && !skippedFrom(30)) || (done.length === 1 && days >= 90 && !skippedFrom(90));
  });
  return due.sort((a, b) => a.firstWayDone!.localeCompare(b.firstWayDone!))[0] ?? null;
}

/** For My changes: hurt and belief before, right after, and after seven days. since = only the numbers from this app day on (the look back).
 *  A check without any number counts as skipped, so it never takes the place of an earlier one. */
export function insultNumbers(s: Store, i: Insult, since?: LocalDate) {
  const list = entriesAbout(s, i.id).filter((e) => !since || appDayOf(e.at) >= since);
  const checks = i.checks.filter((c) => (!since || appDayOf(c.at) >= since) && (c.hurt !== null || c.belief !== null));
  const first = list.find((e) => typeof e.before.hurt === 'number' || typeof e.before.belief === 'number');
  const lastCheck = checks[checks.length - 1];
  const until = lastCheck ? lastCheck.at : null;
  const after = [...list].reverse().find((e) => (until === null || ms(e.at) <= ms(until)) && (typeof e.after.hurt === 'number' || typeof e.after.belief === 'number'));
  return {
    before: { hurt: first?.before.hurt ?? null, belief: first?.before.belief ?? null },
    after: { hurt: after?.after.hurt ?? null, belief: after?.after.belief ?? null },
    seven: { hurt: lastCheck?.hurt ?? null, belief: lastCheck?.belief ?? null },
    worked: list.length > 0 || checks.length > 0,
  };
}

// ---- the practice for next time

/** The day an exercise was last finished. */
export function lastDone(s: Store, ex: string): LocalDate | null {
  let at: string | null = null;
  for (const e of s.entries) if (e.exerciseId === ex && e.finished && (!at || ms(e.at) > ms(at))) at = e.at;
  return at ? appDayOf(at) : null;
}

/** Rule 14 and 15: the first in the order whose rest days have passed; then the others, the one done longest ago first. */
export function practiceOrder(s: Store, today: LocalDate): string[] {
  const rows = PRACTICE.map((p, i) => {
    const last = lastDone(s, p.ex);
    const times = s.entries.filter((e) => e.exerciseId === p.ex && e.finished).length;
    const rest = p.restLater && times >= p.restLater.after ? p.restLater.rest : p.rest;
    return { ex: p.ex, i, last, ready: last === null || daysBetween(last, today) >= rest };
  });
  const ready = rows.filter((r) => r.ready);
  const waiting = rows.filter((r) => !r.ready).sort((a, b) => a.last!.localeCompare(b.last!) || a.i - b.i);
  return [...ready, ...waiting].map((r) => r.ex);
}

export const nextPractice = (s: Store, today: LocalDate, another: number): string => {
  const order = practiceOrder(s, today);
  return order[another % order.length];
};

/** "My reasons" has reasons in it: only then does Today offer to read them in the morning. */
export const reasonsWritten = (s: Store): boolean => cardLines(s, REASONS).length > 0 || !!lastAnswer(s.entries, REASONS, 'reasons');

/** The form a suggestion opens with: "Practise my sentence" once there is a calm sentence. */
export function formFor(s: Store, ex: string): string | undefined {
  if (ex === CALM && lastAnswer(s.entries, CALM, 'mine')) return 'practise';
  return exerciseById(ex)?.forms?.[0]?.id;
}
