// Browser checks on the finished app. First: npm run build. Then: CHROME_PATH=/usr/bin/google-chrome npm run e2e
// They go through the app like a person does: on a phone, a tablet and a computer, in day and night colours.
// The checks named "done N" are the list "How we know it is done" in the build plan.
import { test, expect, type Browser, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { EXERCISES, exerciseById } from '../src/content/exercises';
import { T, fill } from '../src/content/texts';
import { allSteps } from '../src/engine/exercise';

const json = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const app = json('../app.config.json') as { slug: string; name: string };
const version = (json('../package.json') as { version: string }).version.replace(/^(\d+\.\d+)\.0$/, '$1');
const KEY = `${app.slug}/data`;
const T0 = '2026-12-20T09:00:00+01:00';
const INSULT = { id: 'i1', name: 'Neighbour, 2024', weight: 3, word: '', state: 'list', sentence: 'People talk about me.', truer: '', checks: [], createdAt: T0, updatedAt: T0, changed: {} };
/** Past the first time, with one old insult; the first name was asked already. */
const SEED = { schemaVersion: 1, entries: [], insults: [INSULT], settings: { firstStep: 6, nameAsked: true } };
const PAGES = ['#/', '#/exercises', '#/exercise/find-the-sentence', '#/exercise/find-the-sentence?tab=why', '#/exercise/find-the-sentence?tab=notes',
  '#/old-insults', '#/old-insults/i1', '#/next-insult', '#/ways/i1', '#/check/i1', '#/own-words', '#/entries', '#/changes', '#/look-back',
  '#/why', '#/why/R07', '#/settings', '#/news', '#/about', '#/app-notes', '#/nowhere'];

const seed = (page: Page, data: unknown = SEED) => page.addInitScript(([k, v]) => { if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, [KEY, JSON.stringify(data)] as const);
test.beforeEach(async ({ page }) => { await seed(page); });

const saved = async (page: Page) => { await page.waitForTimeout(700); return JSON.parse((await page.evaluate((k) => localStorage.getItem(k), KEY)) ?? 'null'); };
const start = async (page: Page, id: string, q = '') => { await page.goto(`./#/exercise/${id}${q}`); await page.getByTestId('start').click(); await expect(page.getByTestId('play-body')).toBeVisible(); };
const kind = (page: Page) => page.getByTestId('play-body').getAttribute('data-kind');
const next = (page: Page) => page.getByTestId('next').click();
/** Goes on with Next until this kind of screen comes. */
const until = async (page: Page, k: string) => { for (let i = 0; i < 30 && (await kind(page)) !== k; i++) await next(page); expect(await kind(page)).toBe(k); };
/** Goes on until the end, typing a word where the exercise needs one. */
async function toTheEnd(page: Page, what: string) {
  for (let i = 0; i < 60; i++) {
    if ((await page.locator('main').getAttribute('data-page')) === 'done') return;
    await expect(page.getByTestId('play-body'), `${what}, screen ${i + 1}`).not.toBeEmpty();
    await noSideways(page, `${what}, screen ${i + 1}`);
    if (await page.getByTestId('about-word').isVisible() && !(await page.getByTestId('about-word').inputValue())) await page.getByTestId('about-word').fill('cepec');
    await next(page);
  }
  throw new Error(`${what} has no end`);
}
const noSideways = async (page: Page, what: string) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), what).toBeLessThanOrEqual(0);
const phone = async (browser: Browser, data?: unknown) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 } });
  const p = await ctx.newPage();
  if (data !== undefined) await seed(p, data);
  return { ctx, p };
};

test('the menu: on a phone four pages and "Menu" for all; on a computer every page on the left', async ({ page }) => {
  await page.goto('./#/');
  for (const id of ['exercises', 'insults', 'words', 'today']) {
    await page.getByTestId(`menu-${id}`).click();
    await expect(page.locator('.menu > ul [aria-current="page"]')).toHaveCount(1);
    expect((await page.getByTestId(`menu-${id}`).boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  for (const [id, pageName] of [['entries', 'entries'], ['changes', 'changes'], ['why', 'why'], ['settings', 'settings']]) {
    await page.getByTestId('menu-more').click();
    await page.getByTestId(`sheet-${id}`).click();
    await expect(page.locator('main')).toHaveAttribute('data-page', pageName);
    await expect(page.getByTestId('menu-more')).toHaveAttribute('aria-current', 'page');
  }
  const low = (await page.locator('.menu').boundingBox())!;
  expect(Math.round(low.y + low.height)).toBe(780);
  await page.setViewportSize({ width: 1280, height: 800 });
  const left = (await page.locator('.menu').boundingBox())!;
  expect(left.x).toBe(0);
  expect(left.height).toBe(800);
  await expect(page.getByTestId('menu-why')).toBeVisible();
  await expect(page.getByTestId('menu-more')).toBeHidden();
});

test('the first time: six screens before Today, each with Next and Skip', async ({ browser }) => {
  const { ctx, p } = await phone(browser);
  await p.goto('http://localhost:4173/#/');
  await expect(p.locator('main')).toHaveAttribute('data-page', 'first');
  await p.getByTestId('first-next').click();
  await p.getByTestId('first-name').fill('Ana');
  await p.getByTestId('first-next').click();
  await p.getByTestId('first-next').click(); // try the minute now
  await expect(p.getByTestId('play-body')).toHaveAttribute('data-kind', 'timer');
  await p.getByTestId('next').click(); await p.getByTestId('next').click();
  await p.getByTestId('done-today').click();
  await expect(p.locator('main'), 'after the minute, the first time goes on').toHaveAttribute('data-page', 'first');
  await p.getByTestId('first-skip').click(); // old insults
  await p.getByTestId('daily-words-4').click();
  await p.getByTestId('first-next').click();
  await p.getByTestId('first-done').click();
  await expect(p.locator('main')).toHaveAttribute('data-page', 'today');
  const s = await saved(p);
  expect([s.settings.firstName, s.settings.firstStep, Object.values(s.days[0].values)]).toEqual(['Ana', 6, [4]]);
  await ctx.close();
});

test('day and night: one button on every page; back at the device colours it follows the device again; no flash', async ({ page }) => {
  for (const p of PAGES) { await page.goto('./' + p); await expect(page.getByTestId('theme-button')).toBeVisible(); }
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.goto('./#/');
  const day = await background();
  await page.getByTestId('theme-button').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const night = await background();
  expect(night).not.toBe(day);
  await saved(page);
  await page.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { (window as unknown as { early: string | null }).early = document.documentElement.getAttribute('data-theme'); }); });
  await page.reload();
  expect(await page.evaluate(() => (window as unknown as { early: string | null }).early)).toBe('dark');
  await page.getByTestId('theme-button').click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./);
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await background()).toBe(night);
  await page.goto('./#/settings');
  await page.getByTestId('theme-light').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('every exercise can be done from start to end, also without answering anything', async ({ page }) => {
  test.setTimeout(300_000);
  for (const e of EXERCISES) { await start(page, e.id); await toTheEnd(page, e.id); }
  expect((await saved(page)).entries).toHaveLength(EXERCISES.length);
});

test('done 9: after any exercise, Today shows all its choices again; nothing says "done for today"', async ({ page }) => {
  await page.goto('./#/');
  const before = await page.locator('main').innerText();
  await start(page, 'long-breath-out'); await toTheEnd(page, 'long-breath-out');
  await page.getByTestId('done-today').click();
  for (const id of ['minute', 'next-step', 'practice', 'else']) await expect(page.getByTestId(id)).toBeVisible();
  expect(await page.locator('main').innerText()).not.toMatch(/done for today/i);
  expect(before).toContain(T.today.short);
});

test('"Skip the numbers" goes on, and skipped is remembered as skipped', async ({ page }) => {
  await start(page, 'find-the-sentence');
  await until(page, 'before');
  await page.getByTestId('skip-numbers').click();
  expect(await kind(page)).not.toBe('before');
  expect((await saved(page)).open.before).toEqual({ hurt: null, belief: null });
});

test('done 1: stop in the middle, close the app, and carry on later; then read it again', async ({ page }) => {
  await start(page, 'one-small-thing');
  await page.getByTestId('field-avoid').fill('I do not greet the neighbours first.');
  await page.getByTestId('stop').click();
  await saved(page);
  await page.reload();
  await page.getByTestId('open-go').click();
  await expect(page.getByTestId('field-avoid')).toHaveValue('I do not greet the neighbours first.');
  await toTheEnd(page, 'one-small-thing');
  await page.getByTestId('done-read').click();
  await expect(page.locator('main')).toContainText('I do not greet the neighbours first.');
  await page.getByTestId('entry-note-change').click(); // the note opens only when you ask for it (covered words)
  await page.getByTestId('entry-note').fill('It was one evening.');
  expect((await saved(page)).entries[0].note).toBe('It was one evening.');
  await page.getByTestId('entry-delete').click();
  await page.getByTestId('entry-delete-yes').click();
  await expect(page.getByTestId('entries-none')).toBeVisible();
});

test('a timer keeps the right time after the page is loaded again, and rings at the end', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-19T10:00:00') });
  await start(page, 'long-breath-out');
  await page.getByTestId('timer-start').click();
  await page.clock.runFor(61_000);
  const seconds = async () => { const [m, s] = (await page.getByTestId('time-left').innerText()).split(' ')[0].split(':').map(Number); return m * 60 + s; };
  const left = await seconds();
  await page.reload();
  await page.clock.runFor(400);
  const after = await seconds();
  expect(after).toBeLessThanOrEqual(left);
  expect(after, 'the timer did not start again from the beginning, and did not jump').toBeGreaterThan(left - 20);
  await page.clock.fastForward(600_000);
  await expect(page.getByTestId('timer-again')).toBeVisible();
});

test("done 10: today's questions from 18:00, one after the other; Later hides them until tomorrow", async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-20T17:30:00'));
  await page.goto('./#/');
  await expect(page.getByTestId('questions')).toBeHidden();
  await expect(page.getByTestId('questions-now')).toBeVisible();
  await page.clock.setFixedTime(new Date('2026-12-20T18:05:00'));
  await page.reload();
  await page.getByTestId('questions-start').click();
  await page.getByTestId('daily-words-6').click();
  await page.getByTestId('how-long-1').click();
  await page.getByTestId('sign-0').click(); await page.getByTestId('sign-3').click();
  await page.getByTestId('signs-next').click();
  await page.getByTestId('good-open').click();
  await page.getByTestId('good-line').fill('I greeted her first.');
  await page.getByTestId('good-next').click();
  await expect(page.getByTestId('questions-saved')).toBeVisible();
  const d = (await saved(page)).days[0];
  expect([d.date, d.values['daily-words'], d.done, d.answers.map((a: { step: string }) => a.step)]).toEqual(['2026-12-20', 6, true, ['how-long', 'signs', 'good-thing']]);
  await page.getByTestId('questions-back').click();
  await expect(page.getByTestId('questions')).toBeHidden();
  // The next evening: Later hides them until the day after.
  await page.clock.setFixedTime(new Date('2026-12-21T19:00:00'));
  await page.reload();
  await page.getByTestId('questions-later').click();
  await expect(page.getByTestId('questions')).toBeHidden();
  await page.clock.setFixedTime(new Date('2026-12-22T19:00:00'));
  await page.reload();
  await expect(page.getByTestId('questions')).toBeVisible();
});

test('done 2, 3, 11: the minute opens at once, has no field, asks only how much it hurts; then "For what happened today"', async ({ page }) => {
  const manifest = await (await page.request.get('./manifest.webmanifest')).json();
  expect(manifest.shortcuts[0]).toMatchObject({ name: T.today.minute, url: './#/minute' });
  await page.goto('./#/minute');
  await expect(page.getByTestId('play-body')).toHaveAttribute('data-kind', 'timer');
  await expect(page.locator('main textarea, main input')).toHaveCount(0);
  await expect(page.getByTestId('time-left')).toBeVisible();
  await next(page);
  expect(await kind(page)).toBe('after');
  await expect(page.locator('[data-testid^="scale-"]')).toHaveCount(1);
  await page.getByTestId('hurt-3').click();
  await next(page);
  await page.getByTestId('done-today').click();
  await expect(page.getByTestId('openly')).toBeVisible();
  await expect(page.getByTestId('hinted')).toBeVisible();
});

test('done 4, 7, 8: Today never shows the short name; the two questions after seven days; "Not now" until tomorrow', async ({ browser }) => {
  const resting = { ...INSULT, state: 'resting', restFrom: '2026-12-13', checkDue: '2026-12-20', firstWayDone: '2026-12-13' };
  const { ctx, p } = await phone(browser, { ...SEED, insults: [resting, { ...INSULT, id: 'i2', name: 'Teacher, high school', weight: 4 }] });
  await p.clock.setFixedTime(new Date('2026-12-20T03:59:00'));
  await p.goto('http://localhost:4173/#/');
  await expect(p.getByTestId('check')).toBeHidden();
  await p.clock.setFixedTime(new Date('2026-12-20T10:00:00'));
  await p.reload();
  await expect(p.getByTestId('check')).toBeVisible();
  const today = await p.locator('main').innerText();
  for (const name of ['Neighbour', 'Teacher']) expect(today).not.toContain(name);
  await p.getByTestId('check-not-now').click();
  await expect(p.getByTestId('check')).toBeHidden();
  await p.clock.setFixedTime(new Date('2026-12-21T10:00:00'));
  await p.reload();
  await p.getByTestId('check-answer').click();
  await expect(p.getByTestId('check-about')).toContainText('Neighbour, 2024');
  await p.getByTestId('hurt-2').click(); await p.getByTestId('belief-3').click();
  await p.getByTestId('check-save').click();
  await p.getByTestId('check-later').click();
  const s = await saved(p);
  expect([s.insults[0].state, s.insults[0].checks[0].days, s.insults[0].checks[0].hurt]).toEqual(['later', 8, 2]);
  await expect(p.getByTestId('check')).toBeHidden();
  await ctx.close();
});

test('done 6 and 7: a way from Today; heavy and Later are never suggested; after the last step "Resting until"', async ({ browser }) => {
  const { ctx, p } = await phone(browser, { ...SEED, insults: [{ ...INSULT, weight: 8 }, { ...INSULT, id: 'i2', name: 'Later one', weight: 3, state: 'later' }, { ...INSULT, id: 'i3', name: 'Fellow student, college', weight: 4, sentence: '' }] });
  await p.clock.setFixedTime(new Date('2026-12-20T10:00:00'));
  await p.goto('http://localhost:4173/#/');
  await p.getByTestId('next-step').click();
  await expect(p.locator('main')).toContainText('Fellow student, college');
  await p.getByTestId('next-start').click();
  for (let step = 0; step < 4; step++) {
    await p.getByTestId('start').click();
    await toTheEnd(p, `way step ${step + 1}`);
    await expect(p.locator('main h1')).toHaveText(step < 3 ? T.play.wayNext : T.play.wayRest);
    await p.getByTestId('done-today').click();
    if (step < 3) await p.getByTestId('next-step').click();
  }
  await p.goto('http://localhost:4173/#/old-insults');
  await expect(p.locator('main')).toContainText(fill(T.insults.stateResting, { date: '27 Dec' }));
  await ctx.close();
});

test('done 12: "Stop" in an old scene first shows the closing line', async ({ page }) => {
  await start(page, 'find-the-sentence');
  await page.getByTestId('about-insult-0').click();
  await next(page);
  await page.getByTestId('stop').click();
  await expect(page.getByTestId('closing')).toContainText(T.closing.line);
  await expect(page.locator('main button:visible', { hasText: /\w/ })).toHaveText([T.play.stopForNow]); // the only button with words
  await page.getByTestId('stop-for-now').click();
  await expect(page.locator('main')).toHaveAttribute('data-page', 'today');
});

test('done 13: "Talk to myself by name" three times shows three different main questions', async ({ page }) => {
  const seen = new Set<string>();
  for (let i = 0; i < 3; i++) {
    await start(page, 'talk-by-name');
    await until(page, 'timer');
    seen.add(await page.locator('ol li').first().innerText());
    await toTheEnd(page, 'talk-by-name');
  }
  expect(seen.size).toBe(3);
});

test('done 14: the circle beats once a second for 30 seconds, with the word I typed', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-19T10:00:00') });
  await start(page, 'just-a-sound');
  await page.getByTestId('about-word').fill('cepec');
  await next(page); await until(page, 'beat'); await next(page);
  await expect(page.getByTestId('beat-word')).toHaveText('cepec');
  await expect(page.getByTestId('time-left')).toHaveText('30');
  await page.getByTestId('timer-start').click();
  await page.clock.runFor(10_000);
  await expect(page.getByTestId('time-left')).toHaveText('20');
});

test('done 5 and 18: a typed word stays exactly as typed, and is covered in My entries, in search and in other entries', async ({ page }) => {
  await start(page, 'change-how-the-word-looks');
  const field = page.getByTestId('about-word');
  for (const [a, v] of [['autocapitalize', 'off'], ['autocorrect', 'off'], ['spellcheck', 'false'], ['translate', 'no']]) await expect(field).toHaveAttribute(a, v);
  await field.fill('čaj');
  await expect(field).toHaveValue('čaj');
  await toTheEnd(page, 'word');
  // Another entry with the same word, and a few notes.
  await start(page, 'what-else-could-it-mean');
  await until(page, 'write');
  await page.getByTestId('field-saw').fill('She said ČAJ and left.');
  await toTheEnd(page, 'hint');
  await page.goto('./#/entries');
  for (const text of ['A quiet day.', 'Nothing much.']) {
    await page.getByTestId('note-new').click();
    await page.getByTestId('new-note').fill(text);
    await page.getByTestId('note-save').click();
  }
  await expect(page.locator('main')).not.toContainText(/čaj/i);
  await page.getByTestId('search').fill('left');
  await expect(page.getByTestId('entry-row')).toHaveCount(1);
  await expect(page.getByTestId('cover-bar')).toHaveCount(1);
  await page.getByTestId('entry-row').first().click();
  await expect(page.locator('main')).not.toContainText(/čaj/i);
  await page.getByTestId('cover-bar').first().click();
  await expect(page.locator('main')).toContainText('She said ČAJ and left.');
  await page.goto('./#/settings');
  await expect(page.getByTestId('covered-word')).toHaveCount(1);
  await expect(page.locator('main')).not.toContainText('čaj');
});

test('done 15: "Keep this sentence" puts the truer sentence on My own words, with where it comes from and the date', async ({ page }) => {
  await start(page, 'truer-sentence', '?form=all');
  await until(page, 'write');
  for (let i = 0; i < 10 && !(await page.getByTestId('field-new-sentence').isVisible()); i++) await next(page);
  await page.getByTestId('field-new-sentence').fill('I was new, and they were three.');
  await page.getByTestId('keep').click();
  await expect(page.getByTestId('keep')).toHaveText(T.steps.kept);
  await page.getByTestId('field-new-sentence').fill('I was new, and there were three of them.');
  await toTheEnd(page, 'truer');
  await page.goto('./#/own-words');
  await expect(page.getByTestId('kept')).toContainText('I was new, and there were three of them.');
  await expect(page.getByTestId('kept')).toContainText(`Your truer sentence · ${exerciseById('truer-sentence')!.title}`);
});

test('the practice card offers another one; the box opens each group further', async ({ page }) => {
  await page.goto('./#/');
  const first = await page.getByTestId('practice').innerText();
  await page.getByTestId('practice-another').click();
  expect(await page.getByTestId('practice').innerText()).not.toBe(first);
  await page.goto('./#/exercises');
  await page.getByTestId('more-repeating').click();
  await expect(page.locator('#box-repeating li')).toHaveCount(8);
  await page.getByTestId('box-way-listen').click();
  await expect(page.locator('main')).toContainText(fill(T.next.way, { way: 'Listen to who is speaking' }));
});

test('My changes and the look back: signs by day, how long it stayed; no score', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-20T20:00:00'));
  await page.goto('./#/questions');
  await page.getByTestId('daily-words-5').click();
  await page.getByTestId('how-long-0').click();
  await page.getByTestId('sign-2').click();
  await page.getByTestId('signs-next').click();
  await page.goto('./#/changes');
  await expect(page.locator('.sign-dot.clear')).toHaveCount(1);
  await expect(page.getByTestId('how-long')).toContainText(fill(T.changes.noneDays, { n: 1 }));
  await page.getByTestId('look-back').click();
  await expect(page.locator('main')).toContainText(T.changes.end);
  expect((await saved(page)).lookBacks).toHaveLength(1);
});

test('the version is in Settings and in About, with what is new', async ({ page }) => {
  await page.goto('./#/settings');
  await expect(page.getByTestId('version')).toContainText(fill(T.settings.version, { version, date: '' }).trim());
  await page.getByTestId('news').click();
  await expect(page.getByTestId(`news-${version}`)).toBeVisible();
  await page.goto('./#/about');
  await expect(page.getByTestId('about-version')).toContainText(fill(T.settings.version, { version, date: '' }).trim());
});

test('after an update the app says so once; "Look for a new version" tells the truth', async ({ page }) => {
  await page.goto('./#/');
  await page.getByTestId('theme-button').click();
  const s = await saved(page);
  expect(s.seenVersion).toBe(version);
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify({ ...s, seenVersion: '0.9' })]);
  await page.reload();
  await expect(page.getByTestId('was-updated')).toContainText(version);
  await page.getByTestId('was-updated').getByRole('button').click();
  await saved(page);
  await page.reload();
  await expect(page.getByTestId('was-updated')).toBeHidden();
  await page.goto('./#/settings');
  await page.getByTestId('look-version').click();
  await expect(page.getByTestId('look-result')).toHaveText(T.settings.newest);
  await page.evaluate(() => { const real = fetch; window.fetch = (u, o) => (String(u).includes('version.json') ? Promise.resolve(new Response('{"version":"99.1.0"}')) : real(u, o)); });
  await page.getByTestId('look-version').click();
  // There is a newer number, but nothing has loaded yet: no button that does nothing. As nothing comes, the app says so after a few seconds.
  await expect(page.getByTestId('look-result')).toHaveText(fill(T.settings.loading, { version: '99.1' }));
  await expect(page.getByTestId('update-now')).toBeHidden();
  await expect(page.getByTestId('look-result')).toHaveText(T.settings.cannotLook, { timeout: 9000 });
});

test('notes for the next version: mark a text while using the app, write an idea, save the file', async ({ page }) => {
  const ex = exerciseById('long-breath-out')!;
  await page.goto('./#/settings');
  await page.getByTestId('note-button-on').click();
  await page.goto('./#/exercises');
  await page.getByTestId('note-button').click();
  await page.getByTestId('note-text').click();
  await page.getByTestId(`exercise-${ex.id}`).first().locator('.toc-title').click();
  await expect(page.locator('main'), 'marking a text does not open it').toHaveAttribute('data-page', 'exercises');
  await expect(page.getByTestId('note-marked')).toHaveText(ex.title);
  await page.getByRole('radio', { name: T.appNotes.r2 }).click();
  await page.getByTestId('note-better').fill('A better title');
  await page.getByTestId('app-note-save').click();
  await page.getByTestId('note-button').click();
  await page.getByTestId('note-idea').click();
  await page.getByTestId('note-comment').fill('I miss a walk outside.');
  await page.getByTestId('app-note-save').click();
  await page.goto('./#/app-notes');
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByTestId('notes-file').click()]);
  expect(file.suggestedFilename()).toMatch(new RegExp(`^07A_MY_NOTES_ON_THE_APP__v${version}__\\d{4}-\\d\\d-\\d\\d\\.md$`));
  const text = readFileSync((await file.path())!, 'utf8');
  expect(text).toContain(`Project: ${app.slug} | Step: 07A | App version: ${version}`);
  expect(text).toContain(`| ${ex.title} | ${T.appNotes.r2} | A better title |`);
  expect(text).toContain('I miss a walk outside.');
});

test('done 16: backup on the phone, load on the computer: old insults, ways, My own words and covered words are the same', async ({ page, browser }) => {
  await page.goto('./#/old-insults/i1');
  await page.getByTestId('start-way').click();
  await page.getByTestId('way-listen').click();
  await page.goto('./#/settings');
  await page.getByTestId('cover-another').click();
  await page.getByTestId('cover-word').fill('cepec');
  await page.getByTestId('cover-word').press('Enter');
  await start(page, 'one-calm-sentence', '?form=find');
  await page.getByTestId('field-situation').fill('On the stairs');
  await next(page);
  await page.getByTestId('field-closes').fill('I see that differently.');
  await until(page, 'choose');
  await page.getByTestId('option-0').click();
  await page.getByTestId('keep').click();
  await toTheEnd(page, 'calm');
  await page.goto('./#/settings');
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByTestId('backup').click()]);
  expect(file.suggestedFilename()).toMatch(new RegExp(`^${app.slug}-backup_\\d{4}-\\d\\d-\\d\\d\\.json$`));
  const [table] = await Promise.all([page.waitForEvent('download'), page.getByTestId('table').click()]);
  expect(table.suggestedFilename()).toMatch(new RegExp(`^${app.slug}-data_\\d{4}-\\d\\d-\\d\\d\\.csv$`));
  expect(readFileSync((await table.path())!, 'utf8')).toContain('I see that differently.');
  const phoneData = await saved(page);
  // The computer: another browser, nothing in it yet but the first time.
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const c = await ctx.newPage();
  await seed(c, { schemaVersion: 1, entries: [], settings: { firstStep: 6 } });
  await c.goto('http://localhost:4173/#/settings');
  await c.getByTestId('load').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  await expect(c.getByTestId('load-message')).toHaveText(fill(T.load.notBackup, { app: app.name }));
  await c.getByTestId('load').setInputFiles((await file.path())!);
  await c.getByTestId('load-add').click();
  const computer = await saved(c);
  for (const k of ['insults', 'kept', 'covered', 'entries'] as const) expect(computer[k], k).toEqual(phoneData[k]);
  expect(computer.insults[0]).toMatchObject({ state: 'next', way: 'listen' });
  await ctx.close();
});

test('open in two windows: what you write in one shows in the other', async ({ context }) => {
  const a = await context.newPage(), b = await context.newPage();
  await seed(a); await seed(b);
  const address = './#/exercise/find-the-sentence?tab=notes';
  await a.goto(address); await b.goto(address);
  await a.getByTestId('exercise-note-change').click();
  await a.getByTestId('exercise-note').fill('From the first window');
  await expect(b.getByTestId('exercise-note-text')).toHaveText('From the first window', { timeout: 4000 });
  await expect(b.getByTestId('other-window')).toBeVisible();
});

test('if the browser does not save, every page says so', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 } });
  await ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } }); });
  const p = await ctx.newPage();
  await p.goto('http://localhost:4173/#/');
  await expect(p.getByTestId('not-saving')).toBeVisible();
  await p.goto('http://localhost:4173/#/entries');
  await expect(p.getByTestId('not-saving')).toBeVisible();
  await ctx.close();
});

test('data that cannot be read is kept until you decide; one bad entry does not lock you out', async ({ page }) => {
  await page.goto('./#/');
  await page.evaluate((k) => localStorage.setItem(k, '{not json'), KEY);
  await page.reload();
  await expect(page.locator('main')).toHaveAttribute('data-page', 'recover');
  await page.waitForTimeout(700);
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBe('{not json');
  await page.evaluate((k) => localStorage.setItem(k, '{"schemaVersion":1,"entries":[{"broken":1}],"settings":{"firstStep":6}}'), KEY);
  await page.reload();
  await expect(page.getByTestId('left-out')).toBeVisible();
  await expect(page.locator('main')).toHaveAttribute('data-page', 'today');
});

test('works without internet after the first visit', async ({ page, context }) => {
  await page.goto('./#/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await page.waitForTimeout(500);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('main')).toHaveAttribute('data-page', 'today');
  await page.goto('./#/settings');
  await page.getByTestId('look-version').click();
  await expect(page.getByTestId('look-result')).toHaveText(T.settings.cannotLook);
  expect(await page.evaluate(() => document.fonts.check('16px "Atkinson Hyperlegible Next Variable"'))).toBe(true);
  await context.setOffline(false);
});

test('nothing sticks out sideways: small phone, tablet, computer, and very large text', async ({ page }) => {
  test.setTimeout(180_000);
  for (const [w, h, size] of [[320, 640, ''], [320, 640, '200%'], [390, 780, '200%'], [820, 1180, ''], [820, 1180, '200%'], [1366, 850, ''], [1366, 850, '200%']] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('./#/');
    await page.reload();
    if (size) await page.addStyleTag({ content: `html{font-size:${size} !important}` });
    for (const r of PAGES) {
      await page.goto('./' + r);
      await page.waitForTimeout(60);
      await noSideways(page, `${w} px ${size} ${r}`);
    }
  }
});

test('readable for everyone: no WCAG A or AA problem on any page or screen, in day and night colours', async ({ browser }) => {
  test.setTimeout(400_000);
  for (const colorScheme of ['light', 'dark'] as const) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, colorScheme });
    const p = await ctx.newPage();
    await seed(p);
    const look = async (what: string) => {
      // The window becomes as tall as the page. Otherwise the menu at the bottom covers a part of it, and a button there counts as too small.
      await p.setViewportSize({ width: 390, height: 780 });
      await p.setViewportSize({ width: 390, height: Math.max(780, await p.evaluate(() => document.documentElement.scrollHeight)) });
      const r = await new AxeBuilder({ page: p as never }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`), `${colorScheme} ${what}`).toEqual([]);
    };
    for (const r of PAGES) { await p.goto('http://localhost:4173/' + r); await p.waitForTimeout(120); await look(r); }
    await p.goto('http://localhost:4173/#/questions'); await look('today\'s questions');
    // one screen of every kind
    const seen = new Set<string>();
    for (const e of EXERCISES) {
      if (allSteps(e).every((s) => seen.has(s.do)) && seen.has('about') && seen.has('before') && seen.has('after')) continue;
      await p.goto(`http://localhost:4173/#/exercise/${e.id}`);
      await p.getByTestId('start').click();
      for (let i = 0; i < 60 && (await p.locator('main').getAttribute('data-page')) !== 'done'; i++) {
        const k = (await p.getByTestId('play-body').getAttribute('data-kind')) ?? '';
        if (await p.getByTestId('about-word').isVisible() && !(await p.getByTestId('about-word').inputValue())) await p.getByTestId('about-word').fill('cepec');
        if (!seen.has(k)) { seen.add(k); await p.waitForTimeout(80); await look(`${e.id}, ${k}`); await p.setViewportSize({ width: 390, height: 780 }); }
        await p.getByTestId('next').click();
      }
    }
    await ctx.close();
  }
});

// ---- Repairs in version 1.1

test('1.1: the two questions after seven days end when answered; they do not come back, and the insult is on the list', async ({ browser }) => {
  const resting = { ...INSULT, state: 'resting', restFrom: '2026-12-13', checkDue: '2026-12-20', firstWayDone: '2026-12-13' };
  const { ctx, p } = await phone(browser, { ...SEED, insults: [resting] });
  await p.clock.setFixedTime(new Date('2026-12-20T10:00:00'));
  await p.goto('http://localhost:4173/#/');
  await p.getByTestId('check-answer').click();
  await expect(p.getByTestId('check-not-now')).toBeVisible();
  await p.getByTestId('hurt-2').click(); await p.getByTestId('belief-3').click();
  await p.getByTestId('check-save').click();
  await expect(p.getByTestId('check-done')).toBeVisible();
  await p.goto('http://localhost:4173/#/');
  await expect(p.getByTestId('check')).toBeHidden();
  const s = await saved(p);
  expect([s.insults[0].state, s.insults[0].checkDue, s.insults[0].checks.length]).toEqual(['list', null, 1]);
  await ctx.close();
});

test('1.1: a covered word in a note stays under a grey bar; "Change the note" opens the field', async ({ page }) => {
  await page.goto('./#/settings');
  await page.getByTestId('cover-another').click();
  await page.getByTestId('cover-word').fill('čaj');
  await page.getByRole('button', { name: T.settings.saveWord, exact: true }).click();
  await page.goto('./#/entries');
  await page.getByTestId('note-new').click();
  await page.getByTestId('new-note').fill('She said čaj again.');
  await page.getByTestId('note-save').click();
  await page.getByTestId('entry-row').first().click();
  await expect(page.locator('main')).not.toContainText('čaj');
  await expect(page.getByTestId('entry-note-text').getByTestId('cover-bar')).toHaveCount(1);
  await page.getByTestId('entry-note-change').click();
  await expect(page.getByTestId('entry-note')).toHaveValue('She said čaj again.');
  await page.getByTestId('entry-note').fill('She said čaj again. I stayed calm.');
  await page.getByTestId('entry-note-done').click();
  await expect(page.getByTestId('entry-note-text')).toContainText('I stayed calm.');
  await expect(page.locator('main')).not.toContainText('čaj');
});

test('1.1: a new note and the good thing of the day are still there after the app closes before saving', async ({ page }) => {
  await page.goto('./#/entries');
  await page.getByTestId('note-new').click();
  await page.getByTestId('new-note').fill('Half a thought');
  await page.waitForTimeout(700);
  await page.reload();
  await expect(page.getByTestId('new-note')).toHaveValue('Half a thought');
  await page.getByTestId('note-cancel').click();
  await expect(page.getByTestId('new-note')).toBeHidden();
  await page.clock.setFixedTime(new Date('2026-12-20T19:00:00'));
  await page.goto('./#/questions');
  await page.getByTestId('daily-words-4').click();
  await page.getByTestId('how-long-0').click();
  await page.getByTestId('signs-next').click();
  await page.getByTestId('good-open').click();
  await page.getByTestId('good-line').fill('I said hello first.');
  await page.waitForTimeout(700);
  await page.reload();
  await expect(page.getByTestId('good-line')).toHaveValue('I said hello first.');
  await page.getByTestId('good-next').click();
  expect((await saved(page)).days[0]).toMatchObject({ done: true });
});

test('1.1: two windows: what you type is not lost when the other window saves at the same moment', async ({ context }) => {
  const a = await context.newPage(), b = await context.newPage();
  await seed(a); await seed(b);
  await a.goto('./#/exercise/change-how-the-word-looks'); await a.getByTestId('start').click();
  await a.getByTestId('about-word').fill('initial');
  await a.waitForTimeout(800);
  await b.goto('./#/settings');
  await b.getByTestId('theme-dark').click();           // the other window saves half a second later
  await a.getByTestId('about-word').fill('edited');     // typed while that save is waiting
  await a.waitForTimeout(1500);
  await expect(a.getByTestId('about-word')).toHaveValue('edited');
  const s = await saved(a);
  expect([s.open.about.word, s.settings.theme]).toEqual(['edited', 'dark']);
});

test('1.1: "Delete everything" empties the other window too, and deletes the notes for the next version', async ({ context }) => {
  const a = await context.newPage(), b = await context.newPage();
  await seed(a); await seed(b);
  await a.goto('./#/entries');
  await a.getByTestId('note-new').click(); await a.getByTestId('new-note').fill('Keep me?'); await a.getByTestId('note-save').click();
  await a.evaluate((k) => localStorage.setItem(k, JSON.stringify([{ id: 'n1', page: 'Today', comment: 'an idea' }])), `${app.slug}/app-notes`);
  await b.goto('./#/entries');
  await expect(b.getByTestId('entry-row')).toHaveCount(1, { timeout: 4000 });
  await a.goto('./#/settings');
  await a.getByTestId('delete').click(); await a.getByTestId('delete-yes').click();
  await expect(a.getByTestId('deleted')).toBeVisible();
  await expect(b.getByTestId('entry-row')).toHaveCount(0, { timeout: 4000 });
  await b.getByTestId('note-new').click(); await b.getByTestId('new-note').fill('After');   // a save in the other window
  await b.waitForTimeout(800);
  const s = await saved(a);
  expect([s.entries.length, await a.evaluate((k) => localStorage.getItem(k), `${app.slug}/app-notes`)]).toEqual([0, null]);
});

test('1.1: if a note for the next version cannot be saved, the warning stays after other things are saved', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 } });
  await ctx.addInitScript((k) => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, v: string) { if (key === k) throw new DOMException('full', 'QuotaExceededError'); return set.call(this, key, v); };
  }, `${app.slug}/app-notes`);
  const p = await ctx.newPage();
  await seed(p);
  await p.goto('http://localhost:4173/#/settings');
  await p.getByTestId('note-button-on').click();
  await p.getByTestId('note-button').click();
  await p.getByTestId('note-idea').click();
  await p.getByTestId('note-comment').fill('An idea');
  await p.getByTestId('app-note-save').click();
  await expect(p.getByTestId('not-saving')).toBeVisible();
  await p.getByTestId('theme-dark').click();
  await p.waitForTimeout(800);
  await expect(p.getByTestId('not-saving')).toBeVisible();
  await ctx.close();
});

test('1.1: Today changes by itself at the evening time, without loading the page again', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-20T17:59:30') });
  await page.goto('./#/');
  await expect(page.getByTestId('questions')).toBeHidden();
  await page.clock.runFor(90_000);
  await expect(page.getByTestId('questions')).toBeVisible();
});

test('1.1: the month suggestion can be skipped; the menu stays in one row with larger text on a small phone', async ({ browser }) => {
  const done = { ...INSULT, state: 'done', firstWayDone: '2026-11-01' };
  const { ctx, p } = await phone(browser, { ...SEED, insults: [done], settings: { firstStep: 6, nameAsked: true, textSize: 'larger' } });
  await p.setViewportSize({ width: 320, height: 640 });
  await p.clock.setFixedTime(new Date('2026-12-20T10:00:00'));
  await p.goto('http://localhost:4173/#/');
  await expect(p.getByTestId('month')).toBeVisible();
  const items = await p.locator('.menu li:visible').evaluateAll((li) => li.map((x) => Math.round(x.getBoundingClientRect().top)));
  expect(new Set(items).size, 'one row').toBe(1);
  await noSideways(p, '320 px, larger text');
  await p.getByTestId('month-skip').click();
  await expect(p.getByTestId('month')).toBeHidden();
  await ctx.close();
});

test('1.1: My changes shows the switch between the two questions also when only one has numbers', async ({ browser }) => {
  const e = { id: 'e1', exerciseId: 'truer-sentence', title: 'A truer sentence about me', startedAt: T0, at: T0, finished: true, before: { belief: 7 }, after: { belief: 3 }, answers: [], note: '', tags: [], version: '1.0', updatedAt: T0 };
  const { ctx, p } = await phone(browser, { ...SEED, entries: [e] });
  await p.goto('http://localhost:4173/#/changes');
  await expect(p.getByTestId('pair-truer-sentence')).toBeVisible();
  await p.getByTestId('which-hurt').click();
  await expect(p.getByTestId('pair-truer-sentence')).toBeHidden();
  await p.getByTestId('which-belief').click();
  await expect(p.getByTestId('pair-truer-sentence')).toBeVisible();
  await ctx.close();
});

test('1.1: choosing a covered word in "What is this about?" keeps the keyboard in its place', async ({ page }) => {
  await page.goto('./#/settings');
  await page.getByTestId('cover-another').click();
  await page.getByTestId('cover-word').fill('cepec');
  await page.getByRole('button', { name: T.settings.saveWord, exact: true }).click();
  await start(page, 'change-how-the-word-looks');
  const bar = page.getByTestId('play-body').getByTestId('cover-bar');
  await bar.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('play-body').locator('button.mine-chip')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('about-word')).toHaveValue('cepec');
});

// ---- Repairs in version 1.2. The typing goes letter by letter, because many of these mistakes happened after the first letter.

const NIGHT = new Date('2026-12-20T20:00:00');
/** Types like a person does: into the field, one letter after the other. */
const type = async (page: Page, id: string, text: string) => { await page.getByTestId(id).click(); await page.keyboard.type(text, { delay: 10 }); };
const entryOf = (id: string, exerciseId: string | null, more: Record<string, unknown> = {}) => ({ id, exerciseId, title: exerciseId ? exerciseById(exerciseId)!.title : 'Note', startedAt: T0, at: T0, finished: true, before: {}, after: {}, answers: [], note: '', tags: [], version: '1.1', updatedAt: T0, ...more });
const covered = (word: string) => ({ key: word.toLowerCase(), word, at: T0, updatedAt: T0, off: false });
/** A phone with this data, at 20:00. */
const withData = async (browser: Browser, data: Record<string, unknown>, hash = '#/', opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block', ...opts });
  const p = await ctx.newPage();
  await seed(p, { ...SEED, ...data });
  await p.clock.setFixedTime(NIGHT);
  await p.goto(`http://localhost:4173/${hash}`);
  return { ctx, p };
};
const upTo = async (page: Page, id: string) => { for (let i = 0; i < 20 && !(await page.getByTestId(id).isVisible()); i++) await next(page); await expect(page.getByTestId(id)).toBeVisible(); };

test('1.2: the word in a way: the screen stays until "Next", the circle has the whole word, and the next exercise knows it', async ({ browser }) => {
  const { ctx, p } = await withData(browser, { insults: [{ ...INSULT, sentence: '' }] }, '#/ways/i1');
  await p.getByTestId('way-word').click();
  await p.getByTestId('start').click();
  await type(p, 'about-word', 'loser');
  await expect(p.getByTestId('about-word')).toHaveValue('loser');
  await expect(p.getByTestId('about-word')).toBeFocused();
  await until(p, 'beat');
  await next(p);
  await expect(p.getByTestId('beat-word')).toHaveText('loser');
  await toTheEnd(p, 'just-a-sound');
  await p.getByTestId('done-today').click();
  await p.getByTestId('next-step').click();
  await p.getByTestId('start').click();
  await expect(p.getByTestId('about-line')).toContainText('loser');
  await until(p, 'word');
  await expect(p.locator('.big-word')).toHaveText('loser');
  await ctx.close();
});

test('1.2: "A word appears": the list of words stays open after the first word; "Next" also keeps a word without "Add"', async ({ page }) => {
  await start(page, 'word-appears');
  await type(page, 'ladder-word', 'loser');
  await page.getByTestId('ladder-add').click();
  await expect(page.getByTestId('ladder-word')).toBeVisible();
  await type(page, 'ladder-word', 'lazy');
  await next(page);
  await page.getByTestId('back').click();
  await expect(page.getByTestId('ladder-word')).toHaveValue('');
  expect((await saved(page)).ladder.map((l: { word: string }) => l.word)).toEqual(['loser', 'lazy']);
});

test('1.2: the cursor stays in the field when the first letter brings one more screen', async ({ page }) => {
  await start(page, 'what-else-could-it-mean');
  await upTo(page, 'field-saw');
  await type(page, 'field-saw', 'She stopped talking.');
  await next(page);
  await type(page, 'field-first-meaning', 'They laughed at me');
  await expect(page.getByTestId('field-first-meaning')).toHaveValue('They laughed at me');
});

test('1.2: "Next" keeps what stands in a small form: an old insult, an answer of your own, a line in a conversation', async ({ page }) => {
  await start(page, 'my-old-insults');
  await next(page);
  await type(page, 'insult-name', 'Teacher');
  await next(page);
  await page.getByTestId('back').click();
  await expect(page.getByTestId('play-body')).toContainText('Teacher');
  await start(page, 'what-i-noticed');
  await until(page, 'pick');
  await type(page, 'pick-own', 'Stupid feeling');
  await next(page);
  await page.getByTestId('back').click();
  await expect(page.locator('.chip[aria-pressed=true]')).toHaveText('Stupid feeling');
  await start(page, 'question-my-critic');
  await until(page, 'talk');
  await type(page, 'talk-text', 'You always say the same.');
  await page.waitForTimeout(700);
  await page.reload();
  await expect(page.getByTestId('talk-text')).toHaveValue('You always say the same.');
  await page.getByTestId('talk-send').click();
  await type(page, 'talk-text', 'A half line');
  await expect(page.getByRole('button', { name: T.steps.talkBack })).toBeHidden(); // it would write over what you type now
  const s = await saved(page);
  expect(s.insults.map((i: { name: string }) => i.name)).toEqual(['Neighbour, 2024', 'Teacher']);
});

test('1.2: the minute closes nothing; three unfinished exercises on Today; "Carry on" also in My entries, at the same screen', async ({ page }) => {
  await page.goto('./#/');
  for (const [id, field, words] of [['why-did-they-say-it', 'field-listening', 'Two others.'], ['one-small-thing', 'field-avoid', 'I do not say hello.'], ['how-did-it-happen', 'field-words', 'Silly.'], ['what-else-could-it-mean', 'field-saw', 'She stopped talking.']] as const) {
    await start(page, id);
    await upTo(page, field);
    await type(page, field, words);
  }
  await page.goto('./#/');
  await page.getByTestId('minute').click();
  await next(page); await next(page);
  await page.getByTestId('done-today').click();
  await expect(page.locator('.middle')).toHaveCount(3);
  await expect(page.getByTestId('open-go')).toContainText(exerciseById('what-else-could-it-mean')!.title);
  await page.getByTestId('waiting-0-end').click();
  await expect(page.getByTestId('open')).not.toContainText(exerciseById('how-did-it-happen')!.title);
  await page.getByTestId('waiting-0-go').click();
  await expect(page.getByTestId('field-avoid')).toHaveValue('I do not say hello.');
  await page.goto('./#/entries');
  await page.getByTestId('entry-row').filter({ hasText: exerciseById('how-did-it-happen')!.title }).click();
  await page.getByTestId('entry-carry-on').click();
  await expect(page.getByTestId('field-words')).toHaveValue('Silly.');
  await toTheEnd(page, 'how-did-it-happen');
  const s = await saved(page);
  expect(s.entries.filter((e: { exerciseId: string }) => e.exerciseId === 'how-did-it-happen').map((e: { finished: boolean }) => e.finished)).toEqual([true]);
});

test('1.2: the minute never asks for your name, and the "Back" button of the phone does not start it again', async ({ browser }) => {
  const { ctx, p } = await withData(browser, { settings: { firstStep: 6, nameAsked: false } });
  await p.getByTestId('minute').waitFor();
  await p.goto('http://localhost:4173/#/entries');
  await p.goto('http://localhost:4173/#/minute');
  await expect(p.getByTestId('play-body')).toHaveAttribute('data-kind', 'timer');
  await next(p); await next(p);
  await p.getByTestId('done-today').click();
  await p.getByTestId('minute').waitFor();
  await p.goBack(); await p.waitForTimeout(300);
  await p.goBack(); await p.waitForTimeout(300);
  const s = await saved(p);
  expect([s.open, s.entries.map((e: { exerciseId: string }) => e.exerciseId)], 'one minute, not two').toEqual([null, ['one-minute-after']]);
  await ctx.close();
});

test("1.2: today's questions: \"Back\" corrects a wrong tap, the answers can be changed until the day is over, and a new day begins with its first question", async ({ page }) => {
  await page.clock.setFixedTime(NIGHT);
  await page.goto('./#/questions');
  await page.getByTestId('daily-words-9').click();
  await page.getByTestId('questions-before').click();
  await page.getByTestId('daily-words-2').click();
  await page.getByTestId('how-long-1').click();
  await page.getByTestId('sign-2').click();
  await page.getByTestId('questions-before').click();
  await expect(page.getByTestId('how-long-1')).toHaveAttribute('aria-checked', 'true');
  await page.getByTestId('questions-next').click();
  await expect(page.getByTestId('sign-2')).toHaveAttribute('aria-pressed', 'true');
  await page.getByTestId('signs-next').click();
  await page.getByTestId('good-next').click();
  await page.getByTestId('questions-back').click();
  await page.getByTestId('questions-change').click();
  await page.getByTestId('daily-words-3').click();
  await page.getByTestId('questions-leave').click();
  let s = await saved(page);
  expect([s.days.length, s.days[0].done, s.days[0].values['daily-words'], s.days[0].answers.length]).toEqual([1, true, 3, 2]);
  // Left open at the second question; the next evening the first one is there, and yesterday stays as it was.
  await page.goto('./#/questions?change=1');
  await page.getByTestId('questions-next').click();
  await page.clock.setFixedTime(new Date('2026-12-21T20:00:00'));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.getByTestId('daily-words-0')).toBeVisible();
  await expect(page.locator('main [aria-checked=true]')).toHaveCount(0);
  await page.getByTestId('daily-words-7').click();
  s = await saved(page);
  expect(s.days.map((d: { date: string; values: Record<string, number> }) => [d.date, d.values['daily-words']])).toEqual([['2026-12-20', 3], ['2026-12-21', 7]]);
});

test('1.2: the arrow keys only move; Enter chooses and goes on', async ({ page }) => {
  await page.goto('./#/questions');
  await page.getByTestId('daily-words-0').focus();
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('daily-words-2')).toBeFocused();
  expect((await saved(page)).days ?? []).toEqual([]);
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('how-long-0')).toBeVisible();
  expect((await saved(page)).days[0].values).toEqual({ 'daily-words': 2 });
  // Inside an exercise the arrow keys choose, but they never end it.
  await start(page, 'felt-before-small');
  await until(page, 'choose');
  await page.getByTestId('option-0').focus();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('main')).toHaveAttribute('data-page', 'play');
});

test('1.2: the two questions: "Next" without a number is the same as skipping, and earlier numbers stay', async ({ browser }) => {
  const i = { ...INSULT, checks: [{ id: 'c1', at: '2026-12-10T20:00:00+01:00', days: 7, hurt: 2, belief: 1 }] };
  const { ctx, p } = await withData(browser, { insults: [i] }, '#/check/i1');
  await p.getByTestId('check-save').click();
  await expect(p.getByTestId('check-done')).toBeVisible();
  expect((await saved(p)).insults[0].checks).toHaveLength(1);
  await ctx.close();
});

test('1.2: coming back to the app does not say "another window" when there is only this one', async ({ page }) => {
  await start(page, 'truer-sentence', '?form=all');
  await upTo(page, 'field-new-sentence');
  await type(page, 'field-new-sentence', 'I was new.');
  await page.getByTestId('keep').click();
  await page.waitForTimeout(900);
  for (const v of ['hidden', 'visible']) await page.evaluate((x) => { Object.defineProperty(document, 'visibilityState', { value: x, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v);
  await page.waitForTimeout(400);
  await expect(page.getByTestId('other-window')).toBeHidden();
});

const FAKE_VOICE = () => {
  const log: string[] = [];
  Object.assign(window, { voiceLog: log });
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [{ lang: 'en-GB', name: 'x' }], speak: () => log.push('speak'), cancel: () => log.push('cancel'), addEventListener() {}, removeEventListener() {} } });
  Object.assign(window, { SpeechSynthesisUtterance: class { text: string; constructor(t: string) { this.text = t; } } });
};
test('1.2: the voice stops when you leave the exercise, and the app says that it reads aloud only when it does', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 } });
  await ctx.addInitScript(FAKE_VOICE);
  const p = await ctx.newPage();
  await seed(p);
  await p.goto('http://localhost:4173/#/exercise/see-it-again?form=scene&insult=i1');
  await p.getByTestId('start').click();
  await until(p, 'timer');
  await p.getByTestId('timer-start').click();
  await p.getByTestId('stop').click();
  await p.getByTestId('stop-for-now').click();
  await expect(p.locator('main')).toHaveAttribute('data-page', 'today');
  const log = await p.evaluate(() => (window as unknown as { voiceLog: string[] }).voiceLog);
  expect(log).toContain('speak');
  expect(log.at(-1)).toBe('cancel');
  const says = async (q: Page) => { await start(q, 'help-the-younger-me', '?insult=i1'); await until(q, 'read'); return q.getByTestId('play-body').innerText(); };
  const line = allSteps(exerciseById('help-the-younger-me')!).flatMap((s) => (s.do === 'read' && s.aloud ? [s.aloud] : []))[0];
  expect(await says(p)).toContain(line);
  const quiet = await browser.newContext({ viewport: { width: 390, height: 780 } });
  const q = await quiet.newPage();
  await q.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [], speak() {}, cancel() {}, addEventListener() {}, removeEventListener() {} } }));
  await seed(q);
  await q.goto('http://localhost:4173/');
  expect(await says(q)).not.toContain(line);
  await ctx.close(); await quiet.close();
});

test('1.2: covered words stay under a grey bar: in earlier answers, on the page of an old insult, and in the sentence it left behind', async ({ browser }) => {
  const entries = [
    entryOf('e1', 'why-did-it-stay', { answers: [{ step: 'reasons', ask: 'x', value: ['I was called a loser at school'] }], about: { insult: 'i1' } }),
    entryOf('e2', 'kind-letter', { form: 'long', answers: [{ step: 'free', ask: "What feels 'loser'?", value: 'You are not a loser.' }] }),
  ];
  const { ctx, p } = await withData(browser, { covered: [covered('loser')], insults: [{ ...INSULT, sentence: 'I am a loser.', truer: 'Nobody is only a loser.' }], entries }, '#/old-insults/i1');
  const none = async (where: string) => { await expect(p.locator('main'), where).not.toContainText('loser'); await expect(p.getByTestId('cover-bar').first(), where).toBeVisible(); };
  await p.getByTestId('edit-insult').waitFor(); await none('the page of the insult');
  await p.goto('http://localhost:4173/#/next-insult'); await p.getByTestId('next-start').waitFor(); await none('the next old insult');
  await p.goto('http://localhost:4173/#/entry/e2'); await p.getByTestId('entry-note-change').waitFor(); await none('an entry, with its question');
  await start(p, 'why-did-it-stay', '?insult=i1'); await until(p, 'earlier'); await none('earlier answers');
  await start(p, 'kind-letter', '?form=answer'); await until(p, 'earlier'); await none('the letter');
  await start(p, 'one-month-later', '?insult=i1&for=month'); await until(p, 'rate'); await none('the sentence it left behind');
  await ctx.close();
});

test('1.2: "Silly cow!" covers "silly cow" too, and Settings says when a text cannot be covered', async ({ page }) => {
  await start(page, 'how-did-it-happen');
  await upTo(page, 'field-words');
  await type(page, 'field-words', 'Silly cow!');
  await toTheEnd(page, 'how-did-it-happen');
  await page.goto('./#/entries');
  await page.getByTestId('note-new').click();
  await type(page, 'new-note', 'She said silly cow again.');
  await page.getByTestId('note-save').click();
  await expect(page.locator('main')).not.toContainText('silly cow');
  await page.goto('./#/settings');
  await page.getByTestId('cover-another').click();
  await type(page, 'cover-word', 'you are such a big loser');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cannot-cover')).toHaveText(T.settings.cannotCover);
  await expect(page.getByTestId('cover-word')).toHaveValue('you are such a big loser');
  await expect(page.getByTestId('covered-word')).toHaveCount(1);
});

test('1.2: a long word fits on the screen, in one piece; the circle beats once a second', async ({ browser }) => {
  for (const [word, width] of [['incompetent', 390], ['good for nothing', 390], ['incomprehensibles', 320]] as const) {
    const ctx = await browser.newContext({ viewport: { width, height: 780 } });
    const p = await ctx.newPage();
    await seed(p, { ...SEED, settings: { ...SEED.settings, textSize: width === 320 ? 'larger' : 'normal' } });
    await p.goto('http://localhost:4173/');
    await start(p, 'change-how-the-word-looks');
    await p.getByTestId('about-word').fill(word);
    await until(p, 'word');
    const fits = await p.evaluate(() => { const b = document.querySelector('.big-word-box')!.getBoundingClientRect(), w = document.querySelector('.big-word')!.getBoundingClientRect(); return w.left >= b.left - 1 && w.right <= b.right + 1; });
    expect(fits, `${word}, ${width} px`).toBe(true);
    await start(p, 'just-a-sound');
    await p.getByTestId('about-word').fill(word);
    await until(p, 'beat');
    await next(p);
    await noSideways(p, `${word}, ${width} px, circle`);
    await p.getByTestId('timer-start').click();
    const beat = await p.locator('.circle-fill.beat').evaluate((e) => { const c = getComputedStyle(e); return [c.animationName, c.animationDuration]; });
    expect(beat).toEqual(['beat', '1s']);
    await ctx.close();
  }
});

test('1.2: "I did it" goes straight on, without an empty screen that asks the same again', async ({ page }) => {
  for (const [id, q] of [['one-small-thing', ''], ['how-many-noticed', '?form=guess']]) {
    await start(page, id, q);
    await until(page, 'outside');
    const before = await page.getByTestId('play-body').getAttribute('aria-label');
    await page.getByTestId('outside-did').click();
    expect(await kind(page), id).not.toBe('outside');
    expect(await page.getByTestId('play-body').getAttribute('aria-label'), id).not.toBe(before);
  }
});

test('1.2: "Put it on my list" says so once and shows no second form; "One calm sentence" does not repeat its lines', async ({ page }) => {
  await start(page, 'old-insult-comes-to-mind');
  for (let i = 0; i < 12 && !(await page.getByRole('radio', { name: /Put it on my list/ }).isVisible()); i++) await next(page);
  await page.getByRole('radio', { name: /Put it on my list/ }).click();
  await type(page, 'insult-name', 'School');
  await page.getByTestId('insult-save').click();
  await expect(page.getByTestId('play-body')).toContainText(T.insultForm.onList);
  await expect(page.getByTestId('insult-form')).toBeHidden();
  await start(page, 'one-calm-sentence', '?form=find');
  await type(page, 'field-situation', 'On the stairs');
  for (let i = 0; i < 4; i++) await next(page);
  const lines = (await page.getByTestId('play-body').innerText()).split('\n').filter((l) => l.includes('On the stairs'));
  expect(lines.length).toBeLessThanOrEqual(1);
});

test('1.2: the search finds what an exercise was about, and shows it', async ({ browser }) => {
  const entries = [...[1, 2, 3, 4].map((n) => entryOf('n' + n, null, { note: 'note ' + n })), entryOf('e', 'change-how-the-word-looks', { about: { word: 'čaj' } }), entryOf('f', 'how-did-it-happen', { about: { name: 'Stairs, this morning' } }), entryOf('g', 'friend-defends-me', { about: { insult: 'i1' } })];
  const { ctx, p } = await withData(browser, { entries, covered: [covered('čaj')] }, '#/entries');
  await p.getByTestId('search').fill('stairs');
  await expect(p.getByTestId('entry-row')).toHaveCount(1);
  await expect(p.getByTestId('entry-row')).toContainText('Stairs, this morning');
  await p.getByTestId('search').fill('neighbour');
  await expect(p.getByTestId('entry-row')).toContainText('Neighbour, 2024');
  await p.getByTestId('search').fill('čaj');
  await expect(p.getByTestId('entry-row')).toHaveCount(1);
  await expect(p.getByTestId('entry-row')).not.toContainText('čaj'); // found, and still covered
  await ctx.close();
});

test('1.2: when all old insults are done, a way still shows them, and "Add an old insult" opens the form', async ({ browser }) => {
  const { ctx, p } = await withData(browser, { insults: [{ ...INSULT, state: 'done' }] }, '#/next-insult?way=truer');
  await expect(p.getByTestId('pick-insult')).toHaveCount(1);
  await p.getByTestId('add-insult-here').click();
  await expect(p.getByTestId('insult-name')).toBeVisible();
  await ctx.close();
});

test('1.2: "Ten minutes tonight" without a time: the button is on Today, and both ways to go on are there', async ({ page }) => {
  await page.clock.setFixedTime(NIGHT);
  await start(page, 'ten-minutes-tonight', '?form=time');
  await toTheEnd(page, 'ten-minutes-tonight');
  await page.getByTestId('done-today').click();
  await expect(page.getByTestId('tonight')).toContainText(T.today.tonightNoTime);
  await page.getByTestId('tonight-tap').click();
  await expect(page.getByTestId('tonight')).toContainText(T.today.tonightTappedNoTime);
  await page.getByTestId('tonight-back').click();
  await page.getByTestId('tonight-start').click();
  await expect(page.getByTestId('play-body')).toBeVisible();
});

test('1.2: My changes says at each part which days it shows; a skipped number is a dash in the history of an old insult', async ({ browser }) => {
  const e = entryOf('e1', 'friend-defends-me', { before: { hurt: null, belief: 7 }, after: { hurt: 4, belief: null }, about: { insult: 'i1' } });
  const day = { date: '2026-12-20', values: { 'daily-words': 5 }, answers: [{ step: 'how-long', ask: 'x', value: 'A few minutes' }], done: true, later: false, updatedAt: T0 };
  const { ctx, p } = await withData(browser, { entries: [e], days: [day] }, '#/changes');
  await expect(p.getByTestId('which-days')).toHaveText([T.changes.p14, T.changes.p30, T.changes.allDays, T.changes.allDays]);
  await expect(p.locator('section:has(#how-long-h)').getByTestId('period-14')).toBeVisible();
  await p.goto('http://localhost:4173/#/old-insults/i1');
  await expect(p.locator('table.plain tbody')).toContainText('– · 7');
  await expect(p.locator('table.plain tbody')).toContainText('4 · –');
  await ctx.close();
});

test('1.2: your own words are marked as yours, so the browser does not translate them', async ({ browser }) => {
  const { ctx, p } = await withData(browser, { entries: [entryOf('e', 'one-calm-sentence', { form: 'find', answers: [{ step: 'situation', ask: 'x', value: 'Auf der Treppe' }, { step: 'mine', ask: 'x', value: 'Das sehe ich anders.' }] })] }, '#/old-insults/i1');
  const mine = (words: string) => p.getByText(words, { exact: false }).last().evaluate((el) => { for (let x: Element | null = el; x; x = x.parentElement) if (x.getAttribute('translate') === 'no') return true; return false; });
  await p.getByTestId('edit-insult').waitFor();
  expect(await mine('Neighbour, 2024')).toBe(true);
  await start(p, 'one-calm-sentence', '?form=practise');
  expect(await mine('Das sehe ich anders.')).toBe(true);
  await start(p, 'one-month-later', '?insult=i1&for=month'); await until(p, 'rate');
  expect(await mine('People talk about me.')).toBe(true);
  await ctx.close();
});

test('1.2: a normal evening on Today fits on one screen of a phone, and the short exercises are one tap away', async ({ browser }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    const { ctx, p } = await withData(browser, {}, '#/', { colorScheme });
    await expect(p.getByTestId('questions')).toBeVisible();
    await expect(p.getByTestId('next-step')).toBeVisible();
    await expect(p.getByTestId('practice')).toBeVisible();
    const r = await p.evaluate(() => ({ page: document.documentElement.scrollHeight, screen: innerHeight, end: document.querySelector('[data-testid=else]')!.getBoundingClientRect().bottom, menu: [...document.querySelectorAll('nav')].map((n) => n.getBoundingClientRect().top).find((t) => t > 300)! }));
    expect(r.page).toBe(r.screen);
    expect(r.end).toBeLessThanOrEqual(r.menu);
    await p.getByTestId('short').locator('summary').click();
    await expect(p.getByTestId('short-talk-by-name')).toBeVisible();
    await ctx.close();
  }
});

test('1.2: "Replace everything with it" first saves what is here as a file, and that file brings everything back', async ({ browser }) => {
  const { ctx, p } = await withData(browser, { entries: [entryOf('n', null, { note: 'mine' })] }, '#/settings');
  const other = JSON.stringify({ app: app.slug, kind: 'backup', data: { schemaVersion: 1, entries: [], insults: [INSULT, { ...INSULT, id: 'i2' }], settings: { firstStep: 6 } } });
  await p.getByTestId('load').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(other) });
  await expect(p.getByTestId('load-choice')).toContainText('2 old insults');
  const [file] = await Promise.all([p.waitForEvent('download'), p.getByTestId('load-replace').click()]);
  expect(file.suggestedFilename()).toContain('before-replacing');
  await expect(p.getByTestId('load-message')).toContainText(file.suggestedFilename());
  expect((await saved(p)).entries).toEqual([]);
  await p.getByTestId('load').setInputFiles((await file.path())!);
  const [second] = await Promise.all([p.waitForEvent('download'), p.getByTestId('load-replace').click()]);
  expect(second.suggestedFilename()).toContain('before-replacing');
  const s = await saved(p);
  expect([s.entries.map((e: { note: string }) => e.note), s.insults.length]).toEqual([['mine'], 1]);
  await ctx.close();
});

test('1.2: a quiet line at the bottom of Today when the last backup is more than a month old', async ({ browser }) => {
  const { ctx, p } = await withData(browser, { lastBackupAt: '2026-11-10T20:00:00+01:00', entries: [entryOf('n', null, { note: 'new' })] });
  await expect(p.getByTestId('backup-due')).toContainText('10 Nov');
  await Promise.all([p.waitForEvent('download'), p.getByTestId('backup-now').click()]);
  await expect(p.getByTestId('backup-due')).toBeHidden();
  await ctx.close();
});

test('1.2: everything saved by version 1.1 is there, on every page, and an exercise that was open goes on', async ({ browser }) => {
  const old = json('../tests/data-v1.1.json');
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 } });
  const p = await ctx.newPage();
  const errors: string[] = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  await seed(p, old);
  await p.clock.setFixedTime(new Date('2026-12-16T21:00:00'));
  for (const r of ['#/entries', '#/old-insults', `#/old-insults/${old.insults[1].id}`, '#/own-words', '#/changes', '#/look-back', '#/settings', '#/']) {
    await p.goto('http://localhost:4173/' + r);
    await expect(p.locator('main h1, main .minute').first()).toBeVisible();
    await p.waitForTimeout(150);
  }
  await p.getByTestId('open-go').click();
  await expect(p.getByTestId('about-word')).toHaveValue('l');
  await p.getByTestId('about-word').fill('loser');
  await toTheEnd(p, 'just-a-sound');
  await p.goto('http://localhost:4173/#/entries');
  await expect(p.getByTestId('entry-row')).toHaveCount(old.entries.length + 1);
  const s = await saved(p);
  for (const e of old.entries) expect(s.entries.find((x: { id: string }) => x.id === e.id), e.id).toEqual(e);
  expect(s.kept).toEqual(old.kept);
  expect(errors).toEqual([]);
  await ctx.close();
});
