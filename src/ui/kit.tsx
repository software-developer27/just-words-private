// Small shared pieces: the page frame with the day and night button, buttons, choices, the 0 to 10 scale, saving a file.
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { T, fill } from '../content/texts';
import type { Measure } from '../content/types';
import type { Ratings } from '../data/schema';
import { markBackup, setSettings } from '../data/actions';
import { backupName, makeBackup } from '../data/backup';
import { useApp } from '../state/app';
import { Icon } from './icons';

// ---- day and night

const deviceDark = () => matchMedia('(prefers-color-scheme: dark)').matches;

/** True when the app is dark now, whether by choice or because the device is. */
export function useIsDark(): boolean {
  const theme = useApp().store.settings.theme;
  const [device, setDevice] = useState(deviceDark);
  useEffect(() => {
    const m = matchMedia('(prefers-color-scheme: dark)');
    const on = () => setDevice(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return theme === 'system' ? device : theme === 'dark';
}

/** One tap switches between day and night, on every page. Back at the colours of the device, the app follows the device again. */
export function ThemeButton() {
  const { update } = useApp();
  const dark = useIsDark();
  const flip = () => update((s) => setSettings(s, { theme: !dark === deviceDark() ? 'system' : dark ? 'light' : 'dark' }));
  const words = dark ? T.top.toDay : T.top.toNight;
  return (
    <button type="button" className="icon-btn" onClick={flip} aria-label={words} title={words} data-testid="theme-button">
      <Icon name={dark ? 'sun' : 'moon'} />
    </button>
  );
}

// ---- pages

/** Every page has one heading, which gets the focus when the page opens, so screen readers say where you are.
 *  mine = the heading is a name you typed: the browser does not translate it. */
export function Page({ title, children, back, name, wide, mine }: { title: string; children: ReactNode; back?: { to: string; label: string }; name: string; wide?: boolean; mine?: boolean }) {
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { scrollTo(0, 0); h1.current?.focus({ preventScroll: true }); document.title = title; }, [title]);
  return (
    <main id="main" tabIndex={-1} className={`page outline-none${wide ? ' wide' : ''}`} data-page={name}>
      <div className="stack">
        {back ? <Link to={back.to} className="btn btn-text self-start -ml-1"><Icon name="back" size={20} />{back.label}</Link> : null}
        <div className="page-top"><h1 ref={h1} tabIndex={-1} translate={mine ? 'no' : undefined}>{title}</h1><ThemeButton /></div>
      </div>
      {children}
    </main>
  );
}

export function Section({ title, children, id }: { title: string; children: ReactNode; id: string }) {
  return <section className="stack" aria-labelledby={id}><h2 id={id}>{title}</h2>{children}</section>;
}

type Look = 'main' | 'line' | 'text';
export function Btn({ look = 'line', children, onClick, disabled, id }: { look?: Look; children: ReactNode; onClick?: () => void; disabled?: boolean; id?: string }) {
  return <button type="button" className={`btn btn-${look}`} onClick={onClick} disabled={disabled} data-testid={id}>{children}</button>;
}

// ---- choices

/** Arrow keys move between the choices and choose; this is how radio buttons work everywhere. */
export const arrowKeys = (e: KeyboardEvent<HTMLElement>) => moveTo(e)?.click();
/** Where an answer goes on at once, or does something, the arrow keys only move to it. Enter (or Space) chooses it. */
export const arrowsOnly = (e: KeyboardEvent<HTMLElement>) => { moveTo(e); };

function moveTo(e: KeyboardEvent<HTMLElement>): HTMLElement | undefined {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]'));
  const i = items.indexOf(document.activeElement as HTMLElement);
  if (i < 0) return;
  e.preventDefault();
  const next = items[(i + step + items.length) % items.length];
  next.focus();
  return next;
}

/** A short row with one choice, for example Day / Night. */
export function Choice<V extends string>({ label, value, options, onPick, id, chips }: { label: string; value: V; options: [V, string][]; onPick: (v: V) => void; id: string; chips?: boolean }) {
  const labelId = `choice-${id}`;
  const some = options.some(([v]) => v === value);
  return (
    <div className="stack">
      <p id={labelId} className="font-semibold">{label}</p>
      <div className="row" role="radiogroup" aria-labelledby={labelId} onKeyDown={arrowKeys}>
        {options.map(([v, words], i) => (
          <button key={v} type="button" role="radio" aria-checked={value === v} tabIndex={value === v || (!some && i === 0) ? 0 : -1}
            className={chips ? 'chip' : 'choice !w-auto flex-auto text-center'} onClick={() => onPick(v)} data-testid={`${id}-${v}`}>{words}</button>
        ))}
      </div>
    </div>
  );
}

// ---- numbers from 0 to 10

const NUMBERS = Array.from({ length: 11 }, (_, i) => i);

/** goesOn = the screen goes on as soon as a number is chosen, so the arrow keys only move. */
export function Scale({ ask, below, low, high, value, onPick, canSkip = true, id, big, goesOn }: { ask: ReactNode; below?: string; low: string; high: string; value: number | null | undefined; onPick: (n: number | null) => void; canSkip?: boolean; id: string; big?: boolean; goesOn?: boolean }) {
  const askId = `scale-${id}`;
  return (
    <div className="stack" data-testid={`scale-${id}`}>
      <p id={askId} className={big ? 'ask' : 'font-semibold'}>{ask}</p>
      {below ? <p className="muted -mt-1">{below}</p> : null}
      <div className="scale" role="radiogroup" aria-labelledby={askId} onKeyDown={goesOn ? arrowsOnly : arrowKeys}>
        {NUMBERS.map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} tabIndex={value === n || (typeof value !== 'number' && n === 0) ? 0 : -1}
            aria-label={n === 0 ? `0, ${low}` : n === 10 ? `10, ${high}` : undefined} onClick={() => onPick(n)} data-testid={`${id}-${n}`}>{n}</button>
        ))}
      </div>
      <div className="scale-ends"><span>0 = {low}</span><span>10 = {high}</span></div>
      {canSkip ? (
        <button type="button" className="btn btn-text self-start" aria-pressed={value === null} onClick={() => onPick(null)} data-testid={`${id}-skip`}>
          {value === null ? T.rating.skipped : T.rating.skip}
        </button>
      ) : null}
    </div>
  );
}

/** "How the day was: 6." or "How the day was: skipped." */
export const dayLine = (m: Measure, value: number | null | undefined): string =>
  (typeof value === 'number' ? fill(T.rating.line, { measure: m.name, value }) : fill(T.rating.skippedLine, { measure: m.name }));

/** "How tense you felt: 7 before, 4 after." */
export function ratingLines(measures: Measure[], before: Ratings, after: Ratings): string[] {
  return measures.flatMap((m) => {
    const b = before[m.id], a = after[m.id];
    const hasB = typeof b === 'number', hasA = typeof a === 'number';
    if (hasB && hasA) return [fill(T.rating.beforeAfter, { measure: m.name, before: b, after: a })];
    if (hasB) return [fill(T.rating.onlyBefore, { measure: m.name, before: b })];
    if (hasA) return [fill(T.rating.onlyAfter, { measure: m.name, after: a })];
    return [];
  });
}

// ---- files

export function saveFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** "Save a backup": in Settings, and at the bottom of Today when the last one is more than a month old. */
export function useSaveBackup(): () => void {
  const { update } = useApp();
  return () => { update((s, now) => { const x = markBackup(s, now); saveFile(backupName(now), makeBackup(x, now), 'application/json'); return x; }); };
}
