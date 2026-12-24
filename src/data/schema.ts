// What the app saves. Reading it back, gently, is in read.ts.
// To save something new: add it here and to emptyStore, read it in read.ts (older data will not have it), join it in merge.ts, and add a test.
import type { AboutKind } from '../content/types';
import type { LocalDate, Time } from './dates';

/** Raise this only when older data has to be changed before it can be used. Then change it in read.ts, and keep the test with old data. */
export const SCHEMA_VERSION = 1;

export type Theme = 'system' | 'light' | 'dark';
export type TextSize = 'normal' | 'large' | 'larger';

export interface Pair { label: string; text: string }
/** An answer: a text or one choice, a number, several lines, or lines that each have a name. */
export type Value = string | number | string[] | Pair[];
/** Numbers from 0 to 10 by question; null means skipped. */
export type Ratings = Record<string, number | null>;

/** The question is saved with the answer, so old entries stay right when the wording in the app changes.
 *  "in" is the question of the step when the answer is one of several fields. "covered" = the answer holds a hurtful word. */
export interface Answer { step: string; ask: string; value: Value; in?: string; covered?: true }

/** What an exercise was about: an old insult (by id), a few words from today, a typed word, a sentence, or something not named. */
export interface About { insult?: string; name?: string; word?: string; sentence?: string; unnamed?: true }

/** Why an exercise was opened: as a step of a way, as picture work after the seven days, or a month later. */
export interface For { insult: string; kind: 'way' | 'pictures' | 'month'; step?: number }

export interface Entry {
  id: string;
  /** null for a free note */
  exerciseId: string | null;
  title: string;
  startedAt: Time;
  at: Time;
  finished: boolean;
  before: Ratings;
  after: Ratings;
  answers: Answer[];
  note: string;
  tags: string[];
  /** the version of the app it was written in */
  version: string;
  updatedAt: Time;
  form?: string;
  part?: number;
  about?: About;
  for?: For;
  /** small facts the app needs later, for example the rung of the ladder */
  meta?: Record<string, string | number>;
  /** Time spent on it in milliseconds, without the breaks. Added in 1.2; older entries have only their start and end. */
  active?: number;
  /** Not finished, and still offered on Today ("Carry on"). Closing it there takes it off Today. Added in 1.2. */
  waiting?: true;
  /** Not finished: what is needed to carry on exactly where you stopped. Added in 1.2; an older one starts at its first screen, with its answers. */
  resume?: Resume;
}

/** The parts of an open exercise that an entry does not have. */
export type Resume = Pick<OpenExercise, 'round' | 'place' | 'answers' | 'asks' | 'ladderEdit' | 'given' | 'linked' | 'kept' | 'drafts'>;

/** Today's questions. values: the 0 to 10 question; answers: the others. Later = hidden until tomorrow. */
export interface DayCheck { date: LocalDate; values: Ratings; answers: Answer[]; done: boolean; later: boolean; updatedAt: Time }

export interface LookBack { id: string; at: Time; signs: { sign: string; state: 'no' | 'little' | 'clear' }[]; note: string }

export interface Timer { step: string; total: number; endsAt: number | null; left: number }

/** What stands in a small form that has its own button ("Save", "Add", "Say it") and was not added yet. */
export type Draft = Record<string, string | number | boolean>;

/** The exercise you are in the middle of. */
export interface OpenExercise {
  exerciseId: string;
  startedAt: Time;
  /** how often it was finished before (same form): picks the next version of a question */
  round: number;
  /** which screen */
  place: number;
  before: Ratings;
  after: Ratings;
  answers: Record<string, Value>;
  note: string;
  tags: string[];
  timer: Timer | null;
  updatedAt: Time;
  form?: string;
  part?: number;
  /** undefined: not chosen yet */
  about?: About;
  for?: For;
  /** The words for the ladder in 20 are written or changed now. Decided when the exercise starts, so adding a word does not close the screen. */
  ladderEdit?: boolean;
  meta?: Record<string, string | number>;
  // ---- added in 1.2; an exercise that was open in an older version has none of these
  /** What the first screen asks for ("What is this about?"). Decided when the exercise starts, so typing never changes the screens. */
  asks?: AboutKind;
  /** The unfinished entry this one carries on. It is replaced when you finish or close the exercise. */
  entry?: string;
  /** Time spent on it in milliseconds, without the breaks. */
  active?: number;
  /** Text that the app itself put into a field at the start. It does not count as written by you. */
  given?: Record<string, Value>;
  /** Small forms with text that was not added yet: "talk:questions", "own:gave", "ladder:ladder-words", "insult:about". */
  drafts?: Record<string, Draft>;
  /** The lines that later answers hang on, as they were when you last went on. So a corrected name keeps its text. */
  linked?: Record<string, string[]>;
  /** What you kept with "Keep this sentence" in this exercise. */
  kept?: string[];
  /** Only the minute: the exercise that was open before it. It comes back when the minute is over. */
  aside?: OpenExercise;
}

export type InsultState = 'list' | 'next' | 'resting' | 'done' | 'later';
/** The two questions after seven days. days = how many days after the rest began. */
export interface Check { id: string; at: Time; days: number; hurt: number | null; belief: number | null }

export interface Insult {
  id: string;
  /** a few words: who, and about when. Never covered. */
  name: string;
  /** how much it hurts today, 0 to 10; null = not given */
  weight: number | null;
  weightAt: Time | null;
  /** the word itself, only if you want; covered everywhere else */
  word: string;
  state: InsultState;
  way: string | null;
  /** the next step of the way */
  step: number;
  /** the day the rest began, and the day of the two questions */
  restFrom: LocalDate | null;
  checkDue: LocalDate | null;
  /** "Not now": hidden until the next day */
  checkHidden: LocalDate | null;
  /** the day the first way was finished (for the same old insult, one month later) */
  firstWayDone: LocalDate | null;
  /** "Not this time" on the suggestion one month later: the day it was skipped. Added in 1.1; older data has none. */
  monthSkipped: LocalDate | null;
  sentence: string;
  truer: string;
  checks: Check[];
  createdAt: Time;
  updatedAt: Time;
  /** when each field last changed, so two devices can be joined field by field */
  changed: Record<string, Time>;
}

/** A sentence you chose to keep, for My own words. A card holds several lines (My reasons, My three lines). */
export interface Kept {
  id: string; key: string; label: string; lines: string[]; exerciseId: string; title: string; at: Time; updatedAt: Time; removed: boolean;
  /** The card as it was before you kept it again. "Kept" (taking it back) brings it back. Added in 1.2. */
  previous?: { lines: string[]; at: Time };
}

/** A word you keep covered. key = the word in small letters, without signs like "!" at its ends. off = you stopped covering it. */
export interface CoveredWord { key: string; word: string; at: Time; updatedAt: Time; off: boolean }

/** A word for the ladder in "A word appears, and I keep going". */
export interface LadderWord { id: string; word: string; weight: number | null; at: Time; updatedAt: Time }

export interface Settings {
  theme: Theme; textSize: TextSize; sound: boolean; readAloud: boolean; noteButton: boolean;
  firstName: string;
  /** the first name was asked once (saved or skipped) */
  nameAsked: boolean;
  /** "18:00": from then, Today shows today's questions */
  evening: string;
  /** write covered words into the table (CSV) */
  csvCovered: boolean;
  /** the first time: 0 to 6; 6 = done */
  firstStep: number;
  /** read aloud, by exercise; missing = what the exercise has at first */
  readAloudBy: Record<string, boolean>;
  /** the last reading page you opened */
  lastRead: string | null;
}

export interface Store {
  schemaVersion: number;
  createdAt: Time;
  settings: Settings;
  entries: Entry[];
  days: DayCheck[];
  lookBacks: LookBack[];
  /** not used in this app; kept so that a backup of the starter still reads */
  signs: string[] | null;
  /** notes on an exercise, by exercise id */
  exerciseNotes: Record<string, { text: string; updatedAt: Time }>;
  open: OpenExercise | null;
  /** ids of deleted entries, insults, kept sentences and ladder words, so that loading an old backup does not bring them back */
  deleted: string[];
  /** the version you last used; the app tells you when it has changed */
  seenVersion: string | null;
  lastBackupAt: Time | null;
  insults: Insult[];
  kept: Kept[];
  covered: CoveredWord[];
  ladder: LadderWord[];
  /** "Change how the word looks": the changes kept for each word (key = like the key of a covered word) */
  wordForms: Record<string, { changes: string[]; updatedAt: Time }>;
  /** "Ten minutes tonight": the taps of today */
  tonight: { date: LocalDate; taps: Time[]; updatedAt: Time } | null;
  /** A new note in My entries that is not saved yet. Added in 1.1; older data has none. */
  noteDraft: { text: string; updatedAt: Time } | null;
}

export const emptySettings = (): Settings => ({
  theme: 'system', textSize: 'normal', sound: true, readAloud: false, noteButton: false,
  firstName: '', nameAsked: false, evening: '18:00', csvCovered: false,
  firstStep: 0, readAloudBy: {}, lastRead: null,
});

export const emptyStore = (now: Time): Store => ({
  schemaVersion: SCHEMA_VERSION,
  createdAt: now,
  settings: emptySettings(),
  entries: [], days: [], lookBacks: [], signs: null, exerciseNotes: {}, open: null, deleted: [],
  seenVersion: null, lastBackupAt: null,
  insults: [], kept: [], covered: [], ladder: [], wordForms: {}, tonight: null, noteDraft: null,
});
