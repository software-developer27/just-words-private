// My own words: the sentences you chose to keep, newest first. Removing one keeps the entry in My entries.
import { useState } from 'react';
import { T, fill } from '../content/texts';
import { removeKept } from '../data/actions';
import { dayHere, fmtShort } from '../data/dates';
import { useApp } from '../state/app';
import { Btn, Page } from '../ui/kit';
import { Covered } from '../ui/Covered';

export function OwnWords() {
  const { store, update } = useApp();
  const [gone, setGone] = useState<string | null>(null);
  const list = [...store.kept].filter((k) => !k.removed && k.lines.length).sort((a, b) => b.at.localeCompare(a.at));
  return (
    <Page title={T.ownWords.title} name="own-words">
      <p>{T.ownWords.intro}</p>
      {gone ? (
        <div className="panel-soft !flex-row flex-wrap items-center justify-between" role="status">
          <span>{T.ownWords.removed}</span>
          <Btn look="text" onClick={() => { update((s, now) => removeKept(s, gone, false, now)); setGone(null); }} id="kept-undo">{T.ownWords.undo}</Btn>
        </div>
      ) : null}
      {list.length === 0 ? <p className="muted" data-testid="own-words-empty">{T.ownWords.empty}</p> : (
        <ul className="stack">
          {list.map((k) => (
            <li key={k.id} className="kept" data-testid="kept">
              <div className="mine-block stack !gap-1">{k.lines.map((l, i) => <p key={i} className="pre"><Covered text={l} /></p>)}</div>
              <p className="muted">{fill(T.ownWords.meta, { label: k.label, exercise: k.title, date: fmtShort(dayHere(k.at)) })}</p>
              <Btn look="text" onClick={() => { update((s, now) => removeKept(s, k.id, true, now)); setGone(k.id); }} id="kept-remove">{T.ownWords.remove}</Btn>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
