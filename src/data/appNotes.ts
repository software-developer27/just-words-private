// NOTES FOR THE NEXT VERSION: what you notice while using the app (an unclear text, a problem, an idea).
// They are kept apart from your entries and saved as one file that the pipeline helper understands (step 07A).
import { APP, VERSION } from '../config';
import { isoLocal, localDate, type Time } from './dates';
import type { KV } from './storage';

export interface AppNote {
  id: string; at: Time; version: string;
  /** the page you were on */
  page: string;
  /** the text you tapped; empty for an idea or a problem */
  text: string;
  reason: string;
  comment: string;
  better: string;
}

export function loadNotes(kv: KV, key: string): AppNote[] {
  try {
    const v: unknown = JSON.parse(kv.getItem(key) ?? '[]');
    if (!Array.isArray(v)) return [];
    return v.filter((n): n is AppNote => !!n && typeof n === 'object' && typeof (n as AppNote).id === 'string')
      .map((n) => ({ id: n.id, at: n.at ?? isoLocal(new Date()), version: n.version ?? VERSION, page: n.page ?? '', text: n.text ?? '', reason: n.reason ?? '', comment: n.comment ?? '', better: n.better ?? '' }));
  } catch { return []; }
}

export function saveNotes(kv: KV, key: string, notes: AppNote[]): boolean {
  try { kv.setItem(key, JSON.stringify(notes)); return true; } catch { return false; }
}

export const notesFileName = (now: Date) => `07A_MY_NOTES_ON_THE_APP__v${VERSION}__${localDate(now)}.md`;

const inTable = (s: string) => s.replaceAll('|', '/').replace(/\s*\n\s*/g, ' / ').trim();

export function notesFile(notes: AppNote[], now: Date): string {
  const texts = notes.filter((n) => n.text), ideas = notes.filter((n) => !n.text);
  const out = [
    `Project: ${APP.slug} | Step: 07A | App version: ${VERSION} | Date: ${localDate(now)} | Made by: the app`, '',
    `# My notes on the app, version ${VERSION}`, '',
    'I wrote these while using the app. Treat them as my decisions.', '',
  ];
  if (texts.length) {
    out.push('## Texts', '', '| No. | Page | On screen now | What is the problem | What it should say |', '|---|---|---|---|---|');
    texts.forEach((n, i) => out.push(`| ${i + 1} | ${inTable(n.page)} | ${inTable(n.text)} | ${inTable([n.reason, n.comment].filter(Boolean).join('. '))} | ${inTable(n.better)} |`));
    out.push('');
  }
  if (ideas.length) {
    out.push('## Problems and ideas', '');
    ideas.forEach((n, i) => out.push(`${texts.length + i + 1}. (${n.page}) ${n.comment.replace(/\s*\n\s*/g, ' ').trim()}`));
    out.push('');
  }
  return out.join('\n');
}
