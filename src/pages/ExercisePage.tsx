// One exercise before you start it: what it is for, the choice of form, a line to read, why it can help (with "Good to know"),
// earlier times and your notes. The address says what it is about (an old insult, a step of a way), so Start knows.
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { T, fill } from '../content/texts';
import { exerciseById } from '../content/exercises';
import type { Exercise, Form } from '../content/types';
import { carryOn, changeOpen, setExerciseNote, startExercise, type StartWith } from '../data/actions';
import type { For, Store } from '../data/schema';
import { formsOf, lastAnswer, nextPart, sameOpen, stepsOf } from '../engine/exercise';
import { screensNow } from '../engine/shown';
import { cardLines } from '../engine/tokens';
import { useApp } from '../state/app';
import { Btn, Page } from '../ui/kit';
import { Tabs } from '../ui/Tabs';
import { Passage } from '../ui/steps/writing';
import { Covered } from '../ui/Covered';
import { aboutInsult, isWide } from '../ui/start';
import { EntryRow } from './Entries';

const TABS = ['start', 'why', 'notes'];

/** The forms you can choose now: on a computer the longest first, on a phone the shortest. */
export function formsToChoose(ex: Exercise, s: Store, wide: boolean): Form[] {
  const can = formsOf(ex).filter((f) => f.needs !== 'calm-sentence' || lastAnswer(s.entries, 'one-calm-sentence', 'mine'))
    .filter((f) => f.needs !== 'reasons' || cardLines(s, 'my-reasons').length > 0 || lastAnswer(s.entries, 'my-reasons', 'reasons'));
  return [...can].sort((a, b) => (wide ? b.minutes - a.minutes : a.minutes - b.minutes));
}

export function ExercisePage() {
  const { id = '' } = useParams();
  const ex = exerciseById(id);
  const [q, setQ] = useSearchParams();
  const { store, update } = useApp();
  const nav = useNavigate();
  const wide = isWide();
  const forms = ex ? formsToChoose(ex, store, wide) : [];
  const [chosen, setChosen] = useState<string | undefined>(q.get('form') ?? undefined);
  const [editing, setEditing] = useState(false);
  if (!ex) return <Navigate to="/exercises" replace />;
  const tab = TABS.includes(q.get('tab') ?? '') ? q.get('tab')! : 'start';
  const fixedPart = q.get('part') ? Number(q.get('part')) : undefined;
  const form = forms.find((f) => f.id === chosen) ?? (chosen ? ex.forms?.find((f) => f.id === chosen) : undefined) ?? forms[0];
  const insult = store.insults.find((i) => i.id === q.get('insult'));
  const forKind = q.get('for') as For['kind'] | null;
  const w: StartWith = { form: form?.id };
  if (insult) {
    w.about = aboutInsult(store, ex, insult, form?.id);
    if (forKind) w.for = { insult: insult.id, kind: forKind, ...(q.get('step') !== null ? { step: Number(q.get('step')) } : {}) };
  }
  // "In three parts": each old insult has its own parts. Without one, the part is known only after "What is this about?".
  if (fixedPart || insult) w.part = fixedPart ?? nextPart(store, ex, form, w.about);
  const part = w.part ?? (form?.parts ? 1 : undefined);
  const mine = store.entries.filter((e) => e.exerciseId === ex.id).reverse();
  // You are in the middle of this exercise: it is open, or it waits. Opened for another old insult, it starts fresh.
  const isOpen = sameOpen(store.open, ex.id, w);
  const waits = isOpen ? undefined : mine.find((e) => e.waiting && !e.finished && sameOpen({ ...e, exerciseId: ex.id }, ex.id, w));
  const middle = isOpen || !!waits;
  const stopped = isOpen ? store.open! : waits?.resume ? { ...waits, exerciseId: ex.id, tags: [], timer: null, ...waits.resume } : null;
  const start = (how?: { again?: boolean; ladderEdit?: boolean }) => {
    update((s, now) => {
      if (!middle || how) return startExercise(s, ex, now, undefined, { ...w, ladderEdit: how?.ladderEdit });
      const x = isOpen ? s : carryOn(s, waits!.id, now);
      return w.for && x.open && !x.open.for ? changeOpen(x, { for: w.for }, now) : x; // it counts for the way from here on
    });
    nav('/do');
  };
  const steps = stepsOf(ex, form?.id, part);
  return (
    <Page title={ex.title} back={{ to: '/exercises', label: T.exercises.title }} name="exercise">
      <p className="muted -mt-3">{fill(T.exercise.under, { kind: T.kinds[ex.kind], time: ex.time })}</p>
      {insult ? <p className="mine-line" translate="no">{fill(T.about.line, { what: insult.name })}</p> : null}
      <Tabs label={T.exercise.parts} value={tab} onChange={(t) => setQ((p) => { const n = new URLSearchParams(p); if (t === 'start') n.delete('tab'); else n.set('tab', t); return n; }, { replace: true })} tabs={[
        { id: 'start', label: T.exercise.tabStart, panel: (
          <div className="flex flex-col gap-6">
            <div className="stack"><h2>{T.exercise.aim}</h2><p>{ex.aim}</p></div>
            {forms.length > 1 && !fixedPart ? (
              <div className="stack">
                <h2 id="form-h">{T.exercise.formAsk}</h2>
                <div className="stack" role="radiogroup" aria-labelledby="form-h">
                  {forms.map((f) => (
                    <button key={f.id} type="button" role="radio" aria-checked={f.id === form?.id} className="choice" onClick={() => setChosen(f.id)} data-testid={`form-${f.id}`}>
                      <span>{f.title}</span><span className="block muted font-normal">{f.time}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : form && forms.length > 1 ? <p className="font-semibold">{form.title}{part && form.parts ? ` · ${fill(T.today.part, { n: part, total: form.parts.length })}` : ''}</p> : null}
            {ex.passage ? <div className="stack"><h2>{T.exercise.passage}</h2><Passage id={ex.passage} /></div> : null}
            <div className="stack">
              <h2>{T.exercise.whatYouDo}</h2>
              <ol className="list-decimal pl-6 stack !gap-1">{steps.map((s, i) => <li key={i}>{T.stepNames[s.do]}</li>)}</ol>
            </div>
            {stopped ? <p className="muted">{fill(T.today.openAt, { part: stopped.place + 1, parts: screensNow(store, ex, stopped).length })} {T.today.openSaved}</p> : null}
            <details className="good" data-testid="good-to-know">
              <summary className="btn btn-text">{T.exercise.good}</summary>
              <ul className="list-disc pl-6 stack !gap-1.5 pt-2">{ex.good.map((g) => <li key={g}>{g}</li>)}</ul>
            </details>
            <div className="stack">
              <Btn look="main" onClick={() => start()} id="start">{middle ? fill(T.today.carryOn, { exercise: ex.title }) : T.exercise.start}</Btn>
              {middle ? <Btn onClick={() => start({ again: true })} id="start-again">{T.exercise.startAgain}</Btn> : null}
              {ex.id === 'word-appears' ? <Btn onClick={() => start({ ladderEdit: true })} id="ladder-words">{T.exercise.ladder}</Btn> : null}
            </div>
          </div>
        ) },
        { id: 'why', label: T.exercise.tabWhy, panel: (
          <div className="stack">{ex.why.map((p, i) => <p key={i}>{p}</p>)}</div>
        ) },
        { id: 'notes', label: T.exercise.tabNotes, panel: (
          <div className="flex flex-col gap-7">
            {/* Covered words stay under grey bars here too; only "Change my notes" opens the field. */}
            <div className="stack">
              {editing ? (
                <>
                  <label htmlFor="ex-note" className="font-semibold">{T.exercise.notesLabel}</label>
                  <p id="ex-note-h" className="muted">{T.exercise.notesHint}</p>
                  <textarea id="ex-note" className="field" aria-describedby="ex-note-h" autoFocus value={store.exerciseNotes[ex.id]?.text ?? ''}
                    onChange={(e) => update((s, now) => setExerciseNote(s, ex.id, e.target.value, now))} data-testid="exercise-note" translate="no" />
                  <Btn onClick={() => setEditing(false)} id="exercise-note-done">{T.entry.noteDone}</Btn>
                </>
              ) : (
                <>
                  <h2 className="!text-base">{T.exercise.notesLabel}</h2>
                  {store.exerciseNotes[ex.id]?.text.trim() ? <p className="pre" data-testid="exercise-note-text"><Covered text={store.exerciseNotes[ex.id].text} /></p> : null}
                  <Btn look="text" onClick={() => setEditing(true)} id="exercise-note-change">{store.exerciseNotes[ex.id]?.text.trim() ? T.exercise.notesChange : T.exercise.notesWrite}</Btn>
                </>
              )}
            </div>
            <div className="stack">
              <h2>{T.exercise.earlier}</h2>
              {mine.length ? <ul>{mine.map((e) => <EntryRow key={e.id} entry={e} />)}</ul> : <p className="muted">{T.exercise.earlierNone}</p>}
            </div>
          </div>
        ) },
      ]} />
    </Page>
  );
}

export const ExerciseLink = ({ id, words }: { id: string; words: string }) => <Link className="btn btn-line self-start" to={`/exercise/${id}`}>{words}</Link>;
