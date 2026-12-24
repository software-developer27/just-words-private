// The {brackets} in exercise texts: your first name, the sentence of the old insult, your calm sentence, and so on.
// Every text with a bracket has a wording for when the bracket is empty (the content files call it "empty"), so a sentence always reads well.
import { CALM, PREPARE, TONIGHT } from '../content/exercises';
import type { About, OpenExercise, Store } from '../data/schema';
import { appDay, appDayOf, ms, type LocalDate } from '../data/dates';
import { asText, isEmpty, lastAnswer, linesOf } from './exercise';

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

/** Your three lines for a difficult moment, in any case: the ones you kept, or the ones you last wrote in "Get ready for a difficult moment".
 *  The newest count, so what you changed afterwards is there too. */
export function threeLines(s: Store): string[] {
  const card = s.kept.find((k) => k.key === THREE.id && !k.removed);
  const e = [...s.entries].reverse().find((x) => x.exerciseId === PREPARE && x.finished && x.answers.some((a) => a.step === 'change' || a.step === 'during'));
  const written = e ? linesOf({ answers: Object.fromEntries(e.answers.map((a) => [a.step, a.value])) }, e.form === 'after' ? ['change'] : THREE.from) : [];
  return card && (!e || !written.length || ms(card.updatedAt) >= ms(e.startedAt)) ? card.lines : written;
}
const THREE = { id: 'my-three-lines', from: ['task', 'can-do', 'during', 'was-there', 'next-time'] };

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
    'during line': last(PREPARE, 'during'),
    'three lines': threeLines(s).join('\n'),
    time,
    ...extra,
  };
}

const BRACKET = /\{([a-z ]+)\}/g;
/** Brackets that the app fills with its own words. All others hold words you typed. */
const OF_THE_APP = ['rung', 'time'];
/** Fills the brackets, in pieces, so that the screen can treat your own words as yours (not translated, covered words under a grey bar).
 *  If a bracket stays empty and there is a wording for that case, that wording is used. */
export function fillParts(text: string, values: Record<string, string>, empty?: string): { text: string; mine: boolean }[] {
  const missing = [...text.matchAll(BRACKET)].some((m) => (values[m[1]] ?? '') === '');
  const use = missing && empty !== undefined ? empty : text;
  const out: { text: string; mine: boolean }[] = [];
  let at = 0;
  for (const m of use.matchAll(BRACKET)) {
    if (m.index > at) out.push({ text: use.slice(at, m.index), mine: false });
    if (values[m[1]]) out.push({ text: values[m[1]], mine: !OF_THE_APP.includes(m[1]) });
    at = m.index + m[0].length;
  }
  if (at < use.length) out.push({ text: use.slice(at), mine: false });
  return out;
}
/** The same as plain text. */
export const fillIn = (text: string, values: Record<string, string>, empty?: string): string => fillParts(text, values, empty).map((p) => p.text).join('');

