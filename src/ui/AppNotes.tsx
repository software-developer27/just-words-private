// The notes button: while you use the app, mark a text that is unclear or wrong, or write down a problem or an idea.
// Press the button, tap the text, say what is wrong. Later, save all notes as one file for the pipeline (step 07A).
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { VERSION } from '../config';
import { T } from '../content/texts';
import { newId } from '../data/actions';
import { notesFile, notesFileName } from '../data/appNotes';
import { isoLocal } from '../data/dates';
import { useApp } from '../state/app';
import { Btn, Choice, Page, saveFile } from './kit';
import { Icon } from './icons';

/** The words of what was tapped: its text, or the name of an icon or a field. */
function wordsOf(start: Element): string {
  for (let el: Element | null = start; el && el !== document.body; el = el.parentElement) {
    const text = (el instanceof HTMLElement ? el.innerText : '').trim() || el.getAttribute('aria-label') || el.getAttribute('placeholder') || '';
    if (text) return text.replace(/\s*\n\s*/g, ' / ').slice(0, 300);
  }
  return '';
}

type Mode = 'closed' | 'ask' | 'tap' | 'text' | 'idea';

export function NotesButton() {
  const { store, notes, setNotes } = useApp();
  const { pathname } = useLocation();
  const [mode, setMode] = useState<Mode>('closed');
  const [text, setText] = useState('');
  const [reason, setReason] = useState('');
  const [comment, setComment] = useState('');
  const [better, setBetter] = useState('');
  const [page, setPage] = useState('');
  const [said, setSaid] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = mode === 'ask' || mode === 'text' || mode === 'idea';

  useEffect(() => { const d = dialog.current; if (!d) return; if (sheet && !d.open) d.showModal(); if (!sheet && d.open) d.close(); }, [sheet]);
  useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(false), 2500); return () => clearTimeout(t); }, [said]);

  // While you choose a text, a tap marks it and does nothing else.
  useEffect(() => {
    if (mode !== 'tap') return;
    document.documentElement.classList.add('tapping');
    const onTap = (e: MouseEvent) => {
      const el = e.target as Element;
      if (el.closest('.tap-bar')) return;
      e.preventDefault(); e.stopPropagation();
      const w = wordsOf(el);
      if (w) { setText(w); setMode('text'); }
    };
    document.addEventListener('click', onTap, true);
    return () => { document.documentElement.classList.remove('tapping'); document.removeEventListener('click', onTap, true); };
  }, [mode]);

  const close = useCallback(() => { setMode('closed'); setText(''); setReason(''); setComment(''); setBetter(''); }, []);
  const save = () => {
    const now = new Date();
    setNotes([...notes, { id: newId(now), at: isoLocal(now), version: VERSION, page, text, reason, comment: comment.trim(), better: better.trim() }]);
    close(); setSaid(true);
  };
  if (!store.settings.noteButton || pathname === '/app-notes') return null;
  const A = T.appNotes;
  return (
    <>
      {mode === 'closed' ? (
        <button type="button" className={`note-fab${pathname === '/do' ? ' low' : ''}`} aria-label={A.open} title={A.open} onClick={() => { setPage(document.title); setMode('ask'); }} data-testid="note-button"><Icon name={said ? 'check' : 'pen'} /></button>
      ) : null}
      <span className="sr-only-live" role="status">{said ? A.saved : ''}</span>
      {mode === 'tap' ? <div className="tap-bar" role="status"><span>{A.tapText}</span><button type="button" onClick={close}>{A.stopTap}</button></div> : null}
      <dialog ref={dialog} className="sheet" aria-labelledby="note-title" onClose={() => { if (sheet) close(); }}>
        <div className="sheet-in">
          <h2 id="note-title">{A.title}</h2>
          {mode === 'ask' ? (
            <>
              <p>{A.what}</p>
              <Btn onClick={() => setMode('tap')} id="note-text">{A.aText}</Btn>
              <Btn onClick={() => setMode('idea')} id="note-idea">{A.else}</Btn>
            </>
          ) : mode === 'text' ? (
            <>
              <p className="font-semibold">{A.theText}</p>
              <p className="quote" data-testid="note-marked">{text}</p>
              <Choice id="reason" label={A.reason} value={reason} onPick={setReason} options={[A.r1, A.r2, A.r3, A.r4].map((r) => [r, r] as [string, string])} chips />
              <label htmlFor="n-comment" className="font-semibold">{A.comment}</label>
              <textarea id="n-comment" className="field" value={comment} onChange={(e) => setComment(e.target.value)} data-testid="note-comment" />
              <label htmlFor="n-better" className="font-semibold">{A.better}</label>
              <textarea id="n-better" className="field" value={better} onChange={(e) => setBetter(e.target.value)} data-testid="note-better" />
              <Btn look="main" onClick={save} disabled={!reason && !comment.trim() && !better.trim()} id="app-note-save">{A.save}</Btn>
            </>
          ) : mode === 'idea' ? (
            <>
              <label htmlFor="n-idea" className="font-semibold">{A.idea}</label>
              <textarea id="n-idea" className="field" value={comment} onChange={(e) => setComment(e.target.value)} data-testid="note-comment" />
              <Btn look="main" onClick={save} disabled={!comment.trim()} id="app-note-save">{A.save}</Btn>
            </>
          ) : null}
          <Btn look="text" onClick={close}>{A.cancel}</Btn>
        </div>
      </dialog>
    </>
  );
}

export function AppNotesPage() {
  const { notes, setNotes } = useApp();
  const [sure, setSure] = useState(false);
  const A = T.appNotes;
  return (
    <Page title={A.title} back={{ to: '/settings', label: T.settings.back }} name="app-notes">
      {notes.length === 0 ? <p className="muted">{A.none}</p> : (
        <>
          <div className="stack">
            <Btn look="main" onClick={() => { const now = new Date(); saveFile(notesFileName(now), notesFile(notes, now), 'text/markdown'); }} id="notes-file"><Icon name="save" size={20} />{A.file}</Btn>
            <p className="muted">{A.fileHint}</p>
          </div>
          <ul>
            {notes.map((n) => (
              <li key={n.id} className="sign">
                <span className="muted">{n.page}</span>
                {n.text ? <span className="quote">{n.text}</span> : null}
                {[n.reason, n.comment].filter(Boolean).map((x) => <span key={x} className="pre">{x}</span>)}
                {n.better ? <span className="font-semibold pre">{n.better}</span> : null}
                <Btn look="text" onClick={() => setNotes(notes.filter((x) => x !== n))}>{A.remove}</Btn>
              </li>
            ))}
          </ul>
          {sure ? (
            <div className="panel-soft" role="alert"><p>{A.clearAsk}</p><div className="row"><Btn look="main" onClick={() => { setNotes([]); setSure(false); }} id="notes-clear-yes">{A.clearYes}</Btn><Btn look="text" onClick={() => setSure(false)}>{A.cancel}</Btn></div></div>
          ) : <Btn look="text" onClick={() => setSure(true)} id="notes-clear">{A.clear}</Btn>}
        </>
      )}
    </Page>
  );
}
