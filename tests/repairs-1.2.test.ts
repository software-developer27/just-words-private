// The mistakes repaired in version 1.2, one test each. The names say what goes wrong without the repair.
// What can only be seen on the screen (the cursor, the arrow keys, the voice) is tested in e2e/app.spec.ts, in the tests that begin with "1.2".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as act from '../src/data/actions';
import { appDay, isoLocal } from '../src/data/dates';
import { emptyStore, type Entry, type Insult, type OpenExercise, type Store } from '../src/data/schema';
import { readStore } from '../src/data/read';
import { joinWindows, mergeStores } from '../src/data/merge';
import { makeTable } from '../src/data/table';
import { backupDue } from '../src/data/stats';
import { canMatch, coverPattern, keyOf, splitCovered } from '../src/engine/covered';
import { aboutKindOf, formOf, hasAnything, keptNow, nextPart, stepsOf } from '../src/engine/exercise';
import { checkDue, insultNumbers, lastWord, monthDue } from '../src/engine/insults';
import { aboveStep, rateRows, screensNow } from '../src/engine/shown';
import { fillIn, fillParts, threeLines, tokens } from '../src/engine/tokens';
import { BOX, EXERCISES, MINUTE, exerciseById, wayById } from '../src/content/exercises';
import { MEASURES } from '../src/content/measures';
import type { Step } from '../src/content/types';
import { aboutInsult, wayStart } from '../src/ui/start';

const at = (s: string) => new Date(s.replace(' ', 'T') + ':00'); // in the time zone of the test
const fresh = () => emptyStore(isoLocal(at('2026-12-14 09:00')));
const ex = (id: string) => exerciseById(id)!;
const NOW = at('2026-12-14 20:00');
const begin = (s: Store, id: string, w: act.StartWith = {}, when = NOW) => act.startExercise(s, ex(id), when, undefined, w);
const leave = (s: Store, when = NOW) => act.leaveScreen(s, ex(s.open!.exerciseId), when);
const end = (s: Store, finished = true, when = NOW) => act.closeOpen(s, ex(s.open!.exerciseId), finished, when);
const answers = (e: Entry) => Object.fromEntries(e.answers.map((a) => [a.step, a.value]));
const again = (s: Store): Store => { const r = readStore(JSON.parse(JSON.stringify(s)), isoLocal(NOW)); assert.ok(r.ok); assert.equal(r.leftOut, 0); return r.store; };
/** With one or more old insults. */
function withInsults(...list: Partial<Insult>[]): { s: Store; ids: string[] } {
  let s = fresh();
  const ids: string[] = [];
  for (const x of list) {
    const r = act.addInsult(s, { name: x.name ?? 'Neighbour, 2024', weight: x.weight === undefined ? 3 : x.weight, word: x.word }, at('2026-12-01 20:00'));
    s = act.changeInsult(r.store, r.id, x, at('2026-12-01 20:00')); ids.push(r.id);
  }
  return { s, ids };
}

// ---- data of version 1.1, made with the real version 1.1

test('data of version 1.1 opens in 1.2: every entry, insult, kept sentence and answer is still there, and nothing is changed', () => {
  const raw = JSON.parse(readFileSync(new URL('./data-v1.1.json', import.meta.url), 'utf8')) as Store;
  const r = readStore(raw, isoLocal(NOW));
  assert.ok(r.ok);
  const s = r.store;
  assert.equal(r.leftOut, 0);
  for (const part of ['entries', 'insults', 'kept', 'days', 'lookBacks', 'ladder', 'exerciseNotes', 'settings', 'tonight', 'open', 'lastBackupAt', 'seenVersion'] as const) assert.deepEqual(s[part], raw[part], part);
  // Only the key of a covered word is new: "silly cow!" is now "silly cow", so the look of the word is still found.
  assert.deepEqual(raw.covered.map((c) => c.key), ['silly cow!', 'lazy']);
  assert.deepEqual(s.covered.map((c) => [c.key, c.word]), [['silly cow', 'Silly cow!'], ['lazy', 'lazy']]);
  assert.deepEqual(s.wordForms[keyOf('Silly cow!')].changes, ['smaller', 'paler']);
  assert.deepEqual(again(s), s, 'and saved by 1.2 it reads the same');
  assert.doesNotThrow(() => makeTable(s, MEASURES));
});

test('an exercise left unfinished in version 1.1 can be carried on, with everything that was written', () => {
  const s = readStore(JSON.parse(readFileSync(new URL('./data-v1.1.json', import.meta.url), 'utf8')), isoLocal(NOW));
  assert.ok(s.ok);
  const old = s.store.entries.find((e) => !e.finished)!;
  assert.equal(old.waiting, undefined, 'old ones do not suddenly appear on Today');
  let x = act.carryOn({ ...s.store, open: null }, old.id, NOW);
  assert.equal(x.open?.answers.avoid, 'I do not greet the neighbours first.');
  assert.equal(x.open?.entry, old.id);
  x = end(x);
  assert.equal(x.entries.length, s.store.entries.length, 'the finished one takes the place of the unfinished one');
  assert.equal(x.entries.find((e) => e.id === old.id)?.finished, true);
  assert.equal(x.entries.find((e) => e.id === old.id)?.startedAt, old.startedAt);
});

test('an exercise that was open in version 1.1 after the first letter of the word asks for the word again', () => {
  const r = readStore(JSON.parse(readFileSync(new URL('./data-v1.1.json', import.meta.url), 'utf8')), isoLocal(NOW));
  assert.ok(r.ok);
  assert.equal(r.store.open?.about?.word, 'l');
  assert.equal(aboutKindOf(ex('just-a-sound'), r.store.open!), 'none', 'without the repair the screen for the word is gone');
  const s = act.settleOpen(r.store);
  assert.equal(aboutKindOf(ex('just-a-sound'), s.open!), 'word');
  assert.deepEqual(act.settleOpen(s), s, 'decided once');
  assert.equal(act.addBackup(fresh(), r.store, NOW).open?.asks, 'word', 'the same for a backup of version 1.1');
});

// ---- nothing you wrote gets lost, and unfinished exercises can be carried on

test('the minute closes nothing: the open exercise waits beside it and comes back exactly as it was', () => {
  let s = begin(fresh(), 'why-did-they-say-it', {}, at('2026-12-14 10:00'));
  s = act.setAnswer(s, 'listening', 'Two others', at('2026-12-14 10:01'));
  s = act.changeOpen(s, { place: 3 }, at('2026-12-14 10:01'));
  const before = s.open!;
  s = begin(s, MINUTE, {}, at('2026-12-14 10:02'));
  assert.equal(s.entries.length, 0, 'nothing is saved as "not finished"');
  assert.deepEqual(s.open?.aside, before);
  assert.deepEqual(again(s).open?.aside, before, 'also after the app was closed');
  s = begin(s, MINUTE, {}, at('2026-12-14 10:03'));
  assert.deepEqual(s.open?.aside, before, 'started twice');
  s = end(s, true, at('2026-12-14 10:04'));
  assert.deepEqual(s.open, before);
  assert.deepEqual(s.entries.map((e) => [e.exerciseId, e.finished]), [[MINUTE, true]]);
  // Leaving the minute in the middle does the same, and leaves no entry behind.
  const left = end(begin({ ...s, entries: [] }, MINUTE), false);
  assert.deepEqual([left.open, left.entries], [before, []]);
});

test('another exercise: the open one is saved, Today offers to carry on at the same screen, and finishing it makes one entry, not two', () => {
  let s = begin(fresh(), 'what-else-could-it-mean', {}, at('2026-12-14 10:00'));
  s = act.setAnswer(s, 'saw', 'She stopped talking.', at('2026-12-14 10:01'));
  s = act.changeOpen(s, { place: 3 }, at('2026-12-14 10:01'));
  s = begin(s, 'talk-by-name', {}, at('2026-12-14 10:10'));
  const [w] = s.entries;
  assert.deepEqual([w.finished, w.waiting, w.resume?.place], [false, true, 3]);
  s = act.carryOn(again(s), w.id, at('2026-12-15 09:00'));
  assert.deepEqual([s.open?.exerciseId, s.open?.place, s.open?.answers.saw, s.open?.entry], ['what-else-could-it-mean', 3, 'She stopped talking.', w.id]);
  assert.equal(s.entries.length, 1, 'the empty exercise in between leaves nothing behind');
  s = end(s, true, at('2026-12-15 09:05'));
  assert.deepEqual(s.entries.map((e) => [e.id, e.finished, e.waiting, e.resume]), [[w.id, true, undefined, undefined]]);
});

test('"Close this exercise" takes it off Today, but in My entries you can still carry on; deleting it there ends the open one too', () => {
  let s = begin(fresh(), 'why-did-they-say-it');
  s = act.setAnswer(s, 'listening', 'Two others', NOW);
  s = begin(s, 'talk-by-name');
  const id = s.entries[0].id;
  s = act.stopWaiting(s, id, NOW);
  assert.equal(s.entries[0].waiting, undefined);
  s = act.carryOn(s, id, NOW);
  assert.equal(s.open?.answers.listening, 'Two others');
  const gone = act.deleteEntry(s, id);
  assert.deepEqual([gone.open, gone.entries, gone.deleted], [null, [], [id]]);
  assert.equal(act.deleteEntry(begin(s, MINUTE), id).open?.aside, undefined, 'also while the minute runs');
});

test('small forms: text without "Save", "Add" or "Say it" is kept while you type, and counts when you go on or close the exercise', () => {
  // An old insult in "Old insults, lightest first"
  let s = begin(fresh(), 'my-old-insults');
  s = act.setDraft(s, 'insult:oldlist-list', { name: 'Teacher', word: 'dummy', weight: 4 }, NOW);
  assert.deepEqual(again(s).open?.drafts, s.open?.drafts, 'still there when the app closes');
  s = leave(s);
  assert.deepEqual([s.insults[0].name, s.insults[0].word, s.insults[0].weight, s.open?.drafts], ['Teacher', 'dummy', 4, {}]);
  assert.equal(leave(s).insults.length, 1, 'only once');
  // One without a short name stays in the form, because the list shows the name.
  s = leave(act.setDraft(s, 'insult:oldlist-list', { word: 'only a word' }, NOW));
  assert.deepEqual([s.insults.length, s.open?.drafts?.['insult:oldlist-list']?.word], [1, 'only a word']);
  // Your own answer, a word for the ladder, and a line in a conversation
  s = leave(act.setDraft(begin(fresh(), 'what-i-noticed'), 'own:became', { text: 'Stupid feeling' }, NOW));
  assert.deepEqual(s.open?.answers.became, ['Stupid feeling']);
  s = leave(act.setDraft(begin(fresh(), 'word-appears'), 'ladder:ladder-words', { word: 'loser', weight: 5 }, NOW));
  assert.deepEqual(s.ladder.map((l) => [l.word, l.weight]), [['loser', 5]]);
  s = act.setDraft(begin(fresh(), 'question-my-critic'), 'talk:questions', { voice: 'Me', text: 'You always say the same.' }, NOW);
  s = end(s, false);
  assert.deepEqual(answers(s.entries[0]).questions, [{ label: 'Me', text: 'You always say the same.' }], 'also when you stop here');
});

test('a small form under an answer that you did not choose in the end adds nothing to your list', () => {
  const e = ex('old-insult-comes-to-mind');
  const choice = stepsOf(e, undefined).find((x) => x.do === 'choose' && x.options.some((o) => o.action === 'add-old')) as Extract<Step, { do: 'choose' }>;
  const [put, other] = [choice.options.find((o) => o.action === 'add-old')!.label, choice.options.find((o) => o.action !== 'add-old' && !o.leads)!.label];
  let s = act.setAnswer(begin(fresh(), e.id), choice.id, put, NOW);
  s = act.setDraft(s, `insult:choice-${choice.id}`, { name: 'School' }, NOW);
  assert.equal(leave(s).insults.length, 1, 'chosen: it goes on the list');
  const changed = leave(act.setAnswer(s, choice.id, other, NOW));
  assert.equal(changed.insults.length, 0);
  assert.equal(changed.open?.drafts?.[`insult:choice-${choice.id}`]?.name, 'School', 'still in the form, if you come back to it');
  // The same after another exercise began and you carry on with this one.
  const later = begin(changed, 'talk-by-name');
  assert.equal(act.carryOn(again(later), later.entries[0].id, NOW).open?.drafts?.[`insult:choice-${choice.id}`]?.name, 'School');
  // "What is this about?": the insult you tapped last counts; "Something recent" adds nothing.
  const { s: t, ids: [id] } = withInsults({});
  const typed = act.setDraft(begin(t, 'why-did-they-say-it'), 'insult:about', { name: 'School' }, NOW);
  const added = leave(typed);
  assert.equal(added.open?.about?.insult, added.insults[1].id);
  const tapped = leave(act.changeOpen(typed, { about: { insult: id } }, NOW));
  assert.deepEqual([tapped.open?.about?.insult, tapped.insults.length], [id, 2]);
  const recent = leave(act.changeOpen(typed, { about: { name: 'On the stairs' } }, NOW));
  assert.deepEqual([recent.open?.about, recent.insults.length], [{ name: 'On the stairs' }, 1]);
});

test('a corrected name keeps its text and its circle, and what you type for the next person does not wipe it out', () => {
  let s = begin(fresh(), 'five-people');
  s = leave(act.setAnswer(s, 'people', ['Ana', 'Bor'], NOW));
  s = leave(act.setAnswer(s, 'seen', [{ label: 'Ana', text: 'She saw me help her.' }], NOW));
  s = leave(act.setAnswer(s, 'people', ['Anna', 'Bor'], NOW));
  assert.deepEqual(s.open?.answers.seen, [{ label: 'Anna', text: 'She saw me help her.' }]);
  // Two names change places: nothing is renamed, each keeps its own text.
  s = leave(act.setAnswer(s, 'people', ['Bor', 'Anna'], NOW));
  assert.deepEqual(s.open?.answers.seen, [{ label: 'Anna', text: 'She saw me help her.' }]);
  // A name in the middle is gone, and the next one moves up: that is not a correction.
  let m = leave(act.setAnswer(begin(fresh(), 'five-people'), 'people', ['Ana', 'Bor', 'Cene'], NOW));
  m = leave(act.setAnswer(m, 'seen', [{ label: 'Bor', text: 'He laughed too.' }, { label: 'Cene', text: 'He was kind.' }], NOW));
  m = leave(act.setAnswer(m, 'people', ['Ana', 'Cene', ''], NOW));
  assert.deepEqual(m.open?.answers.seen, [{ label: 'Bor', text: 'He laughed too.' }, { label: 'Cene', text: 'He was kind.' }]);
  // Whose opinion of me counts?
  let t = leave(act.setAnswer(begin(fresh(), 'whose-opinion-counts'), 'people', ['Ana'], NOW));
  t = leave(act.setAnswer(t, 'circles', [{ label: 'Inner circle', text: 'Ana' }], NOW));
  t = leave(act.setAnswer(t, 'people', ['Anna'], NOW));
  assert.deepEqual(t.open?.answers.circles, [{ label: 'Inner circle', text: 'Anna' }]);
});

test('"One calm sentence": a corrected sentence is corrected everywhere, also where it was chosen and kept', () => {
  let s = begin(fresh(), 'one-calm-sentence', { form: 'find' });
  s = leave(act.setAnswer(s, 'closes', 'I sea that differently.', NOW));
  s = act.setAnswer(s, 'mine', 'I sea that differently.', NOW);
  const key = `${s.open!.startedAt}|mine`;
  s = act.toggleKeep(s, { key, label: 'x', lines: ['I sea that differently.'], exerciseId: 'one-calm-sentence', title: 'x' }, NOW);
  s = leave(act.setAnswer(s, 'closes', 'I see that differently.', NOW));
  assert.equal(s.open?.answers.mine, 'I see that differently.');
  assert.deepEqual(s.kept[0].lines, ['I see that differently.']);
});

test('what you typed under an answer that you did not choose in the end is saved too', () => {
  let s = begin(fresh(), 'ten-minutes-tonight', { form: 'ten' });
  const use = stepsOf(ex('ten-minutes-tonight'), 'ten').find((x) => x.do === 'choose') as Extract<Step, { do: 'choose' }>;
  s = act.setAnswer(s, 'use', use.options[0].label, NOW);
  s = act.setAnswer(s, 'happened', 'She laughed on the stairs.', NOW);
  s = act.setAnswer(s, 'use', use.options[1].label, NOW);
  s = act.setAnswer(s, 'felt', 'Anger.', NOW);
  const a = answers(end(s).entries[0]);
  assert.deepEqual([a.use, a.happened, a.felt], [use.options[1].label, 'She laughed on the stairs.', 'Anger.']);
});

test('a finished exercise does not open again when an older backup is added', () => {
  let s = begin(fresh(), 'why-did-they-say-it', {}, at('2026-12-14 10:00'));
  s = act.setAnswer(s, 'listening', 'Two others', at('2026-12-14 10:01'));
  const backup = again(s);
  const finished = end(s, true, at('2026-12-14 10:10'));
  const x = act.addBackup(finished, backup, at('2026-12-14 11:00'));
  assert.deepEqual([x.open, x.entries.length], [null, 1]);
  // On another device, where it was never finished, it does open.
  assert.equal(act.addBackup(fresh(), backup, at('2026-12-14 11:00')).open?.answers.listening, 'Two others');
});

test('two windows: the minute in one window and typing in the other end up together', () => {
  const shared = act.setAnswer(begin(fresh(), 'why-did-they-say-it', {}, at('2026-12-14 10:00')), 'listening', 'Two', at('2026-12-14 10:01'));
  const other = begin(shared, MINUTE, {}, at('2026-12-14 10:02'));
  const mine = act.setAnswer(shared, 'listening', 'Two others', at('2026-12-14 10:03'));
  const j = joinWindows(shared, mine, other);
  assert.deepEqual([j.store.open?.exerciseId, j.store.open?.aside?.answers.listening, j.dropped], [MINUTE, 'Two others', null]);
});

// ---- the app does only what you chose

test('the screens of an exercise are fixed when it starts: typing the first letter of a word, or adding a word, closes nothing', () => {
  const { s, ids } = withInsults({ state: 'next', way: 'word', step: 0 });
  let x = begin(s, 'just-a-sound', { for: { insult: ids[0], kind: 'way', step: 0 }, about: { insult: ids[0] } });
  const count = screensNow(x, ex('just-a-sound'), x.open!).length;
  x = act.changeOpen(x, { about: { insult: ids[0], word: 'l' } }, NOW);
  assert.deepEqual([aboutKindOf(ex('just-a-sound'), x.open!), screensNow(x, ex('just-a-sound'), x.open!).length], ['word', count]);
  // The next step of the way knows the word.
  x = act.closeOpen(act.changeOpen(x, { about: { insult: ids[0], word: 'loser' } }, NOW), ex('just-a-sound'), true, NOW);
  assert.equal(lastWord(x, ids[0]), 'loser');
  const n = wayStart(x, x.insults[0], false)!;
  assert.deepEqual([n.ex, n.with.about?.word], ['change-how-the-word-looks', 'loser']);
  assert.equal(aboutInsult(x, ex('change-how-the-word-looks'), x.insults[0]).word, 'loser');
  // "A word appears, and I keep going": the list of words stays open after the first word.
  let l = begin(fresh(), 'word-appears');
  const before = screensNow(l, ex('word-appears'), l.open!).length;
  l = act.addLadderWord(l, 'loser', 4, NOW);
  assert.equal(screensNow(l, ex('word-appears'), l.open!).length, before);
});

test('"Not tonight" starts nothing; an insult marked Later that you choose does start; and if another one is on its way, yours waits', () => {
  const { s, ids: [list, later] } = withInsults({ name: 'Neighbour' }, { name: 'Boss', state: 'later' });
  const choose = (x: Store, next: string) => act.setMeta(begin(x, 'my-old-insults'), 'next', next, NOW);
  const state = (x: Store) => x.insults.map((i) => [i.name, i.state, i.way]);
  assert.deepEqual(state(end(begin(s, 'my-old-insults'))), [['Neighbour', 'list', null], ['Boss', 'later', null]]);
  assert.deepEqual(state(end(choose(s, ''))), [['Neighbour', 'list', null], ['Boss', 'later', null]], 'chosen, and then "Not tonight"');
  assert.deepEqual(state(end(choose(s, later))), [['Neighbour', 'list', null], ['Boss', 'next', 'truer']]);
  const busy = act.startWay(s, later, 'listen', NOW), open = choose(busy, list), done = end(open);
  assert.deepEqual(state(done), [['Neighbour', 'list', null], ['Boss', 'next', 'listen']]);
  assert.equal(act.doneMessage(open, done, done.entries[0]), 'waits');
});

test('"In three parts": each old insult has its own parts', () => {
  const { s, ids: [a, b] } = withInsults({ name: 'A', sentence: 'I am slow.' }, { name: 'B', sentence: 'I am loud.' });
  const e = ex('truer-sentence'), form = formOf(e, 'parts');
  const x = end(begin(s, 'truer-sentence', { form: 'parts', part: 1, about: { insult: a, sentence: 'I am slow.' } }));
  assert.deepEqual([nextPart(x, e, form, { insult: a }), nextPart(x, e, form, { insult: b }), nextPart(x, e, form, undefined)], [2, 1, 1]);
  assert.equal(nextPart(x, e, formOf(e, 'short'), { insult: a }), undefined, 'only for the form with parts');
});

test('the next step of a way counts, also when you opened it from Exercises', () => {
  const { s, ids: [id] } = withInsults({ state: 'next', way: 'truer', step: 0 });
  let x = end(begin(s, 'find-the-sentence', { about: { insult: id } }));
  assert.deepEqual([x.insults[0].step, x.entries[0].for?.kind], [1, 'way']);
  // Another exercise about the same insult does not move the way.
  x = end(begin(x, 'why-did-they-say-it', { about: { insult: id } }));
  assert.equal(x.insults[0].step, 1);
  // Nor does another part of the right exercise.
  x = end(begin(x, 'truer-sentence', { form: 'parts', part: 2, about: { insult: id } }));
  assert.equal(x.insults[0].step, 1);
  x = end(begin(x, 'truer-sentence', { form: 'parts', part: 1, about: { insult: id } }));
  assert.equal(x.insults[0].step, 2);
});

test('after "See it again" and "Help the younger me" the insult rests for a week, wherever you opened them; in the middle of a way it stays there', () => {
  for (const id of ['see-it-again', 'help-the-younger-me']) {
    const { s, ids } = withInsults({ state: 'list' });
    const x = end(begin(s, id, { about: { insult: ids[0] } }), true, at('2026-12-14 20:00'));
    assert.deepEqual([x.insults[0].state, x.insults[0].checkDue], ['resting', '2026-12-21'], id);
    assert.equal(checkDue(x, '2026-12-21')?.id, ids[0]);
    const w = withInsults({ state: 'next', way: 'truer', step: 1 });
    const y = end(begin(w.s, id, { about: { insult: w.ids[0] } }));
    assert.deepEqual([y.insults[0].state, y.insults[0].step], ['next', 1], id);
  }
});

test('the two questions: a check without numbers never takes the place of earlier numbers, and the look back counts only its 14 days', () => {
  const { s, ids: [id] } = withInsults({});
  const sting = (x: Store, when: string, before: number, after: number) => {
    let y = begin(x, 'friend-defends-me', { about: { insult: id } }, at(when));
    y = act.setRating(y, 'before', 'hurt', before, at(when)); y = act.setRating(y, 'after', 'hurt', after, at(when));
    return end(y, true, at(when));
  };
  let x = act.answerCheck(sting(s, '2026-10-05 20:00', 9, 6), id, 2, 1, at('2026-10-13 20:00'));
  x = act.answerCheck(x, id, null, null, at('2026-12-10 20:00')); // as version 1.1 saved "Next" without numbers
  assert.deepEqual(insultNumbers(x, x.insults[0]).seven, { hurt: 2, belief: 1 });
  x = sting(x, '2026-12-12 20:00', 3, 2);
  const now = insultNumbers(x, x.insults[0], '2026-12-01');
  assert.deepEqual([now.before.hurt, now.after.hurt, now.seven.hurt, now.worked], [3, 2, null, true]);
  assert.equal(insultNumbers(s, s.insults[0], '2026-12-01').worked, false);
});

test('"The same old insult, one month later" comes a second time only when a month has passed since the first', () => {
  const { s, ids: [id] } = withInsults({ state: 'done', firstWayDone: '2026-09-01' });
  const x = end(begin(s, 'one-month-later', { for: { insult: id, kind: 'month' }, about: { insult: id } }, at('2026-12-10 20:00')), true, at('2026-12-10 20:00'));
  assert.equal(monthDue(x, '2026-12-11'), null, 'not again the next day, although 90 days have passed');
  assert.equal(monthDue(x, '2027-01-08'), null);
  assert.equal(monthDue(x, '2027-01-09')?.id, id);
});

// ---- covered words

test('covered words: signs like "!" do not matter, and the app knows which texts it cannot cover', () => {
  assert.deepEqual(['Silly cow!', '"silly  cow"', '  SILLY COW. '].map(keyOf), ['silly cow', 'silly cow', 'silly cow']);
  let s = act.coverWord(fresh(), 'Silly cow!', NOW);
  s = act.coverWord(s, 'silly cow', NOW);
  assert.deepEqual(s.covered.map((c) => c.word), ['Silly cow!'], 'one word, not two');
  const seen = splitCovered('She said silly cow again. Silly cow? Yes. Not "sillycow".', coverPattern(s.covered));
  assert.deepEqual(seen.filter((p) => p.covered).map((p) => p.text), ['silly cow', 'Silly cow']);
  assert.deepEqual(['a', '!!', '', 'you are such a big loser', 'you are a loser', 'OK', 'čaj'].map(canMatch), [false, false, false, false, true, true, true]);
  // Both were in the list of version 1.1. What you did last counts.
  const old = { ...JSON.parse(JSON.stringify(s)), covered: [
    { key: 'silly cow!', word: 'Silly cow!', at: '2026-12-01T10:00:00Z', updatedAt: '2026-12-01T10:00:00Z', off: false },
    { key: 'silly cow', word: 'silly cow', at: '2026-12-02T10:00:00Z', updatedAt: '2026-12-03T10:00:00Z', off: true }] };
  const r = readStore(old, isoLocal(NOW));
  assert.ok(r.ok);
  assert.deepEqual([r.store.covered.map((c) => [c.key, c.off]), r.leftOut], [[['silly cow', true]], 0]);
});

test('your own words inside a text of the app are marked as yours, so they are covered and not translated', () => {
  const parts = fillParts('Your sentence: {my calm sentence}', { 'my calm sentence': 'Das sehe ich anders.' });
  assert.deepEqual(parts, [{ text: 'Your sentence: ', mine: false }, { text: 'Das sehe ich anders.', mine: true }]);
  assert.deepEqual(fillParts('Level: {rung}', { rung: 'One word' }).map((p) => p.mine), [false, false], 'the words of the app stay translatable');
});

test('the table: covered words inside a question are covered too; signs in words; the evening of the day; no minutes that are really a break', () => {
  let s = act.coverWord(fresh(), 'heavy', NOW);
  s = { ...s, entries: [{ id: 'e', exerciseId: 'why-did-they-say-it', title: 'x', startedAt: isoLocal(at('2026-12-20 09:00')), at: isoLocal(at('2026-12-21 01:00')), finished: true, before: {}, after: {},
    answers: [{ step: 'a', ask: "What feels 'heavy'?", value: 'y' }], note: '', tags: [], version: '1.1', updatedAt: isoLocal(at('2026-12-21 01:00')) }] };
  s = act.setDayAnswer(s, { step: 'signs', ask: 'x', value: [{ label: '1', text: 'I went on.' }, { label: '3', text: 'I said no.' }] }, at('2026-12-21 01:10'));
  const [, entry, day] = makeTable(s, MEASURES).split('\r\n');
  assert.ok(entry.startsWith('2026-12-20,01:00,exercise'), entry);
  assert.match(entry, /,yes,,/, 'sixteen hours between start and end are not minutes');
  assert.ok(!entry.includes('heavy'));
  assert.match(day, /I went on\.; I said no\./);
  // Time spent: a break of an hour does not count.
  let x = begin(fresh(), 'why-did-they-say-it', {}, at('2026-12-14 10:00'));
  x = act.setAnswer(x, 'listening', 'Two', at('2026-12-14 10:04'));
  x = act.setAnswer(x, 'listening', 'Two others', at('2026-12-14 11:30'));
  x = end(x, true, at('2026-12-14 11:33'));
  assert.equal(x.entries[0].active, 7 * 60_000);
  assert.match(makeTable(x, MEASURES), /,yes,7,/);
});

// ---- My own words, My reasons, the three lines

test('My reasons starts with all your lines, the last one too; "Kept" brings the earlier card back instead of an empty one', () => {
  let s = begin(fresh(), 'my-reasons', { form: 'write' }, at('2026-12-10 20:00'));
  s = act.setAnswer(s, 'reasons', ['I keep my word.'], at('2026-12-10 20:00')); s = act.setAnswer(s, 'stand-for', 'Honest work.', at('2026-12-10 20:00'));
  const card = (lines: string[]) => ({ key: 'my-reasons', label: 'My reasons', lines, exerciseId: 'my-reasons', title: 'My reasons' });
  s = act.toggleKeep(s, card(['I keep my word.', 'Honest work.']), at('2026-12-10 20:00'));
  s = end(s, true, at('2026-12-10 20:05'));
  s = begin(s, 'my-reasons', { form: 'write' }, at('2026-12-12 20:00'));
  assert.deepEqual([s.open?.answers.reasons, s.open?.answers['stand-for']], [['I keep my word.'], 'Honest work.']);
  assert.equal(hasAnything(ex('my-reasons'), s.open!), false, 'text that the app put there is not writing');
  s = act.toggleKeep(s, card(['Only one line.']), at('2026-12-12 20:01'));
  assert.deepEqual([s.kept[0].lines, keptNow(s, 'my-reasons')], [['Only one line.'], true]);
  s = act.toggleKeep(again(s), card(['Only one line.']), at('2026-12-12 20:02'));
  assert.deepEqual([s.kept[0].lines, s.kept[0].removed, keptNow(s, 'my-reasons')], [['I keep my word.', 'Honest work.'], false, false]);
});

test('"Afterwards" shows your three lines also when you did not keep them', () => {
  let s = begin(fresh(), 'difficult-moment', { form: 'ready' });
  s = act.setAnswer(s, 'task', 'Say hello and go on.', NOW); s = act.setAnswer(s, 'during', 'Not my view of me.', NOW);
  s = end(s);
  assert.equal(s.kept.length, 0, 'My own words holds only what you chose');
  assert.deepEqual([threeLines(s)[0], threeLines(s).includes('Not my view of me.')], ['Say hello and go on.', true]);
  s = begin(s, 'difficult-moment', { form: 'after' });
  assert.equal(s.open?.answers.change, threeLines(s).join('\n'));
  // What you change afterwards is there the next time.
  s = end(act.setAnswer(s, 'change', 'Say hello and smile.', NOW));
  assert.deepEqual(threeLines(s), ['Say hello and smile.']);
});

// ---- the right thing on the screen

test('what a screen asks you to read or say is on that screen', () => {
  const find = (id: string, form: string | undefined, step: string) => stepsOf(ex(id), form).find((x) => 'id' in x && x.id === step)!;
  let s = begin(fresh(), 'friend-defends-me');
  s = act.setAnswer(s, 'my-words', 'I do not want this.', NOW);
  // Only the sentence: the question of the screen before ("Now turn it into ...") would read like a new instruction here.
  assert.deepEqual(aboveStep(s, ex('friend-defends-me'), s.open!, find('friend-defends-me', undefined, 'aloud')).map((x) => [x.label, x.text]), [['', 'I do not want this.']]);
  s = act.setAnswer(begin(fresh(), 'one-calm-sentence', { form: 'find' }), 'asks', 'What do you mean?', NOW);
  assert.deepEqual(aboveStep(s, ex('one-calm-sentence'), s.open!, find('one-calm-sentence', 'find', 'aloud')).map((x) => x.text), ['What do you mean?']);
  // In a letter the beginnings of its sentences stay, but not the question for the free part.
  s = act.setAnswer(act.setAnswer(begin(fresh(), 'kind-letter', { form: 'long' }), 'will-pass', 'It did last time.', NOW), 'free', 'Sleep well.', NOW);
  assert.deepEqual(aboveStep(s, ex('kind-letter'), s.open!, find('kind-letter', 'long', 'aloud')).map((x) => [x.label !== '', x.text]), [[true, 'It did last time.'], [false, 'Sleep well.']]);
  // Every "show" names answers that come before it: in the same exercise, in an earlier part, or in the form that writes them.
  for (const e of EXERCISES) {
    const asked = new Set(e.id === 'my-reasons' ? ['reasons', 'stand-for'] : []);
    for (const steps of e.forms ? e.forms.flatMap((f) => f.parts ?? [f.steps ?? []]) : [e.steps ?? []]) for (const st of steps) {
      for (const id of st.show ?? []) assert.ok(asked.has(id), `${e.id}: "${id}" is shown before it is asked`);
      if ('id' in st && st.id) asked.add(st.id);
      if ('fields' in st) for (const f of st.fields ?? []) asked.add(f.id);
    }
  }
});

test('Today, the first page and the exercise count the same screens; empty screens do not count', () => {
  const { s, ids: [id] } = withInsults({ sentence: 'People talk about me.' });
  const x = begin(s, 'one-month-later', { for: { insult: id, kind: 'month' }, about: { insult: id } });
  const steps = stepsOf(ex('one-month-later'));
  const shown = (y: Store, o: OpenExercise) => screensNow(y, ex('one-month-later'), o).flatMap((c) => (c.kind === 'step' ? [steps[c.index].do] : []));
  assert.ok(shown(x, x.open!).includes('earlier'));
  const none = withInsults({ sentence: '' });
  const y = begin(none.s, 'one-month-later', { for: { insult: none.ids[0], kind: 'month' }, about: { insult: none.ids[0] } });
  assert.ok(!shown(y, y.open!).includes('earlier'), 'no sentences to show, so there is no empty screen');
  const rate = steps.find((c) => c.do === 'rate') as Extract<Step, { do: 'rate' }>;
  assert.deepEqual(rateRows(rate, {}, tokens(x, x.open, NOW)).map((r) => r.text), ['The sentence it left behind: People talk about me.']);
});

test('only what you wrote or chose is saved: opening an exercise, tapping an old insult, or text of the app is nothing', () => {
  let s = begin(fresh(), 'my-reasons', { form: 'write' });
  s = end(act.setAnswer(s, 'reasons', ['My first reason'], NOW));
  const n = s.entries.length;
  assert.equal(begin(begin(s, 'my-reasons', { form: 'write' }), 'talk-by-name').entries.length, n, 'the lines from last time are not new');
  let x = begin(begin(s, 'my-reasons', { form: 'write' }), 'talk-by-name');
  assert.equal(x.open?.exerciseId, 'talk-by-name');
  x = begin(act.setAnswer(begin(s, 'my-reasons', { form: 'write' }), 'reasons', ['My first reason', 'A second one'], NOW), 'talk-by-name');
  assert.equal(x.entries.length, n + 1);
});

test('no bracket stays empty in "the app counts 3, 2, 1" and the like: every bracket of every exercise is known', () => {
  const known = Object.keys(tokens(fresh(), null, NOW)).concat('rung');
  const all = JSON.stringify(EXERCISES);
  for (const m of all.matchAll(/\{([a-z ]+)\}/g)) assert.ok(known.includes(m[1]), m[0]);
  assert.equal(fillIn('{situation}', { situation: '' }, 'Picture the situation.'), 'Picture the situation.');
});

test('the exercise box: ten groups with their own names, a group for criticism, and "A word appears" is found under practice', () => {
  assert.equal(new Set(BOX.map((g) => g.id)).size, 10);
  const ids = (g: string) => { const b = BOX.find((x) => x.id === g)!; return [...b.first, ...b.more].flatMap((i) => ('ex' in i ? [i.ex] : [])); };
  assert.deepEqual(ids('criticism'), ['useful-or-hurt', 'ask-what-they-mean']);
  assert.ok(ids('practise').includes('word-appears'));
  for (const g of BOX) assert.ok(g.first.length >= 1 && g.first.filter((i) => 'ex' in i).length <= 4, `${g.id}: at most four exercises at first`);
  assert.ok(wayById('truer'));
});

test('a quiet line about the backup: after more than 30 days, and only when there is something new', () => {
  const note = (s: Store, when: string) => act.addNote(s, 'Note', 'x', at(when));
  const s = note(fresh(), '2026-11-01 20:00');
  assert.equal(backupDue(fresh(), NOW), false, 'nothing to save');
  assert.equal(backupDue(s, at('2026-12-01 20:00')), false, '30 days');
  assert.equal(backupDue(s, at('2026-12-02 20:00')), true, '31 days without any backup');
  const saved = act.markBackup(s, at('2026-11-02 20:00'));
  assert.equal(backupDue(saved, at('2026-12-14 20:00')), false, 'nothing new since then');
  assert.equal(backupDue(note(saved, '2026-11-20 20:00'), at('2026-12-14 20:00')), true);
  assert.equal(backupDue(act.markBackup(saved, at('2026-12-13 20:00')), at('2026-12-14 20:00')), false);
});

test('joining two devices keeps an unfinished exercise once, with the newer text', () => {
  let s = act.setAnswer(begin(fresh(), 'why-did-they-say-it', {}, at('2026-12-14 10:00')), 'listening', 'Two', at('2026-12-14 10:01'));
  s = begin(s, 'talk-by-name', {}, at('2026-12-14 10:02'));
  const phone = again(s), id = phone.entries[0].id;
  let laptop = act.carryOn(again(s), id, at('2026-12-14 12:00'));
  laptop = end(act.setAnswer(laptop, 'listening', 'Two others', at('2026-12-14 12:01')), true, at('2026-12-14 12:02'));
  for (const x of [mergeStores(phone, laptop), mergeStores(laptop, phone)]) {
    assert.deepEqual(x.entries.map((e) => [e.id, e.finished, answers(e).listening]), [[id, true, 'Two others']]);
  }
  assert.equal(appDay(NOW), '2026-12-14');
});
