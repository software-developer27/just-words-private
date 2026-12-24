// Every change to the data is a small function: old data in, new data out. Pages call them through update().
import type { Exercise } from '../content/types';
import { LIST, MINUTE, PICTURE_WORK, exerciseById, wayById } from '../content/exercises';
import { answersOf, asksFor, draftCounts, fieldsOf, formOf, hasAnything, keepTargets, keptNow, linesOf, relink, stepsOf, timesFinished } from '../engine/exercise';
import { tokens, fillIn } from '../engine/tokens';
import { canMatch, keyOf } from '../engine/covered';
import { firstStep, stepAfter, wayStepOf } from '../engine/insults';
import { VERSION } from '../config';
import { addDays, appDay, daysBetween, isoLocal, ms, type Time } from './dates';
import { mergeStores } from './merge';
import type { About, Answer, DayCheck, Draft, Entry, For, Insult, Kept, LookBack, OpenExercise, Pair, Ratings, Store, Value } from './schema';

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

/** A gap this long between two changes is a break: it does not count as time spent on the exercise. */
const BREAK = 15 * 60_000;
const spent = (from: Time, to: Date): number => { const gap = to.getTime() - ms(from); return gap > 0 && gap < BREAK ? gap : 0; };
/** Time spent on the open exercise until now, without the breaks. An exercise from version 1.1 starts with its first minutes. */
const activeUntil = (o: OpenExercise, now: Date): number => (o.active ?? spent(o.startedAt, new Date(ms(o.updatedAt)))) + spent(o.updatedAt, now);

/** Another exercise begins: the open one waits. If it has something in it, it is saved as "not finished", and Today offers to carry on. */
function putAside(s: Store, openExercise: Exercise | undefined, now: Date): Store {
  const x = closeOpen(s, openExercise ?? exerciseById(s.open?.exerciseId ?? ''), false, now, true);
  return x.open ? closeOpen(x, exerciseById(x.open.exerciseId), false, now, true) : x; // the one that waited beside the minute
}

/** Starts an exercise. Another one that is still open waits (see putAside). The minute after an insult closes nothing:
 *  the open exercise waits beside it, and comes back when the minute is over. */
export function startExercise(s: Store, ex: Exercise, now: Date, openExercise?: Exercise, w: StartWith = {}): Store {
  const minute = ex.id === MINUTE;
  const saved = minute ? { ...s, open: null } : putAside(s, openExercise, now);
  const t = isoLocal(now);
  const form = w.form ?? ex.forms?.[0]?.id;
  const steps = stepsOf(ex, form, w.part);
  const o: OpenExercise = {
    exerciseId: ex.id, startedAt: t, round: timesFinished(saved, ex.id, form), place: 0, before: {}, after: {}, answers: {}, note: '', tags: [], timer: null, updatedAt: t,
    active: 0, kept: [],
  };
  if (form) o.form = form;
  if (w.part) o.part = w.part;
  if (w.about) o.about = w.about;
  if (w.for) o.for = w.for;
  if (w.ladderEdit || (saved.ladder.length === 0 && steps.some((x) => x.do === 'ladder'))) o.ladderEdit = true;
  o.asks = asksFor(ex, o);
  if (minute && s.open) { const aside = s.open.exerciseId === MINUTE ? s.open.aside : s.open; if (aside) o.aside = aside; }
  const given: Record<string, Value> = {};
  // Text that is already in a field (it may have brackets: your calm sentence, your three lines).
  const values = tokens(saved, o, now);
  for (const st of steps) for (const f of fieldsOf(st, {})) if (f.prefill) given[f.id] = fillIn(f.prefill, values);
  // Steps that start with what you wrote last time (My reasons, and the last line below them). They come from the same entry,
  // so a line that you crossed out last time does not come back.
  const again = steps.flatMap((st) => ((st.do === 'list' || st.do === 'write') && st.fromLast ? [st.id] : []));
  const last = [...saved.entries].reverse().find((e) => e.exerciseId === ex.id && e.answers.some((a) => again.includes(a.step)));
  for (const id of again) { const v = last?.answers.find((a) => a.step === id)?.value; if (v !== undefined) given[id] = v; }
  if (Object.keys(given).length) { o.answers = { ...given }; o.given = given; }
  return { ...saved, open: o };
}

/** Carries on with an unfinished entry, on the screen where you stopped. The entry stays in My entries until you finish or close it. */
export function carryOn(s: Store, id: string, now: Date): Store {
  const e = s.entries.find((x) => x.id === id);
  const ex = exerciseById(e?.exerciseId ?? '');
  if (!e || !ex || e.finished || s.open?.entry === id) return s;
  const saved = putAside(s, undefined, now);
  const { round, place, answers, ...more } = e.resume ?? {
    // Unfinished since version 1.1 or 1.0: it starts at its first screen, with everything that was written.
    round: timesFinished(saved, ex.id, e.form), place: 0, answers: Object.fromEntries(e.answers.map((a) => [a.step, a.value])),
  };
  const o: OpenExercise = {
    exerciseId: ex.id, startedAt: e.startedAt, round, place, before: e.before, after: e.after, answers, note: e.note, tags: e.tags, timer: null, updatedAt: isoLocal(now),
    active: e.active ?? spent(e.startedAt, new Date(ms(e.at))), kept: [], entry: e.id, ...more,
  };
  if (e.form) o.form = e.form;
  if (e.part) o.part = e.part;
  if (e.about) o.about = e.about;
  if (e.for) o.for = e.for;
  if (e.meta) o.meta = e.meta;
  o.asks ??= asksFor(ex, o);
  return { ...saved, open: o };
}

/** "Close this exercise" for one that waits: Today no longer offers it. In My entries you can still carry on. */
export const stopWaiting = (s: Store, id: string, now: Date): Store =>
  ({ ...s, entries: s.entries.map((e) => { if (e.id !== id || !e.waiting) return e; const { waiting: _, ...x } = e; return { ...x, updatedAt: isoLocal(now) }; }) });

/** For an exercise that was left open in version 1.1 (here, or in a backup): what its first screen asks for is decided now, once. There, the screen for the word
 *  closed after the first letter; if you are still on the first screen, it asks for the word again, with what you typed. */
export function settleOpen(s: Store): Store {
  const o = s.open, ex = exerciseById(o?.exerciseId ?? '');
  if (!o || o.asks || !ex) return s;
  const word = !!o.for && (formOf(ex, o.form)?.about ?? ex.about) === 'word' && o.place === 0;
  return { ...s, open: { ...o, asks: word ? 'word' : asksFor(ex, o) } };
}

/** Saves an exercise that was open somewhere else (in another window, or in a backup) as "not finished", so nothing written is lost.
 *  The exercise that is open here stays open. One that was finished in the meantime is left alone. */
export function keepAsUnfinished(s: Store, open: OpenExercise, now: Date): Store {
  const { aside, ...o } = open;
  const mine = s.entries.find((e) => e.exerciseId === o.exerciseId && e.startedAt === o.startedAt);
  let x = s;
  if (!mine || (!mine.finished && ms(mine.updatedAt) < ms(o.updatedAt))) {
    x = { ...closeOpen({ ...s, open: { ...o, ...(mine ? { entry: mine.id } : {}) } }, exerciseById(o.exerciseId), false, now, true), open: s.open };
  }
  return aside ? keepAsUnfinished(x, aside, now) : x;
}

/** "Add it to what is here": the backup is joined with this device. This device keeps its own settings, but takes the first name
 *  from the backup if it has none. An exercise that was open in the backup is saved as unfinished if another one is open here. */
export function addBackup(s: Store, incoming: Store, now: Date): Store {
  let x = mergeStores(s, incoming);
  if (s.open && incoming.open && s.open.startedAt !== incoming.open.startedAt) x = keepAsUnfinished(x, incoming.open, now);
  if (!s.settings.firstName.trim() && incoming.settings.firstName.trim()) x = setSettings(x, { firstName: incoming.settings.firstName, nameAsked: true });
  return settleOpen(x);
}

export function changeOpen(s: Store, change: Partial<OpenExercise>, now: Date): Store {
  return s.open ? { ...s, open: { ...s.open, ...change, active: activeUntil(s.open, now), updatedAt: isoLocal(now) } } : s;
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

// ---- small forms with their own button: what stands in them is kept while you type, and counts when you go on without the button

/** Keeps what you type in a small form. null = the form was cancelled. key = "talk:questions", "own:gave", "ladder:ladder-words", "insult:about". */
export function setDraft(s: Store, key: string, draft: Draft | null, now: Date): Store {
  if (!s.open) return s;
  const { [key]: _, ...others } = s.open.drafts ?? {};
  return changeOpen(s, { drafts: draft ? { ...others, [key]: draft } : others }, now);
}

/** "Save", "Add" or "Say it" in a small form. The same happens when you go on, or close the exercise, with something in it (leaving). */
export function commitDraft(s: Store, key: string, now: Date, leaving = false): Store {
  const d = s.open?.drafts?.[key];
  if (!s.open || !d) return s;
  const [kind, target] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
  const text = (k: string) => (typeof d[k] === 'string' ? (d[k] as string).trim() : '');
  const number = (k: string) => (typeof d[k] === 'number' ? (d[k] as number) : null);
  const answer = s.open.answers[target];
  if (kind === 'insult') {
    if (!text('name')) return s; // an old insult needs a short name; a word alone stays in the form
    const r = addInsult(setDraft(s, key, null, now), { name: text('name'), weight: number('weight'), word: text('word'), later: d.later === true }, now);
    // You tapped another insult after you typed this one: this one goes on the list, and the exercise is about the one you tapped.
    if (target === 'about') return leaving && (s.open.about?.insult || s.open.about?.unnamed) ? r.store : changeOpen(r.store, { about: { insult: r.id } }, now);
    if (target.startsWith('oldlist-')) {
      const step = target.slice(8), names = r.store.open!.answers[step];
      return setAnswer(r.store, step, [...(Array.isArray(names) ? (names as string[]) : []), text('name')], now);
    }
    return setMeta(r.store, `listed-${target}`, text('name'), now);
  }
  const x = setDraft(s, key, null, now);
  if (kind === 'talk' && text('text')) return setAnswer(x, target, [...(Array.isArray(answer) ? (answer as Pair[]) : []), { label: String(d.voice ?? ''), text: text('text') }], now);
  if (kind === 'own' && text('text')) { const list = Array.isArray(answer) ? (answer as string[]) : []; return list.includes(text('text')) ? x : setAnswer(x, target, [...list, text('text')], now); }
  if (kind === 'ladder' && text('word')) return addLadderWord(x, text('word'), number('weight'), now);
  return x;
}

/** You leave a screen of the open exercise: small forms are added, and later answers follow a name or a sentence that you corrected. */
export function leaveScreen(s: Store, ex: Exercise, now: Date): Store {
  let x = s;
  for (const key of Object.keys(s.open?.drafts ?? {})) if (draftCounts(ex, s.open!, key)) x = commitDraft(x, key, now, true);
  const o = x.open;
  if (!o) return x;
  const n = relink(ex, o);
  if (n === o) return x;
  x = changeOpen(x, { answers: n.answers, linked: n.linked }, now);
  for (const k of keepTargets(ex, x.open!)) if (k.from.some((id) => n.answers[id] !== o.answers[id]) && keptNow(x, k.key)) x = updateKept(x, k.key, linesOf(x.open!, k.from), now);
  return x;
}

const plain = (v: Value | undefined) => (typeof v === 'string' ? v.trim() : '');

/** Saves the open exercise as an entry: finished, or "not finished" (with what is needed to carry on). Nothing is saved if nothing was written.
 *  waiting = another exercise began: Today still offers to carry on.
 *  It also does what the exercise asks for: covers the words you typed, saves the sentence to the old insult, and moves the way on. */
export function closeOpen(s0: Store, ex: Exercise | undefined, finished: boolean, now: Date, waiting = false): Store {
  if (!s0.open) return s0;
  const back = s0.open.aside ?? null; // the exercise that waited beside the minute
  if (!finished && !hasAnything(ex, s0.open)) return { ...(waiting || !s0.open.entry ? s0 : stopWaiting(s0, s0.open.entry, now)), open: back };
  const s = ex ? leaveScreen(s0, ex, now) : s0;
  const o = s.open!;
  const t = isoLocal(now), today = appDay(now);
  const values = tokens(s, o, now);
  // If a new version of the app no longer has this exercise, keep what was written anyway.
  const answers: Answer[] = ex ? answersOf(ex, o, (q) => fillIn(q, values)) : Object.entries(o.answers).map(([step, value]) => ({ step, ask: '', value }));
  const old = o.entry ? s.entries.find((x) => x.id === o.entry) : undefined; // this one carries on an unfinished entry, and takes its place
  const step = finished ? wayStepOf(s, o) : o.for;
  const e: Entry = {
    id: old?.id ?? newId(now), exerciseId: o.exerciseId, title: ex?.title ?? o.exerciseId, startedAt: o.startedAt, at: t, finished,
    before: o.before, after: o.after, answers, note: (old ?? o).note.trim(), tags: (old ?? o).tags, version: VERSION, updatedAt: t, active: activeUntil(o, now),
  };
  if (o.form) e.form = o.form;
  if (o.part) e.part = o.part;
  if (o.about) e.about = o.about;
  if (step) e.for = step;
  if (o.meta) e.meta = o.meta;
  if (!finished && ex) {
    const { round, place, asks, ladderEdit, given, linked, kept, drafts } = o;
    e.resume = { round, place, answers: o.answers, ...(asks ? { asks } : {}), ...(ladderEdit ? { ladderEdit } : {}), ...(given ? { given } : {}), ...(linked ? { linked } : {}), ...(kept?.length ? { kept } : {}), ...(drafts && Object.keys(drafts).length ? { drafts } : {}) };
    if (waiting && ex.id !== MINUTE) e.waiting = true;
  }
  let next: Store = { ...s, open: back, entries: [...s.entries.filter((x) => x.id !== e.id), e] };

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

  // Old insults, lightest first: the one you want to start with becomes the next one, if none is on its way.
  if (finished && o.exerciseId === LIST && o.meta?.next && !next.insults.some((i) => i.state === 'next')) {
    const chosen = next.insults.find((i) => i.id === o.meta!.next && i.state !== 'done');
    if (chosen) next = startWay(next, chosen.id, 'truer', now);
  }

  if (!finished) return next;
  // A way moves on; after its last step the insult rests for a week. Picture work also ends with a week of rest, wherever you opened it;
  // only an insult that is in the middle of a way stays where it is.
  const rest = { state: 'resting' as const, restFrom: today, checkDue: addDays(today, 7), checkHidden: null };
  const insult = next.insults.find((i) => i.id === (step?.insult ?? insultId));
  if (insult && step?.kind === 'way' && insult.state === 'next' && step.step === insult.step) {
    const r = stepAfter(insult, o.form);
    next = changeInsult(next, insult.id, r.done ? { ...rest, step: r.step, firstWayDone: insult.firstWayDone ?? today } : { step: r.step }, now);
  }
  if (insult && insult.state !== 'next' && PICTURE_WORK.includes(o.exerciseId)) next = changeInsult(next, insult.id, rest, now);
  return next;
}

/** What the last screen says: the next step of the way is ready, the insult rests for a week, or the insult you chose has to wait
 *  because another one is on its way. */
export function doneMessage(before: Store, after: Store, entry: Entry): 'next' | 'rest' | 'waits' | null {
  if (!entry.finished) return null;
  if (entry.exerciseId === LIST) {
    const chosen = after.insults.find((i) => i.id === entry.meta?.next);
    return chosen && chosen.state !== 'next' && after.insults.some((i) => i.state === 'next') ? 'waits' : null;
  }
  const id = entry.for?.insult ?? entry.about?.insult;
  const a = before.insults.find((i) => i.id === id), b = after.insults.find((i) => i.id === id);
  if (!a || !b) return null;
  if (b.state === 'resting' && (a.state !== 'resting' || PICTURE_WORK.includes(entry.exerciseId ?? ''))) return 'rest';
  return entry.for?.kind === 'way' && b.step !== a.step ? 'next' : null;
}

// ---- My own words

/** "Keep this sentence": a copy goes to My own words. Tapping again takes it back. A card (My reasons) is replaced;
 *  taking it back brings the earlier card back. */
export function toggleKeep(s: Store, k: Pick<Kept, 'key' | 'label' | 'lines' | 'exerciseId' | 'title'>, now: Date): Store {
  const t = isoLocal(now);
  const mine = s.kept.find((x) => x.key === k.key), on = keptNow(s, k.key);
  let kept: Kept[];
  if (!mine) kept = [...s.kept, { ...k, id: newId(now), at: t, updatedAt: t, removed: false }];
  else {
    const { previous, ...card } = mine;
    const next: Kept = on ? (previous ? { ...card, ...previous, updatedAt: t } : { ...card, removed: true, updatedAt: t })
      : { ...card, ...k, at: t, updatedAt: t, removed: false, ...(card.removed ? {} : { previous: { lines: card.lines, at: card.at } }) };
    kept = s.kept.map((x) => (x.id === mine.id ? next : x));
  }
  if (!s.open) return { ...s, kept };
  const before = s.open.kept ?? s.kept.filter((x) => keptNow(s, x.key)).map((x) => x.key);
  return { ...s, kept, open: { ...s.open, kept: on ? before.filter((x) => x !== k.key) : [...before, k.key] } };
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

/** Deleting an unfinished entry also ends the open exercise that carries it on. Otherwise it would come back when that one is closed. */
export function deleteEntry(s: Store, id: string): Store {
  const without = (o: OpenExercise | null | undefined): OpenExercise | null => {
    if (!o || o.entry === id) return null;
    const { aside, ...x } = o, keep = without(aside);
    return keep ? { ...x, aside: keep } : aside ? x : o;
  };
  return { ...s, open: without(s.open), entries: s.entries.filter((e) => e.id !== id), deleted: [...s.deleted, id] };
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
