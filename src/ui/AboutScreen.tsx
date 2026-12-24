// "What is this about?": the first screen of an exercise that works on one insult, one remark or one word.
import { useId, useState } from 'react';
import { T } from '../content/texts';
import type { AboutKind } from '../content/types';
import type { About, Store } from '../data/schema';
import { lightestFirst } from '../engine/insults';
import { Covered } from './Covered';
import { InsultDraft } from './InsultForm';
import { hurtsLine } from './hurts';
import { arrowKeys } from './kit';
import type { Env } from './steps/writing';

/** The last three "few words from today", newest first. */
const lastNames = (s: Store) => [...new Set([...s.entries].reverse().map((e) => e.about?.name).filter((x): x is string => !!x))].slice(0, 3);

/** part = "part 2 of 3", for an exercise in parts: each old insult has its own. */
export function AboutScreen({ kind, env, set, part }: { kind: AboutKind; env: Env; set: (a: About | undefined) => void; part?: string }) {
  const { ex, store } = env, about = env.open.about;
  const id = useId();
  const [side, setSide] = useState<'old' | 'today' | null>(kind === 'old-or-today' ? (about?.insult ? 'old' : about?.name !== undefined ? 'today' : null) : null);
  const [adding, setAdding] = useState(!!env.open.drafts?.['insult:about']);
  const [peek, setPeek] = useState<string | null>(null);
  const [typing, setTyping] = useState(kind === 'sentence' && !!about?.sentence && !about.insult);
  const show = kind === 'old-or-today' ? side : kind === 'old' ? 'old' : kind === 'today' ? 'today' : null;
  const insults = lightestFirst(store.insults);

  const oldList = (
    <div className="stack">
      <div className="stack" role="radiogroup" aria-label={T.about.old} onKeyDown={arrowKeys}>
        {insults.map((i, n) => (
          <button key={i.id} type="button" role="radio" aria-checked={about?.insult === i.id} tabIndex={about?.insult === i.id || (!about?.insult && n === 0) ? 0 : -1}
            className={`choice${i.state === 'later' ? ' muted' : ''}`} onClick={() => set({ insult: i.id })} data-testid={`about-insult-${n}`} translate="no">
            <span>{i.name}</span>
            <span className="block muted font-normal">{i.state === 'later' ? T.about.later : hurtsLine(i)}</span>
          </button>
        ))}
      </div>
      {ex.aboutNoName ? <button type="button" className="choice" aria-pressed={!!about?.unnamed} onClick={() => set({ unnamed: true })} data-testid="about-unnamed">{T.about.noName}</button> : null}
      {/* What you did last counts: typing here takes the mark off the list above, and a tap on the list marks that one again. */}
      {adding ? <InsultDraft at="about" env={env} onType={() => { if (about?.insult || about?.unnamed) set(undefined); }} onDone={() => setAdding(false)} onCancel={() => setAdding(false)} />
        : <button type="button" className="btn btn-line self-start" onClick={() => setAdding(true)} data-testid="about-add">{T.about.addOld}</button>}
    </div>
  );

  const today = (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${id}-t`} className="font-semibold">{T.about.todayField}</label>
      {ex.aboutHint ? <p className="muted">{ex.aboutHint}</p> : null}
      <input id={`${id}-t`} className="field" value={about?.name ?? ''} placeholder={T.about.todayExample} onChange={(e) => set({ name: e.target.value })} data-testid="about-today" translate="no" />
      {lastNames(store).length ? <div className="row pt-1">{lastNames(store).map((n) => <button key={n} type="button" className="chip" aria-pressed={about?.name === n} onClick={() => set({ name: n })} translate="no"><Covered text={n} still /></button>)}</div> : null}
    </div>
  );

  return (
    <>
      <h2 className="ask">{T.about.heading}</h2>
      {kind === 'old-or-today' ? (
        <div className="row" role="radiogroup" aria-label={T.about.heading} onKeyDown={arrowKeys}>
          <button type="button" role="radio" aria-checked={side === 'today'} tabIndex={side !== 'old' ? 0 : -1} className="choice !w-auto flex-auto" onClick={() => { setSide('today'); set({ name: '' }); }} data-testid="about-side-today">{T.about.today}</button>
          <button type="button" role="radio" aria-checked={side === 'old'} tabIndex={side === 'old' ? 0 : -1} className="choice !w-auto flex-auto" onClick={() => { setSide('old'); set(undefined); }} data-testid="about-side-old">{T.about.old}</button>
        </div>
      ) : null}
      {show === 'old' ? oldList : null}
      {show === 'today' ? today : null}
      {kind === 'word' ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-w`} className="font-semibold">{T.about.word}</label>
          <p className="muted">{ex.aboutHint ?? T.about.wordHint}</p>
          <input id={`${id}-w`} className="field" value={about?.word ?? ''} onChange={(e) => set({ ...(about?.insult ? { insult: about.insult } : {}), word: e.target.value })}
            autoCapitalize="off" autoCorrect="off" spellCheck={false} translate="no" data-testid="about-word" />
          {store.covered.some((c) => !c.off) ? (
            <div className="stack pt-2">
              <p className="font-semibold">{T.about.wordChoose}</p>
              <div className="row">
                {/* One button for each word: the first tap shows it, the second chooses it. It stays the same button, so the keyboard keeps its place. */}
                {store.covered.filter((c) => !c.off).map((c) => (
                  <button key={c.key} type="button" translate="no" data-testid={peek === c.key ? undefined : 'cover-bar'}
                    className={peek === c.key ? 'chip mine-chip' : 'cover'} aria-pressed={peek === c.key ? about?.word === c.word : undefined}
                    aria-label={peek === c.key ? undefined : T.covered.bar} title={peek === c.key ? undefined : T.covered.bar}
                    style={peek === c.key ? undefined : { width: `${Math.min(18, Math.max(2.5, c.word.length * 0.55))}em` }}
                    onClick={() => (peek === c.key ? set({ ...(about?.insult ? { insult: about.insult } : {}), word: c.word }) : setPeek(c.key))}>
                    {peek === c.key ? c.word : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
      {kind === 'sentence' ? (
        <div className="stack">
          <p className="font-semibold">{T.about.sentence}</p>
          <div className="stack" role="radiogroup" aria-label={T.about.sentence} onKeyDown={arrowKeys}>
            {insults.filter((i) => i.sentence.trim()).map((i, n) => (
              <button key={i.id} type="button" role="radio" aria-checked={about?.insult === i.id} tabIndex={about?.insult === i.id || (!about?.insult && n === 0) ? 0 : -1} className="choice"
                onClick={() => { setTyping(false); set({ insult: i.id, sentence: i.sentence }); }} translate="no">
                <span>{i.name}</span>
                {about?.insult === i.id ? <span className="block font-normal pt-1"><Covered text={i.sentence} still /></span> : null}
                {about?.insult === i.id && part ? <span className="block muted font-normal pt-1" data-testid="about-part">{part}</span> : null}
              </button>
            ))}
          </div>
          {typing ? (
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-s`} className="font-semibold">{T.about.typeSentence}</label>
              <textarea id={`${id}-s`} className="field !min-h-[5rem]" value={about?.sentence ?? ''} onChange={(e) => set({ sentence: e.target.value })} translate="no" data-testid="about-sentence" />
            </div>
          ) : <button type="button" className="btn btn-line self-start" onClick={() => { setTyping(true); set({ sentence: '' }); }} data-testid="about-type-sentence">{T.about.typeSentence}</button>}
        </div>
      ) : null}
    </>
  );
}
