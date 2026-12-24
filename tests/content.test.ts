// The content: enough exercises, enough different kinds, nothing broken inside them, the version number, and all words in src/content.
// These tests protect what the owner asked for. If one fails, change the content, not the test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import app from '../app.config.json';
import pkg from '../package.json';
import { ABOUT } from '../src/content/about';
import { BOX, EXERCISES, KIND_ORDER, PRACTICE, SHORT, WAYS, exerciseById } from '../src/content/exercises';
import { MEASURES } from '../src/content/measures';
import { SIGNS, SIGNS_SHORT } from '../src/content/signs';
import { PASSAGES, READING, READING_INTRO, passageById } from '../src/content/reading';
import { MINUTE_ON_ICON, T } from '../src/content/texts';
import versions from '../src/content/versions.json';
import list from '../src/content/word-list.json';
import { isNewer, shortVersion } from '../src/config';
import { allFields, allSteps, measuresFor } from '../src/engine/exercise';
import type { Step } from '../src/content/types';

const root = fileURLToPath(new URL('..', import.meta.url));
const words: { use: string; not: string; why: string; test?: boolean }[] = list;

test('enough exercises, and enough different kinds (app.config.json, "atLeast")', () => {
  const kinds = new Set(EXERCISES.map((e) => e.kind));
  assert.ok(EXERCISES.length >= app.atLeast.exercises, `${EXERCISES.length} exercises, the plan wants at least ${app.atLeast.exercises}`);
  assert.ok(kinds.size >= app.atLeast.kinds, `${kinds.size} kinds, the plan wants at least ${app.atLeast.kinds}`);
  for (const k of kinds) {
    const share = EXERCISES.filter((e) => e.kind === k).length / EXERCISES.length;
    assert.ok(share <= 0.4, `too many exercises of the kind "${T.kinds[k]}" (${Math.round(share * 100)} percent)`);
    assert.ok(KIND_ORDER.includes(k), `${k} is missing in KIND_ORDER`);
  }
});

test('no example exercises are left once the app has its own name', () => {
  if (app.slug === 'my-practice') return; // this is still the starter app
  const left = EXERCISES.filter((e) => e.example).map((e) => e.title);
  assert.deepEqual(left, [], 'remove these examples, or remove "example: true" if the plan has them');
  assert.notDeepEqual(SIGNS, ['I think about it less often.', 'I do things again that I used to avoid.', 'I say what I think more easily.'], 'these are the example signs; take the ones from the brief');
  assert.ok(!JSON.stringify(ABOUT).includes('This is my own place to try exercises'), 'the About page still has the example text');
});

test('the same name everywhere: app.config.json, wrangler.jsonc and package.json', () => {
  assert.match(app.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.equal(readFileSync(join(root, 'wrangler.jsonc'), 'utf8').match(/"name":\s*"([^"]+)"/)?.[1], app.slug, 'wrangler.jsonc');
  assert.equal(pkg.name, `${app.slug}-app`, 'package.json');
});

test('the version number is the same in package.json and in What\'s new, and every version says what changed', () => {
  assert.equal(versions[0].version, shortVersion(pkg.version), 'use: npm run new-version -- "Title" "What changed"');
  versions.forEach((v, i) => {
    assert.match(v.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(v.title && v.points.length > 0, `version ${v.version} does not say what changed`);
    if (i > 0) assert.ok(isNewer(versions[i - 1].version, v.version), 'newest first');
  });
});

test('every exercise is complete and its parts fit together', () => {
  const ids = EXERCISES.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length, 'two exercises have the same id');
  const check = (where: string, steps: Step[]) => {
    const seen = new Map<string, string>();
    const fields = new Set<string>();
    for (const s of steps) {
      if (s.do === 'sort') { assert.ok(seen.has(s.from), `${where}: "${s.from}" has to come before the step that uses it`); assert.equal(seen.get(s.from), 'list', `${where}: only a list can be sorted`); }
      if ((s.do === 'views') || (s.do === 'choose' && typeof s.from === 'string')) assert.ok(seen.has(s.from as string), `${where}: "${s.from}" has to come before the step that uses it`);
      if (s.do === 'timer') {
        assert.equal(s.say[0]?.at, 0, `${where}: the first sentence has to be at 0 seconds`);
        s.say.forEach((x, i) => { assert.ok(i === 0 || x.at > s.say[i - 1].at, `${where}: the sentences are not in order`); assert.ok(s.minutes === 0 || x.at < s.minutes * 60, `${where}: a sentence comes after the end`); });
      }
      if (s.do === 'choose') assert.ok(s.options.length >= 2 || !!s.from || !!s.insults, `${where}: a choice needs two options`);
      if ('ask' in s && Array.isArray(s.ask)) assert.ok(s.ask.length >= 2, `${where}: one version of a question needs no list`);
      if ('id' in s && s.id) { assert.ok(!seen.has(s.id), `${where}: two steps are called "${s.id}"`); seen.set(s.id, s.do); }
      for (const f of allFields(s)) if (!(s.do === 'write' && !s.fields && !s.by)) { assert.ok(!fields.has(f.id) && !seen.has(f.id) || f.id === ('id' in s ? s.id : ''), `${where}: the field "${f.id}" is there twice`); fields.add(f.id); }
      if (s.do === 'choose') for (const o of s.options) if (o.leads) assert.ok(steps.some((x) => 'id' in x && x.id === o.leads), `${where}: "${o.leads}" does not exist`);
      if (s.do === 'timer' && s.jump) assert.ok(steps.some((x) => 'id' in x && x.id === s.jump!.to), `${where}: "${s.jump.to}" does not exist`);
      if (s.if && typeof s.if === 'object') assert.ok(seen.has(s.if.step), `${where}: the condition looks at "${s.if.step}", which has to come first`);
      if ('passage' in s && s.passage) assert.ok(passageById(s.passage), `${where}: passage ${s.passage} does not exist`);
    }
  };
  for (const e of EXERCISES) {
    const where = `exercise ${e.id}`;
    assert.match(e.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, where);
    assert.ok(e.title && e.line && e.aim && e.why.length && e.time, `${where}: something is empty`);
    assert.ok(e.good.length >= 2 && e.good.length <= 4, `${where}: "Good to know" has two or three lines`);
    assert.ok(e.minutes > 0 && e.minutes <= 60, `${where}: minutes`);
    assert.ok(!!e.steps !== !!e.forms, `${where}: steps or forms, not both`);
    if (e.passage) assert.ok(passageById(e.passage), `${where}: passage ${e.passage} does not exist`);
    if (e.steps) check(where, e.steps);
    for (const f of e.forms ?? []) {
      if (f.steps) check(`${where}, form ${f.id}`, f.steps);
      f.parts?.forEach((p, i) => check(`${where}, form ${f.id}, part ${i + 1}`, p));
    }
    assert.ok(allSteps(e).length > 0, `${where}: no steps`);
    for (const s of allSteps(e)) if (s.do === 'closing') assert.notEqual(e.oldScene, 'no', `${where}: an exercise with the closing line opens an old scene`);
  }
  for (const e of EXERCISES) assert.ok(measuresFor(e, MEASURES).length <= 3, `exercise ${e.id}: more than three questions before and after is too many`);
  assert.equal(new Set(MEASURES.map((m) => m.id)).size, MEASURES.length);
  assert.ok(MEASURES.filter((m) => m.when.includes('day')).length <= 3, 'more than three questions a day is too many');
  assert.equal(SIGNS.length, 5, 'the five signs of change from the brief');
  assert.equal(SIGNS_SHORT.length, SIGNS.length, 'every sign has a short form');
});

test('the plan: 41 exercises in 13 kinds, numbers as planned, and every link points to a real exercise', () => {
  assert.equal(EXERCISES.length, 41);
  assert.equal(new Set(EXERCISES.map((e) => e.kind)).size, 13);
  const both = EXERCISES.filter((e) => e.numbers === 'both').length, after = EXERCISES.filter((e) => e.numbers === 'hurt-after').length;
  assert.deepEqual([both, after, EXERCISES.length - both - after], [27, 2, 12], 'rule 11: 27 both, 2 hurt after, 12 none');
  for (const g of BOX) for (const it of [...g.first, ...g.more]) if ('ex' in it) {
    const ex = exerciseById(it.ex);
    assert.ok(ex, `box: ${it.ex}`);
    if (it.form) assert.ok(ex!.forms?.some((f) => f.id === it.form), `box: ${it.ex} has no form ${it.form}`);
  }
  for (const w of WAYS) for (const st of w.steps) assert.ok(exerciseById(st.ex), `way ${w.id}: ${st.ex}`);
  for (const p of PRACTICE) assert.ok(exerciseById(p.ex), `practice: ${p.ex}`);
  for (const id of SHORT) assert.ok(exerciseById(id), `short: ${id}`);
  assert.equal(READING.flatMap((g) => g.pages).length, 28, '28 reading pages');
  assert.equal(PASSAGES.length, 15);
  // Rule 12: these exercises show the closing line first when you stop.
  for (const id of ['find-the-sentence', 'see-it-again', 'help-the-younger-me', 'whose-voice', 'one-month-later']) assert.equal(exerciseById(id)!.oldScene, 'yes', id);
  for (const id of ['what-i-noticed', 'felt-before-small', 'from-far-away']) assert.equal(exerciseById(id)!.oldScene, 'if-old', id);
  // Rule 10: nothing to type in the first minute.
  const minute = exerciseById('one-minute-after')!;
  assert.ok(allSteps(minute).every((s) => s.do === 'timer'), 'the minute has no field');
  assert.equal(minute.numbers, 'hurt-after');
});

// ---- all words are in src/content

function tsxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tsxFiles(join(dir, e.name)) : e.name.endsWith('.tsx') ? [join(dir, e.name)] : []));
}

test('no visible text is written directly in the code of a page', () => {
  const found: string[] = [];
  const SEEN = new Set(['aria-label', 'title', 'placeholder', 'alt', 'label']);
  const hasWords = (s: string) => /\p{L}{2,}/u.test(s);
  for (const file of tsxFiles(join(root, 'src'))) {
    const src = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const report = (n: ts.Node, text: string) => found.push(`${file.slice(root.length)}:${src.getLineAndCharacterOfPosition(n.getStart()).line + 1}: ${text.trim()}`);
    const visit = (n: ts.Node): void => {
      if (ts.isJsxText(n) && hasWords(n.text)) report(n, n.text);
      if (ts.isJsxAttribute(n) && SEEN.has(n.name.getText()) && n.initializer && ts.isStringLiteral(n.initializer) && hasWords(n.initializer.text)) report(n, n.initializer.text);
      // a plain string as a child: <p>{'Hello there'}</p> or <p>{ok ? 'Yes' : 'No'}</p>
      if (ts.isJsxExpression(n) && n.expression && (ts.isJsxElement(n.parent) || ts.isJsxFragment(n.parent))) {
        const inside = (x: ts.Expression): void => {
          if (ts.isStringLiteral(x) && hasWords(x.text)) report(x, x.text);
          else if (ts.isConditionalExpression(x)) { inside(x.whenTrue); inside(x.whenFalse); }
          else if (ts.isBinaryExpression(x)) { inside(x.left); inside(x.right); }
          else if (ts.isParenthesizedExpression(x)) inside(x.expression);
        };
        inside(n.expression);
      }
      ts.forEachChild(n, visit);
    };
    visit(src);
  }
  assert.deepEqual(found, [], 'move these words to src/content/texts.ts');
});

test('words the owner has rejected do not come back (src/content/word-list.json)', () => {
  const all: string[] = [];
  const collect = (v: unknown): void => { if (typeof v === 'string') all.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(collect); };
  collect(T); collect(EXERCISES); collect(MEASURES); collect(SIGNS); collect(SIGNS_SHORT); collect(ABOUT); collect(BOX); collect(WAYS); collect([app.name, app.description, MINUTE_ON_ICON]);
  collect([READING_INTRO, READING.map((g) => [g.title, g.pages.map((p) => p.title)])]); // the headings; the pages themselves explain some of these words
  // A {placeholder} is not a word on the screen ("rung" is rejected, the placeholder {rung} stays), unless the rejected text is itself one.
  const shown = all.map((t) => t.replace(/\{[a-z ]+\}/g, '{}'));
  for (const w of words.filter((x) => x.test !== false)) {
    const no = new RegExp(`(^|[^\\p{L}])${w.not.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'iu');
    assert.deepEqual((w.not.includes('{') ? all : shown).filter((t) => no.test(t)), [], `use "${w.use}" instead of "${w.not}"`);
  }
});

function codeFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'content' ? [] : codeFiles(join(dir, e.name))) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []));
}

test('no text is left that nobody sees', () => {
  const code = codeFiles(join(root, 'src')).map((f) => readFileSync(f, 'utf8')).join('\n');
  const unused: string[] = [];
  for (const [group, texts] of Object.entries(T)) {
    if (group === 'kinds' || group === 'stepNames' || Array.isArray(texts)) continue; // used as a whole
    for (const key of Object.keys(texts)) if (!new RegExp(`\\b(T\\.${group}|A)\\.${key}\\b`).test(code)) unused.push(`T.${group}.${key}`);
  }
  assert.deepEqual(unused, [], 'delete these texts, or use them');
});

test('every {word in brackets} in the texts is filled in somewhere in the code', () => {
  const code = codeFiles(join(root, 'src')).map((f) => readFileSync(f, 'utf8')).join('\n');
  const names = new Set([...JSON.stringify(T).matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
  for (const n of names) assert.ok(n === 'n' || new RegExp(`\\b${n}\\b\\s*[:,}]`).test(code), `{${n}} is never filled in`);
});
