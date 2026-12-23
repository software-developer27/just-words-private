// The {brackets} in exercise texts: your first name, the sentence of the old insult, your calm sentence, and so on.
// Every text with a bracket has a wording for when the bracket is empty (the content files call it "empty"), so a sentence always reads well.
import { CALM, TONIGHT } from '../content/exercises';
import type { About, OpenExercise, Store } from '../data/schema';
import { appDay, appDayOf, type LocalDate } from '../data/dates';
import { asText, isEmpty, lastAnswer } from './exercise';

const insultOf = (s: Store, id: string | undefined) => (id ? s.insults.find((i) => i.id === id) : undefined);

/** The words a "these words" question is about: the typed word, the sentence, the short name of the old insult, or the few words from today. */
export function aboutWords(s: Store, a: About | undefined, forInsult?: string): string {
  if (a?.word) return a.word;
  if (a?.sentence) return a.sentence;
  const i = insultOf(s, a?.insult ?? forInsult);
  if (i) return i.name;
  return a?.name ?? '';
}

/** The kept card (My reasons, My three lines), as lines. */
export const cardLines = (s: Store, id: string): string[] => s.kept.find((k) => k.key === id && !k.removed)?.lines ?? [];

/** Every bracket that can appear in an exercise, filled in for this moment. */
export function tokens(s: Store, o: OpenExercise | null, now: Date, extra: Record<string, string> = {}): Record<string, string> {
  const a = o?.answers ?? {};
  const str = (id: string) => (typeof a[id] === 'string' ? (a[id] as string).trim() : '');
  const last = (ex: string, step: string, also?: Parameters<typeof lastAnswer>[3]) => { const x = lastAnswer(s.entries, ex, step, also); return x && !isEmpty(x.value) ? asText(x.value).trim() : ''; };
  const insult = insultOf(s, o?.about?.insult ?? o?.for?.insult);
  const picked = Array.isArray(a.feeling) ? (a.feeling as string[])[0] ?? '' : '';
  const today: LocalDate = appDay(now);
  const calm = o?.exerciseId === CALM && typeof a.mine === 'string' ? a.mine : last(CALM, 'mine');
  const time = str('at') || last(TONIGHT, 'at', (e) => appDayOf(e.at) === today);
  return {
    name: s.settings.firstName.trim(),
    word: o?.about?.word ?? '',
    sentence: o?.about?.sentence ?? insult?.sentence ?? '',
    'truer sentence': insult?.truer ?? '',
    // At the start of a sentence: "Shame says …", "The wish to be liked says …"
    feeling: picked ? picked.charAt(0).toLocaleUpperCase() + picked.slice(1) : '',
    'feeling word': str('feeling-word'),
    situation: str('situation') || last(CALM, 'situation'),
    'my calm sentence': calm.trim(),
    'during line': last('difficult-moment', 'during'),
    'three lines': cardLines(s, 'my-three-lines').join('\n'),
    time,
    ...extra,
  };
}

const BRACKET = /\{([a-z ]+)\}/g;
/** Fills the brackets. If one of them stays empty and there is a wording for that case, that wording is used. */
export function fillIn(text: string, values: Record<string, string>, empty?: string): string {
  const missing = [...text.matchAll(BRACKET)].some((m) => (values[m[1]] ?? '') === '');
  if (missing && empty !== undefined) return empty.replace(BRACKET, (_all, k: string) => values[k] ?? '');
  return text.replace(BRACKET, (_all, k: string) => values[k] ?? '');
}

