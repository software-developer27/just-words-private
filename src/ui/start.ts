// Starting an exercise from a page: as it is, with a form, about an old insult, or as the next step of a way.
import { useNavigate } from 'react-router-dom';
import { exerciseById } from '../content/exercises';
import type { Exercise } from '../content/types';
import { startExercise, type StartWith } from '../data/actions';
import type { About, Insult, Store } from '../data/schema';
import { formOf } from '../engine/exercise';
import { lastWord, nextStep } from '../engine/insults';
import { useApp } from '../state/app';

/** What an exercise about this insult is about: the insult, and its word or sentence where the exercise works with them.
 *  The word can also come from the step before: you type it only once in a way. */
export function aboutInsult(s: Store, ex: Exercise, i: Insult, form?: string): About {
  const kind = formOf(ex, form)?.about ?? ex.about;
  const a: About = { insult: i.id };
  const word = i.word || lastWord(s, i.id);
  if (kind === 'word' && word) a.word = word;
  if (kind === 'sentence' && i.sentence) a.sentence = i.sentence;
  return a;
}

/** The start of the next step of the way of this insult. */
export function wayStart(s: Store, i: Insult, wide: boolean): { ex: string; with: StartWith } | null {
  const n = nextStep(i, wide);
  const ex = n ? exerciseById(n.step.ex) : undefined;
  if (!n || !ex) return null;
  return { ex: ex.id, with: { form: n.step.form, part: n.step.part, for: { insult: i.id, kind: 'way', step: n.index }, about: aboutInsult(s, ex, i, n.step.form) } };
}

/** On a computer (wider than 900 px) the long forms come first, and the way offers "All at once". */
export const isWide = () => typeof window !== 'undefined' && window.innerWidth > 900;

/** Search parameters for the first page of an exercise, so that its Start button knows what it is about. */
export function exerciseLink(ex: string, w: StartWith = {}): string {
  const q = new URLSearchParams();
  if (w.form) q.set('form', w.form);
  if (w.part) q.set('part', String(w.part));
  if (w.for) { q.set('insult', w.for.insult); q.set('for', w.for.kind); if (w.for.step !== undefined) q.set('step', String(w.for.step)); }
  else if (w.about?.insult) q.set('insult', w.about.insult);
  const s = q.toString();
  return `/exercise/${ex}${s ? `?${s}` : ''}`;
}

/** replace = the exercise takes the place of this address, so "Back" does not start it again (the shortcut on the app icon). */
export function useStart() {
  const { update } = useApp();
  const nav = useNavigate();
  return (id: string, w: StartWith = {}, replace = false) => {
    const ex = exerciseById(id);
    if (!ex) return;
    update((s, now) => startExercise(s, ex, now, undefined, w));
    nav('/do', { replace });
  };
}
