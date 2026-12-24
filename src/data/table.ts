// All entries as a table (CSV): one line per entry, day, look-back and seven-day check. Opens in LibreOffice, and step 09 reads it.
// Old insults appear by their id, never by their name. Covered words are written as "(covered word)" unless Settings says otherwise.
// Every row has the day it belongs to: a day runs from 4:00 to 3:59, so an exercise at 1:00 stands under the evening before, like the
// questions of that evening. "minutes" is the time spent on an exercise, without the breaks.
import { APP } from '../config';
import type { Measure } from '../content/types';
import { T } from '../content/texts';
import { asText } from '../engine/exercise';
import { coverPattern, replaceCovered } from '../engine/covered';
import { appDayOf, localDate, ms } from './dates';
import type { Answer, Entry, Ratings, Store } from './schema';

export const tableName = (now: Date) => `${APP.slug}-data_${localDate(now)}.csv`;

const cell = (v: string | number) => { const s = String(v); return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
const clockTime = (t: string) => { const d = new Date(ms(t)); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
/** A skipped question is written as "skipped", so it is not mixed up with a question that was never asked. */
const rating = (r: Ratings, id: string) => (!(id in r) ? '' : r[id] === null ? 'skipped' : (r[id] as number));
const num = (n: number | null) => (n === null ? '' : n);
/** Entries from before version 1.2 know only their start and end. More than an hour between them means a break, so nothing is written then. */
function minutesOf(e: Entry): number | '' {
  const whole = Math.max(1, Math.round((e.active ?? ms(e.at) - ms(e.startedAt)) / 60_000));
  return e.active === undefined && whole > 60 ? '' : whole;
}

export function makeTable(s: Store, measures: Measure[]): string {
  const re = s.settings.csvCovered ? null : coverPattern(s.covered);
  const hide = (text: string) => replaceCovered(text, re, T.covered.table);
  const answerText = (a: Answer) => (a.covered && !s.settings.csvCovered ? T.covered.table : hide(asText(a.value)));
  const around = measures.filter((m) => m.when.includes('exercise')), daily = measures.filter((m) => m.when.includes('day'));
  const head = ['date', 'time', 'type', 'title', 'exercise_id', 'form', 'part', 'insult_id', 'finished', 'minutes',
    ...around.flatMap((m) => [`${m.id}_before`, `${m.id}_after`]), ...daily.map((m) => `${m.id}_day`), 'how_long_day', 'signs_day', 'good_thing_day',
    'days_after_rest', 'signs', 'tags', 'note', 'answers', 'app_version'];
  const rows: { sort: number; cells: (string | number)[] }[] = [];
  const none = (n: number) => Array<string>(n).fill('');
  for (const e of s.entries) rows.push({
    sort: ms(e.at),
    cells: [appDayOf(e.at), clockTime(e.at), e.exerciseId ? 'exercise' : 'note', e.title, e.exerciseId ?? '', e.form ?? '', e.part ?? '', e.about?.insult ?? e.for?.insult ?? '',
      e.finished ? 'yes' : 'no', e.exerciseId ? minutesOf(e) : '',
      ...around.flatMap((m) => [rating(e.before, m.id), rating(e.after, m.id)]), ...none(daily.length), '', '', '', '',
      '', e.tags.join('; '), hide(e.note), e.answers.map((a) => `${hide(`${a.in ? `${a.in} ` : ''}${a.ask}`)}\n${answerText(a)}`).join('\n\n'), e.version],
  });
  for (const d of s.days) {
    const get = (id: string) => d.answers.find((a) => a.step === id);
    const signs = get('signs');
    rows.push({
      sort: ms(d.updatedAt),
      cells: [d.date, '', 'day', '', '', '', '', '', '', '', ...none(around.length * 2), ...daily.map((m) => rating(d.values, m.id)),
        get('how-long') ? asText(get('how-long')!.value) : '',
        signs && Array.isArray(signs.value) ? (signs.value as { label: string; text: string }[]).map((p) => p.text || p.label).join('; ') : '',
        get('good-thing') ? hide(asText(get('good-thing')!.value)) : '', '', '', '', '', '', ''],
    });
  }
  for (const i of s.insults) for (const c of i.checks) rows.push({
    sort: ms(c.at),
    cells: [appDayOf(c.at), clockTime(c.at), 'seven-days', '', '', '', '', i.id, '', '',
      ...around.flatMap((m) => ['', m.id === 'hurt' ? num(c.hurt) : m.id === 'belief' ? num(c.belief) : '']), ...none(daily.length), '', '', '',
      c.days, '', '', '', '', ''],
  });
  for (const l of s.lookBacks) rows.push({
    sort: ms(l.at),
    cells: [appDayOf(l.at), clockTime(l.at), 'look-back', '', '', '', '', '', '', '', ...none(around.length * 2 + daily.length), '', '', '', '',
      l.signs.map((x) => `${x.sign} = ${x.state === 'no' ? 'not yet' : x.state === 'little' ? 'a little' : 'clearly'}`).join('; '), '', l.note, '', ''],
  });
  rows.sort((a, b) => a.sort - b.sort);
  return [head, ...rows.map((r) => r.cells)].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}
