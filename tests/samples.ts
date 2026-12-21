// Small exercises that only the tests use, so the tests keep working when the real exercises change.
import type { Exercise, Measure } from '../src/content/types';

const base = { line: 'x', aim: 'x', why: ['x'], good: ['x'], time: 'about 4 minutes', oldScene: 'no' as const, about: 'none' as const };
export const BREATHING: Exercise = { ...base, id: 'breathing', title: 'Breathing', kind: 'body', minutes: 4, numbers: 'both', steps: [{ do: 'read', text: ['Sit down.'] }, { do: 'breathe', ask: 'Breathe.', in: 4, out: 6, minutes: 3 }] };
export const FACTS: Exercise = { ...base, id: 'facts', title: 'Facts', kind: 'thinking', minutes: 8, numbers: 'both', steps: [
  { do: 'write', id: 'what', ask: ['What happened?', 'What happened this time?'] },
  { do: 'list', id: 'thoughts', ask: 'Which thoughts?', lines: 3 },
  { do: 'sort', id: 'sorted', ask: 'Sort them.', groups: ['Fact', 'Guess'], from: 'thoughts' },
  { do: 'write', id: 'other', ask: 'What else?' },
] };
export const QUIET: Exercise = { ...base, id: 'quiet', title: 'Quiet', kind: 'light', minutes: 2, numbers: 'none', steps: [{ do: 'list', id: 'kept', ask: 'Keep it?', lines: 2 }] };
export const OLD: Exercise = { ...base, id: 'old', title: 'Old', kind: 'deeper', minutes: 6, numbers: 'both', about: 'old', oldScene: 'yes', steps: [
  { do: 'write', id: 'sentence', ask: 'The sentence?', saveTo: 'sentence' },
  { do: 'write', id: 'camera', ask: 'Like a camera.', fields: [{ id: 'words', label: 'Which words exactly?', covered: true, exact: true }, { id: 'where', label: 'Where?' }] },
  { do: 'choose', id: 'body', ask: 'How tense?', options: [{ label: 'Fine' }, { label: 'Tense', leads: 'breaths' }] },
  { do: 'breathe', id: 'breaths', if: { step: 'body', is: 'Tense' }, ask: 'Breathe.', in: 3, out: 6, minutes: 1 },
  { do: 'closing', id: 'closing', if: 'old' },
] };
export const PARTS: Exercise = { ...base, id: 'parts', title: 'Parts', kind: 'thinking', minutes: 7, numbers: 'both', about: 'sentence', forms: [
  { id: 'parts', title: 'In parts', time: 'x', minutes: 7, parts: [[{ do: 'write', id: 'a', ask: 'A?' }], [{ do: 'write', id: 'b', ask: 'B?', saveTo: 'truer' }]] },
  { id: 'short', title: 'Short', time: 'x', minutes: 5, about: 'old-or-today', steps: [{ do: 'write', id: 'c', ask: ['C1?', 'C2?'] }] },
] };
export const MINUTE: Exercise = { ...base, id: 'minute', title: 'Minute', kind: 'distance', minutes: 1, numbers: 'hurt-after', steps: [{ do: 'timer', id: 'm', minutes: 1, say: [{ at: 0, text: 'Breathe.' }] }] };
export const SAMPLES = [BREATHING, FACTS, QUIET, OLD, PARTS, MINUTE];

export const QUESTIONS: Measure[] = [
  { id: 'hurt', name: 'How much it hurt', ask: 'How much?', low: 'not', high: 'very', better: 'lower', when: ['exercise'] },
  { id: 'belief', name: 'How true it felt', ask: 'How true?', low: 'not', high: 'very', better: 'lower', when: ['exercise'] },
  { id: 'day', name: 'The day', ask: 'How much today?', low: 'not', high: 'very', better: 'lower', when: ['day'] },
];
