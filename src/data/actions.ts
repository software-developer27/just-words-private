// Every change to the data is a small function: old data in, new data out. Pages call them through update().
import type { Exercise } from '../content/types';
import { LIST, exerciseById, wayById } from '../content/exercises';
import { answersOf, hasAnything, stepsOf, timesFinished, fieldsOf } from '../engine/exercise';
import { tokens, fillIn } from '../engine/tokens';
import { canMatch, keyOf } from '../engine/covered';
import { firstStep, stepAfter } from '../engine/insults';
import { VERSION } from '../config';
import { addDays, appDay, daysBetween, isoLocal, ms, type Time } from './dates';
import { mergeStores } from './merge';
import type { About, Answer, DayCheck, Entry, For, Insult, Kept, LookBack, OpenExercise, Ratings, Store, Value } from './schema';

let counter = 0;
/** Unique on this device, even within the same millisecond. */
export function newId(now: Date): string {
  counter = (counter + 1) % 1_000_000;
  return `${now.getTime().toString(36)}-${counter.toString(36)}-${Math.floor(Math.random() * 36 ** 4).toString(36)}`;
}

// ---- covered words

/** Adds a word to "Words I keep covered". Texts with more than four words are covered only where they were written. */
export function coverWord(s: Store, word: string, now: Date): Store {
  if (!canMatch(word)) return s;
  const key = keyOf(word), t = isoLocal(now);
  const mine = s.covered.find((c) => c.key === key);
  if (mine && !mine.off) return s;
  return { ...s, covered: mine ? s.covered.map((c) => (c.key === key ? { ...c, off: false, updatedAt: t } : c)) : [...s.covered, { key, word: word.trim(), at: t, updatedAt: t, off: false }] };
}

export const uncoverWord = (s: Store, key: string, now: Date): Store =>
  ({ ...s, covered: s.covered.map((c) => (c.key === key ? { ...c, off: true, updatedAt: isoLocal(now) } : c)) });

// ---- old insults

export function addInsult(s: Store, x: { name: string; weight: number | null; word?: string; later?: boolean }, now: Date): { store: Store; id: string } {
  const t = isoLocal(now), id = newId(now);
  const fields = ['name', 'weight', 'weightAt', 'word', 'state'];
  const insult: Insult = {
    id, name: x.name.trim(), weight: x.weight, weightAt: x.weight === null ? null : t, word: (x.word ?? '').trim(),
    state: x.later ? 'later' : 'list', way: null, step: 0, restFrom: null, checkDue: null, checkHidden: null, firstWayDone: null, monthSkipped: null,
    sentence: '', truer: '', checks: [], createdAt: t, updatedAt: t, changed: Object.fromEntries(fields.map((f) => [f, t])),
  };
  let store: Store = { ...s, insults: [...s.insults, insult] };
  if (insult.word) store = coverWord(store, insult.word, now);
  return { store, id };
}

/** Changes some fields of an insult, and notes when each one changed. */
export function changeInsult(s: Store, id: string, change: Partial<Omit<Insult, 'id' | 'changed' | 'checks' | 'createdAt' | 'updatedAt'>>, now: Date): Store {
  const t = isoLocal(now);
  let store: Store = {
    ...s, insults: s.insults.map((i) => (i.id === id
      ? { ...i, ...change, updatedAt: t, changed: { ...i.changed, ...Object.fromEntries(Object.keys(change).map((k) => [k, t])) } }
      : i)),
  };
  if (change.word) store = coverWord(store, change.word, now);
  return store;
}

export const setWeight = (s: Store, id: string, weight: number | null, now: Date) => changeInsult(s, id, { weight, weightAt: weight === null ? null : isoLocal(now) }, now);
export const deleteInsult = (s: Store, id: string): Store => ({ ...s, insults: s.insults.filter((i) => i.id !== id), deleted: [...s.deleted, id] });

export function startWay(s: Store, id: string, way: string, now: Date): Store {
  const i = s.insults.find((x) => x.id === id);
  if (!i || !wayById(way)) return s;
  return changeInsult(s, id, { state: 'next', way, step: firstStep(i, way), checkDue: null, checkHidden: null }, now);
}
export const stopWay = (s: Store, id: string, now: Date) => changeInsult(s, id, { state: 'list', way: null, step: 0 }, now);
export const setInsultState = (s: Store, id: string, state: Insult['state'], now: Date) =>
  changeInsult(s, id, state === 'next' ? { state } : { state, ...(state === 'later' || state === 'done' || state === 'list' ? { checkDue: null, way: null, step: 0 } : {}) }, now);

/** The two questions after seven days. */
export function answerCheck(s: Store, id: string, hurt: number | null, belief: number | null, now: Date): Store {
  const t = isoLocal(now), today = appDay(now);
  return {
    ...s, insults: s.insults.map((i) => (i.id === id
      ? { ...i, updatedAt: t, checks: [...i.checks, { id: newId(now), at: t, days: i.restFrom ? daysBetween(i.restFrom, today) : 0, hurt, belief }] }
      : i)),
  };
}
export const hideCheck = (s: Store, id: string, now: Date) => changeInsult(s, id, { checkHidden: appDay(now) }, now);

/** The two questions were answered or skipped: this check is over and does not come back. A resting insult goes back on the list
 *  until you choose what comes next. */
export function endCheck(s: Store, id: string, now: Date): Store {
  const i = s.insults.find((x) => x.id === id);
  if (!i) return s;
  return changeInsult(s, id, { checkDue: null, checkHidden: null, ...(i.state === 'resting' ? { state: 'list' as const, way: null, step: 0 } : {}) }, now);
}

/** "Not this time" on the suggestion one month later. */
export const skipMonth = (s: Store, id: string, now: Date) => changeInsult(s, id, { monthSkipped: appDay(now) }, now);

// ---- doing an exercise

export interface StartWith { form?: string; part?: number; about?: About; for?: For; ladderEdit?: boolean }

/** Starts an exercise. If another one is still open and has something in it, it is saved first, as "not finished". */
export function startExercise(s: Store, ex: Exercise, now: Date, openExercise?: Exercise, w: StartWith = {}): Store {
  const saved = closeOpen(s, openExercise, false, now);
  const t = isoLocal(now);
  const form = w.form ?? ex.forms?.[0]?.id;
  const o: OpenExercise = {
    exerciseId: ex.id, startedAt: t, round: timesFinished(saved, ex.id, form), place: 0, before: {}, after: {}, answers: {}, note: '', tags: [], timer: null, updatedAt: t,
  };
  if (form) o.form = form;
  if (w.part) o.part = w.part;
  if (w.about) o.about = w.about;
  if (w.for) o.for = w.for;
  if (w.ladderEdit) o.ladderEdit = true;
  // Text that is already in a field (it may have brackets: your calm sentence, your three lines).
  const values = tokens(saved, o, now);
  for (const st of stepsOf(ex, form, w.part)) for (const f of fieldsOf(st, {})) if (f.prefill) o.answers[f.id] = fillIn(f.prefill, values);
  // A list that starts with what you wrote last time (My reasons).
  for (const st of stepsOf(ex, form, w.part)) if (st.do === 'list' && st.fromLast) {
    const last = [...saved.entries].reverse().find((e) => e.exerciseId === ex.id && e.answers.some((a) => a.step === st.id));
    const v = last?.answers.find((a) => a.step === st.id)?.value;
    if (Array.isArray(v) && v.every((x) => typeof x === 'string')) o.answers[st.id] = [...(v as string[])];
  }
  return { ...saved, open: o };
}

/** Saves an exercise that was open somewhere else (in another window, or in a backup) as "not finished", so nothing written is lost.
 *  The exercise that is open here stays open. */
export function keepAsUnfinished(s: Store, o: OpenExercise, now: Date): Store {
  if (s.entries.some((e) => e.exerciseId === o.exerciseId && e.startedAt === o.startedAt)) return s;
  const x = closeOpen({ ...s, open: o }, exerciseById(o.exerciseId), false, now);
  return { ...x, open: s.open };
}

/** "Add it to what is here": the backup is joined with this device. This device keeps its own settings, but takes the first name
 *  from the backup if it has none. An exercise that was open in the backup is saved as unfinished if another one is open here. */
export function addBackup(s: Store, incoming: Store, now: Date): Store {
  let x = mergeStores(s, incoming);
  if (s.open && incoming.open && s.open.startedAt !== incoming.open.startedAt) x = keepAsUnfinished(x, incoming.open, now);
  if (!s.settings.firstName.trim() && incoming.settings.firstName.trim()) x = setSettings(x, { firstName: incoming.settings.firstName, nameAsked: true });
  return x;
}

export function changeOpen(s: Store, change: Partial<OpenExercise>, now: Date): Store {
  return s.open ? { ...s, open: { ...s.open, ...change, updatedAt: isoLocal(now) } } : s;
}

export function setAnswer(s: Store, step: string, value: Value, now: Date): Store {
  return s.open ? changeOpen(s, { answers: { ...s.open.answers, [step]: value } }, now) : s;
}

export function setMeta(s: Store, key: string, value: string | number, now: Date): Store {
  return s.open ? changeOpen(s, { meta: { ...s.open.meta, [key]: value } }, now) : s;
}

export function setRating(s: Store, when: 'before' | 'after', measure: string, n: number | null, now: Date): Store {
  return s.open ? changeOpen(s, { [when]: { ...s.open[when], [measure]: n } }, now) : s;
}

const plain = (v: Value | undefined) => (typeof v === 'string' ? v.trim() : '');

/** Saves the open exercise as an entry. Nothing is saved if nothing was written.
 *  It also does what the exercise asks for: covers the words you typed, saves the sentence to the old insult, and moves the way on. */
export function closeOpen(s: Store, ex: Exercise | undefined, finished: boolean, now: Date): Store {
  const o = s.open;
  if (!o) return s;
  if (!finished && !hasAnything(ex, o)) return { ...s, open: null };
  const t = isoLocal(now), today = appDay(now);
  const values = tokens(s, o, now);
  // If a new version of the app no longer has this exercise, keep what was written anyway.
  const answers: Answer[] = ex ? answersOf(ex, o, (q) => fillIn(q, values)) : Object.entries(o.answers).map(([step, value]) => ({ step, ask: '', value }));
  const e: Entry = {
    id: newId(now), exerciseId: o.exerciseId, title: ex?.title ?? o.exerciseId, startedAt: o.startedAt, at: t, finished,
    before: o.before, after: o.after, answers, note: o.note.trim(), tags: o.tags, version: VERSION, updatedAt: t,
  };
  if (o.form) e.form = o.form;
  if (o.part) e.part = o.part;
  if (o.about) e.about = o.about;
  if (o.for) e.for = o.for;
  if (o.meta) e.meta = o.meta;
  let next: Store = { ...s, open: null, entries: [...s.entries, e] };

  // Covered words: what you typed in a covered field.
  for (const a of answers) if (a.covered && typeof a.value === 'string') next = coverWord(next, a.value, now);
  if (o.about?.word) next = coverWord(next, o.about.word, now);

  // The sentence it left behind, and the truer sentence, are also saved to the old insult (the newest one counts).
  const insultId = o.about?.insult ?? o.for?.insult;
  if (ex && insultId && next.insults.some((i) => i.id === insultId)) {
    for (const st of stepsOf(ex, o.form, o.part)) for (const f of fieldsOf(st, o.answers)) {
      if (f.saveTo && plain(o.answers[f.id])) next = changeInsult(next, insultId, f.saveTo === 'sentence' ? { sentence: plain(o.answers[f.id]) } : { truer: plain(o.answers[f.id]) }, now);
    }
  }

  // My old insults, lightest first: the one you want to start with becomes the next one, if none is on its way.
  if (finished && o.exerciseId === LIST && typeof o.meta?.next === 'string' && !next.insults.some((i) => i.state === 'next')) {
    const chosen = next.insults.find((i) => i.id === o.meta!.next && i.state === 'list');
    if (chosen) next = startWay(next, chosen.id, 'truer', now);
  }

  // A way moves on; after its last step the insult rests for a week. Picture work also ends with a week of rest.
  const f = o.for;
  const insult = f ? next.insults.find((i) => i.id === f.insult) : undefined;
  if (finished && f && insult) {
    const rest = { state: 'resting' as const, restFrom: today, checkDue: addDays(today, 7), checkHidden: null };
    if (f.kind === 'way' && insult.state === 'next' && f.step === insult.step) {
      const r = stepAfter(insult, o.form);
      next = changeInsult(next, insult.id, r.done ? { ...rest, step: r.step, firstWayDone: insult.firstWayDone ?? today } : { step: r.step }, now);
    }
    if (f.kind === 'pictures') next = changeInsult(next, insult.id, rest, now);
  }
  return next;
}

/** What the last screen says after a step of a way. */
export function wayMessage(before: Store, after: Store, entry: Entry): 'next' | 'rest' | null {
  if (!entry.finished || entry.for?.kind !== 'way') return null;
  const a = before.insults.find((i) => i.id === entry.for!.insult), b = after.insults.find((i) => i.id === entry.for!.insult);
  if (!a || !b) return null;
  if (b.state === 'resting' && a.state !== 'resting') return 'rest';
  return b.step !== a.step ? 'next' : null;
}

// ---- My own words

/** "Keep this sentence": a copy goes to My own words. Tapping again takes it back. A card (My reasons) is replaced. */
export function toggleKeep(s: Store, k: Pick<Kept, 'key' | 'label' | 'lines' | 'exerciseId' | 'title'>, now: Date): Store {
  const t = isoLocal(now);
  const mine = s.kept.find((x) => x.key === k.key);
  if (mine && !mine.removed && s.open && ms(mine.updatedAt) >= ms(s.open.startedAt)) return { ...s, kept: s.kept.map((x) => (x.id === mine.id ? { ...x, removed: true, updatedAt: t } : x)) };
  if (mine) return { ...s, kept: s.kept.map((x) => (x.id === mine.id ? { ...x, ...k, at: t, updatedAt: t, removed: false } : x)) };
  return { ...s, kept: [...s.kept, { ...k, id: newId(now), at: t, updatedAt: t, removed: false }] };
}

/** While you change a kept sentence in the exercise, the copy changes with it. */
export function updateKept(s: Store, key: string, lines: string[], now: Date): Store {
  return { ...s, kept: s.kept.map((x) => (x.key === key && !x.removed ? { ...x, lines, updatedAt: isoLocal(now) } : x)) };
}

export const removeKept = (s: Store, id: string, removed: boolean, now: Date): Store =>
  ({ ...s, kept: s.kept.map((x) => (x.id === id ? { ...x, removed, updatedAt: isoLocal(now) } : x)) });

// ---- the ladder, the forms of a word, ten minutes tonight

export function addLadderWord(s: Store, word: string, weight: number | null, now: Date): Store {
  const t = isoLocal(now);
  return coverWord({ ...s, ladder: [...s.ladder, { id: newId(now), word: word.trim(), weight, at: t, updatedAt: t }] }, word, now);
}
export function changeLadderWord(s: Store, id: string, change: { word?: string; weight?: number | null }, now: Date): Store {
  const next = { ...s, ladder: s.ladder.map((l) => (l.id === id ? { ...l, ...change, updatedAt: isoLocal(now) } : l)) };
  return change.word ? coverWord(next, change.word, now) : next;
}
export const removeLadderWord = (s: Store, id: string): Store => ({ ...s, ladder: s.ladder.filter((l) => l.id !== id), deleted: [...s.deleted, id] });

export const setWordForm = (s: Store, word: string, changes: string[], now: Date): Store =>
  ({ ...s, wordForms: { ...s.wordForms, [keyOf(word)]: { changes, updatedAt: isoLocal(now) } } });

export function tapTonight(s: Store, now: Date): Store {
  const date = appDay(now), t = isoLocal(now);
  const taps = s.tonight?.date === date ? s.tonight.taps : [];
  return { ...s, tonight: { date, taps: [...taps, t], updatedAt: t } };
}

// ---- entries

export function addNote(s: Store, title: string, text: string, now: Date): Store {
  if (!text.trim()) return s;
  const t = isoLocal(now);
  return { ...s, entries: [...s.entries, { id: newId(now), exerciseId: null, title, startedAt: t, at: t, finished: true, before: {}, after: {}, answers: [], note: text.trim(), tags: [], version: VERSION, updatedAt: t }] };
}

/** A new note while you write it: kept until you save it or cancel. */
export const setNoteDraft = (s: Store, text: string | null, now: Date): Store => ({ ...s, noteDraft: text === null ? null : { text, updatedAt: isoLocal(now) } });

export function changeEntry(s: Store, id: string, change: Partial<Pick<Entry, 'note' | 'tags'>>, now: Date): Store {
  return { ...s, entries: s.entries.map((e) => (e.id === id ? { ...e, ...change, updatedAt: isoLocal(now) } : e)) };
}

export function deleteEntry(s: Store, id: string): Store {
  return { ...s, entries: s.entries.filter((e) => e.id !== id), deleted: [...s.deleted, id] };
}

export function setExerciseNote(s: Store, exerciseId: string, text: string, now: Date): Store {
  return { ...s, exerciseNotes: { ...s.exerciseNotes, [exerciseId]: { text, updatedAt: isoLocal(now) } } };
}

// ---- today's questions (a day runs from 4:00 to 3:59)

export const dayOf = (s: Store, now: Date): DayCheck | undefined => s.days.find((d) => d.date === appDay(now));

function changeDay(s: Store, now: Date, change: (d: DayCheck) => DayCheck): Store {
  const date = appDay(now), t = isoLocal(now);
  const d = s.days.find((x) => x.date === date) ?? { date, values: {}, answers: [], done: false, later: false, updatedAt: t };
  return { ...s, days: [...s.days.filter((x) => x.date !== date), { ...change(d), updatedAt: t }].sort((a, b) => (a.date < b.date ? -1 : 1)) };
}

export const saveDay = (s: Store, values: Ratings, now: Date): Store => changeDay(s, now, (d) => ({ ...d, values: { ...d.values, ...values } }));
export const setDayAnswer = (s: Store, a: Answer, now: Date): Store => changeDay(s, now, (d) => ({ ...d, answers: [...d.answers.filter((x) => x.step !== a.step), a] }));
export const removeDayAnswer = (s: Store, step: string, now: Date): Store => changeDay(s, now, (d) => ({ ...d, answers: d.answers.filter((x) => x.step !== step) }));
export const dayLater = (s: Store, now: Date): Store => changeDay(s, now, (d) => ({ ...d, later: true }));
export const dayDone = (s: Store, now: Date): Store => changeDay(s, now, (d) => ({ ...d, done: true }));

export function addLookBack(s: Store, signs: LookBack['signs'], note: string, now: Date): Store {
  return { ...s, lookBacks: [...s.lookBacks, { id: newId(now), at: isoLocal(now), signs, note: note.trim() }] };
}

// ---- settings

export const setSettings = (s: Store, change: Partial<Store['settings']>): Store => ({ ...s, settings: { ...s.settings, ...change } });
export const markBackup = (s: Store, now: Date): Store => ({ ...s, lastBackupAt: isoLocal(now) });
export const markSeen = (s: Store, version: string): Store => (s.seenVersion === version ? s : { ...s, seenVersion: version });
export type { Time };
