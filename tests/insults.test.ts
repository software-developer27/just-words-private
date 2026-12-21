// Old insults: which one the app suggests, the ways, the week of rest, the questions after seven days, a month later,
// the practice order, today's questions after midnight, and joining two devices field by field. Also: data of version 1.0 stays readable.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as act from '../src/data/actions';
import { appDay, isoLocal } from '../src/data/dates';
import { emptyStore, type Store } from '../src/data/schema';
import { readStore } from '../src/data/read';
import { mergeStores } from '../src/data/merge';
import { checkDue, monthDue, nextPractice, nextStep, practiceOrder, suggestInsult } from '../src/engine/insults';
import { exerciseById } from '../src/content/exercises';
import { OLD as old, PARTS as parts } from './samples';

const at = (s: string) => new Date(s.replace(' ', 'T') + ':00');
const fresh = () => emptyStore(isoLocal(at('2026-12-14 09:00')));
const add = (s: Store, name: string, weight: number | null, later = false) => act.addInsult(s, { name, weight, later }, at('2026-12-14 09:00'));
const finish = (s: Store, exId: string, when: string, w: act.StartWith = {}) => {
  const ex = exerciseById(exId)!;
  let x = act.startExercise(s, ex, at(when), undefined, w);
  x = act.setAnswer(x, 'worst', 'x', at(when));
  return act.closeOpen(x, ex, true, at(when));
};

test('rule 3 and 4: the lightest from 2 to 6 on the list; then the lightest under 2; never Later, never 7 or more', () => {
  let s = fresh();
  s = add(s, 'heavy', 8).store;
  s = add(s, 'later', 3, true).store;
  assert.equal(suggestInsult(s), null);
  s = add(s, 'feather', 1).store;
  assert.equal(suggestInsult(s)?.name, 'feather');
  s = add(s, 'four', 4).store;
  s = add(s, 'three', 3).store;
  assert.equal(suggestInsult(s)?.name, 'three');
});

test('a way: steps one after the other, no waiting; after the last a week of rest; on day 7 from 4:00 the two questions', () => {
  let s = fresh();
  const r = add(s, 'stairs', 4); s = r.store;
  s = act.startWay(s, r.id, 'truer', at('2026-12-14 20:00'));
  const steps = ['find-the-sentence', 'truer-sentence', 'truer-sentence', 'truer-sentence'];
  for (let i = 0; i < 4; i++) {
    const n = nextStep(s.insults[0], false)!;
    assert.equal(n.step.ex, steps[i]);
    s = finish(s, n.step.ex, `2026-12-14 2${i}:00`, { form: n.step.form, part: n.step.part, for: { insult: r.id, kind: 'way', step: n.index }, about: { insult: r.id } });
  }
  const i = s.insults[0];
  assert.equal(i.state, 'resting');
  assert.equal(i.checkDue, '2026-12-21');
  assert.equal(i.firstWayDone, '2026-12-14');
  assert.equal(checkDue(s, appDay(at('2026-12-21 03:59'))), null, 'not before 4:00 on day 7');
  assert.equal(checkDue(s, appDay(at('2026-12-21 04:00')))?.id, r.id);
  s = act.hideCheck(s, r.id, at('2026-12-21 18:00'));
  assert.equal(checkDue(s, appDay(at('2026-12-21 22:00'))), null, '"Not now" hides it until the next day');
  assert.equal(checkDue(s, appDay(at('2026-12-22 08:00')))?.id, r.id);
  s = act.answerCheck(s, r.id, 2, 3, at('2026-12-22 20:00'));
  assert.deepEqual([s.insults[0].checks[0].days, s.insults[0].checks[0].hurt], [8, 2]);
});

test('on the computer the truer way offers "All at once", and finishing it ends the way; a found sentence is not looked for again', () => {
  let s = fresh();
  const r = add(s, 'school', 3); s = r.store;
  s = act.changeInsult(s, r.id, { sentence: 'I am stupid.' }, at('2026-12-14 09:10'));
  s = act.startWay(s, r.id, 'truer', at('2026-12-14 20:00'));
  const n = nextStep(s.insults[0], true)!;
  assert.deepEqual(n.step, { ex: 'truer-sentence', form: 'all' });
  s = finish(s, 'truer-sentence', '2026-12-14 20:30', { form: 'all', for: { insult: r.id, kind: 'way', step: n.index }, about: { insult: r.id } });
  assert.equal(s.insults[0].state, 'resting');
});

test('the sentence it left behind and the truer sentence are saved to the insult; the newest counts', () => {
  let s = fresh();
  const r = add(s, 'x', 3); s = r.store;
  for (const [t, text] of [['10:00', 'first'], ['11:00', 'second']]) {
    let x = act.startExercise(s, old, at(`2026-12-14 ${t}`), undefined, { about: { insult: r.id } });
    x = act.setAnswer(x, 'sentence', text, at(`2026-12-14 ${t}`));
    s = act.closeOpen(x, old, false, at(`2026-12-14 ${t}`));
  }
  assert.equal(s.insults[0].sentence, 'second');
  let x = act.startExercise(s, parts, at('2026-12-14 12:00'), undefined, { form: 'parts', part: 2, about: { insult: r.id } });
  x = act.setAnswer(x, 'b', 'truer one', at('2026-12-14 12:01'));
  s = act.closeOpen(x, parts, true, at('2026-12-14 12:02'));
  assert.equal(s.insults[0].truer, 'truer one');
});

test('rule 7: a month later from day 30 after the first way, once more from day 90', () => {
  let s = fresh();
  const r = add(s, 'x', 3); s = r.store;
  s = act.changeInsult(s, r.id, { firstWayDone: '2026-12-01', state: 'done' }, at('2026-12-14 10:00'));
  assert.equal(monthDue(s, '2026-12-30'), null);
  assert.equal(monthDue(s, '2026-12-31')?.id, r.id);
  s = finish(s, 'one-month-later', '2027-01-02 20:00', { for: { insult: r.id, kind: 'month' }, about: { insult: r.id } });
  assert.equal(monthDue(s, '2027-02-15'), null);
  assert.equal(monthDue(s, '2027-03-01')?.id, r.id);
});

test('rule 14 and 15: the practice order, with rest days, and the one done longest ago when none is ready', () => {
  let s = fresh();
  assert.equal(nextPractice(s, '2026-12-14', 0), 'long-breath-out');
  assert.equal(nextPractice(s, '2026-12-14', 1), 'one-calm-sentence');
  const order = ['long-breath-out', 'one-calm-sentence', 'choose-silence', 'useful-or-hurt', 'whose-opinion-counts', 'word-appears', 'difficult-moment', 'one-small-thing', 'my-reasons', 'quiet-minutes', 'ask-what-they-mean'];
  for (const [i, id] of order.entries()) s = finish(s, id, `2026-12-14 1${Math.floor(i / 6)}:${String(10 * (i % 6)).padStart(2, '0')}`);
  assert.deepEqual(practiceOrder(s, '2026-12-14'), order, 'none is ready: the one done longest ago first');
  assert.equal(practiceOrder(s, '2026-12-15')[0], 'long-breath-out', 'one day of rest');
  assert.ok(!practiceOrder(s, '2026-12-16').slice(0, 2).includes('choose-silence'), 'three days of rest');
});

test("today's questions: answers given at 1:00 count for the evening before", () => {
  let s = act.saveDay(fresh(), { 'daily-words': 4 }, at('2026-12-15 01:00'));
  assert.equal(s.days[0].date, '2026-12-14');
  s = act.dayDone(s, at('2026-12-15 03:59'));
  assert.equal(s.days.length, 1);
});

test('joining two devices: insults with the same id are joined field by field, the newer change counts, the checks are united', () => {
  const r = add(fresh(), 'stairs', 4);
  let phone = act.changeInsult(r.store, r.id, { sentence: 'from the phone' }, at('2026-12-15 09:00'));
  phone = act.answerCheck(phone, r.id, 3, 4, at('2026-12-15 09:05'));
  let laptop = act.setWeight(r.store, r.id, 2, at('2026-12-15 10:00'));
  laptop = act.answerCheck(laptop, r.id, 1, 1, at('2026-12-15 10:05'));
  laptop = act.changeInsult(laptop, r.id, { name: 'the stairs' }, at('2026-12-15 08:00'));
  for (const m of [mergeStores(phone, laptop), mergeStores(laptop, phone)]) {
    const i = m.insults[0];
    assert.deepEqual([i.name, i.weight, i.sentence, i.checks.length], ['the stairs', 2, 'from the phone', 2]);
    assert.deepEqual(mergeStores(m, m), m);
  }
  const gone = act.deleteInsult(phone, r.id);
  assert.equal(mergeStores(gone, laptop).insults.length, 0, 'deleted stays deleted');
});

test('kept sentences, covered words, ladder words and word forms survive a backup and a join', () => {
  let s = fresh();
  s = act.toggleKeep(s, { key: 'my-reasons', label: 'My reasons', lines: ['one', 'two'], exerciseId: 'my-reasons', title: 'x' }, at('2026-12-14 10:00'));
  s = act.coverWord(s, 'Cepec', at('2026-12-14 10:00'));
  s = act.addLadderWord(s, 'loser', 3, at('2026-12-14 10:00'));
  s = act.setWordForm(s, 'Cepec', ['smaller', 'paler'], at('2026-12-14 10:00'));
  const r = readStore(JSON.parse(JSON.stringify(s)), isoLocal(new Date()));
  assert.ok(r.ok);
  assert.deepEqual(r.store, s, 'saving and reading changes nothing');
  const other = act.toggleKeep(fresh(), { key: 'my-reasons', label: 'My reasons', lines: ['newer'], exerciseId: 'my-reasons', title: 'x' }, at('2026-12-15 10:00'));
  const m = mergeStores(s, other);
  assert.deepEqual(m.kept.map((k) => k.lines), [['newer']], 'one card: the newer counts');
  assert.deepEqual(m.covered.map((c) => c.key), ['cepec', 'loser']);
});

test('data saved by version 1.0 can still be read (a saved copy of the format)', () => {
  const raw = JSON.parse(readFileSync(new URL('./data-v1.0.json', import.meta.url), 'utf8'));
  const r = readStore(raw, isoLocal(new Date()));
  assert.ok(r.ok);
  assert.equal(r.leftOut, 0);
  assert.equal(r.store.insults[0].name, 'Neighbour, 2024');
  assert.equal(r.store.entries[0].about?.insult, r.store.insults[0].id);
  assert.equal(r.store.kept[0].label, 'Your truer sentence');
  assert.equal(r.store.days[0].answers[0].value, 'A few minutes');
  assert.equal(r.store.settings.evening, '19:30');
});
