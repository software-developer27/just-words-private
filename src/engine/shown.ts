// What a screen shows from earlier: your answers of this time or of an earlier time, and the sentences of the old insult.
// And which screens an exercise has now: Today, the first page of an exercise and the exercise itself all count with screensNow,
// so "screen 3 of 8" is the same everywhere.
import { MEASURES } from '../content/measures';
import { T } from '../content/texts';
import type { Exercise, Step } from '../content/types';
import type { OpenExercise, Store, Value } from '../data/schema';
import { aboutKey, asText, fieldsOf, isEmpty, screensOf, stepsOf, type Screen } from './exercise';
import { fillIn, tokens } from './tokens';

type Of<K extends Step['do']> = Extract<Step, { do: K }>;
/** covered = the whole text came from a covered field. question = the label is the whole question, not the beginning of a sentence. */
export interface Shown { label: string; text: string; covered?: boolean; question?: boolean }

const first = (ask: string | string[] | undefined): string => (ask === undefined ? '' : typeof ask === 'string' ? ask : ask[0]);

/** The label of a step or field in this exercise, for showing an answer of this time. */
function labelOf(ex: Exercise, o: OpenExercise, id: string): Omit<Shown, 'text'> {
  for (const s of stepsOf(ex, o.form, o.part)) {
    const f = fieldsOf(s, o.answers).find((x) => x.id === id);
    if (f) return { label: f.label ?? ('ask' in s ? first(s.ask) : ''), ...(f.covered ? { covered: true } : {}), ...(f.label ? {} : { question: true }) };
    if ('id' in s && s.id === id && 'ask' in s && s.ask) return { label: first(s.ask), question: true };
  }
  return { label: '' };
}

/** Earlier answers: from this time first, then from the newest entry of this exercise (about the same thing, if this one is about something). */
export function earlierOf(store: Store, ex: Exercise, o: OpenExercise, ids: string[], opts: { form?: string; sameAbout?: boolean; onlyBefore?: boolean } = {}): Shown[] {
  const out: Shown[] = [];
  const key = aboutKey(o.about);
  for (const id of ids) {
    if (!opts.onlyBefore && !opts.form && !isEmpty(o.answers[id])) { out.push({ ...labelOf(ex, o, id), text: asText(o.answers[id]) }); continue; }
    const e = [...store.entries].reverse().find((x) => x.exerciseId === ex.id && (!opts.form || x.form === opts.form)
      && (!(opts.sameAbout ?? !!key) || aboutKey(x.about) === key) && x.answers.some((a) => a.step === id && !isEmpty(a.value)));
    const a = e?.answers.find((x) => x.step === id);
    if (a) out.push({ label: a.ask, text: asText(a.value), covered: a.covered, ...(a.in ? {} : { question: true }) });
  }
  return out;
}

/** Leaves out the questions, where the content asks for it (onlyAnswers). */
const plain = (step: Step, items: Shown[]): Shown[] => (step.onlyAnswers ? items.map((x) => (x.question ? { ...x, label: '' } : x)) : items);

const insultNow = (store: Store, o: OpenExercise) => store.insults.find((x) => x.id === (o.about?.insult ?? o.for?.insult));

/** What an "earlier" step shows: the sentences of the old insult, or what you wrote another time. */
export function earlierItems(store: Store, ex: Exercise, o: OpenExercise, step: Of<'earlier'>): Shown[] {
  if (!step.insult) return plain(step, earlierOf(store, ex, o, step.from ?? [], { form: step.form, sameAbout: step.sameAbout, onlyBefore: true }));
  const i = insultNow(store, o);
  return i ? [{ label: T.insults.sentence, text: i.sentence }, { label: T.insults.truer, text: i.truer }].filter((x) => x.text.trim()) : [];
}

/** What stands above a step so that you can read or say it: the sentence of the old insult, and answers of this time. */
export function aboveStep(store: Store, ex: Exercise, o: OpenExercise, step: Step): Shown[] {
  const sentence = step.sentence ? insultNow(store, o)?.sentence.trim() : '';
  const now = (step.show ?? []).filter((id) => step.do === 'read' || step.do === 'write' || !isEmpty(o.answers[id]));
  return [...(sentence ? [{ label: T.insults.sentence, text: sentence }] : []), ...plain(step, earlierOf(store, ex, o, now))];
}

/** The rows of a rate step with several numbers: each with the text it is about. Empty rows are left out. */
export const rateRows = (step: Of<'rate'>, answers: Record<string, Value>, values: Record<string, string>): { text: string; row: { text: string; from?: string } }[] =>
  (step.rows ?? []).map((row) => ({ row, text: row.from ? asText(answers[row.from] ?? '').trim() : fillIn(row.text, values, '') })).filter((r) => r.text);

/** Is there anything on this screen? An "earlier" step without earlier answers, and a rate step without rows, are left out. */
export function stepShown(store: Store, ex: Exercise, o: OpenExercise, step: Step, values: Record<string, string>): boolean {
  if (step.do === 'earlier') return earlierItems(store, ex, o, step).length > 0;
  if (step.do === 'rate' && step.rows) return rateRows(step, o.answers, values).length > 0;
  return true;
}

/** Every screen of this exercise as it is now. */
export function screensNow(store: Store, ex: Exercise, o: OpenExercise, values: Record<string, string> = tokens(store, o, new Date())): Screen[] {
  return screensOf(ex, MEASURES, { open: o, store }, (s) => stepShown(store, ex, o, s, values));
}
