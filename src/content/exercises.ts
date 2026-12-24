// THE EXERCISES: 41, of 13 kinds. Exercises 1 to 19 are in exercises-old.ts, 20 to 41 in exercises-more.ts.
// Also here: the groups of the exercise box ("What is happening?"), the four ways through one old insult, and the practice order.
import type { Exercise, KindId } from './types';
import { OLD } from './exercises-old';
import { MORE } from './exercises-more';

export const EXERCISES: Exercise[] = [...OLD, ...MORE];

/** The order of the kinds (used where exercises are grouped by kind). */
export const KIND_ORDER: KindId[] = ['sorting', 'deeper', 'thinking', 'pictures', 'word', 'light', 'writing', 'body', 'distance', 'practice', 'answer', 'life', 'looking-back'];

export const exerciseById = (id: string) => EXERCISES.find((e) => e.id === id);

/** A link in the exercise box: an exercise (with a form already chosen), Old insults, or one of the four ways. */
export type BoxItem = { ex: string; form?: string } | { page: 'old-insults' } | { way: string };
export interface BoxGroup { id: string; title: string; first: BoxItem[]; more: BoxItem[] }

/** The exercise box, "What is happening?": ten groups. Each shows at most four at first; "More exercises" opens the rest. */
export const BOX: BoxGroup[] = [
  { id: 'just-now', title: 'Someone just insulted me', first: [{ ex: 'one-minute-after' }], more: [{ ex: 'talk-by-name' }, { ex: 'long-breath-out' }] },
  { id: 'practise', title: 'I want to practise for when it happens in front of people', first: [{ ex: 'long-breath-out' }, { ex: 'one-calm-sentence' }, { ex: 'choose-silence' }, { ex: 'ask-what-they-mean' }], more: [{ ex: 'difficult-moment' }, { ex: 'word-appears' }] },
  { id: 'repeating', title: 'The words keep repeating in my head', first: [{ ex: 'how-did-it-happen' }, { ex: 'ten-minutes-tonight' }, { ex: 'from-far-away' }, { ex: 'felt-before-small' }], more: [{ ex: 'in-my-body' }, { ex: 'kind-letter' }, { ex: 'talk-by-name' }, { ex: 'tell-one-person' }] },
  { id: 'came-to-mind', title: 'An old insult came to mind by itself', first: [{ ex: 'old-insult-comes-to-mind' }, { ex: 'talk-by-name' }, { ex: 'from-far-away' }], more: [] },
  { id: 'hinted', title: 'It was only hinted at', first: [{ ex: 'what-else-could-it-mean' }, { ex: 'what-if-they-think-badly' }, { ex: 'what-i-noticed' }, { ex: 'tell-one-person' }], more: [{ ex: 'one-minute-after' }] },
  { id: 'criticism', title: 'Someone criticised me, and I am not sure if it is useful', first: [{ ex: 'useful-or-hurt' }, { ex: 'ask-what-they-mean' }], more: [] },
  { id: 'what-they-think', title: 'I keep thinking about what they think of me', first: [{ ex: 'how-many-noticed' }, { ex: 'through-their-eyes' }, { ex: 'whose-opinion-counts' }, { ex: 'one-small-thing' }], more: [] },
  { id: 'coming', title: 'Something difficult is coming', first: [{ ex: 'difficult-moment' }, { ex: 'truer-sentence', form: 'short' }, { ex: 'quiet-minutes' }, { ex: 'one-calm-sentence' }], more: [{ ex: 'my-reasons' }] },
  { id: 'old', title: 'I want to work on an old insult', first: [{ page: 'old-insults' }, { way: 'truer' }, { way: 'listen' }, { way: 'my-side' }, { way: 'word' }], more: [{ ex: 'five-people' }, { ex: 'why-did-it-stay' }, { ex: 'critic-at-dinner' }, { ex: 'one-month-later' }] },
  { id: 'more-time', title: 'I have more time (20 to 30 minutes)', first: [{ ex: 'truer-sentence', form: 'all' }, { ex: 'see-it-again', form: 'scene' }, { ex: 'whose-voice' }, { ex: 'question-my-critic' }], more: [{ ex: 'felt-before-small' }, { ex: 'kind-letter', form: 'long' }, { ex: 'in-my-body' }] },
];

/** One step of a way: an exercise, with its form and part. */
export interface WayStep { ex: string; form?: string; part?: number }
export interface Way { id: string; name: string; text: string; steps: WayStep[] }

/** The four ways through one old insult. After the last step: a week of rest, then two quick questions. */
export const WAYS: Way[] = [
  { id: 'truer', name: 'Find the sentence and make it truer', text: 'For most insults. Suggested first.', steps: [
    { ex: 'find-the-sentence' }, { ex: 'truer-sentence', form: 'parts', part: 1 }, { ex: 'truer-sentence', form: 'parts', part: 2 }, { ex: 'truer-sentence', form: 'parts', part: 3 },
  ] },
  { id: 'listen', name: 'Listen to who is speaking', text: 'When you want to understand whose voice it is, and what in you agrees with it.', steps: [
    { ex: 'find-the-sentence' }, { ex: 'whose-voice' }, { ex: 'what-i-noticed' }, { ex: 'felt-before-small' }, { ex: 'question-my-critic' },
  ] },
  { id: 'my-side', name: 'Take my own side', text: 'When you were alone with it at that time.', steps: [
    { ex: 'why-did-they-say-it' }, { ex: 'friend-defends-me' }, { ex: 'kind-letter' }, { ex: 'one-calm-sentence' },
  ] },
  { id: 'word', name: 'Work with the word itself', text: 'For tired evenings, and for words with no big story behind them.', steps: [
    { ex: 'just-a-sound' }, { ex: 'change-how-the-word-looks' }, { ex: 'critic-at-dinner' }, { ex: 'talk-by-name' },
  ] },
];
export const wayById = (id: string | null | undefined) => WAYS.find((w) => w.id === id);

/** Picture work after the questions after seven days. */
export const PICTURE_WORK = ['see-it-again', 'help-the-younger-me'];

/** The practice for next time: the order, and how many days of rest each one has after you did it. */
export const PRACTICE: { ex: string; rest: number; restLater?: { after: number; rest: number } }[] = [
  { ex: 'long-breath-out', rest: 1 },
  { ex: 'one-calm-sentence', rest: 1, restLater: { after: 7, rest: 7 } },
  { ex: 'choose-silence', rest: 3 },
  { ex: 'useful-or-hurt', rest: 7 },
  { ex: 'whose-opinion-counts', rest: 60 },
  { ex: 'word-appears', rest: 3 },
  { ex: 'difficult-moment', rest: 7 },
  { ex: 'one-small-thing', rest: 7 },
  { ex: 'my-reasons', rest: 30 },
  { ex: 'quiet-minutes', rest: 3 },
  { ex: 'ask-what-they-mean', rest: 7 },
];

/** Tired or upset? Something short. */
export const SHORT = ['talk-by-name', 'old-insult-comes-to-mind', 'from-far-away', 'long-breath-out'];

/** The minute after an insult, and the exercises for what happened today. */
export const MINUTE = 'one-minute-after';
export const OPENLY = 'how-did-it-happen';
export const HINTED = 'what-else-could-it-mean';
export const MONTH = 'one-month-later';
export const TONIGHT = 'ten-minutes-tonight';
export const REASONS = 'my-reasons';
export const CALM = 'one-calm-sentence';
export const PREPARE = 'difficult-moment';
export const LIST = 'my-old-insults';
