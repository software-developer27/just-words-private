// The logic of doing an exercise, without any screen: which screens there are, which version of a question to show, what gets saved.
import type { AboutKind, Ask, Cond, Exercise, Field, Form, Measure, Step } from '../content/types';
import type { Answer, Entry, OpenExercise, Store, Value } from '../data/schema';

export type Screen = { kind: 'about' } | { kind: 'before' } | { kind: 'step'; index: number } | { kind: 'after' };

export const formsOf = (ex: Exercise): Form[] => ex.forms ?? [];
export const formOf = (ex: Exercise, id: string | undefined): Form | undefined => (ex.forms ? ex.forms.find((f) => f.id === id) ?? ex.forms[0] : undefined);

/** The steps of the exercise as it is done now: its own steps, or those of the chosen form and part. */
export function stepsOf(ex: Exercise, form?: string, part?: number): Step[] {
  if (!ex.forms) return ex.steps ?? [];
  const f = formOf(ex, form)!;
  if (f.parts) return f.parts[Math.min(Math.max(1, part ?? 1), f.parts.length) - 1];
  return f.steps ?? [];
}

/** Every step of every form, for tests and for the list of texts. */
export const allSteps = (ex: Exercise): Step[] => (ex.forms ? ex.forms.flatMap((f) => f.parts ? f.parts.flat() : f.steps ?? []) : ex.steps ?? []);

/** The questions asked before and after this exercise. */
export function measuresFor(ex: Exercise, all: Measure[], when: 'before' | 'after' = 'after'): Measure[] {
  const around = all.filter((m) => m.when.includes('exercise'));
  if (ex.numbers === 'both') return around;
  if (ex.numbers === 'hurt-after' && when === 'after') return around.filter((m) => m.id === 'hurt');
  return [];
}

/** Which "What is this about?" screen comes first. Opened from a way or a check, the insult is already known. */
export function aboutKindOf(ex: Exercise, o: Pick<OpenExercise, 'form' | 'for' | 'about'>): AboutKind {
  const kind = formOf(ex, o.form)?.about ?? ex.about;
  if (o.for) return kind === 'word' && !o.about?.word ? 'word' : 'none';
  return kind;
}

export const stepId = (s: Step): string | null => ('id' in s && s.id ? s.id : null);
/** A timer belongs to one step; steps without an id are known by their place. */
export const timerKey = (s: Step, index: number): string => stepId(s) ?? `step-${index}`;

/** What a condition needs to know. */
export interface Ctx { open: OpenExercise; store: Store }

export function holds(c: Cond | undefined, x: Ctx): boolean {
  if (!c) return true;
  if (c === 'old') return !!(x.open.about?.insult || x.open.for);
  if (c === 'ladder-edit') return !!x.open.ladderEdit || x.store.ladder.length === 0;
  return x.open.answers[c.step] === c.is;
}

/** Every screen of an exercise, in order: what it is about, the numbers before, the steps, the numbers after.
 *  "shown" decides about steps that need more than a condition (for example, an earlier answer to show). */
export function screensOf(ex: Exercise, all: Measure[], x: Ctx, shown: (s: Step) => boolean = () => true): Screen[] {
  const steps = stepsOf(ex, x.open.form, x.open.part);
  return [
    ...(aboutKindOf(ex, x.open) !== 'none' ? [{ kind: 'about' } as const] : []),
    ...(measuresFor(ex, all, 'before').length ? [{ kind: 'before' } as const] : []),
    ...steps.flatMap((s, index) => (holds(s.if, x) && shown(s) ? [{ kind: 'step', index } as const] : [])),
    ...(measuresFor(ex, all, 'after').length ? [{ kind: 'after' } as const] : []),
  ];
}

/** Takes the next version of a question each time the exercise is finished. */
export const askFor = (ask: Ask, round: number): string => (typeof ask === 'string' ? ask : ask[round % ask.length]);

/** The fields of a step: its own list, the list for the chosen option, or the step itself as one field. */
export function fieldsOf(s: Step, answers: Record<string, Value>): Field[] {
  if (s.do === 'write') {
    if (s.by) return s.by.fields[String(answers[s.by.step] ?? '')] ?? [];
    if (s.fields) return s.fields;
    const { id, hint, example, covered, exact, keep, saveTo, toList, deleteOffer, prefill, short, type } = s;
    return [{ id, hint, example, covered, exact, keep, saveTo, toList, deleteOffer, prefill, short, type }];
  }
  if (s.do === 'plan') return s.fields;
  if (s.do === 'choose') return [...(s.fields ?? []), ...s.options.flatMap((o) => (o.field && answers[s.id] === o.label ? [o.field] : []))];
  if (s.do === 'pick') return s.fields ?? [];
  return [];
}

/** All fields a form can have, also those that only appear for one choice. */
export function allFields(s: Step): Field[] {
  if (s.do === 'write' && s.by) return Object.values(s.by.fields).flat();
  if (s.do === 'choose') return [...(s.fields ?? []), ...s.options.flatMap((o) => (o.field ? [o.field] : []))];
  return fieldsOf(s, {});
}

export function isEmpty(v: Value | undefined): boolean {
  if (v === undefined) return true;
  if (typeof v === 'number') return false;
  if (typeof v === 'string') return v.trim() === '';
  return v.length === 0 || (v as (string | { text: string })[]).every((x) => (typeof x === 'string' ? x.trim() === '' : x.text.trim() === ''));
}

/** Empty lines are dropped when an exercise is saved. */
function tidy(v: Value): Value {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return v.trim();
  if (v.every((x) => typeof x === 'string')) return (v as string[]).map((x) => x.trim()).filter(Boolean);
  return (v as { label: string; text: string }[]).filter((p) => p.text.trim() !== '').map((p) => ({ label: p.label, text: p.text.trim() }));
}

/** The answers with their questions, ready to be saved as an entry. fill puts in the {brackets} of a question. */
export function answersOf(ex: Exercise, o: OpenExercise, fill: (s: string) => string = (s) => s): Answer[] {
  const out: Answer[] = [];
  const add = (a: Answer) => { if (!out.some((x) => x.step === a.step)) out.push(a); };
  for (const s of stepsOf(ex, o.form, o.part)) {
    const ask = 'ask' in s && s.ask ? fill(askFor(s.ask, o.round)) : '';
    const own = s.do === 'write' || s.do === 'plan' ? null : stepId(s);
    if (own && !isEmpty(o.answers[own]) && (ask || s.do === 'word')) add({ step: own, ask, value: tidy(o.answers[own]) });
    const fields = fieldsOf(s, o.answers);
    const single = s.do === 'write' && !s.fields && !s.by;
    for (const f of fields) {
      if (isEmpty(o.answers[f.id])) continue;
      const a: Answer = { step: f.id, ask: single ? ask : fill(f.label ?? ask), value: tidy(o.answers[f.id]) };
      if (!single && ask && f.label) a.in = ask;
      if (f.covered) a.covered = true;
      add(a);
    }
  }
  return out;
}

/** Something was typed or chosen: an answer, a number, a note, or a word, a few words or a sentence in "What is this about?". */
export const hasAnything = (ex: Exercise | undefined, o: OpenExercise): boolean =>
  o.note.trim() !== '' || Object.values(o.before).some((n) => n !== null) || Object.values(o.after).some((n) => n !== null)
  || !!(o.about?.word?.trim() || o.about?.name?.trim() || (!o.about?.insult && o.about?.sentence?.trim()))
  || (ex ? answersOf(ex, o).length > 0 : Object.values(o.answers).some((v) => !isEmpty(v)));

/** Is the open exercise the one a page wants to start? Same exercise, form and part, and about the same old insult if the page names one. */
export function sameOpen(o: OpenExercise | null, exerciseId: string, w: { form?: string; part?: number; about?: { insult?: string }; for?: { insult: string } }): boolean {
  if (!o || o.exerciseId !== exerciseId || o.form !== w.form || o.part !== w.part) return false;
  const wanted = w.for?.insult ?? w.about?.insult;
  return !wanted || (o.for?.insult ?? o.about?.insult) === wanted;
}

/** Where "Keep this sentence" can be pressed in this exercise, and which answers make up each kept text.
 *  A step that belongs to a card (My reasons, My three lines) keeps into that card, also when it has only one field. */
export function keepTargets(ex: Exercise, o: OpenExercise): { key: string; label: string; from: string[] }[] {
  const out: { key: string; label: string; from: string[] }[] = [];
  const own = (id: string) => `${o.startedAt}|${id}`;
  for (const s of stepsOf(ex, o.form, o.part)) {
    if ((s.do === 'write' || s.do === 'list') && s.card && s.keep) out.push({ key: s.card.id, label: s.keep, from: s.card.from });
    if (s.do === 'list' && s.keep && !s.card) out.push({ key: own(s.id), label: s.keep, from: [s.id] });
    if (s.do === 'choose' && s.keep) out.push({ key: own(s.id), label: s.keep, from: [s.id] });
    if (s.do === 'write' && s.card) continue;
    for (const f of fieldsOf(s, o.answers)) if (f.keep) out.push({ key: own(f.id), label: f.keep, from: [f.id] });
  }
  return out;
}

/** The newest entry of an exercise in which this step or field was answered. */
export function lastAnswer(entries: Entry[], exerciseId: string, step: string, also: (e: Entry) => boolean = () => true): { at: string; value: Value; entry: Entry } | null {
  for (let i = entries.length - 1; i >= 0; i--) {
    if (entries[i].exerciseId !== exerciseId || !also(entries[i])) continue;
    const a = entries[i].answers.find((x) => x.step === step);
    if (a) return { at: entries[i].at, value: a.value, entry: entries[i] };
  }
  return null;
}

/** Any answer as plain text, for showing it again or searching in it. */
export function asText(v: Value): string {
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return String(v);
  return (v as (string | { label: string; text: string })[]).map((x) => (typeof x === 'string' ? x : `${x.label}: ${x.text}`)).join('\n');
}

export const timesDone = (s: Store, exerciseId: string): number => s.entries.filter((e) => e.exerciseId === exerciseId).length;
/** How often an exercise (in this form) was finished: picks the next version of a question. */
export const timesFinished = (s: Store, exerciseId: string, form?: string): number =>
  s.entries.filter((e) => e.exerciseId === exerciseId && e.finished && (form === undefined || (e.form ?? undefined) === form)).length;
