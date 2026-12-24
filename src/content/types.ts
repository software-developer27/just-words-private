// What an exercise is made of. An exercise is a list of steps; each step is one screen.
// To make a new exercise, write a new entry in the exercise files. No other code is needed.
// {words in brackets} in a text are filled in by the app (see src/engine/tokens.ts). Where a text has "empty", that wording is used when a bracket would stay empty.

export type KindId = 'sorting' | 'deeper' | 'thinking' | 'pictures' | 'word' | 'light' | 'writing' | 'body' | 'distance' | 'practice' | 'answer' | 'life' | 'looking-back';

/** One question, or several versions of it. With several, the app shows the next one each time you finish the exercise. */
export type Ask = string | string[];

/** What the "What is this about?" screen asks for. */
export type AboutKind = 'old' | 'today' | 'old-or-today' | 'word' | 'sentence' | 'none';

/** A field to write in. Marks from the content: covered, exact, keep, saveTo, toList, deleteOffer. */
export interface Field {
  id: string;
  /** The words above the field. A write step with one field uses the question of the step instead. */
  label?: string;
  hint?: string;
  /** Grey text inside the empty field. */
  example?: string;
  /** One line instead of a box. */
  short?: true;
  type?: 'number' | 'time';
  /** The field holds a hurtful word. It is covered everywhere else. */
  covered?: true;
  /** No capital letter added, no spell check, no translation. */
  exact?: true;
  /** "Keep this sentence" under the field; the label appears on My own words. */
  keep?: string;
  /** The answer is also saved to the old insult. */
  saveTo?: 'sentence' | 'truer';
  /** "Put it on my list" under the field. */
  toList?: true;
  /** "Delete what I just wrote" under the field. */
  deleteOffer?: true;
  /** Text that is already in the field, and can be changed. May contain {brackets}. */
  prefill?: string;
}

/** Several kept lines that belong together, shown as one card on My own words (My reasons, My three lines). Keeping again replaces the card. */
export interface Card { id: string; from: string[] }

/** A step is shown only when this is true. old = the exercise is about an old insult. */
export type Cond = 'old' | 'ladder-edit' | { step: string; is: string };

export interface Option {
  label: string;
  reply?: string;
  /** Choosing this option goes to that step. */
  leads?: string;
  /** Choosing this option opens a field. */
  field?: Field;
  /** Something the app does: stop the exercise, open another form, or a special way out. */
  action?: 'stop' | { form: string } | 'work-old' | 'add-old';
}

interface Base {
  /** Shown only when this is true. */
  if?: Cond;
  /** The step can be skipped: the button says "Skip" while it is empty. */
  optional?: true;
  /** Earlier answers of this exercise, shown on this screen: what you should read or say must be here, not on another screen. */
  show?: string[];
  /** The earlier answers stand here without their questions, where a question would read like a new instruction ("Write three to five reasons.").
   *  The beginning of a sentence in front of a field ("It will pass.") stays. */
  onlyAnswers?: true;
  /** Shows the sentence the old insult left behind, if there is one. */
  sentence?: true;
}

/** A timed sentence. "empty" is used when a {bracket} in it has nothing to fill in. */
export interface Say { at: number; text: Ask; empty?: Ask }

export type Step = Base & (
  /** Text to read. A passage is shown with its source line. "aloud" is a sentence that shows only when the app really reads aloud. */
  | { do: 'read'; id?: string; text: Ask[]; empty?: string[]; hint?: string; aloud?: string; passage?: string; skip?: { label: string; to: string; after: number }; button?: { label: string; to: string } }
  /** Free writing, in one field or several. "by" = the fields depend on an earlier choice. fromLast = starts with what you wrote last time. */
  | ({ do: 'write'; id: string; ask: Ask; empty?: string; hint?: string; example?: string; clock?: number; fields?: Field[]; fromLast?: true; by?: { step: string; fields: Record<string, Field[]> }; card?: Card; passage?: string } & Omit<Field, 'id' | 'label' | 'hint' | 'example'>)
  /** A few short lines, one thought per line. */
  | { do: 'list'; id: string; ask: Ask; hint?: string; lines: number; examples?: string[][]; example?: string; quick?: string[]; help?: string[]; keep?: string; card?: Card; fromLast?: true }
  /** One answer out of several. Options can come from an earlier list, or be your old insults. */
  | { do: 'choose'; id: string; ask: Ask; hint?: string; options: Option[]; from?: string | string[]; insults?: true; keep?: string; fields?: Field[]; passage?: string }
  /** Several answers, and room for your own. "insults" = your old insults, to mark as Later. */
  | { do: 'pick'; id: string; ask: Ask; hint?: string; options: string[]; own?: string; fields?: Field[]; insults?: true; group?: { step: string; index: number } }
  /** A number from 0 to 10, with words for both ends. With rows: one number for each row. */
  | { do: 'rate'; id: string; ask: Ask; hint?: string; low: string; high: string; rows?: { text: string; from?: string }[] }
  /** Breathing with a circle. Seconds for each part. */
  | { do: 'breathe'; id?: string; ask: Ask; in: number; more?: number; hold?: number; out: number; minutes: number }
  /** A guided time. Each sentence appears at its second. minutes 0 = no fixed length. "before" = one sentence that says what will happen,
   *  shown before Start instead of the whole list. */
  | { do: 'timer'; id: string; title?: string; minutes: number; minutesFrom?: string; say: Say[]; before?: string; end?: string; aloud?: true; auto?: true; jump?: { label: string; to: string }; again?: { every: number; text: string }; rounds?: number }
  /** Put your own lines into groups. */
  | { do: 'sort'; id: string; ask: Ask; hint?: string; groups: string[]; from: string }
  /** Two voices write to each other. */
  | { do: 'talk'; id: string; ask: Ask; hint?: string; voices: [string, string]; questions?: string[]; then?: string }
  /** One field for each line of an earlier list. */
  | { do: 'views'; id: string; ask: Ask; from: string }
  /** A small plan with a few short fields. */
  | { do: 'plan'; id: string; ask?: Ask; fields: Field[] }
  /** Something to do away from the app. "I did it" goes to the next screen, which asks what happened.
   *  With "write", a field opens here instead, because the next screen asks something else. */
  | { do: 'outside'; id: string; ask: Ask; hint?: string; write?: true }
  /** Earlier answers of this exercise, or the sentences of the old insult. Left out when there is nothing to show. */
  | { do: 'earlier'; id: string; text: string; from?: string[]; form?: string; sameAbout?: true; insult?: true; reveal?: string }
  /** Write down old insults: short name, how much it hurts, the word only if you want. */
  | { do: 'oldlist'; id: string; ask: Ask; hint?: string }
  /** The word you typed: change how it looks, or show it while you go on with something. */
  | { do: 'word'; id: string; mode: 'look' | 'change' | 'show'; ask: string; hint?: string; seconds?: number; during?: string }
  /** A circle that beats once a second, with a word in it. */
  | { do: 'beat'; id: string; seconds: number; word: string; ask: string }
  /** The closing line: That was then. Today I am ... */
  | { do: 'closing'; id: string; after?: string }
  /** Your words for the ladder in "A word appears, and I keep going". */
  | { do: 'ladder'; id: string; ask: Ask; hint?: string }
);

/** One way of doing an exercise, with its own steps. A form may have parts: one part an evening. */
export interface Form {
  id: string;
  title: string;
  /** "about 7 minutes each", "20 to 30 minutes" */
  time: string;
  minutes: number;
  steps?: Step[];
  parts?: Step[][];
  /** The form has its own "What is this about?" */
  about?: AboutKind;
  /** On a computer this form is listed first. */
  long?: true;
  /** Shown only when there is something to practise (21). */
  needs?: 'calm-sentence' | 'reasons';
}

export interface Exercise {
  /** Letters, digits and hyphens. Never change it once you use the app: your entries point to it. */
  id: string;
  title: string;
  /** One line under the title in the list. */
  line: string;
  kind: KindId;
  /** "about 6 minutes", "5 to 12 minutes", "1 minute" */
  time: string;
  /** For sorting and tests. */
  minutes: number;
  /** What this exercise is for, in one sentence. */
  aim: string;
  why: string[];
  /** Good to know: two or three short lines, closed until tapped. */
  good: string[];
  /** A line to read on the first page (id from passages.ts). */
  passage?: string;
  /** Hurt and belief before and after, only hurt after, or nothing. */
  numbers: 'both' | 'hurt-after' | 'none';
  about: AboutKind;
  aboutHint?: string;
  /** 18: an extra button "I do not want to name it". */
  aboutNoName?: true;
  /** "Stop" shows the closing line first: always, only when it is about an old insult, or never. */
  oldScene: 'yes' | 'if-old' | 'no';
  /** Read aloud is on at first (exercises with closed eyes). */
  readAloud?: true;
  /** A quiet clock at the top of every step, in minutes. */
  clock?: number;
  /** Opens without its first page. */
  direct?: true;
  /** The exercise speaks to you by name: it asks for your first name once. */
  name?: true;
  /** "At the end" line on the last screen. */
  end?: string;
  /** Exercises with one way of doing it have steps; others have forms. */
  steps?: Step[];
  forms?: Form[];
  /** True for the examples that come with the starter app. A test fails if any is left in a finished app. */
  example?: true;
}

export interface Measure {
  id: string;
  /** The question on screen. */
  ask: string;
  /** A short line below the question. */
  below?: string;
  /** Words at 0 and at 10. They must answer this exact question. */
  low: string;
  high: string;
  /** Used in sentences about the past, such as "How much it hurt: 7 before, 4 after." */
  name: string;
  /** Which direction is good. */
  better: 'lower' | 'higher';
  /** "exercise" = before and after an exercise. "day" = once a day in today's questions. */
  when: ('exercise' | 'day')[];
}

export interface Version { version: string; date: string; title: string; points: string[] }
