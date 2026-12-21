// The small form for an old insult: a short name, how much it hurts today, and the word itself only if you want.
// Used in "Add an old insult", "Put it on my list", "What is this about?" and "My old insults, lightest first".
import { useId, useState } from 'react';
import { T } from '../content/texts';
import { addInsult } from '../data/actions';
import { useApp } from '../state/app';
import { Btn, Scale } from './kit';

export function InsultForm({ small, onSaved, onCancel, saveWord }: { small?: boolean; onSaved: (id: string, name: string) => void; onCancel?: () => void; saveWord?: string }) {
  const { update } = useApp();
  const id = useId();
  const [name, setName] = useState('');
  const [weight, setWeight] = useState<number | null>(null);
  const [word, setWord] = useState('');
  const [later, setLater] = useState(false);
  const save = () => {
    let made = '';
    update((s, now) => { const r = addInsult(s, { name, weight, word, later }, now); made = r.id; return r.store; });
    const given = name.trim();
    setName(''); setWeight(null); setWord(''); setLater(false);
    onSaved(made, given);
  };
  return (
    <div className="panel stack" data-testid="insult-form">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-n`} className="font-semibold">{T.insultForm.name}</label>
        {small ? null : <p id={`${id}-nh`} className="muted">{T.insultForm.nameHint}</p>}
        <input id={`${id}-n`} className="field" value={name} placeholder={T.insultForm.nameExample} aria-describedby={small ? undefined : `${id}-nh`} onChange={(e) => setName(e.target.value)} data-testid="insult-name" translate="no" />
      </div>
      <Scale id={`${id}-w`.replace(/:/g, '')} ask={T.insultForm.weight} low={T.insultForm.low} high={T.insultForm.high} value={weight ?? undefined} onPick={(n) => setWeight(n)} canSkip={false} />
      {small ? null : (
        <>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-w`} className="font-semibold">{T.insultForm.word}</label>
            <p id={`${id}-wh`} className="muted">{T.insultForm.wordHint}</p>
            <input id={`${id}-w`} className="field" value={word} aria-describedby={`${id}-wh`} onChange={(e) => setWord(e.target.value)} data-testid="insult-word"
              autoCapitalize="off" autoCorrect="off" spellCheck={false} translate="no" />
          </div>
          <button type="button" className="chip self-start" aria-pressed={later} onClick={() => setLater(!later)} data-testid="insult-later">{T.insultForm.later}</button>
        </>
      )}
      <div className="row">
        <Btn look="main" disabled={!name.trim()} onClick={save} id="insult-save">{saveWord ?? T.insultForm.save}</Btn>
        {onCancel ? <Btn look="text" onClick={onCancel}>{T.insultForm.cancel}</Btn> : null}
      </div>
    </div>
  );
}
