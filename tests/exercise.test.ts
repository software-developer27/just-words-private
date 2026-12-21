// The logic of doing an exercise: screens, versions of a question, conditions, the brackets, covered words, timers, breathing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as act from '../src/data/actions';
import { isoLocal } from '../src/data/dates';
import { emptyStore, type Store } from '../src/data/schema';
import { answersOf, asText, askFor, isEmpty, lastAnswer, screensOf, stepsOf } from '../src/engine/exercise';
import { coverPattern, splitCovered, replaceCovered, canMatch } from '../src/engine/covered';
import { fillIn } from '../src/engine/tokens';
import { breathAt, clock, goOn, isRunning, leftMs, newTimer, pause } from '../src/engine/timer';
import { BREATHING, FACTS, MINUTE, OLD, PARTS, QUESTIONS, QUIET } from './samples';

const at = (s: string) => new Date(s.replace(' ', 'T') + ':00');
const fresh = () => emptyStore(isoLocal(at('2026-12-01 09:00')));
const kinds = (s: Store) => screensOf(s.open ? [BREATHING, FACTS, QUIET, OLD, PARTS, MINUTE].find((e) => e.id === s.open!.exerciseId)! : BREATHING, QUESTIONS, { open: s.open!, store: s }).map((x) => (x.kind === 'step' ? `step${x.index}` : x.kind));

test('screens: what it is about, numbers before, steps, numbers after; only hurt after; none at all', () => {
  assert.deepEqual(kinds(act.startExercise(fresh(), BREATHING, at('2026-12-01 10:00'))), ['before', 'step0', 'step1', 'after']);
  assert.deepEqual(kinds(act.startExercise(fresh(), QUIET, at('2026-12-01 10:00'))), ['step0']);
  assert.deepEqual(kinds(act.startExercise(fresh(), MINUTE, at('2026-12-01 10:00'))), ['step0', 'after']);
  // About an old insult: the closing line only appears when it is about an old insult, and breathing only after "Tense".
  let s = act.startExercise(fresh(), OLD, at('2026-12-01 10:00'));
  assert.deepEqual(kinds(s), ['about', 'before', 'step0', 'step1', 'step2', 'after']);
  s = act.changeOpen(s, { about: { insult: 'i1' } }, at('2026-12-01 10:01'));
  s = act.setAnswer(s, 'body', 'Tense', at('2026-12-01 10:02'));
  assert.deepEqual(kinds(s), ['about', 'before', 'step0', 'step1', 'step2', 'step3', 'step4', 'after']);
  // Opened from a way, the insult is already known: no "What is this about?".
  s = act.startExercise(fresh(), OLD, at('2026-12-01 10:00'), undefined, { for: { insult: 'i1', kind: 'way', step: 0 }, about: { insult: 'i1' } });
  assert.equal(kinds(s)[0], 'before');
});

test('forms and parts: each part has its own steps, and a form can have its own "What is this about?"', () => {
  assert.deepEqual(stepsOf(PARTS, 'parts', 2).map((s) => ('id' in s ? s.id : '')), ['b']);
  assert.deepEqual(stepsOf(PARTS, 'short').map((s) => ('id' in s ? s.id : '')), ['c']);
  const s = act.startExercise(fresh(), PARTS, at('2026-12-01 10:00'), undefined, { form: 'short' });
  assert.equal(kinds(s)[0], 'about');
});

test('the main question moves to its next version when an exercise is finished, not when it is opened', () => {
  assert.deepEqual([0, 1, 2, 3].map((n) => askFor(['a', 'b', 'c'], n)), ['a', 'b', 'c', 'a']);
  let s = act.startExercise(fresh(), FACTS, at('2026-12-01 10:00'));
  assert.equal(s.open!.round, 0);
  s = act.closeOpen(act.setAnswer(s, 'what', 'half', at('2026-12-01 10:01')), FACTS, false, at('2026-12-01 10:02')); // stopped, not finished
  s = act.startExercise(s, FACTS, at('2026-12-01 11:00'));
  assert.equal(s.open!.round, 0, 'an unfinished try comes back the same');
  s = act.closeOpen(s, FACTS, true, at('2026-12-01 11:05'));
  s = act.startExercise(s, FACTS, at('2026-12-01 12:00'));
  assert.equal(s.open!.round, 1);
  assert.equal(askFor(FACTS.steps![0].do === 'write' ? FACTS.steps![0].ask : '', s.open!.round), 'What happened this time?');
});

test('several fields: each answer is saved with its own question and the question of the step; covered fields are marked', () => {
  let s = act.startExercise(fresh(), OLD, at('2026-12-01 10:00'));
  s = act.setAnswer(s, 'words', 'cepec', at('2026-12-01 10:01'));
  s = act.setAnswer(s, 'where', 'On the stairs', at('2026-12-01 10:01'));
  const a = answersOf(OLD, s.open!);
  assert.deepEqual(a, [
    { step: 'words', ask: 'Which words exactly?', value: 'cepec', in: 'Like a camera.', covered: true },
    { step: 'where', ask: 'Where?', value: 'On the stairs', in: 'Like a camera.' },
  ]);
});

test('empty answers are recognised, and any answer can be shown as text', () => {
  for (const v of [undefined, '', '  ', [], ['', ' '], [{ label: 'Me', text: '' }]]) assert.equal(isEmpty(v), true);
  for (const v of [0, 'x', ['', 'x'], [{ label: 'Me', text: 'x' }]]) assert.equal(isEmpty(v), false);
  assert.equal(asText([{ label: 'Me', text: 'hi' }, { label: 'You', text: 'ho' }]), 'Me: hi\nYou: ho');
  let s = fresh();
  for (const [d, text] of [['01', 'first'], ['15', 'second']]) {
    s = act.startExercise(s, FACTS, at(`2026-12-${d} 10:00`));
    s = act.closeOpen(act.setAnswer(s, 'what', text, at(`2026-12-${d} 10:01`)), FACTS, true, at(`2026-12-${d} 10:09`));
  }
  assert.equal(lastAnswer(s.entries, FACTS.id, 'what')?.value, 'second');
});

test('brackets: filled in, and the wording for "empty" when one would stay empty', () => {
  assert.equal(fillIn('Why do you feel this way, {name}?', { name: 'Ana' }), 'Why do you feel this way, Ana?');
  assert.equal(fillIn('Why, {name}?', { name: '' }, 'Why?'), 'Why?');
  assert.equal(fillIn('About {feeling word}.', {}), 'About .');
});

test('covered words: whole words only, any case, longest first; more than four words are not looked for elsewhere', () => {
  const t = isoLocal(at('2026-12-01 10:00'));
  const words = ['cepec', 'sick in the head', 'čaj', 'a'].map((w) => ({ key: w.toLowerCase(), word: w, at: t, updatedAt: t, off: false }));
  const re = coverPattern(words);
  assert.deepEqual(splitCovered('He said CEPEC, and sick  in the head.', re).filter((p) => p.covered).map((p) => p.text), ['CEPEC', 'sick  in the head']);
  assert.deepEqual(splitCovered('cepecs and čaj', re).filter((p) => p.covered).map((p) => p.text), ['čaj'], 'cepecs is another word');
  assert.equal(replaceCovered('a cepec', re, '(covered word)'), 'a (covered word)', 'one letter is never covered');
  assert.equal(canMatch('you are retarded sick in the head'), false);
  assert.equal(coverPattern([{ ...words[0], off: true }]), null);
});

test('timers: pause and go on, and right again after the phone slept', () => {
  const t0 = 1_000_000;
  let t = newTimer('x', 3);
  assert.equal(isRunning(t), false);
  t = goOn(t, t0);
  assert.equal(leftMs(t, t0 + 60_000), 120_000);
  t = pause(t, t0 + 60_000);
  assert.equal(leftMs(t, t0 + 999_999), 120_000);
  t = goOn(t, t0 + 1_000_000);
  assert.equal(leftMs(t, t0 + 1_500_000), 0, 'slept past the end');
  assert.deepEqual([clock(0), clock(59_001), clock(245_000)], ['0:00', '1:00', '4:05']);
});

test('breathing: in, hold, out, and from the start again', () => {
  const part = (s: number) => breathAt(s * 1000, 4, 2, 6);
  assert.deepEqual([0, 3.9, 4, 5.9, 6, 11.9, 12].map((s) => part(s).part), ['in', 'in', 'hold', 'hold', 'out', 'out', 'in']);
  assert.equal(part(0).secondsLeft, 4);
  assert.ok(part(0).size < 0.01 && part(5).size === 1 && part(11.99).size < 0.01);
});
