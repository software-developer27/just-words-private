// The logic of doing an exercise, without any screen: which screens there are, which version of a question to show, what gets saved.
import type { AboutKind, Ask, Cond, Exercise, Field, Form, Measure, Step } from '../content/types';
import type { About, Answer, Draft, Entry, OpenExercise, Pair, Store, Value } from '../data/schema';
import { ms } from '../data/dates';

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

/** Which "What is this about?" screen comes first. Opened from a way or a check, the insult is already known; only a missing word is asked. */
export function asksFor(ex: Exercise, o: Pick<OpenExercise, 'form' | 'for' | 'about'>): AboutKind {
  const kind = formOf(ex, o.form)?.about ?? ex.about;
  if (o.for) return kind === 'word' && !o.about?.word ? 'word' : 'none';
  return kind;
}
/** The same, as it was decided when the exercise started. Deciding it again while you type would close the screen after the first letter. */
export const aboutKindOf = (ex: Exercise, o: Pick<OpenExercise, 'form' | 'for' | 'about' | 'asks'>): AboutKind => o.asks ?? asksFor(ex, o);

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

/** All fields a step can have, also those that only appear for one choice. */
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

/** The fields whose text is saved: also those under an answer you did not choose in the end. Nothing you typed gets lost. */
const savedFields = (s: Step, answers: Record<string, Value>): Field[] => ((s.do === 'write' && s.by) || s.do === 'choose' ? allFields(s) : fieldsOf(s, answers));

/** The answers with their questions, ready to be saved as an entry. fill puts in the {brackets} of a question. */
export function answersOf(ex: Exercise, o: OpenExercise, fill: (s: string) => string = (s) => s): Answer[] {
  const out: Answer[] = [];
  const add = (a: Answer) => { if (!out.some((x) => x.step === a.step)) out.push(a); };
  for (const s of stepsOf(ex, o.form, o.part)) {
    const ask = 'ask' in s && s.ask ? fill(askFor(s.ask, o.round)) : '';
    const own = s.do === 'write' || s.do === 'plan' ? null : stepId(s);
    if (own && !isEmpty(o.answers[own]) && (ask || s.do === 'word')) add({ step: own, ask, value: tidy(o.answers[own]) });
    const fields = savedFields(s, o.answers);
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

/** Does this small form have text in it? */
const written = (d: Draft): boolean => [d.text, d.name, d.word].some((t) => typeof t === 'string' && t.trim() !== '');

/** Does what stands in this small form still count? The form for an old insult can stand under an answer that you did not choose in the
 *  end, or in "What is this about?" before you chose "Something recent". Then going on adds nothing to your list; the text stays in the form. */
export function draftCounts(ex: Exercise, o: OpenExercise, key: string): boolean {
  if (key === 'insult:about') return o.about?.name === undefined;
  if (!key.startsWith('insult:choice-')) return true;
  const st = stepsOf(ex, o.form, o.part).find((s) => s.do === 'choose' && key === `insult:choice-${s.id}`);
  return st?.do === 'choose' && st.options.some((x) => x.action === 'add-old' && x.label === o.answers[st.id]);
}
/** Text stands in a small form that will be added when you go on. */
export const hasDraft = (ex: Exercise, o: OpenExercise): boolean => Object.entries(o.drafts ?? {}).some(([k, d]) => written(d) && draftCounts(ex, o, k));

/** Something was typed or chosen: an answer, a number, a note, text in a small form, or a word, a few words or a sentence in
 *  "What is this about?". Text that the app itself put into a field does not count. */
export const hasAnything = (ex: Exercise | undefined, o: OpenExercise): boolean =>
  o.note.trim() !== '' || Object.values(o.before).some((n) => n !== null) || Object.values(o.after).some((n) => n !== null)
  || !!(o.about?.word?.trim() || o.about?.name?.trim() || (!o.about?.insult && o.about?.sentence?.trim()))
  || Object.values(o.drafts ?? {}).some(written)
  || (ex ? answersOf(ex, o).some((a) => { const app = o.given?.[a.step]; return app === undefined || JSON.stringify(tidy(app)) !== JSON.stringify(a.value); })
    : Object.values(o.answers).some((v) => !isEmpty(v)));

/** Is this open (or waiting) exercise the one a page wants to start? Same exercise and form; the same part and the same old insult, if the page names one. */
export function sameOpen(o: Pick<OpenExercise, 'exerciseId' | 'form' | 'part' | 'about' | 'for'> | null, exerciseId: string, w: { form?: string; part?: number; about?: { insult?: string }; for?: { insult: string } }): boolean {
  if (!o || o.exerciseId !== exerciseId || o.form !== w.form || (w.part !== undefined && (o.part ?? 1) !== w.part)) return false;
  const wanted = w.for?.insult ?? w.about?.insult;
  return !wanted || (o.for?.insult ?? o.about?.insult) === wanted;
}

/** What an exercise is about, as one text to compare: the old insult, the typed sentence, or the few words. */
export const aboutKey = (a: About | undefined): string => a?.insult ?? a?.sentence ?? a?.name ?? '';

/** "In three parts": the part that comes next for this old insult (or this typed sentence). Each one has its own parts. */
export function nextPart(s: Store, ex: Exercise, form: Form | undefined, about: About | undefined): number | undefined {
  if (!form?.parts) return undefined;
  const key = aboutKey(about);
  const last = key ? [...s.entries].reverse().find((e) => e.exerciseId === ex.id && e.form === form.id && e.finished && aboutKey(e.about) === key) : undefined;
  return last?.part && last.part < form.parts.length ? last.part + 1 : 1;
}

// ---- answers that hang on an earlier line: a text for each person, a circle for each name, the sentence you chose

/** The lines of an earlier answer, by place: a list has several, a field has one. */
function linesAt(o: OpenExercise, id: string): string[] {
  const v = o.answers[id];
  if (typeof v === 'string') return [v.trim()];
  return Array.isArray(v) ? (v as (string | Pair)[]).map((x) => (typeof x === 'string' ? x : x.text).trim()) : [];
}

/** The earlier answers this step hangs on. */
function sourcesOf(s: Step, steps: Step[]): string[] {
  if (s.do === 'sort' || s.do === 'views') return [s.from];
  if (s.do === 'choose') return s.from ? [s.from].flat() : [];
  if (s.do === 'rate') return (s.rows ?? []).flatMap((r) => (r.from ? [r.from] : []));
  if (s.do === 'pick' && s.group) return steps.flatMap((x) => (x.do === 'sort' && x.id === s.group!.step ? [x.from] : []));
  return [];
}

/** You go on to another screen: if you corrected a line that later answers hang on, they follow it. The place in the list decides,
 *  so a text stays with its person when "Ana" becomes "Anna". A name that is gone keeps its text; it is only not shown. */
export function relink(ex: Exercise, o: OpenExercise): OpenExercise {
  const steps = stepsOf(ex, o.form, o.part);
  const linked = { ...o.linked }, renamed = new Map<string, string>();
  let changed = false;
  for (const id of new Set(steps.flatMap((s) => sourcesOf(s, steps)))) {
    const now = linesAt(o, id), was = linked[id] ?? [];
    now.forEach((t, i) => { if (t && was[i] && was[i] !== t && !now.includes(was[i]) && !was.includes(t)) renamed.set(`${id}|${was[i]}`, t); });
    const next = Array.from({ length: Math.max(now.length, was.length) }, (_, i) => now[i] || was[i] || '');
    if (JSON.stringify(next) !== JSON.stringify(was)) { linked[id] = next; changed = true; }
  }
  if (!changed) return o;
  const answers = { ...o.answers };
  if (renamed.size) for (const s of steps) {
    const from = sourcesOf(s, steps), own = stepId(s);
    if (!from.length || !own || answers[own] === undefined) continue;
    const to = (t: string) => { for (const id of from) { const n = renamed.get(`${id}|${t}`); if (n) return n; } return t; };
    const v = answers[own];
    answers[own] = typeof v === 'string' ? to(v)
      : Array.isArray(v) ? (v as (string | Pair)[]).map((x) => (typeof x === 'string' ? to(x) : s.do === 'sort' ? { ...x, text: to(x.text) } : { ...x, label: to(x.label) })) as Value
      : v;
  }
  return { ...o, answers, linked };
}

// ---- "Keep this sentence"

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

/** Earlier answers as separate lines, for a card on My own words. */
export const linesOf = (o: Pick<OpenExercise, 'answers'>, from: string[]): string[] => from.flatMap((id) => {
  const v = o.answers[id];
  return Array.isArray(v) ? (v as (string | Pair)[]).map((x) => (typeof x === 'string' ? x : x.text)) : typeof v === 'string' ? [v] : [];
}).map((x) => x.trim()).filter(Boolean);

/** Was this kept in the open exercise? Then the button says "Kept". */
export function keptNow(s: Store, key: string): boolean {
  const k = s.kept.find((x) => x.key === key && !x.removed);
  if (!k || !s.open) return false;
  return s.open.kept ? s.open.kept.includes(key) : ms(k.updatedAt) >= ms(s.open.startedAt); // open since version 1.1: the time decides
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
