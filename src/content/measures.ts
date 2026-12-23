// THE QUESTIONS WITH NUMBERS, and the other questions of the evening. Word for word from 04_CONTENT part 3.
import type { Measure } from './types';

/** The average before and after an exercise shows only after this many times. */
export const ENOUGH_TIMES = 5;

export const MEASURES: Measure[] = [
  {
    id: 'hurt', name: 'How much it hurt', ask: 'How much do these words hurt right now?',
    low: 'not at all', high: 'as much as they possibly could', better: 'lower', when: ['exercise'],
  },
  {
    id: 'belief', name: 'How true it felt', ask: 'How much do you believe them right now?', below: 'Not what you know, but how true it feels.',
    low: 'not at all', high: 'completely', better: 'lower', when: ['exercise'],
  },
  {
    id: 'daily-words', name: 'How much other people\'s words decided how you saw yourself', ask: 'How much did other people\'s words decide how you saw yourself today?',
    below: 'Words from today and from long ago both count.', low: 'not at all', high: 'completely', better: 'lower', when: ['day'],
  },
];

/** Today's questions after the first one: how long it stayed, the signs of change, and one good thing. */
export const HOW_LONG = {
  id: 'how-long',
  ask: 'If something someone said or hinted hurt you today, how long did it stay with you?',
  options: ['Nothing like that today', 'A few minutes', 'Up to an hour', 'A few hours', 'It is still here'],
};
export const NOTHING_TODAY = HOW_LONG.options[0];
export const SIGNS_QUESTION = { id: 'signs', ask: 'Did you notice any of these today?', below: 'Tap the ones you noticed.' };
export const GOOD_THING = { id: 'good-thing', ask: 'One thing I did today that I think was good, even if nobody saw it.' };
