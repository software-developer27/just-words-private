// The new kinds of steps: the word you typed (look at it, change how it looks, show it while you go on), a beating circle,
// the closing line, the list of old insults, the words for the ladder, and what you wrote before.
import { useEffect, useRef, useState } from 'react';
import { T, count, fill } from '../../content/texts';
import type { Step } from '../../content/types';
import { addLadderWord, removeLadderWord, setWordForm } from '../../data/actions';
import type { Entry } from '../../data/schema';
import { askFor } from '../../engine/exercise';
import { keyOf } from '../../engine/covered';
import { fillIn } from '../../engine/tokens';
import { useApp } from '../../state/app';
import { useTimer } from '../useTimer';
import { Btn, Scale } from '../kit';
import { Icon } from '../icons';
import { InsultForm } from '../InsultForm';
import { askOf, type Env } from './writing';

type Of<K extends Step['do']> = Extract<Step, { do: K }>;

// ---- the word, large: look at it, and change how it looks

const CHANGES = ['smaller', 'apart', 'upside', 'typeface', 'paler', 'backwards', 'edge', 'boring'] as const;
const LABELS: Record<(typeof CHANGES)[number], string> = {
  smaller: T.word.smaller, apart: T.word.apart, upside: T.word.upside, typeface: T.word.typeface,
  paler: T.word.paler, backwards: T.word.backwards, edge: T.word.edge, boring: T.word.boring,
};
const FONTS = ['Georgia, "Noto Serif", "DejaVu Serif", serif', '"DejaVu Sans Mono", "Noto Sans Mono", monospace', '"Comic Sans MS", "Comic Neue", cursive'];
const letters = (w: string) => [...w].filter((c) => /\p{L}/u.test(c)).length;

/** The word as it looks with these changes. */
export function BigWord({ word, changes }: { word: string; changes: string[] }) {
  const has = (c: string) => changes.includes(c);
  const font = has('typeface-3') ? FONTS[2] : has('typeface-2') ? FONTS[1] : has('typeface') ? FONTS[0] : undefined;
  const shown = has('backwards') ? [...word].reverse().join('') : word;
  const many = word.trim().split(/\s+/).length > 1;
  return (
    <div className="stack">
      <div className="big-word-box">
        <span className={`big-word${has('edge') ? ' at-edge' : ''}`} translate="no" data-testid="big-word" style={{
          fontSize: has('smaller') ? 'min(10vw, 48px)' : has('apart') ? 'min(12vw, 72px)' : 'min(20vw, 96px)', letterSpacing: has('apart') ? '.35em' : undefined, fontFamily: font,
          opacity: has('paler') ? 0.35 : 1, transform: `translateX(-50%)${has('upside') ? ' rotate(180deg)' : ''}`,
        }}>{shown}</span>
      </div>
      {has('boring') ? <p className="text-center muted" data-testid="boring">{many ? fill(T.word.lettersMany, { n: letters(word) }) : count(T.word.letters, letters(word))}</p> : null}
    </div>
  );
}

export function WordStep({ step, env }: { step: Of<'word'>; env: Env }) {
  if (step.mode === 'show') return <WordShow step={step} env={env} />;
  const word = env.open.about?.word ?? '';
  if (!word) return <p className="panel-soft">{T.word.none}</p>;
  return step.mode === 'look' ? <WordLook step={step} env={env} word={word} /> : <WordChange step={step} env={env} word={word} />;
}

function WordLook({ step, env, word }: { step: Of<'word'>; env: Env; word: string }) {
  const t = useTimer(`look-${step.id}`, (step.seconds ?? 10) / 60);
  useEffect(() => { if (!t.started) t.go(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const kept = env.store.wordForms[keyOf(word)]?.changes ?? [];
  return (
    <>
      <p className="ask">{askOf(step, env)}</p>
      <BigWord word={word} changes={kept} />
      <p className="time text-center" data-testid="time-left">{t.over ? T.steps.timerOver : fill(T.steps.timerLeft, { time: String(Math.ceil(t.left / 1000)) })}</p>
    </>
  );
}

function WordChange({ step, env, word }: { step: Of<'word'>; env: Env; word: string }) {
  const { update } = useApp();
  const start = env.store.wordForms[keyOf(word)]?.changes ?? [];
  const [list, setList] = useState<string[]>(Array.isArray(env.open.answers[`${step.id}-codes`]) ? (env.open.answers[`${step.id}-codes`] as string[]) : start);
  const [history, setHistory] = useState<string[][]>([]);
  const [kept, setKept] = useState(false);
  const label = (c: string) => LABELS[(c.startsWith('typeface') ? 'typeface' : c) as (typeof CHANGES)[number]];
  const put = (next: string[]) => {
    setHistory([...history, list]); setList(next); setKept(false);
    env.set(`${step.id}-codes`, next);
    env.set(step.id, [...new Set(next.map(label))]);
  };
  const toggle = (c: (typeof CHANGES)[number]) => {
    if (c === 'typeface') {
      const now = list.find((x) => x.startsWith('typeface'));
      const after = now === 'typeface' ? 'typeface-2' : now === 'typeface-2' ? 'typeface-3' : now === 'typeface-3' ? null : 'typeface';
      put([...list.filter((x) => !x.startsWith('typeface')), ...(after ? [after] : [])]);
      return;
    }
    put(list.includes(c) ? list.filter((x) => x !== c) : [...list, c]);
  };
  return (
    <>
      <p className="ask">{askOf(step, env)}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      <BigWord word={word} changes={list} />
      <div className="word-buttons" role="group" aria-label={askOf(step, env)}>
        {CHANGES.map((c) => <button key={c} type="button" className="btn btn-line" aria-pressed={c === 'typeface' ? list.some((x) => x.startsWith('typeface')) : list.includes(c)} onClick={() => toggle(c)} data-testid={`change-${c}`}>{LABELS[c]}</button>)}
      </div>
      <div className="row">
        <Btn look="text" disabled={!history.length} onClick={() => { const prev = history[history.length - 1]; setHistory(history.slice(0, -1)); setList(prev); env.set(`${step.id}-codes`, prev); env.set(step.id, [...new Set(prev.map(label))]); }}>{T.word.undo}</Btn>
        <Btn look="text" disabled={!list.length} onClick={() => put([])}>{T.word.again}</Btn>
      </div>
      <Btn look="main" onClick={() => { update((s, now) => setWordForm(s, word, list, now)); setKept(true); }} id="word-keep">{T.word.keep}</Btn>
      {kept ? <p role="status" className="muted">{T.word.kept}</p> : null}
    </>
  );
}

// ---- a word appears, and I keep going: the ladder

const RUNGS = T.ladder.rungs;
/** The earlier answers on one rung: how much it hurt after the minute, newest last. */
export const rungHurts = (entries: Entry[], exId: string, rung: number) =>
  entries.filter((e) => e.exerciseId === exId && e.finished && e.meta?.rung === rung && typeof e.after.hurt === 'number').map((e) => e.after.hurt as number);

function WordShow({ step, env }: { step: Of<'word'>; env: Env }) {
  const words = [...env.store.ladder].filter((l) => l.word.trim()).sort((a, b) => (a.weight ?? 11) - (b.weight ?? 11));
  const lastRung = [...env.store.entries].reverse().find((e) => e.exerciseId === env.ex.id && typeof e.meta?.rung === 'number')?.meta?.rung as number | undefined;
  const rung = typeof env.open.meta?.rung === 'number' ? env.open.meta.rung : lastRung ?? 1;
  const hurts = rungHurts(env.store.entries, env.ex.id, rung).slice(-2);
  const chosenId = typeof env.open.meta?.word === 'string' ? env.open.meta.word : words[0]?.id;
  const first = words.find((w) => w.id === chosenId) ?? words[0];
  const [phase, setPhase] = useState<'ready' | 'run' | 'over'>(env.open.answers[step.id] ? 'over' : 'ready');
  const seconds = rung === 4 ? 120 : 60;
  const t = useTimer(`show-${step.id}`, seconds / 60);
  const [order] = useState(() => Math.random() < 0.5);
  useEffect(() => { if (phase === 'run' && t.over) setPhase('over'); }, [phase, t.over]);
  if (!first) return <p className="panel-soft">{T.ladder.none}</p>;
  const second = words.find((w) => w.id !== first.id);
  const shown = rung === 3 && second ? (order ? [first.word, second.word] : [second.word, first.word]) : [rung === 2 ? `${first.word}!` : first.word];
  const setRung = (r: number) => env.setMeta('rung', Math.min(5, Math.max(1, r)));
  const begin = () => { env.setMeta('rung', rung); env.setMeta('word', first.id); env.set(step.id, shown); setPhase('run'); t.go(); };
  const ask = fillIn(askFor(step.ask, env.open.round), { ...env.values, rung: RUNGS[rung - 1] });
  if (phase !== 'ready') {
    return (
      <>
        <p className="muted">{ask}</p>
        <div className="show-word" translate="no" data-testid="shown-word">{shown.join('  ')}</div>
        <p className="read text-[1.15rem]">{step.during}</p>
        {phase === 'run' ? (
          <>
            <p className="time text-center" data-testid="time-left">{fill(T.steps.timerLeft, { time: String(Math.ceil(t.left / 1000)) })}</p>
            <button type="button" className="btn btn-main stop-big" onClick={() => { t.pause(); setPhase('over'); }} data-testid="word-stop">{T.word.stop}</button>
          </>
        ) : <p className="time text-center" role="status">{T.steps.timerOver}</p>}
      </>
    );
  }
  return (
    <>
      <p className="ask">{ask}</p>
      {hurts.length === 2 ? <p data-testid="rung-line">{fill(T.ladder.lastTwo, { a: hurts[0], b: hurts[1] })}{hurts.every((h) => h <= 3) && rung < 5 ? ` ${T.ladder.goUp}` : ''}</p>
        : hurts.length === 1 ? <p data-testid="rung-line">{fill(T.ladder.lastOne, { a: hurts[0] })}</p> : null}
      <div className="row">
        <Btn onClick={() => setRung(rung + 1)} disabled={rung >= 5} id="rung-up">{T.ladder.up}</Btn>
        <Btn onClick={() => setRung(rung)} id="rung-stay">{T.ladder.stay}</Btn>
        <Btn onClick={() => setRung(rung - 1)} disabled={rung <= 1} id="rung-down">{T.ladder.down}</Btn>
      </div>
      <div className="row" role="group" aria-label={T.ladder.word}>
        {words.map((w) => <button key={w.id} type="button" className="chip" aria-pressed={w.id === first.id} onClick={() => env.setMeta('word', w.id)} translate="no">{w.word}</button>)}
      </div>
      <Btn look="main" onClick={begin} id="word-start">{T.steps.timerStart}</Btn>
    </>
  );
}

/** Your words for the ladder: the word, and how much it would hurt. */
export function LadderStep({ step, env }: { step: Of<'ladder'>; env: Env }) {
  const { update } = useApp();
  const [word, setWord] = useState('');
  const [weight, setWeight] = useState<number | null>(null);
  return (
    <>
      <p className="ask">{askOf(step, env)}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      <ul className="stack">
        {env.store.ladder.map((l) => (
          <li key={l.id} className="split panel !py-2">
            <span translate="no" className="font-semibold">{l.word}</span>
            <span className="muted">{l.weight === null ? '' : fill(T.steps.hurts, { n: l.weight })}</span>
            <button type="button" className="btn btn-text" onClick={() => update((s) => removeLadderWord(s, l.id))}>{T.ladder.remove}</button>
          </li>
        ))}
      </ul>
      <div className="panel stack">
        <label className="font-semibold" htmlFor="ladder-word">{T.ladder.word}</label>
        <input id="ladder-word" className="field" value={word} onChange={(e) => setWord(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} translate="no" data-testid="ladder-word" />
        <Scale id="ladder-weight" ask={T.ladder.weight} low={T.insultForm.low} high={T.insultForm.high} value={weight ?? undefined} onPick={(n) => setWeight(n)} canSkip={false} />
        <Btn disabled={!word.trim()} onClick={() => { update((s, now) => addLadderWord(s, word, weight, now)); setWord(''); setWeight(null); }} id="ladder-add">{T.ladder.add}</Btn>
      </div>
    </>
  );
}

// ---- a calm circle that beats once a second

let audio: AudioContext | null = null;
function tick() {
  try {
    audio ??= new AudioContext(); void audio.resume();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.frequency.value = 660; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.15);
  } catch { /* no sound here */ }
}

export function BeatStep({ step, env }: { step: Of<'beat'>; env: Env }) {
  const t = useTimer(`beat-${step.id}`, step.seconds / 60);
  const [sound, setSound] = useState(true);
  const left = Math.ceil(t.left / 1000);
  const last = useRef(left);
  useEffect(() => { if (t.running && left !== last.current && sound) tick(); last.current = left; }, [left, t.running, sound]);
  const word = fillIn(step.word, env.values);
  const big = t.running && (Math.floor(t.elapsed / 1000) % 2 === 0);
  return (
    <>
      <p className="ask">{step.ask}</p>
      <div className="circle-box">
        <div className="circle">
          <div className="circle-fill beat" style={{ transform: `scale(${t.running ? (big ? 0.82 : 0.74) : 0.74})` }} />
          <div className="circle-words" translate="no" data-testid="beat-word"><span className="text-[1.6rem]">{word}</span></div>
        </div>
        <p className="time" aria-label={T.steps.secondsLeft} data-testid="time-left">{t.over ? T.steps.timerOver : left}</p>
        {t.over ? <button type="button" className="btn btn-line" onClick={t.again}>{T.steps.timerAgain}</button>
          : t.running ? <button type="button" className="btn btn-line" onClick={t.pause} data-testid="timer-pause">{T.steps.timerPause}</button>
          : <button type="button" className="btn btn-main" onClick={t.go} data-testid="timer-start">{t.started ? T.steps.timerGoOn : T.steps.timerStart}</button>}
        <button type="button" className="chip" aria-pressed={sound} onClick={() => setSound(!sound)}>{T.steps.tick}</button>
      </div>
    </>
  );
}

// ---- the closing line

export function ClosingStep({ step }: { step?: Of<'closing'> }) {
  return (
    <div className="closing stack" data-testid="closing">
      {step?.after ? <p className="read text-[1.2rem]">{step.after}</p> : null}
      <p className="ask">{T.closing.line}</p>
      <p className="read text-[1.2rem]">{T.closing.look}</p>
    </div>
  );
}

// ---- My old insults, lightest first: the list

export function OldListStep({ step, env }: { step: Of<'oldlist'>; env: Env }) {
  const names = Array.isArray(env.open.answers[step.id]) ? (env.open.answers[step.id] as string[]) : [];
  const [adding, setAdding] = useState(names.length === 0);
  return (
    <>
      <p className="ask">{askOf(step, env)}</p>
      {names.length ? <ul className="stack">{names.map((n, i) => <li key={i} className="panel !py-2 flex gap-2 items-center" translate="no"><Icon name="check" size={20} />{n}</li>)}</ul> : null}
      {adding ? <InsultForm onSaved={(_id, name) => { env.set(step.id, [...names, name]); setAdding(false); }} onCancel={names.length ? () => setAdding(false) : undefined} /> : (
        <div className="stack">
          <button type="button" className="btn btn-line self-start" onClick={() => setAdding(true)} data-testid="add-another"><Icon name="plus" size={20} />{T.insultForm.another}</button>
          <p className="muted">{T.insultForm.anotherHint}</p>
        </div>
      )}
    </>
  );
}

// ---- what you wrote before

export function EarlierStep({ step, env, items }: { step: Of<'earlier'>; env: Env; items: { label: string; text: string }[] }) {
  const [shown, setShown] = useState(!step.reveal || env.open.answers[step.id] === 'shown');
  return (
    <>
      <p className="ask">{step.text}</p>
      {shown ? (
        <div className="stack" data-testid="earlier">
          {items.map((x, i) => <div key={i} className="stack !gap-0.5"><p className="muted">{x.label}</p><p className="quote pre" translate="no">{x.text}</p></div>)}
        </div>
      ) : <Btn onClick={() => { setShown(true); env.set(step.id, 'shown'); }} id="reveal">{step.reveal}</Btn>}
    </>
  );
}
