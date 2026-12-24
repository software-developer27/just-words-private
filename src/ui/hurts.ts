// How much an old insult hurts, with the day it was said: the same line everywhere, so an old number never reads as today's.
import { T, fill } from '../content/texts';
import { dayHere, fmtShort } from '../data/dates';
import type { Insult } from '../data/schema';

/** "Hurts today: 3 out of 10", or "3 out of 10 on 14 Jan"; nothing when the number or its date is missing. */
export const hurtsLine = (i: Insult): string => (i.weight === null || !i.weightAt ? '' : dayHere(i.weightAt) === dayHere(new Date().toISOString())
  ? fill(T.insults.hurts, { n: i.weight }) : fill(T.insults.hurtsOn, { n: i.weight, date: fmtShort(dayHere(i.weightAt)) }));
