// The saved data: dates, gentle reading, saving, changes, joining two copies, backup, table, numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, dayHere, fmtLong, isTime, isoLocal } from '../src/data/dates';
import { emptyStore, type Store } from '../src/data/schema';
import { readStore } from '../src/data/read';
import { loadFrom, memoryKV, OLD_COPY_KEY, saveTo } from '../src/data/storage';
import * as act from '../src/data/actions';
import { mergeStores } from '../src/data/merge';
import { makeBackup, readBackup } from '../src/data/backup';
import { makeTable } from '../src/data/table';
import { beforeAfter, dayLine, lookBackDue } from '../src/data/stats';
import { notesFile, notesFileName } from '../src/data/appNotes';
import type { Exercise } from '../src/content/types';
import { APP, isNewer, shortVersion, STORAGE_KEY, VERSION } from '../src/config';
import { BREATHING as breathing, FACTS as facts, OLD as old, QUESTIONS } from './samples';

const at = (s: string) => new Date(s.replace(' ', 'T') + ':00'); // in the time zone of the test
const fresh = () => emptyStore(isoLocal(at('2026-12-14 09:00')));
/** Does an exercise from start to finish. */
function done(s: Store, ex: Exercise, when: string, before: number, after: number, note = ''): Store {
  let x = act.startExercise(s, ex, at(when));
  x = act.setRating(x, 'before', 'hurt', before, at(when));
  x = act.setRating(x, 'after', 'hurt', after, at(when));
  x = act.changeOpen(x, { note }, at(when));
  return act.closeOpen(x, ex, true, at(when));
}

test('dates are real, and calendar days survive the clock change', () => {
  assert.equal(isTime('2026-02-28T12:00:00.000+01:00'), true);
  assert.equal(isTime('2026-02-30T12:00:00+01:00'), false);
  assert.equal(addDays('2026-03-28', 2), '2026-03-30');
  assert.equal(addDays('2026-10-31', 2), '2026-11-02');
  assert.equal(dayHere(isoLocal(at('2026-12-14 23:59'))), '2026-12-14');
  assert.equal(fmtLong('2026-12-19'), 'Saturday 19 December');
});

test('versions: 1.10 is newer than 1.9, and 1.2.0 is shown as 1.2', () => {
  assert.equal(isNewer('1.10', '1.9'), true);
  assert.equal(isNewer('1.2', '1.2.0'), false);
  assert.equal(isNewer('1.2.1', '1.2'), true);
  assert.equal(isNewer('2.0', '1.10'), true);
  assert.equal(shortVersion('1.2.0'), '1.2');
  assert.equal(shortVersion('1.2.1'), '1.2.1');
  assert.equal(shortVersion('1.10.0'), '1.10');
});

test('reading is gentle: missing parts get a default, a bad entry is left out, the rest is kept', () => {
  const s = done(fresh(), breathing, '2026-12-14 10:00', 7, 4);
  const now = isoLocal(new Date());
  const old = { schemaVersion: 1, entries: [s.entries[0], { id: 'x' }, 'rubbish'], settings: { theme: 'dark' }, somethingNew: 5 };
  const r = readStore(old, now);
  assert.ok(r.ok);
  assert.equal(r.store.entries.length, 1);
  assert.equal(r.leftOut, 2);
  assert.equal(r.store.settings.theme, 'dark');
  assert.equal(r.store.settings.textSize, 'normal');
  assert.equal((r.store as unknown as { somethingNew: number }).somethingNew, 5, 'a part this version does not know is kept');
  assert.deepEqual(r.store.entries[0], s.entries[0]);
  assert.deepEqual(readStore({ schemaVersion: 99, entries: [] }, now), { ok: false, why: 'newer' });
  assert.deepEqual(readStore({ hello: 1 }, now), { ok: false, why: 'not data' });
  const same = readStore(JSON.parse(JSON.stringify(s)), now);
  assert.ok(same.ok);
  assert.deepEqual(same.store, s, 'saving and reading changes nothing');
});

test('saving: unreadable data is never overwritten; a copy is kept when something was left out', () => {
  const now = isoLocal(new Date());
  assert.equal(loadFrom(memoryKV({ [STORAGE_KEY]: '{oops' }), now).status, 'unreadable');
  assert.equal(loadFrom(memoryKV({ [STORAGE_KEY]: '{"schemaVersion":99,"entries":[]}' }), now).status, 'unreadable');
  const raw = '{"schemaVersion":1,"entries":[{"bad":true}]}';
  const kv = memoryKV({ [STORAGE_KEY]: raw });
  const l = loadFrom(kv, now);
  assert.equal(l.status === 'ok' && l.leftOut, 1);
  assert.equal(kv.getItem(OLD_COPY_KEY), raw);
  assert.equal(saveTo({ ...memoryKV(), setItem: () => { throw new Error('full'); } }, fresh()), null, 'null = it was not saved');
});

test('an exercise: saved as you go, finished as one entry, with the question next to each answer', () => {
  let s = act.startExercise(fresh(), facts, at('2026-12-14 10:00'));
  s = act.setAnswer(s, 'what', ' He did not answer. ', at('2026-12-14 10:01'));
  s = act.setAnswer(s, 'thoughts', ['She is right', '', '  '], at('2026-12-14 10:02'));
  s = act.setAnswer(s, 'other', '   ', at('2026-12-14 10:03'));
  s = act.closeOpen(s, facts, true, at('2026-12-14 10:08'));
  assert.equal(s.open, null);
  const e = s.entries[0];
  assert.equal(e.finished, true);
  assert.equal(e.version, VERSION);
  assert.deepEqual(e.answers, [
    { step: 'what', ask: 'What happened?', value: 'He did not answer.' },
    { step: 'thoughts', ask: 'Which thoughts?', value: ['She is right'] },
  ]);
});

test('starting another exercise keeps the unfinished one; an empty one leaves nothing behind', () => {
  let s = act.startExercise(fresh(), facts, at('2026-12-14 10:00'));
  s = act.setAnswer(s, 'what', 'Half a thought', at('2026-12-14 10:01'));
  s = act.startExercise(s, breathing, at('2026-12-14 10:05'), facts);
  assert.equal(s.entries.length, 1);
  assert.equal(s.entries[0].finished, false);
  assert.equal(s.open?.exerciseId, 'breathing');
  s = act.startExercise(s, facts, at('2026-12-14 10:06'), breathing);
  assert.equal(s.entries.length, 1, 'nothing was written in the breathing exercise');
  assert.equal(s.open?.round, 0, 'the version moves on only when an exercise is finished');
  const gone = act.closeOpen(act.setAnswer(s, 'what', 'Keep me', at('2026-12-14 10:07')), undefined, false, at('2026-12-14 10:08'));
  assert.equal(gone.entries[1].answers[0].value, 'Keep me', 'kept even if the exercise is no longer in the app');
});

test('joining two copies: nothing is lost, the newer change wins, deleted stays deleted', () => {
  const base = done(done(fresh(), breathing, '2026-12-14 10:00', 7, 4), facts, '2026-12-14 11:00', 6, 5);
  const [a, b] = base.entries;
  let phone = act.changeEntry(base, a.id, { note: 'from the phone' }, at('2026-12-15 09:00'));
  phone = act.addNote(phone, 'Note', 'on the phone', at('2026-12-15 09:05'));
  phone = act.saveDay(phone, { day: 3 }, at('2026-12-15 20:00'));
  let laptop = act.deleteEntry(base, b.id);
  laptop = act.saveDay(laptop, { day: 8 }, at('2026-12-15 21:00'));
  laptop = act.setExerciseNote(laptop, 'breathing', 'longer out', at('2026-12-15 21:01'));
  for (const m of [mergeStores(laptop, phone), mergeStores(phone, laptop)]) {
    assert.deepEqual(m.entries.map((e) => e.note), ['from the phone', 'on the phone']);
    assert.deepEqual(m.days.map((d) => d.values), [{ day: 8 }]);
    assert.equal(m.exerciseNotes['breathing'].text, 'longer out');
    assert.deepEqual(mergeStores(m, m), m);
  }
});

test('backup: saved and loaded again gives the same data; other files are refused', () => {
  const s = done(fresh(), breathing, '2026-12-14 10:00', 7, 4, 'calm');
  const r = readBackup(makeBackup(s, new Date()), new Date());
  assert.ok(r.ok);
  assert.deepEqual(r.store, s);
  assert.deepEqual(readBackup('no', new Date()), { ok: false, why: 'not a backup' });
  assert.deepEqual(readBackup(JSON.stringify({ app: 'other', kind: 'backup', data: s }), new Date()), { ok: false, why: 'not a backup' });
  assert.deepEqual(readBackup(JSON.stringify({ app: APP.slug, kind: 'backup', data: { schemaVersion: 99, entries: [] } }), new Date()), { ok: false, why: 'newer' });
});

test('the table has one line per entry, day, seven-day check and look-back, and survives quotes, commas and new lines', () => {
  let s = done(fresh(), breathing, '2026-12-14 10:00', 7, 4, 'He said "hm", then\nleft');
  s = act.setRating(act.startExercise(s, breathing, at('2026-12-14 12:00')), 'before', 'hurt', null, at('2026-12-14 12:00'));
  s = act.closeOpen(s, breathing, true, at('2026-12-14 12:03'));
  s = act.saveDay(s, { day: 6 }, at('2026-12-14 20:00'));
  s = act.setDayAnswer(s, { step: 'how-long', ask: 'How long?', value: 'A few minutes' }, at('2026-12-14 20:01'));
  s = act.addLookBack(s, [{ sign: 'I sleep better.', state: 'little' }], 'slept through', at('2026-12-15 08:00'));
  const t = makeTable(s, QUESTIONS);
  const lines = t.split('\r\n');
  assert.equal(lines[0], 'date,time,type,title,exercise_id,form,part,insult_id,finished,minutes,hurt_before,hurt_after,belief_before,belief_after,day_day,how_long_day,signs_day,good_thing_day,days_after_rest,signs,tags,note,answers,app_version');
  assert.equal(lines.length, 6); // heading, 4 rows, last line end
  assert.ok(lines[1].startsWith('2026-12-14,10:00,exercise,Breathing,breathing,,,,yes,1,7,4,,,'), lines[1]);
  assert.ok(lines[1].includes('"He said ""hm"", then\nleft"'));
  assert.ok(lines[2].includes(',skipped,,'), 'a skipped question is not the same as one never asked');
  assert.ok(lines[3].startsWith('2026-12-14,,day') && lines[3].includes(',6,A few minutes,'));
  assert.ok(lines[4].includes('I sleep better. = a little'));
});

test('the table writes "(covered word)" for covered words, unless Settings says otherwise; old insults appear by id only', () => {
  let s = fresh();
  const r = act.addInsult(s, { name: 'Neighbour, 2024', weight: 3, word: 'cepec' }, at('2026-12-14 09:00'));
  s = act.startExercise(r.store, old, at('2026-12-14 10:00'), undefined, { about: { insult: r.id } });
  s = act.setAnswer(s, 'words', 'he said cepec loudly and then more', at('2026-12-14 10:01'));
  s = act.setAnswer(s, 'where', 'A cepec on the stairs', at('2026-12-14 10:01'));
  s = act.closeOpen(s, old, true, at('2026-12-14 10:05'));
  let t = makeTable(s, QUESTIONS);
  assert.ok(!t.includes('cepec'), 'covered everywhere');
  assert.ok(t.includes('(covered word) on the stairs'));
  assert.ok(t.includes(r.id) && !t.includes('Neighbour'), 'the insult by id, never by name');
  t = makeTable(act.setSettings(s, { csvCovered: true }), QUESTIONS);
  assert.ok(t.includes('he said cepec loudly'));
});

test('the numbers: averages use only entries with both numbers; lines end today', () => {
  let s = fresh();
  for (const [d, b, a] of [['10', 8, 4], ['11', 6, 4], ['12', 7, 1]] as const) s = done(s, breathing, `2026-12-${d} 10:00`, b, a);
  s = act.closeOpen(act.changeOpen(act.startExercise(s, breathing, at('2026-12-13 10:00')), { note: 'no numbers' }, at('2026-12-13 10:00')), breathing, true, at('2026-12-13 10:02'));
  assert.deepEqual(beforeAfter(s, 'hurt'), [{ exerciseId: 'breathing', title: 'Breathing', times: 4, pairs: 3, before: 7, after: 3 }]);
  s = act.saveDay(act.saveDay(act.saveDay(s, { day: 2 }, at('2026-11-01 20:00')), { day: 5 }, at('2026-12-14 20:00')), { day: null }, at('2026-12-15 20:00'));
  assert.deepEqual(dayLine(s, 'day', 30, at('2026-12-15 23:30')), [{ date: '2026-12-14', n: 5 }]);
});

test('looking back: asked after two weeks, then two weeks after the last time', () => {
  let s = done(fresh(), breathing, '2026-12-01 10:00', 7, 4);
  assert.equal(lookBackDue(fresh(), 14, at('2026-12-30 10:00')), null);
  assert.equal(lookBackDue(s, 14, at('2026-12-14 10:00')), null);
  assert.deepEqual(lookBackDue(s, 14, at('2026-12-15 10:00')), { first: true, days: 14 });
  s = act.addLookBack(s, [{ sign: 'A', state: 'no' }], '', at('2026-12-15 10:00'));
  s = act.addLookBack(s, [], '', at('2026-12-29 10:00'));
  assert.equal(lookBackDue(s, 14, at('2026-12-30 10:00')), null);
});

test('notes for the next version become a file that the pipeline understands', () => {
  const now = at('2026-12-19 10:00');
  const f = notesFile([
    { id: '1', at: isoLocal(now), version: VERSION, page: 'Today', text: 'Thought | garage', reason: 'Nobody says it like that', comment: 'sounds like\na bus', better: 'Put a worry aside' },
    { id: '2', at: isoLocal(now), version: VERSION, page: 'Settings', text: '', reason: '', comment: 'I miss a timer', better: '' },
  ], now);
  assert.ok(f.startsWith(`Project: ${APP.slug} | Step: 07A | App version: ${VERSION} | Date: 2026-12-19`));
  assert.ok(f.includes('| 1 | Today | Thought / garage | Nobody says it like that. sounds like / a bus | Put a worry aside |'));
  assert.ok(f.includes('2. (Settings) I miss a timer'));
  assert.equal(notesFileName(now), `07A_MY_NOTES_ON_THE_APP__v${VERSION}__2026-12-19.md`);
});
