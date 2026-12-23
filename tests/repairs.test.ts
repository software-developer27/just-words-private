// The mistakes repaired in version 1.1, one test each. The names say what goes wrong without the repair.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as act from '../src/data/actions';
import { appDay, isEvening, isSoon, isoLocal } from '../src/data/dates';
import { emptyStore } from '../src/data/schema';
import { readStore } from '../src/data/read';
import { readBackup, makeBackup } from '../src/data/backup';
import { joinWindows, mergeDay, mergeStores } from '../src/data/merge';
import { dayLine, lookBackDue } from '../src/data/stats';
import { checkDue, monthDue, reasonsWritten } from '../src/engine/insults';
import { keepTargets, sameOpen } from '../src/engine/exercise';
import { fillIn, tokens } from '../src/engine/tokens';
import { exerciseById } from '../src/content/exercises';
import { hurtsLine } from '../src/pages/OldInsults';

const at = (s: string) => new Date(s.replace(' ', 'T') + ':00'); // in the time zone of the test
const fresh = () => emptyStore(isoLocal(at('2026-12-14 09:00')));
const ex = (id: string) => exerciseById(id)!;

test('two windows: typing in one window is not lost when the other saves, and a setting from either side survives', () => {
  let shared = act.startExercise(fresh(), ex('change-how-the-word-looks'), at('2026-12-14 10:00'));
  shared = act.changeOpen(shared, { about: { word: 'initial' } }, at('2026-12-14 10:00'));
  const incoming = act.setSettings(shared, { theme: 'dark' });                                     // the other window changed the colours
  let mine = act.changeOpen(shared, { about: { word: 'edited' } }, at('2026-12-14 10:01'));        // this window typed, not saved yet
  mine = act.setSettings(mine, { textSize: 'large' });
  const j = joinWindows(shared, mine, incoming);
  assert.equal(j.store.open?.about?.word, 'edited');
  assert.deepEqual([j.store.settings.theme, j.store.settings.textSize], ['dark', 'large']);
  assert.equal(j.dropped, null);
  // The other way round: the other window typed, this window only changed a setting.
  const theirs = act.changeOpen(shared, { about: { word: 'theirs' } }, at('2026-12-14 10:02'));
  assert.equal(joinWindows(shared, act.setSettings(shared, { sound: false }), theirs).store.open?.about?.word, 'theirs');
});

test('two windows: if both started a different exercise, the newer stays open and the other is saved as unfinished', () => {
  const shared = fresh();
  let mine = act.startExercise(shared, ex('why-did-they-say-it'), at('2026-12-14 10:00'));
  mine = act.setAnswer(mine, 'not-want', 'Perhaps they were afraid', at('2026-12-14 10:01'));
  let incoming = act.startExercise(shared, ex('talk-by-name'), at('2026-12-14 10:05'));
  incoming = act.changeOpen(incoming, { note: 'from the other window' }, at('2026-12-14 10:05'));
  const j = joinWindows(shared, mine, incoming);
  assert.equal(j.store.open?.exerciseId, 'talk-by-name');
  assert.equal(j.dropped?.exerciseId, 'why-did-they-say-it');
  const kept = act.keepAsUnfinished(j.store, j.dropped!, at('2026-12-14 10:06'));
  assert.deepEqual(kept.entries.map((e) => [e.exerciseId, e.finished]), [['why-did-they-say-it', false]]);
  assert.equal(kept.open?.exerciseId, 'talk-by-name');
  assert.equal(act.keepAsUnfinished(kept, j.dropped!, at('2026-12-14 10:07')).entries.length, 1, 'never twice');
});

test('"Save it as it is" keeps a word typed in "What is this about?", even with nothing else written', () => {
  let s = act.startExercise(fresh(), ex('change-how-the-word-looks'), at('2026-12-14 10:00'));
  s = act.changeOpen(s, { about: { word: 'čaj' } }, at('2026-12-14 10:00'));
  s = act.closeOpen(s, ex('change-how-the-word-looks'), false, at('2026-12-14 10:05'));
  assert.deepEqual([s.entries.length, s.entries[0].finished, s.entries[0].about?.word], [1, false, 'čaj']);
  assert.deepEqual(s.covered.map((c) => c.word), ['čaj']);
  // An old insult chosen from the list is not writing: nothing to save.
  const r = act.addInsult(fresh(), { name: 'x', weight: 3 }, at('2026-12-14 09:00'));
  let t = act.startExercise(r.store, ex('why-did-they-say-it'), at('2026-12-14 10:00'));
  t = act.changeOpen(t, { about: { insult: r.id } }, at('2026-12-14 10:00'));
  assert.equal(act.closeOpen(t, ex('why-did-they-say-it'), false, at('2026-12-14 10:01')).entries.length, 0);
});

test('a backup that is partly damaged says how much cannot be read; adding a backup keeps this device\'s settings but takes a missing first name', () => {
  let phone = act.setSettings(fresh(), { firstName: 'Ana', theme: 'dark' });
  phone = act.addNote(phone, 'Note', 'one', at('2026-12-14 10:00'));
  const file = JSON.parse(makeBackup(phone, at('2026-12-14 10:00')));
  file.data.entries.push({ id: 'broken' }); // no date
  const r = readBackup(JSON.stringify(file), at('2026-12-14 11:00'));
  assert.ok(r.ok);
  assert.equal(r.leftOut, 1);
  const computer = act.setSettings(fresh(), { theme: 'light' });
  const x = act.addBackup(computer, r.store, at('2026-12-14 11:00'));
  assert.deepEqual([x.settings.firstName, x.settings.theme, x.entries.length], ['Ana', 'light', 1]);
  assert.equal(act.addBackup(act.setSettings(computer, { firstName: 'Mine' }), r.store, at('2026-12-14 11:00')).settings.firstName, 'Mine');
});

test('adding a backup keeps an exercise that was open in it, as unfinished, when another one is open here', () => {
  let here = act.startExercise(fresh(), ex('talk-by-name'), at('2026-12-14 10:00'));
  here = act.changeOpen(here, { note: 'here' }, at('2026-12-14 10:00'));
  let there = act.startExercise(fresh(), ex('why-did-they-say-it'), at('2026-12-14 09:00'));
  there = act.setAnswer(there, 'not-want', 'Perhaps they were afraid', at('2026-12-14 09:01'));
  const x = act.addBackup(here, there, at('2026-12-14 11:00'));
  assert.equal(x.open?.exerciseId, 'talk-by-name');
  assert.deepEqual(x.entries.map((e) => [e.exerciseId, e.finished]), [['why-did-they-say-it', false]]);
});

test("joining two copies keeps every answer to today's questions; \"Later\" on one device does not wipe out the answers on the other", () => {
  let phone = act.saveDay(fresh(), { 'daily-words': 4 }, at('2026-12-14 20:00'));
  phone = act.setDayAnswer(phone, { step: 'good-thing', ask: 'x', value: 'I called my sister' }, at('2026-12-14 20:01'));
  phone = act.dayDone(phone, at('2026-12-14 20:01'));
  const computer = act.dayLater(fresh(), at('2026-12-14 21:00'));
  for (const d of [mergeStores(phone, computer).days[0], mergeStores(computer, phone).days[0]]) {
    assert.deepEqual([d.values['daily-words'], d.answers.map((a) => a.value), d.done], [4, ['I called my sister'], true]);
  }
  const a = { date: '2026-12-14', values: { x: 5 }, answers: [], done: false, later: false, updatedAt: '2026-12-14T20:00:00.000+01:00' };
  const b = { ...a, values: { x: null }, updatedAt: '2026-12-14T21:00:00.000+01:00' };
  assert.equal(mergeDay(a, b).values.x, 5, 'a number counts more than a skipped question');
});

test('the good thing of the day: kept while typing, removed when the line is emptied, and the questions are not done until "Next"', () => {
  let s = act.saveDay(fresh(), { 'daily-words': 3 }, at('2026-12-14 20:00'));
  s = act.setDayAnswer(s, { step: 'good-thing', ask: 'x', value: 'I went' }, at('2026-12-14 20:02'));
  const back = readStore(JSON.parse(JSON.stringify(s)), isoLocal(new Date()));
  assert.ok(back.ok);
  assert.deepEqual([back.store.days[0].answers[0].value, back.store.days[0].done], ['I went', false]);
  s = act.removeDayAnswer(s, 'good-thing', at('2026-12-14 20:03'));
  assert.equal(s.days[0].answers.length, 0);
});

test('the app day starts at 4:00 on the clock, also on the two nights the clocks change', () => {
  assert.equal(appDay(at('2026-03-29 04:30')), '2026-03-29');
  assert.equal(appDay(at('2026-03-29 03:59')), '2026-03-28');
  assert.equal(appDay(at('2026-10-25 03:30')), '2026-10-24');
  assert.equal(appDay(at('2026-10-25 04:00')), '2026-10-25');
  assert.equal(appDay(at('2026-03-08 04:30')), '2026-03-08');
  assert.equal(appDay(at('2026-11-01 03:30')), '2026-10-31');
});

test('between midnight and 4:00, the daily chart and the look back count the same 14 app days as the rest of My changes', () => {
  let s = fresh();
  s = act.saveDay(s, { 'daily-words': 5 }, at('2026-12-01 20:00'));
  s = act.saveDay(s, { 'daily-words': 3 }, at('2026-12-10 20:00'));
  assert.deepEqual(dayLine(s, 'daily-words', 14, at('2026-12-15 01:00')).map((d) => d.date), ['2026-12-01', '2026-12-10']);
  const l = act.addLookBack(s, [], '', at('2026-12-01 20:00'));
  assert.equal(lookBackDue(l, 14, at('2026-12-15 01:00')), null, 'still app day 14 December: 13 days');
  assert.deepEqual(lookBackDue(l, 14, at('2026-12-15 04:00')), { first: false, days: 14 });
});

test('the two questions after seven days: answering or skipping ends the check, so it does not come back and cannot be answered twice', () => {
  let s = fresh();
  const r = act.addInsult(s, { name: 'x', weight: 3 }, at('2026-12-01 09:00')); s = r.store;
  s = act.changeInsult(s, r.id, { state: 'resting', restFrom: '2026-12-07', checkDue: '2026-12-14' }, at('2026-12-07 20:00'));
  assert.equal(checkDue(s, '2026-12-14')?.id, r.id);
  const answered = act.endCheck(act.answerCheck(s, r.id, 2, 3, at('2026-12-14 20:00')), r.id, at('2026-12-14 20:00'));
  assert.equal(checkDue(answered, '2026-12-14'), null);
  assert.deepEqual([answered.insults[0].state, answered.insults[0].checks.length], ['list', 1]);
  const skipped = act.endCheck(s, r.id, at('2026-12-14 20:00'));
  assert.deepEqual([checkDue(skipped, '2026-12-15'), skipped.insults[0].checks.length], [null, 0]);
  const later = act.endCheck(act.setInsultState(s, r.id, 'later', at('2026-12-14 19:00')), r.id, at('2026-12-14 20:00'));
  assert.equal(later.insults[0].state, 'later', 'only a resting insult goes back on the list');
});

test('"The same old insult, one month later": never for an insult that hurts 7 or more, and "Not this time" ends the offer', () => {
  let s = fresh();
  const heavy = act.addInsult(s, { name: 'heavy', weight: 8 }, at('2026-10-01 10:00')); s = heavy.store;
  s = act.changeInsult(s, heavy.id, { state: 'done', firstWayDone: '2026-10-01' }, at('2026-10-01 10:00'));
  assert.equal(monthDue(s, '2026-12-21'), null);
  s = act.setWeight(s, heavy.id, 5, at('2026-11-15 10:00'));
  assert.equal(monthDue(s, '2026-12-21')?.id, heavy.id, 'once it hurts less, it is offered');
  s = act.skipMonth(s, heavy.id, at('2026-12-21 20:00'));
  assert.equal(monthDue(s, '2026-12-22'), null);
  assert.equal(monthDue(s, '2027-03-01'), null, 'skipped at day 30: no offer at day 90 either, as 41 was not done');
  // Done once, then skipped at day 90: no more offers.
  let t = fresh();
  const r = act.addInsult(t, { name: 'x', weight: 3 }, at('2026-10-01 10:00')); t = r.store;
  t = act.changeInsult(t, r.id, { state: 'done', firstWayDone: '2026-10-01' }, at('2026-10-01 10:00'));
  const m = act.startExercise(t, ex('one-month-later'), at('2026-11-02 20:00'), undefined, { for: { insult: r.id, kind: 'month' }, about: { insult: r.id } });
  t = act.closeOpen(m, ex('one-month-later'), true, at('2026-11-02 20:10'));
  assert.equal(monthDue(t, '2026-12-31')?.id, r.id);
  t = act.skipMonth(t, r.id, at('2026-12-31 20:00'));
  assert.equal(monthDue(t, '2027-01-05'), null);
});

test('evening and "Ten minutes tonight" count from 4:00 to 3:59, so a time after midnight comes after the evening', () => {
  assert.equal(isEvening('18:00', at('2026-12-14 17:59')), false);
  assert.equal(isEvening('18:00', at('2026-12-15 02:00')), true);
  assert.equal(isEvening('01:00', at('2026-12-14 09:00')), false);
  assert.equal(isEvening('01:00', at('2026-12-15 01:30')), true);
  assert.equal(isSoon('21:00', at('2026-12-15 00:10')), true, 'the time has passed: still offered after midnight');
  assert.equal(isSoon('00:30', at('2026-12-14 23:00')), false, 'not an hour and a half early');
  assert.equal(isSoon('00:30', at('2026-12-15 00:20')), true);
});

test('"Keep this sentence" counts the times as moments: tapping again takes it back, also in the night the clocks go back', () => {
  const start = new Date('2026-10-25T00:50:00Z');  // 02:50 summer time in Ljubljana
  const keep = new Date('2026-10-25T01:10:00Z');   // 02:10 winter time, 20 minutes later
  const again = new Date('2026-10-25T01:15:00Z');
  const k = { key: 'k', label: 'x', lines: ['a'], exerciseId: 'truer-sentence', title: 'x' };
  let s = act.startExercise(fresh(), ex('truer-sentence'), start);
  s = act.toggleKeep(s, k, keep);
  s = act.toggleKeep(s, k, again);
  assert.equal(s.kept[0].removed, true);
});

test('opening an exercise for another old insult does not carry on with the one that was open', () => {
  let s = act.startExercise(fresh(), ex('find-the-sentence'), at('2026-12-14 10:00'), undefined, { for: { insult: 'a', kind: 'way', step: 0 }, about: { insult: 'a' } });
  assert.equal(sameOpen(s.open, 'find-the-sentence', { for: { insult: 'a' } }), true);
  assert.equal(sameOpen(s.open, 'find-the-sentence', { for: { insult: 'b' } }), false);
  assert.equal(sameOpen(s.open, 'find-the-sentence', {}), true, 'opened from Exercises: carry on');
  s = act.startExercise(fresh(), ex('why-did-they-say-it'), at('2026-12-14 10:00'), undefined, { about: { insult: 'a' } });
  assert.equal(sameOpen(s.open, 'why-did-they-say-it', { about: { insult: 'b' } }), false);
});

test('"Keep this sentence" on a one-line step of a card adds to the card (My reasons, My three lines), not a second card', () => {
  const reasons = act.startExercise(fresh(), ex('my-reasons'), at('2026-12-14 10:00'), undefined, { form: 'write' });
  assert.deepEqual(keepTargets(ex('my-reasons'), reasons.open!).map((t) => t.key), ['my-reasons', 'my-reasons']);
  const after = act.startExercise(fresh(), ex('difficult-moment'), at('2026-12-14 10:00'), undefined, { form: 'after' });
  assert.deepEqual(keepTargets(ex('difficult-moment'), after.open!).map((t) => t.key), ['my-three-lines']);
});

test('"Read my reasons" only once there are reasons', () => {
  let s = act.startExercise(fresh(), ex('my-reasons'), at('2026-12-14 10:00'), undefined, { form: 'write' });
  s = act.closeOpen(s, ex('my-reasons'), true, at('2026-12-14 10:05'));
  assert.equal(reasonsWritten(s), false);
  s = act.startExercise(s, ex('my-reasons'), at('2026-12-14 11:00'), undefined, { form: 'write' });
  s = act.setAnswer(s, 'reasons', ['I keep my word.'], at('2026-12-14 11:01'));
  s = act.closeOpen(s, ex('my-reasons'), true, at('2026-12-14 11:05'));
  assert.equal(reasonsWritten(s), true);
});

test('My old insults: no broken "out of 10 on" line when the date is missing', () => {
  const r = act.addInsult(fresh(), { name: 'x', weight: 5 }, at('2026-12-14 09:00'));
  assert.equal(hurtsLine({ ...r.store.insults[0], weightAt: null }), '');
  assert.match(hurtsLine(r.store.insults[0]), /5 out of 10/);
});

test('the feeling starts its sentence with a capital letter; an empty line in a text is left out', () => {
  const s = act.startExercise(fresh(), ex('felt-before-small'), at('2026-12-14 10:00'));
  const v = (feeling: string[]) => tokens({ ...s, open: { ...s.open!, answers: { feeling } } }, { ...s.open!, answers: { feeling } }, at('2026-12-14 10:00')).feeling;
  assert.deepEqual([v(['The wish to be liked']), v(['anger', 'Fear']), v([])], ['The wish to be liked', 'Anger', '']);
  assert.equal(fillIn('Your situation: {situation}', { situation: '' }, ''), '');
});

test('a new note is kept while you write it, and data of version 1.0 reads without it', () => {
  let s = act.setNoteDraft(fresh(), 'half a thought', at('2026-12-14 10:00'));
  const r = readStore(JSON.parse(JSON.stringify(s)), isoLocal(new Date()));
  assert.ok(r.ok);
  assert.equal(r.store.noteDraft?.text, 'half a thought');
  s = act.setNoteDraft(act.addNote(s, 'Note', 'half a thought', at('2026-12-14 10:01')), null, at('2026-12-14 10:01'));
  assert.deepEqual([s.noteDraft, s.entries.length], [null, 1]);
  const old = readStore(JSON.parse(readFileSync(new URL('./data-v1.0.json', import.meta.url), 'utf8')), isoLocal(new Date()));
  assert.ok(old.ok);
  assert.equal(old.store.noteDraft, null);
  assert.equal(old.store.insults[0].monthSkipped, null);
});

test('joining two devices also joins "Not this time" field by field', () => {
  const r = act.addInsult(fresh(), { name: 'x', weight: 3 }, at('2026-12-14 09:00'));
  const phone = act.skipMonth(r.store, r.id, at('2026-12-20 20:00'));
  const laptop = act.changeInsult(r.store, r.id, { name: 'renamed' }, at('2026-12-19 20:00'));
  const i = mergeStores(laptop, phone).insults[0];
  assert.deepEqual([i.name, i.monthSkipped], ['renamed', '2026-12-20']);
});

