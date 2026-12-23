// Steps in which you write or choose: read, write, list, choose, pick, rate, views, plan, outside, and the shared pieces:
// a field (with "Keep this sentence", "Put it on my list" and "Delete what I just wrote"), a passage, and earlier answers.
import { useId, useState } from 'react';
import { T, fill } from '../../content/texts';
import { passageById } from '../../content/reading';
import type { Exercise, Field, Option, Step } from '../../content/types';
import type { OpenExercise, Pair, Store, Value } from '../../data/schema';
import { askFor, fieldsOf, isEmpty } from '../../engine/exercise';
import { fillIn } from '../../engine/tokens';
import { lightestFirst } from '../../engine/insults';
import { Scale, arrowKeys } from '../kit';
import { Icon } from '../icons';
import { Covered } from '../Covered';
import { InsultForm } from '../InsultForm';
import { Clock } from './time';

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
  go: (step: string) => void;
  later: () => void;
  stop: () => void;
  action: (a: 'work-old' | { form: string }) => void;
  /** Keep this sentence: is it kept, and the button. */
  kept: (key: string) => boolean;
  keep: (key: string) => void;
  keyOf: (field: string) => string;
  /** Earlier answers of this exercise, for "show". */
  earlier: (ids: string[]) => { label: string; text: string; covered?: boolean }[];
}

export interface StepProps<K extends Step['do']> { step: Of<K>; env: Env }

const asString = (v: Value | undefined) => (typeof v === 'string' ? v : '');
const asLines = (v: Value | undefined): string[] => (Array.isArray(v) && v.every((x) => typeof x === 'string') ? (v as string[]) : []);
const asPairs = (v: Value | undefined): Pair[] => (Array.isArray(v) && v.every((x) => typeof x === 'object') ? (v as Pair[]) : []);
/** The question of a step, with the right version and the brackets filled in. */
export const askOf = (step: Step, env: Env) => ('ask' in step && step.ask ? fillIn(askFor(step.ask, env.open.round), env.values, 'empty' in step && typeof step.empty === 'string' ? step.empty : undefined) : '');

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
export function Shown({ items }: { items: { label: string; text: string; covered?: boolean }[] }) {
  if (!items.length) return null;
  return (
    <div className="panel-soft stack" data-testid="shown">
      {items.map((x, i) => <div key={i} className="stack !gap-0.5"><p className="muted">{x.label}</p><p className="pre"><Covered text={x.text} whole={x.covered} /></p></div>)}
    </div>
  );
}

function KeepButton({ k, env }: { k: string; env: Env }) {
  const on = env.kept(k);
  return (
    <div className="row !gap-3">
      <button type="button" className="btn btn-text" aria-pressed={on} onClick={() => env.keep(k)} data-testid="keep">
        {on ? <><Icon name="check" size={20} />{T.steps.kept}</> : T.steps.keep}
      </button>
      {on ? <span className="muted">{T.steps.keptWhere}</span> : null}
    </div>
  );
}

function ToList() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  if (done) return <p role="status" className="muted">{T.insultForm.onList}</p>;
  if (!open) return <button type="button" className="btn btn-text self-start" onClick={() => setOpen(true)} data-testid="to-list"><Icon name="plus" size={20} />{T.insultForm.toList}</button>;
  return <InsultForm small onSaved={() => { setOpen(false); setDone(true); }} onCancel={() => setOpen(false)} />;
}

/** One field: a box or a line, with what the content asks for under it. */
export function FieldBox({ f, env, label, big, keepKey }: { f: Field; env: Env; label?: string; big?: boolean; keepKey?: string }) {
  const id = useId();
  const [gone, setGone] = useState(false);
  const value = asString(env.open.answers[f.id]);
  const words = f.label ? fillIn(f.label, env.values) : label ?? '';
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
      {f.keep && value.trim() ? <KeepButton k={keepKey ?? env.keyOf(f.id)} env={env} /> : null}
      {f.toList ? <ToList /> : null}
      {f.deleteOffer && value ? <button type="button" className="btn btn-text self-start" onClick={() => { env.set(f.id, ''); setGone(true); }} data-testid="delete-wrote">{T.steps.deleteWrote}</button> : null}
      {f.deleteOffer && gone ? <p role="status" className="muted">{T.steps.deleted}</p> : null}
    </div>
  );
}

export function ReadStep({ step, env }: StepProps<'read'>) {
  const versioned = step.text.some((t) => Array.isArray(t));
  // A paragraph whose wording for "empty" is empty is left out.
  const texts = step.text.map((t, i) => fillIn(askFor(t, env.open.round), env.values, step.empty?.[i]));
  const showPassage = step.passage && (!versioned || env.open.round % (step.text.find(Array.isArray) as string[]).length === 0);
  const done = env.store.entries.filter((e) => e.exerciseId === env.ex.id && e.finished).length;
  return (
    <div className="read stack">
      {texts.map((p, i) => (p ? <p key={i}>{p}</p> : null))}
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      {showPassage ? <Passage id={step.passage} /> : null}
      {step.show ? <Shown items={env.earlier(step.show)} /> : null}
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
      {step.show ? <Shown items={env.earlier(step.show)} /> : null}
      {step.clock ? <Clock minutes={step.clock} id={step.id} /> : null}
      {single ? <FieldBox f={{ ...fields[0], label: ask }} env={env} big keepKey={step.card?.id} /> : (
        <>
          <p className="ask">{ask}</p>
          {step.hint ? <p className="muted">{step.hint}</p> : null}
          {fields.map((f) => <FieldBox key={f.id} f={f} env={env} label={ask} />)}
          {step.keep && step.card && fields.some((f) => asString(env.open.answers[f.id]).trim()) ? <KeepButton k={step.card.id} env={env} /> : null}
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
      {step.keep && lines.some((l) => l.trim()) ? <KeepButton k={step.card ? step.card.id : env.keyOf(step.id)} env={env} /> : null}
    </>
  );
}

type Opt = Option & { insult?: string; weight?: number | null };
/** The options of a choice: fixed, from an earlier list, from earlier fields, or your old insults. */
function optionsOf(step: Of<'choose'>, env: Env): Opt[] {
  const fixed = step.options;
  if (step.insults) {
    const list = lightestFirst(env.store.insults.filter((i) => i.state !== 'done'));
    return [...list.map((i) => ({ label: i.name, insult: i.id, weight: i.weight })), ...fixed];
  }
  if (step.from) {
    const ids = Array.isArray(step.from) ? step.from : [step.from];
    const labels = ids.flatMap((id) => { const v = env.open.answers[id]; return Array.isArray(v) ? asLines(v) : typeof v === 'string' ? [v] : []; }).map((x) => x.trim()).filter(Boolean);
    return [...[...new Set(labels)].map((label) => ({ label })), ...fixed];
  }
  return fixed;
}

export function ChooseStep({ step, env }: StepProps<'choose'>) {
  const id = useId();
  const options = optionsOf(step, env);
  const value = env.open.answers[step.id];
  const chosen = options.find((o) => o.label === value);
  const pick = (o: Opt) => {
    env.set(step.id, o.label);
    if (o.insult) env.setMeta('next', o.insult);
    if (o.leads) env.go(o.leads);
    if (o.action === 'stop') env.stop();
    else if (o.action && o.action !== 'add-old') env.action(o.action);
  };
  return (
    <>
      <p id={id} className="ask">{askOf(step, env)}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      {step.passage ? <Passage id={step.passage} /> : null}
      {options.length === 0 ? <p className="panel-soft">{T.steps.sortEmpty}</p> : null}
      <div className="stack" role="radiogroup" aria-labelledby={id} onKeyDown={arrowKeys}>
        {options.map((o, i) => (
          <button key={`${o.label}-${i}`} type="button" role="radio" aria-checked={chosen === o} tabIndex={chosen === o || (!chosen && i === 0) ? 0 : -1} className="choice" onClick={() => pick(o)} data-testid={`option-${i}`} translate="no">
            <span>{o.label}</span>
            {typeof o.weight === 'number' ? <span className="block muted font-normal">{fill(T.steps.hurts, { n: o.weight })}</span> : null}
          </button>
        ))}
      </div>
      <div role="status">{chosen?.reply ? <p className="panel-soft" data-testid="reply">{chosen.reply}</p> : null}</div>
      {chosen?.action === 'add-old' ? <InsultForm small onSaved={() => undefined} /> : null}
      {fieldsOf(step, env.open.answers).map((f) => <FieldBox key={f.id} f={f} env={env} label={chosen?.label} />)}
      {step.keep && chosen ? <KeepButton k={env.keyOf(step.id)} env={env} /> : null}
    </>
  );
}

/** Buttons you can switch on and off, with room for your own. */
export function PickMany({ labelledBy, options, value, set, ownLabel, addWord }: { labelledBy: string; options: readonly string[]; value: string[]; set: (v: string[]) => void; ownLabel: string; addWord: string }) {
  const [own, setOwn] = useState('');
  const all = [...options, ...value.filter((v) => !options.includes(v))];
  const toggle = (o: string) => set(value.includes(o) ? value.filter((v) => v !== o) : [...value, o]);
  const add = () => { const t = own.trim(); if (t && !value.includes(t)) set([...value, t]); setOwn(''); };
  return (
    <div className="stack">
      <div className="row" role="group" aria-labelledby={labelledBy}>
        {all.map((o) => <button key={o} type="button" className="chip" aria-pressed={value.includes(o)} onClick={() => toggle(o)} translate="no">{o}</button>)}
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <input className="field" value={own} aria-label={ownLabel} placeholder={ownLabel} onChange={(e) => setOwn(e.target.value)} data-testid="pick-own" translate="no" />
        <button type="submit" className="btn btn-line shrink-0" disabled={!own.trim()}>{addWord}</button>
      </form>
    </div>
  );
}

export function PickStep({ step, env }: StepProps<'pick'>) {
  const id = useId();
  const value = asLines(env.open.answers[step.id]);
  if (step.insults) {
    // Your old insults: the ones you tap are marked Later at once. Only you can change this.
    const list = lightestFirst(env.store.insults.filter((i) => i.state === 'list' || i.state === 'later'));
    const later = list.filter((i) => i.state === 'later').map((i) => i.name);
    return (
      <>
        <p id={id} className="ask">{askOf(step, env)}</p>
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
  let options = step.options;
  if (step.group) {
    const sorted = asPairs(env.open.answers[step.group.step]);
    const sort = env.ex.forms ? undefined : env.ex.steps?.find((s) => s.do === 'sort' && s.id === step.group!.step);
    const group = sort && sort.do === 'sort' ? sort.groups[step.group.index] : undefined;
    options = sorted.filter((p) => p.label === group).map((p) => p.text);
  }
  return (
    <>
      <p id={id} className="ask">{askOf(step, env)}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      {step.group && options.length === 0 ? <p className="panel-soft">{T.steps.sortEmpty}</p> : null}
      {step.group ? (
        <div className="row" role="group" aria-labelledby={id}>
          {options.map((o) => <button key={o} type="button" className="chip" aria-pressed={value.includes(o)} onClick={() => env.set(step.id, value.includes(o) ? value.filter((v) => v !== o) : [...value, o])} translate="no">{o}</button>)}
        </div>
      ) : <PickMany labelledBy={id} options={options} value={value} set={(v) => env.set(step.id, v)} ownLabel={step.own ?? T.steps.addOwn} addWord={T.steps.add} />}
      {(step.fields ?? []).map((f) => <FieldBox key={f.id} f={f} env={env} />)}
    </>
  );
}

/** The rows of a rate step with several numbers: each with the text it is about. Empty rows are left out. */
export function rateRows(step: Of<'rate'>, env: Pick<Env, 'open' | 'values'>): string[] {
  return (step.rows ?? []).map((r) => (r.from ? asString(env.open.answers[r.from]).trim() : fillIn(r.text, env.values, ''))).filter(Boolean);
}

export function RateStep({ step, env }: StepProps<'rate'>) {
  const ask = askOf(step, env);
  const value = env.open.answers[step.id];
  if (!step.rows) return <Scale id={step.id} ask={ask} below={step.hint} low={step.low} high={step.high} value={typeof value === 'number' ? value : undefined} onPick={(n) => { if (n !== null) env.set(step.id, n); }} canSkip={false} big />;
  const rows = rateRows(step, env);
  const pairs = asPairs(value);
  return (
    <>
      <p className="ask">{ask}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      {rows.map((r, i) => {
        const now = pairs.find((p) => p.label === r);
        return <Scale key={r} id={`${step.id}-${i}`} ask={r} low={step.low} high={step.high} value={now ? Number(now.text) : undefined} canSkip={false}
          onPick={(n) => { if (n !== null) env.set(step.id, [...pairs.filter((p) => p.label !== r && rows.includes(p.label)), { label: r, text: String(n) }]); }} />;
      })}
    </>
  );
}

/** One field for each line of an earlier list (Ask five people in my mind). */
export function ViewsStep({ step, env }: StepProps<'views'>) {
  const [open, setOpen] = useState(0);
  const id = useId();
  const labels = asLines(env.open.answers[step.from]).map((x) => x.trim()).filter(Boolean);
  const pairs = asPairs(env.open.answers[step.id]);
  const textOf = (label: string) => pairs.find((p) => p.label === label)?.text ?? '';
  const put = (label: string, text: string) => { const m = new Map(pairs.map((p) => [p.label, p.text])); m.set(label, text); env.set(step.id, labels.filter((l) => m.has(l)).map((l) => ({ label: l, text: m.get(l)! }))); };
  const view = labels[Math.min(open, labels.length - 1)];
  return (
    <>
      <p id={id} className="ask">{askOf(step, env)}</p>
      {labels.length === 0 ? <p className="panel-soft">{T.steps.sortEmpty}</p> : (
        <>
          <div className="row" role="radiogroup" aria-labelledby={id} onKeyDown={arrowKeys}>
            {labels.map((l, i) => (
              <button key={l} type="button" role="radio" aria-checked={l === view} tabIndex={l === view ? 0 : -1} className="chip gap-1.5" onClick={() => setOpen(i)} data-testid={`view-${i}`} translate="no">
                {textOf(l).trim() ? <Icon name="check" size={18} /> : null}{l}
              </button>
            ))}
          </div>
          <label htmlFor={`${id}-t`} className="font-semibold" translate="no">{view}</label>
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
      {ask ? <p className="ask">{ask}</p> : null}
      {step.fields.map((f) => <FieldBox key={f.id} f={{ ...f, short: f.type ? f.short : true }} env={env} label={ask} />)}
    </>
  );
}

export function OutsideStep({ step, env }: StepProps<'outside'>) {
  const id = useId();
  const value = env.open.answers[step.id];
  const [did, setDid] = useState(value !== undefined);
  return (
    <>
      <p className="ask">{askOf(step, env)}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      {did ? (
        <>
          <label htmlFor={id} className="font-semibold">{T.steps.outsideAsk}</label>
          <textarea id={id} className="field" value={asString(value)} onChange={(e) => env.set(step.id, e.target.value)} data-testid="write" translate="no" />
        </>
      ) : (
        <div className="stack">
          <button type="button" className="btn btn-main" onClick={() => { setDid(true); env.set(step.id, ''); }} data-testid="outside-did">{T.steps.outsideDid}</button>
          <button type="button" className="btn btn-line" onClick={env.later} data-testid="outside-later">{T.steps.outsideLater}</button>
        </div>
      )}
    </>
  );
}

export const emptyValue = isEmpty;
