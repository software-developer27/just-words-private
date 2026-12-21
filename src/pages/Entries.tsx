// My entries: every finished exercise and every note, newest first, with a search. And one entry on its own page.
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { T } from '../content/texts';
import { exerciseById } from '../content/exercises';
import { MEASURES } from '../content/measures';
import { addNote, changeEntry, deleteEntry } from '../data/actions';
import { dayHere, fmtLong, ms } from '../data/dates';
import type { Entry } from '../data/schema';
import { asText } from '../engine/exercise';
import { useApp } from '../state/app';
import { Btn, Page, ratingLines } from '../ui/kit';
import { ExerciseLink } from './ExercisePage';
import { Covered } from '../ui/Covered';

const when = (e: Entry) => { const d = new Date(ms(e.at)); return `${fmtLong(dayHere(e.at))}, ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
const words = (e: Entry) => [...e.answers.map((a) => asText(a.value)), e.note].filter(Boolean);

export function EntryRow({ entry }: { entry: Entry }) {
  const a = entry.exerciseId ? entry.answers.find((x) => !(typeof x.value === 'number')) : undefined;
  const first = a ? asText(a.value) : undefined;
  return (
    <li>
      <Link to={`/entry/${entry.id}`} className="entry-row" data-testid="entry-row">
        <span className="split">
          <span className="toc-title two-lines">{entry.exerciseId ? entry.title : <Covered text={entry.note} still />}</span>
        </span>
        {first ? <span className="two-lines"><Covered text={first} whole={a?.covered} still /></span> : null}
        <span className="muted">{when(entry)}{entry.finished ? '' : `, ${T.entries.unfinished}`}</span>
      </Link>
    </li>
  );
}

export function Entries() {
  const { store, update } = useApp();
  const [search, setSearch] = useState('');
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState('');
  const s = search.trim().toLowerCase();
  const list = [...store.entries].reverse().filter((e) => !s || [e.title, ...words(e), ...e.tags].some((t) => t.toLowerCase().includes(s)));
  return (
    <Page title={T.entries.title} name="entries">
      {writing ? (
        <div className="panel-soft">
          <label htmlFor="new-note" className="font-semibold">{T.entries.noteLabel}</label>
          <textarea id="new-note" className="field" translate="no" autoFocus value={text} onChange={(e) => setText(e.target.value)} data-testid="new-note" />
          <div className="row">
            <Btn look="main" disabled={!text.trim()} onClick={() => { update((x, now) => addNote(x, T.entries.noteTitle, text, now)); setText(''); setWriting(false); }} id="note-save">{T.entries.saveNote}</Btn>
            <Btn look="text" onClick={() => setWriting(false)}>{T.entry.cancel}</Btn>
          </div>
        </div>
      ) : <Btn onClick={() => setWriting(true)} id="note-new">{T.entries.write}</Btn>}
      {store.entries.length > 3 ? (
        <input className="field" type="search" value={search} aria-label={T.entries.search} placeholder={T.entries.search} onChange={(e) => setSearch(e.target.value)} data-testid="search" />
      ) : null}
      {list.length ? <ul>{list.map((e) => <EntryRow key={e.id} entry={e} />)}</ul> : <p className="muted" data-testid="entries-none">{store.entries.length ? T.entries.noMatch : T.entries.none}</p>}
    </Page>
  );
}

export function EntryPage() {
  const { id = '' } = useParams();
  const { store, update } = useApp();
  const nav = useNavigate();
  const [sure, setSure] = useState(false);
  const e = store.entries.find((x) => x.id === id);
  const back = { to: '/entries', label: T.entry.back };
  if (!e) return <Page title={T.entries.title} back={back} name="entry"><p>{T.entry.gone}</p></Page>;
  const lines = ratingLines(MEASURES, e.before, e.after);
  return (
    <Page title={e.title} back={back} name="entry">
      <div className="stack">
        <p className="muted">{when(e)}{e.finished ? '' : `, ${T.entries.unfinished}`}</p>
        {lines.map((l) => <p key={l}>{l}</p>)}
      </div>
      {e.answers.map((a, k) => (
        <section key={a.step} className="stack !gap-1">
          {a.in && e.answers[k - 1]?.in !== a.in ? <h2 className="!text-base">{a.in}</h2> : null}
          {a.ask ? <h2 className="!text-base muted">{a.ask}</h2> : null}
          {Array.isArray(a.value) && typeof a.value[0] === 'object'
            ? <dl className="stack">{(a.value as { label: string; text: string }[]).map((p, i) => <div key={i}><dt className="font-semibold"><Covered text={p.label} /></dt><dd className="pre"><Covered text={p.text} /></dd></div>)}</dl>
            : Array.isArray(a.value) ? <ul className="list-disc pl-6">{(a.value as string[]).map((v, i) => <li key={i}><Covered text={v} /></li>)}</ul>
            : <p className="pre"><Covered text={String(a.value)} whole={a.covered} /></p>}
        </section>
      ))}
      <div className="stack">
        <label htmlFor="entry-note" className="font-semibold">{T.entry.note}</label>
        <textarea id="entry-note" translate="no" className="field !min-h-[6rem]" value={e.note} onChange={(x) => update((s, now) => changeEntry(s, e.id, { note: x.target.value }, now))} data-testid="entry-note" />
      </div>
      {e.tags.length ? <p><span className="font-semibold">{T.entry.tags}:</span> {e.tags.join(', ')}</p> : null}
      {e.exerciseId && exerciseById(e.exerciseId) ? <ExerciseLink id={e.exerciseId} words={T.entry.again} /> : null}
      {sure ? (
        <div className="panel-soft" role="alert">
          <p>{T.entry.deleteAsk}</p>
          <div className="row"><Btn look="main" onClick={() => { nav('/entries', { replace: true }); update((s) => deleteEntry(s, e.id)); }} id="entry-delete-yes">{T.entry.deleteYes}</Btn><Btn look="text" onClick={() => setSure(false)}>{T.entry.cancel}</Btn></div>
        </div>
      ) : <Btn look="text" onClick={() => setSure(true)} id="entry-delete">{T.entry.delete}</Btn>}
    </Page>
  );
}
