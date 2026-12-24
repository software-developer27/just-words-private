// The small form for an old insult: a short name, how much it hurts today, and the word itself only if you want.
// Used in "Add an old insult", "Put it on my list", "What is this about?" and "Old insults, lightest first".
import { useId, useState } from 'react';
import { T } from '../content/texts';
import { addInsult } from '../data/actions';
import type { Draft } from '../data/schema';
import { useApp } from '../state/app';
import { Btn, Scale } from './kit';
import type { Env } from './steps/writing';

const text = (d: Draft, k: string) => (typeof d[k] === 'string' ? (d[k] as string) : '');

/** The form itself. What you type is held outside of it (see the two forms below). */
function Form({ small, value, set, onSave, onCancel }: { small?: boolean; value: Draft; set: (d: Draft) => void; onSave: () => void; onCancel?: () => void }) {
  const id = useId();
  const put = (change: Draft) => set({ ...value, ...change });
  return (
    <div className="panel stack" data-testid="insult-form">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-n`} className="font-semibold">{T.insultForm.name}</label>
        {small ? null : <p id={`${id}-nh`} className="muted">{T.insultForm.nameHint}</p>}
        <input id={`${id}-n`} className="field" value={text(value, 'name')} placeholder={T.insultForm.nameExample} aria-describedby={small ? undefined : `${id}-nh`} onChange={(e) => put({ name: e.target.value })} data-testid="insult-name" translate="no" />
      </div>
      <Scale id={`${id}-w`.replace(/:/g, '')} ask={T.insultForm.weight} low={T.insultForm.low} high={T.insultForm.high} value={typeof value.weight === 'number' ? value.weight : undefined} onPick={(n) => { if (n !== null) put({ weight: n }); }} canSkip={false} />
      {small ? null : (
        <>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-w`} className="font-semibold">{T.insultForm.word}</label>
            <p id={`${id}-wh`} className="muted">{T.insultForm.wordHint}</p>
            <input id={`${id}-w`} className="field" value={text(value, 'word')} aria-describedby={`${id}-wh`} onChange={(e) => put({ word: e.target.value })} data-testid="insult-word"
              autoCapitalize="off" autoCorrect="off" spellCheck={false} translate="no" />
          </div>
          <button type="button" className="chip self-start" aria-pressed={value.later === true} onClick={() => put({ later: value.later !== true })} data-testid="insult-later">{T.insultForm.later}</button>
        </>
      )}
      <div className="row">
        <Btn look="main" disabled={!text(value, 'name').trim()} onClick={onSave} id="insult-save">{T.insultForm.save}</Btn>
        {onCancel ? <Btn look="text" onClick={onCancel}>{T.insultForm.cancel}</Btn> : null}
      </div>
    </div>
  );
}

/** On the page Old insults: the insult is added with "Save". */
export function InsultForm({ onDone }: { onDone: () => void }) {
  const { update } = useApp();
  const [value, set] = useState<Draft>({});
  const save = () => {
    update((s, now) => addInsult(s, { name: text(value, 'name'), weight: typeof value.weight === 'number' ? value.weight : null, word: text(value, 'word'), later: value.later === true }, now).store);
    onDone();
  };
  return <Form value={value} set={set} onSave={save} onCancel={onDone} />;
}

/** In an exercise: what you type is kept with the exercise, and the insult is added with "Save", or when you go on without it.
 *  at = where it belongs: "about", "oldlist-<step>", or the id of the field or choice it stands under. */
export function InsultDraft({ at, env, small, onType, onDone, onCancel }: { at: string; env: Env; small?: boolean; onType?: () => void; onDone?: () => void; onCancel?: () => void }) {
  const key = `insult:${at}`;
  return <Form small={small} value={env.open.drafts?.[key] ?? {}} set={(d) => { env.setDraft(key, d); onType?.(); }}
    onSave={() => { env.commit(key); onDone?.(); }} onCancel={onCancel ? () => { env.setDraft(key, null); onCancel(); } : undefined} />;
}
