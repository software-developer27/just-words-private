// Steps in which you write or choose: read, write, list, choose, pick, rate, views, plan, outside, and the shared pieces:
// a field (with "Keep this sentence", "Put it on my list" and "Delete what I just wrote"), a passage, and earlier answers.
import { useId, useState, type ReactNode } from 'react';
import { T, fill } from '../../content/texts';
import { passageById } from '../../content/reading';
import type { Exercise, Field, Option, Step } from '../../content/types';
import type { Draft, Insult, OpenExercise, Pair, Store, Value } from '../../data/schema';
import { askFor, fieldsOf } from '../../engine/exercise';
import { rateRows, type Shown as Earlier } from '../../engine/shown';
import { fillIn } from '../../engine/tokens';
import { lightestFirst } from '../../engine/insults';
import { Scale, arrowKeys, arrowsOnly } from '../kit';
import { Icon } from '../icons';
import { Asked, Covered, Filled } from '../Covered';
import { InsultDraft } from '../InsultForm';
import { hurtsLine } from '../hurts';
import { Clock, useCanSpeak, useReadAloud } from './time';

type Of<K extends Step['do']> = Extract<Step, { do: K }>;

/** What every step can use: the exercise, what is written so far, the brackets, and ways to move on. */
export interface Env {
  ex: Exercise;
  open: OpenExercise;
  store: Store;
  values: Record<string, string>;
  set: (id: string, v: Value) => void;
  setMeta: (key: string, v: string | number) => void;
  /** Mark an old insult as Later, or put it back on the list. */
  setInsult: (id: string, state: 'list' | 'later') => void;
  /** Small forms with their own button: what stands in them is kept while you type (null = cancelled), and added with the button or when you go on. */
  setDraft: (key: string, d: Draft | null) => void;
  commit: (key: string) => void;
  go: (step: string) => void;
  /** The same as the button "Next". */
  next: () => void;
  later: () => void;
  stop: () => void;
  action: (a: 'work-old' | { form: string }) => void;
  /** Keep this sentence: is it kept, and the button. */
  kept: (key: string) => boolean;
  keep: (key: string) => void;
  keyOf: (field: string) => string;
  /** What stands above this step so that you can read or say it: the sentence of the old insult, and earlier answers. */
  above: (step: Step) => Earlier[];
}

export interface StepProps<K extends Step['do']> { step: Of<K>; env: Env }

const asString = (v: Value | undefined) => (typeof v === 'string' ? v : '');
const asLines = (v: Value | undefined): string[] => (Array.isArray(v) && v.every((x) => typeof x === 'string') ? (v as string[]) : []);
const asPairs = (v: Value | undefined): Pair[] => (Array.isArray(v) && v.every((x) => typeof x === 'object') ? (v as Pair[]) : []);
const wordingOf = (step: Step, env: Env): [string, string | undefined] =>
  ['ask' in step && step.ask ? askFor(step.ask, env.open.round) : '', 'empty' in step && typeof step.empty === 'string' ? step.empty : undefined];
/** The question of a step, with the right version and the brackets filled in, as plain text. */
export const askOf = (step: Step, env: Env) => { const [ask, empty] = wordingOf(step, env); return fillIn(ask, env.values, empty); };
/** The same for the screen: words you typed are not translated, and covered words in them stay under a grey bar. */
export const askWords = (step: Step, env: Env): ReactNode => { const [ask, empty] = wordingOf(step, env); return <Filled text={ask} values={env.values} empty={empty} />; };

/** Words you type that must stay exactly as typed: no capital letter, no spell check, no translation. */
const exact = (on?: boolean) => (on ? { autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, translate: 'no' as const } : { translate: 'no' as const });

export function Passage({ id }: { id: string | undefined }) {
  const p = passageById(id);
  if (!p) return null;
  return (
    <figure className="stack !gap-1.5">
      <blockquote className="quote">{p.text}</blockquote>
      <figcaption className="muted">{p.from}</figcaption>
      {p.about ? <p className="muted">{p.about}</p> : null}
    </figure>
  );
}

/** Earlier answers, each with its question. */
export function Shown({ items }: { items: Earlier[] }) {
  if (!items.length) return null;
  return (
    <div className="panel-soft stack" data-testid="shown">
      {items.map((x, i) => <div key={i} className="stack !gap-0.5">{x.label ? <p className="muted"><Asked text={x.label} /></p> : null}<p className="pre"><Covered text={x.text} whole={x.covered} /></p></div>)}
    </div>
  );
}

/** card = several lines are kept together ("My reasons", or the three lines of "Get ready for a difficult moment"). */
function KeepButton({ k, env, card }: { k: string; env: Env; card?: boolean }) {
  const on = env.kept(k);
  return (
    <div className="row !gap-3">
      <button type="button" className="btn btn-text" aria-pressed={on} onClick={() => env.keep(k)} data-testid="keep">
        {on ? <><Icon name="check" size={20} />{T.steps.kept}</> : card ? T.steps.keepLines : T.steps.keep}
      </button>
      {on ? <span className="muted">{T.steps.keptWhere}</span> : null}
    </div>
  );
}

/** An insult was added from this field or choice in this exercise. */
const listed = (env: Env, at: string) => !!env.open.meta?.[`listed-${at}`];

function ToList({ at, env }: { at: string; env: Env }) {
  const [open, setOpen] = useState(!!env.open.drafts?.[`insult:${at}`]);
  if (listed(env, at)) return <p role="status" className="muted" data-testid="on-list">{T.insultForm.onList}</p>;
  if (!open) return <button type="button" className="btn btn-text self-start" onClick={() => setOpen(true)} data-testid="to-list"><Icon name="plus" size={20} />{T.insultForm.toList}</button>;
  return <InsultDraft at={at} env={env} small onCancel={() => setOpen(false)} />;
}

/** One field: a box or a line, with what the content asks for under it. */
export function FieldBox({ f, env, label, big, keepKey, card, words: shown }: { f: Field; env: Env; label?: string; big?: boolean; keepKey?: string; card?: boolean; words?: ReactNode }) {
  const id = useId();
  const [gone, setGone] = useState(false);
  const value = asString(env.open.answers[f.id]);
  const words = shown ?? (f.label ? <Filled text={f.label} values={env.values} /> : label ?? '');
  const common = {
    id, value, className: 'field', placeholder: f.example, 'aria-describedby': f.hint ? `${id}-h` : undefined,
    'aria-label': words ? undefined : label, onChange: (e: { target: { value: string } }) => { env.set(f.id, e.target.value); setGone(false); },
    'data-testid': `field-${f.id}`, ...exact(f.exact),
  };
  return (
    <div className="flex flex-col gap-1.5">
      {words ? <label htmlFor={id} className={big ? 'ask' : 'font-semibold'}>{words}</label> : null}
      {f.hint ? <p id={`${id}-h`} className="muted">{f.hint}</p> : null}
      {f.short || f.type ? <input {...common} type={f.type === 'number' ? 'number' : f.type === 'time' ? 'time' : 'text'} inputMode={f.type === 'number' ? 'numeric' : undefined} />
        : <textarea {...common} />}
      {f.keep && value.trim() ? <KeepButton k={keepKey ?? env.keyOf(f.id)} env={env} card={card} /> : null}
      {f.toList ? <ToList at={f.id} env={env} /> : null}
      {f.deleteOffer && value ? <button type="button" className="btn btn-text self-start" onClick={() => { env.set(f.id, ''); setGone(true); }} data-testid="delete-wrote">{T.steps.deleteWrote}</button> : null}
      {f.deleteOffer && gone ? <p role="status" className="muted">{T.steps.deleted}</p> : null}
    </div>
  );
}

export function ReadStep({ step, env }: StepProps<'read'>) {
  const canSpeak = useCanSpeak();
  const [aloud] = useReadAloud(env);
  const versioned = step.text.some((t) => Array.isArray(t));
  const showPassage = step.passage && (!versioned || env.open.round % (step.text.find(Array.isArray) as string[]).length === 0);
  const done = env.store.entries.filter((e) => e.exerciseId === env.ex.id && e.finished).length;
  return (
    <div className="read stack">
      {/* A paragraph whose wording for "empty" is empty is left out. */}
      {step.text.map((t, i) => { const p = askFor(t, env.open.round), empty = step.empty?.[i]; return fillIn(p, env.values, empty) ? <p key={i}><Filled text={p} values={env.values} empty={empty} /></p> : null; })}
      {step.aloud && canSpeak && aloud ? <p>{step.aloud}</p> : null}
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      {showPassage ? <Passage id={step.passage} /> : null}
      <Shown items={env.above(step)} />
      {step.skip && done >= step.skip.after ? <button type="button" className="btn btn-line self-start" onClick={() => env.go(step.skip!.to)} data-testid="skip-warm-up">{step.skip.label}</button> : null}
      {step.button ? <button type="button" className="btn btn-line self-start" onClick={() => env.go(step.button!.to)} data-testid="read-button">{step.button.label}</button> : null}
    </div>
  );
}

export function WriteStep({ step, env }: StepProps<'write'>) {
  const ask = askOf(step, env);
  const fields = fieldsOf(step, env.open.answers);
  const single = !step.fields && !step.by;
  return (
    <>
      <Shown items={env.above(step)} />
      {step.clock ? <Clock minutes={step.clock} id={step.id} /> : null}
      {single ? <FieldBox f={fields[0]} words={askWords(step, env)} env={env} big keepKey={step.card?.id} card={!!step.card} /> : (
        <>
          <p className="ask">{askWords(step, env)}</p>
          {step.hint ? <p className="muted">{step.hint}</p> : null}
          {fields.map((f) => <FieldBox key={f.id} f={f} env={env} label={ask} />)}
          {step.keep && step.card && fields.some((f) => asString(env.open.answers[f.id]).trim()) ? <KeepButton k={step.card.id} env={env} card /> : null}
        </>
      )}
      {step.passage ? <Passage id={step.passage} /> : null}
    </>
  );
}

const MOST_LINES = 15;
export function ListStep({ step, env }: StepProps<'list'>) {
  const id = useId();
  const value = env.open.answers[step.id];
  const lines = asLines(value);
  const [help, setHelp] = useState(0);
  const shown = Math.max(step.lines, lines.length);
  const examples = step.examples ? step.examples[env.open.round % step.examples.length] : [];
  const put = (i: number, text: string) => { const next = Array.from({ length: Math.max(shown, i + 1) }, (_, k) => lines[k] ?? ''); next[i] = text; env.set(step.id, next); };
  const quick = (q: string) => { const i = lines.findIndex((l) => !l.trim()); put(i < 0 ? Math.max(shown, lines.length) : i, q); };
  return (
    <>
      <p id={id} className="ask">{askOf(step, env)}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      {step.quick ? <div className="row">{step.quick.map((q) => <button key={q} type="button" className="chip" onClick={() => quick(q)}>{q}</button>)}</div> : null}
      <ol className="stack" aria-labelledby={id}>
        {Array.from({ length: shown }, (_, i) => (
          <li key={i}><input className="field" value={lines[i] ?? ''} placeholder={examples[i] ?? (i === 0 ? step.example : undefined)} aria-label={fill(T.steps.lineNumber, { n: i + 1 })} onChange={(e) => put(i, e.target.value)} data-testid={`line-${i}`} translate="no" /></li>
        ))}
      </ol>
      {shown < MOST_LINES ? <button type="button" className="btn btn-text self-start" onClick={() => put(shown, '')}><Icon name="plus" size={20} />{T.steps.addLine}</button> : null}
      {step.help ? (
        <div className="stack">
          {step.help.slice(0, help).map((h) => <p key={h} className="panel-soft !py-2">{h}</p>)}
          {help < step.help.length ? <button type="button" className="btn btn-line self-start" onClick={() => setHelp(help + 1)} data-testid="help">{T.steps.help}</button> : null}
        </div>
      ) : null}
      {step.keep && lines.some((l) => l.trim()) ? <KeepButton k={step.card ? step.card.id : env.keyOf(step.id)} env={env} card={!!step.card} /> : null}
    </>
  );
}

type Opt = Option & { insult?: Insult; mine?: true };
/** The options of a choice: fixed, from an earlier list, from earlier fields, or your old insults. mine = words you typed. */
function optionsOf(step: Of<'choose'>, env: Env): Opt[] {
  const fixed = step.options;
  if (step.insults) return [...lightestFirst(env.store.insults.filter((i) => i.state !== 'done')).map((i) => ({ label: i.name, insult: i })), ...fixed];
  if (step.from) {
    const labels = [step.from].flat().flatMap((id) => { const v = env.open.answers[id]; return Array.isArray(v) ? asLines(v) : typeof v === 'string' ? [v] : []; }).map((x) => x.trim()).filter(Boolean);
    return [...[...new Set(labels)].map((label) => ({ label, mine: true as const })), ...fixed];
  }
  return fixed;
}

export function ChooseStep({ step, env }: StepProps<'choose'>) {
  const id = useId();
  const options = optionsOf(step, env);
  const value = env.open.answers[step.id], next = env.open.meta?.next;
  // Two old insults may have the same short name, so the one you chose is known by its id.
  const chosen = options.find((o) => (o.insult ? o.insult.id === next : o.label === value && !(step.insults && next)));
  const at = `choice-${step.id}`;
  const known = env.store.insults.some((i) => i.id === (env.open.about?.insult ?? env.open.for?.insult));
  const pick = (o: Opt) => {
    env.set(step.id, o.label);
    if (step.insults) env.setMeta('next', o.insult?.id ?? '');
    if (o.leads) env.go(o.leads);
    if (o.action === 'stop') env.stop();
    else if (o.action && o.action !== 'add-old') env.action(o.action);
  };
  return (
    <>
      <p id={id} className="ask">{askWords(step, env)}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      {step.passage ? <Passage id={step.passage} /> : null}
      {options.length === 0 ? <p className="panel-soft">{T.steps.sortEmpty}</p> : null}
      {/* Where an answer goes to another screen, or does something, the arrow keys only move. */}
      <div className="stack" role="radiogroup" aria-labelledby={id} onKeyDown={options.some((o) => o.leads || o.action) ? arrowsOnly : arrowKeys}>
        {options.map((o, i) => (
          <button key={`${o.label}-${i}`} type="button" role="radio" aria-checked={chosen === o} tabIndex={chosen === o || (!chosen && i === 0) ? 0 : -1} className="choice" onClick={() => pick(o)} data-testid={`option-${i}`} translate="no">
            <span>{o.mine ? <Covered text={o.label} still /> : o.label}</span>
            {o.insult && hurtsLine(o.insult) ? <span className="block muted font-normal">{hurtsLine(o.insult)}</span> : null}
          </button>
        ))}
      </div>
      <div role="status">{chosen?.reply ? <p className="panel-soft" data-testid="reply">{chosen.reply}</p> : null}</div>
      {chosen?.action !== 'add-old' ? null
        : known ? <p role="status" className="muted" data-testid="on-list">{T.insultForm.already}</p>
        : listed(env, at) ? <p role="status" className="muted" data-testid="on-list">{T.insultForm.onList}</p>
        : <InsultDraft at={at} env={env} small />}
      {fieldsOf(step, env.open.answers).map((f) => <FieldBox key={f.id} f={f} env={env} label={chosen?.label} />)}
      {step.keep && chosen ? <KeepButton k={env.keyOf(step.id)} env={env} /> : null}
    </>
  );
}

/** Buttons you can switch on and off, with room for your own. What you type there counts with "Add", or when you go on. */
function PickMany({ step, env, labelledBy }: { step: Of<'pick'>; env: Env; labelledBy: string }) {
  const value = asLines(env.open.answers[step.id]);
  const key = `own:${step.id}`, own = String(env.open.drafts?.[key]?.text ?? ''), ownLabel = step.own ?? T.steps.addOwn;
  const all = [...step.options, ...value.filter((v) => !step.options.includes(v))];
  const toggle = (o: string) => env.set(step.id, value.includes(o) ? value.filter((v) => v !== o) : [...value, o]);
  return (
    <div className="stack">
      <div className="row" role="group" aria-labelledby={labelledBy}>
        {all.map((o) => <button key={o} type="button" className="chip" aria-pressed={value.includes(o)} onClick={() => toggle(o)} translate="no">{step.options.includes(o) ? o : <Covered text={o} still />}</button>)}
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); env.commit(key); }}>
        <input className="field" value={own} aria-label={ownLabel} placeholder={ownLabel} onChange={(e) => env.setDraft(key, { text: e.target.value })} data-testid="pick-own" translate="no" />
        <button type="submit" className="btn btn-line shrink-0" disabled={!own.trim()}>{T.steps.add}</button>
      </form>
    </div>
  );
}

export function PickStep({ step, env }: StepProps<'pick'>) {
  const id = useId();
  const value = asLines(env.open.answers[step.id]);
  if (step.insults) {
    // Your old insults: the ones you tap are left for Later at once. Only you can change this. The one you want to start with is not here.
    const list = lightestFirst(env.store.insults.filter((i) => (i.state === 'list' || i.state === 'later') && i.id !== env.open.meta?.next));
    const later = list.filter((i) => i.state === 'later').map((i) => i.name);
    return (
      <>
        <p id={id} className="ask">{askWords(step, env)}</p>
        {step.hint ? <p className="muted">{step.hint}</p> : null}
        <div className="row" role="group" aria-labelledby={id}>
          {list.map((i) => (
            <button key={i.id} type="button" className="chip" aria-pressed={i.state === 'later'} translate="no"
              onClick={() => { env.setInsult(i.id, i.state === 'later' ? 'list' : 'later'); env.set(step.id, i.state === 'later' ? later.filter((n) => n !== i.name) : [...later, i.name]); }}>{i.name}</button>
          ))}
        </div>
      </>
    );
  }
  let options: string[] = [];
  if (step.group) {
    const sorted = asPairs(env.open.answers[step.group.step]);
    const sort = env.ex.forms ? undefined : env.ex.steps?.find((s) => s.do === 'sort' && s.id === step.group!.step);
    const group = sort && sort.do === 'sort' ? sort.groups[step.group.index] : undefined;
    options = sorted.filter((p) => p.label === group).map((p) => p.text);
  }
  return (
    <>
      <p id={id} className="ask">{askWords(step, env)}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      {step.group && options.length === 0 ? <p className="panel-soft">{T.steps.sortEmpty}</p> : null}
      {step.group ? (
        <div className="row" role="group" aria-labelledby={id}>
          {options.map((o) => <button key={o} type="button" className="chip" aria-pressed={value.includes(o)} onClick={() => env.set(step.id, value.includes(o) ? value.filter((v) => v !== o) : [...value, o])} translate="no"><Covered text={o} still /></button>)}
        </div>
      ) : <PickMany step={step} env={env} labelledBy={id} />}
      {(step.fields ?? []).map((f) => <FieldBox key={f.id} f={f} env={env} />)}
    </>
  );
}

export function RateStep({ step, env }: StepProps<'rate'>) {
  const ask = askWords(step, env);
  const value = env.open.answers[step.id];
  if (!step.rows) return <Scale id={step.id} ask={ask} below={step.hint} low={step.low} high={step.high} value={typeof value === 'number' ? value : undefined} onPick={(n) => { if (n !== null) env.set(step.id, n); }} canSkip={false} big />;
  const rows = rateRows(step, env.open.answers, env.values);
  const pairs = asPairs(value);
  return (
    <>
      <p className="ask">{ask}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      {rows.map(({ text, row }, i) => {
        const now = pairs.find((p) => p.label === text);
        return <Scale key={text} id={`${step.id}-${i}`} ask={row.from ? <Covered text={text} /> : <Filled text={row.text} values={env.values} />} low={step.low} high={step.high} value={now ? Number(now.text) : undefined} canSkip={false}
          onPick={(n) => { if (n !== null) env.set(step.id, [...pairs.filter((p) => p.label !== text && rows.some((r) => r.text === p.label)), { label: text, text: String(n) }]); }} />;
      })}
    </>
  );
}

/** One field for each line of an earlier list (Ask five people in my mind). A text whose line is gone is kept; it is only not shown. */
export function ViewsStep({ step, env }: StepProps<'views'>) {
  const [open, setOpen] = useState(0);
  const id = useId();
  const labels = [...new Set(asLines(env.open.answers[step.from]).map((x) => x.trim()).filter(Boolean))];
  const pairs = asPairs(env.open.answers[step.id]);
  const textOf = (label: string) => pairs.find((p) => p.label === label)?.text ?? '';
  const put = (label: string, text: string) => env.set(step.id, pairs.some((p) => p.label === label) ? pairs.map((p) => (p.label === label ? { label, text } : p)) : [...pairs, { label, text }]);
  const view = labels[Math.min(open, labels.length - 1)];
  return (
    <>
      <p id={id} className="ask">{askWords(step, env)}</p>
      {labels.length === 0 ? <p className="panel-soft">{T.steps.sortEmpty}</p> : (
        <>
          <div className="row" role="radiogroup" aria-labelledby={id} onKeyDown={arrowKeys}>
            {labels.map((l, i) => (
              <button key={l} type="button" role="radio" aria-checked={l === view} tabIndex={l === view ? 0 : -1} className="chip gap-1.5" onClick={() => setOpen(i)} data-testid={`view-${i}`} translate="no">
                {textOf(l).trim() ? <Icon name="check" size={18} /> : null}<span><Covered text={l} still /></span>
              </button>
            ))}
          </div>
          <label htmlFor={`${id}-t`} className="font-semibold" translate="no"><Covered text={view} still /></label>
          <textarea key={view} id={`${id}-t`} className="field" value={textOf(view)} onChange={(e) => put(view, e.target.value)} data-testid="view-text" translate="no" />
        </>
      )}
    </>
  );
}

export function PlanStep({ step, env }: StepProps<'plan'>) {
  const ask = askOf(step, env);
  return (
    <>
      {ask ? <p className="ask">{askWords(step, env)}</p> : null}
      {step.fields.map((f) => <FieldBox key={f.id} f={{ ...f, short: f.type ? f.short : true }} env={env} label={ask} />)}
    </>
  );
}

/** Something to do away from the app. "I did it" goes on, because the next screen asks what happened; only with "write" a field opens here. */
export function OutsideStep({ step, env }: StepProps<'outside'>) {
  const id = useId();
  const value = env.open.answers[step.id];
  const did = !!step.write && value !== undefined;
  return (
    <>
      <p className="ask">{askWords(step, env)}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      {did ? (
        <>
          <label htmlFor={id} className="font-semibold">{T.steps.outsideAsk}</label>
          <textarea id={id} className="field" value={asString(value)} onChange={(e) => env.set(step.id, e.target.value)} data-testid="write" translate="no" />
        </>
      ) : (
        <div className="stack">
          <button type="button" className="btn btn-main" onClick={() => (step.write ? env.set(step.id, '') : env.next())} data-testid="outside-did">{T.steps.outsideDid}</button>
          <button type="button" className="btn btn-line" onClick={env.later} data-testid="outside-later">{T.steps.outsideLater}</button>
        </div>
      )}
    </>
  );
}

