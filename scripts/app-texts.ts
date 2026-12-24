// Writes docs/APP_TEXTS.md: every text a person can see in the app, page by page, each with its place in the code.
// The language review (step 07B) reads this file. It is made again by every "npm run check", so it is never out of date.
import { mkdirSync, writeFileSync } from 'node:fs';
import app from '../app.config.json';
import pkg from '../package.json';
import { ABOUT, ABOUT_ENTRIES, ABOUT_SIGNS, ABOUT_TEXTS } from '../src/content/about';
import { BOX, EXERCISES, KIND_ORDER, WAYS } from '../src/content/exercises';
import { GOOD_THING, HOW_LONG, MEASURES, SIGNS_QUESTION } from '../src/content/measures';
import { SIGNS, SIGNS_SHORT } from '../src/content/signs';
import { PASSAGES, READING, READING_INTRO } from '../src/content/reading';
import { allFields } from '../src/engine/exercise';
import { MINUTE_ON_ICON, T, WHERE, fill } from '../src/content/texts';
import type { Ask, Field, Step } from '../src/content/types';
import versions from '../src/content/versions.json';
import list from '../src/content/word-list.json';

const version = pkg.version.replace(/^(\d+\.\d+)\.0$/, '$1');
const out: string[] = [];
let n = 0;
const cell = (s: string) => s.replaceAll('|', '/').replace(/\s*\n\s*/g, ' ');
const row = (id: string, text: string, filled = '') => { n++; out.push(`| \`${id}\` | ${cell(text)} | ${cell(filled)} |`); };
const head = (title: string) => out.push('', `## ${title}`, '', '| Where in the code | On screen | With real values |', '|---|---|---|');

// Real values for the {brackets}, so a reviewer reads finished sentences.
const REAL: Record<string, string | number> = {
  n: 3, version, date: 'Saturday 12 December', part: 2, parts: 7, days: 14, time: '4:05', all: 8, min: 5, app: app.name,
  before: 7, after: 4, value: 6, measure: MEASURES[0]?.name ?? 'How much it hurt', voice: 'My inner critic',
  exercise: 'A truer sentence about me', total: 3, kind: 'Thinking it through', what: 'Neighbour, 2024', option: 'A few minutes', way: 'Find the sentence and make it truer',
  label: 'Your truer sentence', age: 47, a: 2, b: 3, id: 'x', file: `${app.slug}-backup_before-replacing_2026-12-24.json`,
};
/** Where a bracket means something else than in the other texts. */
const HERE: Record<string, Record<string, string>> = { 'T.load.ask': { what: '12 entries and 3 old insults' }, 'T.load.and': { a: '12 entries', b: '3 old insults' } };

head('The name of the app, and what stands under it when you install it');
row('app.config.json name', app.name); row('app.config.json shortName', app.shortName); row('app.config.json description', app.description);
row('MINUTE_ON_ICON', MINUTE_ON_ICON, '(a long press on the app icon)');

const walk = (path: string, v: unknown): void => {
  if (typeof v === 'string') { const f = fill(v, { ...REAL, ...HERE[path] }); row(path, v, f === v ? '' : f); return; }
  if (Array.isArray(v)) { v.forEach((x, i) => walk(`${path}[${i}]`, x)); return; }
  for (const [k, x] of Object.entries(v as object)) walk(`${path}.${k}`, x);
};
for (const key of Object.keys(T) as (keyof typeof T)[]) { head(WHERE[key]); walk(`T.${key}`, T[key]); }

head('Questions with numbers');
for (const m of MEASURES) { row(`measures.${m.id}.ask`, m.ask); if (m.below) row(`measures.${m.id}.below`, m.below); row(`measures.${m.id}.low`, `0 = ${m.low}`); row(`measures.${m.id}.high`, `10 = ${m.high}`); row(`measures.${m.id}.name`, m.name, m.when.includes('exercise') ? fill(T.rating.beforeAfter, { measure: m.name, before: 7, after: 4 }) : fill(T.rating.line, { measure: m.name, value: 6 })); }

head('Signs of change');
SIGNS.forEach((s, i) => row(`signs[${i}]`, s));

const asks = (id: string, ask: Ask | undefined) => (ask === undefined ? undefined : typeof ask === 'string' ? row(id, ask) : ask.forEach((a, i) => row(`${id}[${i}]`, a, i === 0 ? '(the app shows a different one each time)' : '')));
const fieldTexts = (id: string, f: Field) => {
  if (f.label) row(`${id}.label`, f.label);
  if (f.hint) row(`${id}.hint`, f.hint);
  if (f.example) row(`${id}.example`, f.example, '(grey text inside the empty field)');
  if (f.prefill) row(`${id}.prefill`, f.prefill, '(already in the field)');
  if (f.keep) row(`${id}.keep`, f.keep, '(label on My own words)');
};
const stepTexts = (id: string, s: Step) => {
  if ('ask' in s) asks(`${id}.ask`, s.ask);
  if ('empty' in s && typeof s.empty === 'string') row(`${id}.empty`, s.empty, '(when a bracket is empty)');
  if ('hint' in s && s.hint) row(`${id}.hint`, s.hint);
  if ('example' in s && typeof s.example === 'string') row(`${id}.example`, s.example, '(grey text inside the empty field)');
  if ('keep' in s && s.keep) row(`${id}.keep`, s.keep, '(label on My own words)');
  for (const [i, f] of allFields(s).entries()) if (!(s.do === 'write' && !s.fields && !s.by)) fieldTexts(`${id}.fields[${i}]`, f);
  if (s.do === 'write' && !s.fields && !s.by && s.prefill) row(`${id}.prefill`, s.prefill, '(already in the field)');
  switch (s.do) {
    case 'read':
      s.text.forEach((t, i) => asks(`${id}.text[${i}]`, t));
      s.empty?.forEach((t, i) => row(`${id}.empty[${i}]`, t, '(when a bracket is empty)'));
      if (s.aloud) row(`${id}.aloud`, s.aloud, '(only when the app reads aloud)');
      if (s.skip) row(`${id}.skip`, s.skip.label);
      if (s.button) row(`${id}.button`, s.button.label);
      break;
    case 'list':
      s.examples?.forEach((ex, v) => ex.forEach((x, i) => row(`${id}.examples[${v}][${i}]`, x, '(grey text inside the empty line)')));
      s.quick?.forEach((q, i) => row(`${id}.quick[${i}]`, q));
      s.help?.forEach((q, i) => row(`${id}.help[${i}]`, q));
      break;
    case 'choose': s.options.forEach((o, i) => { row(`${id}.options[${i}]`, o.label); if (o.reply) row(`${id}.options[${i}].reply`, o.reply); }); break;
    case 'pick': s.options.forEach((o, i) => row(`${id}.options[${i}]`, o)); if (s.own) row(`${id}.own`, s.own); break;
    case 'rate': row(`${id}.low`, `0 = ${s.low}`); row(`${id}.high`, `10 = ${s.high}`); s.rows?.forEach((r, i) => { if (r.text) row(`${id}.rows[${i}]`, r.text); }); break;
    case 'timer':
      if (s.title) row(`${id}.title`, s.title);
      if (s.before) row(`${id}.before`, s.before, '(before you press Start)');
      s.say.forEach((x, i) => { asks(`${id}.say[${i}]`, x.text); if (x.empty) asks(`${id}.say[${i}].empty`, x.empty); });
      if (s.again) row(`${id}.again`, s.again.text, `again every ${s.again.every} seconds`);
      if (s.end) row(`${id}.end`, s.end, '(when the time is over)');
      if (s.jump) row(`${id}.jump`, s.jump.label);
      break;
    case 'sort': s.groups.forEach((g, i) => row(`${id}.groups[${i}]`, g)); break;
    case 'talk': s.voices.forEach((v, i) => row(`${id}.voices[${i}]`, v, fill(T.steps.talkSay, { voice: v }))); s.questions?.forEach((q, i) => row(`${id}.questions[${i}]`, q)); if (s.then) row(`${id}.then`, s.then); break;
    case 'earlier': row(`${id}.text`, s.text); if (s.reveal) row(`${id}.reveal`, s.reveal); break;
    case 'word': if (s.during) row(`${id}.during`, s.during); break;
    case 'beat': row(`${id}.word`, s.word); break;
    case 'closing': if (s.after) row(`${id}.after`, s.after); break;
    default: break;
  }
};
for (const kind of KIND_ORDER) for (const e of EXERCISES.filter((x) => x.kind === kind)) {
  const id = `exercises.${e.id}`;
  head(`Exercise: ${e.title} (${T.kinds[e.kind]}, ${e.time})`);
  row(`${id}.title`, e.title); row(`${id}.line`, e.line); row(`${id}.aim`, e.aim); row(`${id}.time`, e.time);
  e.why.forEach((w, i) => row(`${id}.why[${i}]`, w));
  e.good.forEach((w, i) => row(`${id}.good[${i}]`, w, '(Good to know)'));
  if (e.aboutHint) row(`${id}.aboutHint`, e.aboutHint, '(on "What is this about?")');
  if (e.end) row(`${id}.end`, e.end, '(on the last screen)');
  e.steps?.forEach((s, i) => stepTexts(`${id}.steps[${i}]`, s));
  e.forms?.forEach((f, k) => {
    row(`${id}.forms[${k}].title`, f.title); row(`${id}.forms[${k}].time`, f.time);
    f.steps?.forEach((s, i) => stepTexts(`${id}.forms[${k}].steps[${i}]`, s));
    f.parts?.forEach((p, n) => p.forEach((s, i) => stepTexts(`${id}.forms[${k}].parts[${n}][${i}]`, s)));
  });
}

head('The exercise box: groups');
BOX.forEach((g, i) => row(`BOX[${i}].title`, g.title));
head('The four ways through one old insult');
WAYS.forEach((w, i) => { row(`WAYS[${i}].name`, w.name); row(`WAYS[${i}].text`, w.text); });

head("Today's questions (after the first one)");
row('HOW_LONG.ask', HOW_LONG.ask); HOW_LONG.options.forEach((o, i) => row(`HOW_LONG.options[${i}]`, o));
row('SIGNS_QUESTION.ask', SIGNS_QUESTION.ask); row('SIGNS_QUESTION.below', SIGNS_QUESTION.below); row('GOOD_THING.ask', GOOD_THING.ask);
head('Signs of change, short form (tapped in the evening)');
SIGNS_SHORT.forEach((s, i) => row(`SIGNS_SHORT[${i}]`, s));

head('Why words hurt: the reading pages');
row('READING_INTRO', READING_INTRO);
READING.forEach((g, i) => { row(`READING[${i}].title`, g.title); g.pages.forEach((p) => { row(`${p.id}.title`, p.title); row(`${p.id}.text`, p.text); }); });
head('Passages');
PASSAGES.forEach((p) => { row(`${p.id}.text`, p.text); row(`${p.id}.from`, p.from); if (p.about) row(`${p.id}.about`, p.about); });

head('About this app');
ABOUT.forEach((a, i) => { row(`about[${i}].heading`, a.heading); a.text.forEach((t, k) => row(`about[${i}].text[${k}]`, t)); });
for (const [k, x] of Object.entries({ ABOUT_SIGNS, ABOUT_ENTRIES, ABOUT_TEXTS })) { row(`${k}.heading`, x.heading); row(`${k}.text`, x.text); }

head("What's new");
versions.forEach((v, i) => { row(`versions[${i}].title`, `${v.version}: ${v.title}`); v.points.forEach((p, k) => row(`versions[${i}].points[${k}]`, p)); });

const words: { use: string; not: string; why: string }[] = list; // empty in a new app
if (words.length) out.push('', '## Words that were already decided', '', 'These are the owner\'s choices (src/content/word-list.json). A test stops the words in the second column from coming back.', '', '| Use | Not | Why |', '|---|---|---|');
for (const w of words) out.push(`| ${cell(w.use)} | ${cell(w.not)} | ${cell(w.why)} |`);

const top = [
  `Project: ${app.slug} | Step: 05 | App version: ${version} | Made by: npm run texts`, '',
  `# Every text in ${app.name}, version ${version}`, '',
  `${n} texts, in the order people meet them. The first column says where the text is in the code (T = src/content/texts.ts; the others are files with the same name in src/content/). {Words in brackets} are filled in by the app; the third column shows the finished sentence.`,
];
mkdirSync(new URL('../docs', import.meta.url), { recursive: true }); // a fresh copy may not have the folder yet
writeFileSync(new URL('../docs/APP_TEXTS.md', import.meta.url), [...top, ...out, ''].join('\n'));
console.log(`docs/APP_TEXTS.md: ${n} texts, version ${version}.`);
