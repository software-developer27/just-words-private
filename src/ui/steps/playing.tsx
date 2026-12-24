// Steps in which you move things around: sort, and talk.
import { useId, useRef } from 'react';
import { T, count, fill } from '../../content/texts';
import type { Step } from '../../content/types';
import type { Pair, Value } from '../../data/schema';
import { Choice } from '../kit';
import { Covered } from '../Covered';
import { askWords, type Env } from './writing';

type Of<K extends Step['do']> = Extract<Step, { do: K }>;
const asPairs = (v: Value | undefined): Pair[] => (Array.isArray(v) && v.every((x) => typeof x === 'object') ? (v as Pair[]) : []);
const asLines = (v: Value | undefined): string[] => (Array.isArray(v) && v.every((x) => typeof x === 'string') ? (v as string[]) : []);

/** value: { label: group, text: card } */
export function SortStep({ step, env }: { step: Of<'sort'>; env: Env }) {
  const cards = [...new Set(asLines(env.open.answers[step.from]).map((x) => x.trim()).filter(Boolean))];
  const sorted = asPairs(env.open.answers[step.id]).filter((p) => cards.includes(p.text));
  const left = cards.filter((c) => !sorted.some((p) => p.text === c));
  const set = (v: Pair[]) => env.set(step.id, v);
  const id = useId();
  const ask = askWords(step, env);
  if (cards.length === 0) return <><p className="ask">{ask}</p><p className="panel-soft">{T.steps.sortEmpty}</p></>;
  const put = (group: string) => set([...sorted, { label: group, text: left[0] }]);
  return (
    <>
      <p className="ask">{ask}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      {left.length ? (
        <div className="stack">
          <p className="card-big" data-testid="sort-card" translate="no"><span><Covered text={left[0]} /></span></p>
          <p id={id} className="split"><span className="font-semibold">{T.steps.sortWhere}</span><span className="muted">{count(T.steps.sortLeft, left.length)}</span></p>
          <div className="stack" role="group" aria-labelledby={id}>
            {step.groups.map((g, i) => <button key={g} type="button" className="btn btn-line !justify-start text-left" onClick={() => put(g)} data-testid={`group-${i}`}>{g}</button>)}
          </div>
        </div>
      ) : <p role="status" className="muted">{T.steps.sortDone}</p>}
      {sorted.length ? step.groups.map((g) => {
        const mine = sorted.filter((p) => p.label === g);
        return mine.length ? (
          <div key={g} className="stack">
            <h2>{g}</h2>
            {mine.map((p) => <button key={p.text} type="button" className="choice" onClick={() => set(sorted.filter((x) => x !== p))} translate="no"><Covered text={p.text} still /></button>)}
          </div>
        ) : null;
      }) : null}
    </>
  );
}

/** value: { label: voice, text: what it says }. Questions to ask can be shown above; the first one changes each time.
 *  The line you are writing is kept while you type, and counts when you go on without "Say it". */
export function TalkStep({ step, env }: { step: Of<'talk'>; env: Env }) {
  const said = asPairs(env.open.answers[step.id]);
  const other = (v: string) => (v === step.voices[0] ? step.voices[1] : step.voices[0]);
  const key = `talk:${step.id}`, draft = env.open.drafts?.[key];
  const text = String(draft?.text ?? ''), voice = String(draft?.voice ?? (said.length ? other(said[said.length - 1].label) : step.voices[0]));
  const write = (change: { text?: string; voice?: string }) => env.setDraft(key, { text, voice, ...change });
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const q = step.questions;
  const questions = q ? [q[env.open.round % q.length], ...q.filter((_, i) => i !== env.open.round % q.length), ...(step.then ? [step.then] : [])] : [];
  return (
    <>
      <p className="ask">{askWords(step, env)}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      {questions.length ? <div className="panel-soft stack !gap-1"><p className="font-semibold">{T.steps.talkQuestions}</p><ol className="list-decimal pl-6 stack !gap-1">{questions.map((x) => <li key={x}>{x}</li>)}</ol></div> : null}
      {said.length ? (
        <div className="flex flex-col gap-2" data-testid="talk">
          {said.map((p, i) => <p key={i} className={`say ${p.label === step.voices[0] ? 'say-a' : 'say-b'}`} translate="no"><strong>{p.label}</strong>{p.text}</p>)}
          {/* Only while the field is empty: the line that comes back would take the place of what you are writing. */}
          {text.trim() ? null : <button type="button" className="btn btn-text self-start" onClick={() => { const last = said[said.length - 1]; env.set(step.id, said.slice(0, -1)); write({ text: last.text, voice: last.label }); }} data-testid="talk-back">{T.steps.talkBack}</button>}
        </div>
      ) : null}
      <Choice id="voice" label={T.steps.talkWho} value={voice} options={step.voices.map((v) => [v, v] as [string, string])} onPick={(v) => write({ voice: v })} chips />
      <label htmlFor={id} className="font-semibold">{fill(T.steps.talkSay, { voice })}</label>
      <textarea ref={field} id={id} className="field !min-h-[5rem]" value={text} onChange={(e) => write({ text: e.target.value })} data-testid="talk-text" translate="no" />
      <button type="button" className="btn btn-line" onClick={() => { env.commit(key); field.current?.focus(); }} disabled={!text.trim()} data-testid="talk-send">{T.steps.talkSend}</button>
    </>
  );
}
