// Covered words: a hurtful word you typed is drawn as a grey bar everywhere outside the step where you work with it.
// Matching: the whole word, not case-sensitive, 2 letters or more. Signs at its ends do not count: "Silly cow!" also covers "silly cow".
// A field with more than four words is covered as a whole in its own entry, but it is not looked for in other entries.
import type { CoveredWord } from '../data/schema';

export const MOST_WORDS = 4;
export const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
/** The word without "!", ".", quotation marks and the like at its ends. */
const bare = (s: string) => s.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, '');
/** Can this text be looked for in other entries? */
export const canMatch = (s: string) => { const t = bare(s); return wordCount(t) >= 1 && wordCount(t) <= MOST_WORDS && [...t].filter((c) => /\p{L}|\p{N}/u.test(c)).length >= 2; };
export const keyOf = (s: string) => bare(s).replace(/\s+/g, ' ').toLocaleLowerCase();

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** One pattern for all covered words; the longest first, so "sick in the head" is found before "head". */
export function coverPattern(words: CoveredWord[]): RegExp | null {
  const list = [...new Set(words.filter((w) => !w.off && canMatch(w.word)).map((w) => keyOf(w.word)))].sort((a, b) => b.length - a.length);
  if (!list.length) return null;
  return new RegExp(`(?<![\\p{L}\\p{N}])(${list.map((w) => escape(w).replace(/ /g, '\\s+')).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
}

export interface Part { text: string; covered: boolean }

/** Splits a text into plain parts and covered parts. */
export function splitCovered(text: string, re: RegExp | null): Part[] {
  if (!re || !text) return [{ text, covered: false }];
  const out: Part[] = [];
  let at = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index), covered: false });
    out.push({ text: m[0], covered: true });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at), covered: false });
  return out;
}

/** For the table (CSV): covered words become "(covered word)". */
export const replaceCovered = (text: string, re: RegExp | null, instead: string) => (re ? text.replace(re, instead) : text);
