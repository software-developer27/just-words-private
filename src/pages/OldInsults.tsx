// Old insults: the list the main focus is built on; one insult with its sentence and history; the next insult with its way;
// choosing a way; and the two questions after seven days. Short names are shown here, never on Today.
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { T, fill } from '../content/texts';
import { LIST, MONTH, PICTURE_WORK, WAYS, exerciseById, wayById } from '../content/exercises';
import { MEASURES } from '../content/measures';
import { answerCheck, changeInsult, deleteInsult, endCheck, hideCheck, setInsultState, setWeight, startWay, stopWay } from '../data/actions';
import { appDay, dayHere, fmtShort } from '../data/dates';
import type { Insult, InsultState } from '../data/schema';
import { lastAnswer } from '../engine/exercise';
import { entriesAbout, isHeavy, lightestFirst, onItsWay, suggestInsult } from '../engine/insults';
import { useApp } from '../state/app';
import { Btn, Page, Scale, Section } from '../ui/kit';
import { Bar, Covered } from '../ui/Covered';
import { InsultForm } from '../ui/InsultForm';
import { hurtsLine } from '../ui/hurts';
import { exerciseLink, isWide, wayStart } from '../ui/start';

const GROUPS: InsultState[] = ['next', 'resting', 'list', 'done', 'later'];

/** The quiet label next to a name. */
export function stateLabel(i: Insult): string {
  const w = wayById(i.way);
  if (i.state === 'next' && w) return fill(T.insults.stateNext, { n: Math.min(i.step + 1, w.steps.length), total: w.steps.length });
  if (i.state === 'resting' && i.checkDue) return fill(T.insults.stateResting, { date: fmtShort(i.checkDue) });
  return T.insults.groups[i.state === 'next' || i.state === 'resting' ? 'list' : i.state];
}

export function OldInsults() {
  const { store } = useApp();
  const [q] = useSearchParams();
  const [adding, setAdding] = useState(q.get('add') === '1');
  const notes = lastAnswer(store.entries, LIST, 'same');
  const all = lightestFirst(store.insults);
  return (
    <Page title={T.insults.title} name="old-insults">
      {adding ? <InsultForm onDone={() => setAdding(false)} />
        : <Btn look="main" onClick={() => setAdding(true)} id="add-insult">{T.insults.add}</Btn>}
      {all.length === 0 ? <p className="muted" data-testid="insults-empty">{T.insults.empty}</p> : null}
      {GROUPS.map((g) => {
        const list = all.filter((i) => i.state === g);
        return list.length ? (
          <Section key={g} id={`grp-${g}`} title={T.insults.groups[g]}>
            <ul>
              {list.map((i) => (
                <li key={i.id}>
                  <Link to={`/old-insults/${i.id}`} className="entry-row" data-testid="insult-row">
                    <span className="split"><span className="toc-title" translate="no">{i.name}</span><span className="muted">{stateLabel(i)}</span></span>
                    {hurtsLine(i) ? <span className="muted">{hurtsLine(i)}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        ) : null;
      })}
      {notes && typeof notes.value === 'string' ? <Section id="notes-h" title={T.insults.notes}><p className="pre"><Covered text={notes.value} /></p></Section> : null}
    </Page>
  );
}

function History({ i }: { i: Insult }) {
  const list = entriesAbout(useApp().store, i.id).filter((e) => e.finished);
  if (!list.length) return null;
  // Two numbers, always in the same places: a skipped one is a dash. Nothing if both were skipped.
  const cell = (r: Record<string, number | null>) => { const two = [r.hurt, r.belief]; return two.some((n) => typeof n === 'number') ? two.map((n) => (typeof n === 'number' ? n : '–')).join(' · ') : ''; };
  return (
    <Section id="hist-h" title={T.insults.history}>
      <table className="plain">
        <thead><tr><th scope="col">{T.insults.date}</th><th scope="col">{T.insults.exercise}</th><th scope="col" className="num">{T.insults.before}</th><th scope="col" className="num">{T.insults.after}</th></tr></thead>
        <tbody>{list.map((e) => <tr key={e.id}><td>{fmtShort(dayHere(e.at))}</td><td>{e.title}</td><td className="num">{cell(e.before)}</td><td className="num">{cell(e.after)}</td></tr>)}</tbody>
      </table>
      <p className="muted">{T.insults.cells}</p>
    </Section>
  );
}

export function InsultPage() {
  const { id = '' } = useParams();
  const { store, update } = useApp();
  const nav = useNavigate();
  const [editing, setEditing] = useState(false);
  const [sure, setSure] = useState(false);
  const [stopped, setStopped] = useState(false);
  const i = store.insults.find((x) => x.id === id);
  const back = { to: '/old-insults', label: T.insults.back };
  if (!i) return <Page title={T.insults.title} back={back} name="insult"><p>{T.insults.gone}</p></Page>;
  const ws = wayStart(store, i, isWide());
  return (
    <Page title={i.name} back={back} name="insult" mine>
      <p className="muted -mt-3">{stateLabel(i)}</p>
      {stopped ? <p role="status" className="panel-soft">{T.insults.stopped}</p> : null}
      {editing ? <EditInsult i={i} done={() => setEditing(false)} /> : (
        <>
          <Scale id="insult-weight" ask={T.insults.weight} low={T.insultForm.low} high={T.insultForm.high} value={i.weight ?? undefined} canSkip={false}
            onPick={(n) => update((s, now) => setWeight(s, i.id, n, now))} />
          {i.word ? <div className="stack !gap-1"><p className="font-semibold">{T.insults.word}</p><p><Bar text={i.word} /></p></div> : null}
          {i.sentence ? <div className="stack !gap-1"><p className="font-semibold">{T.insults.sentence}</p><p className="mine-block"><Covered text={i.sentence} /></p></div> : null}
          {i.truer ? <div className="stack !gap-1"><p className="font-semibold">{T.insults.truer}</p><p className="mine-block"><Covered text={i.truer} /></p></div> : null}
        </>
      )}
      <History i={i} />
      <div className="stack">
        {i.state === 'next' && ws ? (
          <>
            <Link className="btn btn-main" to={exerciseLink(ws.ex, ws.with)} data-testid="carry-on-way">{T.insults.carryOn}</Link>
            <Btn onClick={() => { update((s, now) => stopWay(s, i.id, now)); setStopped(true); }} id="stop-way">{T.insults.stopWay}</Btn>
          </>
        ) : <Link className="btn btn-main" to={`/ways/${i.id}`} data-testid="start-way">{T.insults.startWay}</Link>}
        <Link className="btn btn-line" to={`/check/${i.id}`} data-testid="check-now">{T.insults.check}</Link>
        <Link className="btn btn-line" to={exerciseLink(MONTH, { for: { insult: i.id, kind: 'month' } })} data-testid="month-now">{exerciseById(MONTH)!.title}</Link>
        {i.state === 'later' ? <Btn onClick={() => update((s, now) => setInsultState(s, i.id, 'list', now))} id="back-on-list">{T.insults.backOnList}</Btn>
          : <Btn onClick={() => update((s, now) => setInsultState(s, i.id, 'later', now))} id="mark-later">{T.insults.markLater}</Btn>}
        {i.state !== 'done' ? <Btn onClick={() => update((s, now) => setInsultState(s, i.id, 'done', now))} id="mark-done">{T.insults.markDone}</Btn>
          : <Btn onClick={() => update((s, now) => setInsultState(s, i.id, 'list', now))} id="back-on-list-2">{T.insults.backOnList}</Btn>}
        {editing ? null : <Btn look="text" onClick={() => setEditing(true)} id="edit-insult">{T.insults.edit}</Btn>}
        {sure ? (
          <div className="panel-soft" role="alert">
            <p>{T.insults.deleteAsk}</p>
            <div className="row">
              <Btn look="main" onClick={() => { nav('/old-insults', { replace: true }); update((s) => deleteInsult(s, i.id)); }} id="delete-insult-yes">{T.insults.deleteYes}</Btn>
              <Btn look="text" onClick={() => setSure(false)}>{T.insults.keep}</Btn>
            </div>
          </div>
        ) : <Btn look="text" onClick={() => setSure(true)} id="delete-insult">{T.insults.delete}</Btn>}
      </div>
    </Page>
  );
}

function EditInsult({ i, done }: { i: Insult; done: () => void }) {
  const { update } = useApp();
  const [name, setName] = useState(i.name);
  const [word, setWord] = useState(i.word);
  return (
    <div className="panel stack">
      <label htmlFor="edit-name" className="font-semibold">{T.insults.name}</label>
      <input id="edit-name" className="field" value={name} onChange={(e) => setName(e.target.value)} translate="no" />
      <label htmlFor="edit-word" className="font-semibold">{T.insultForm.word}</label>
      <input id="edit-word" className="field" value={word} onChange={(e) => setWord(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} translate="no" />
      <div className="row">
        <Btn look="main" disabled={!name.trim()} onClick={() => { update((s, now) => changeInsult(s, i.id, { name: name.trim(), word: word.trim() }, now)); done(); }} id="edit-save">{T.insultForm.save}</Btn>
        <Btn look="text" onClick={done}>{T.insultForm.cancel}</Btn>
      </div>
    </div>
  );
}

/** "The next old insult on your list": the suggested one, with its way. Start, change the way, or choose another insult. */
export function NextInsult() {
  const { store, update } = useApp();
  const nav = useNavigate();
  const [q] = useSearchParams();
  const [picked, setPicked] = useState<string | null>(q.get('insult'));
  const [way, setWay] = useState(q.get('way') ?? 'truer');
  const [choosing, setChoosing] = useState<'way' | 'insult' | null>(null);
  const i = store.insults.find((x) => x.id === picked) ?? suggestInsult(store);
  const w = wayById(way)!;
  const busy = onItsWay(store);
  const begin = (insult: Insult) => {
    const s = update((x, now) => startWay(x, insult.id, w.id, now));
    const ws = wayStart(s, s.insults.find((x) => x.id === insult.id)!, isWide());
    nav(ws ? exerciseLink(ws.ex, ws.with) : '/');
  };
  if (!store.insults.length) return <Navigate to={`/exercise/${LIST}`} replace />;
  return (
    <Page title={T.next.title} back={{ to: '/', label: T.today.title }} name="next-insult">
      {i && choosing !== 'insult' ? (
        <div className="panel stack">
          <p className="toc-title !text-[1.25rem]" translate="no">{i.name}</p>
          {hurtsLine(i) ? <p className="muted">{hurtsLine(i)}</p> : null}
          {i.sentence ? <p className="mine-block"><Covered text={i.sentence} /></p> : null}
          <p>{fill(T.next.way, { way: w.name })}</p>
          {isHeavy(i) ? <p className="muted">{T.insults.heavy}</p> : null}
          {busy && busy.id !== i.id ? <p className="muted">{T.insults.already}</p> : null}
        </div>
      ) : null}
      {choosing === 'way' ? <WayList pick={(x) => { setWay(x); setChoosing(null); }} current={way} /> : null}
      {choosing === 'insult' || !i ? <InsultList pick={(x) => { setPicked(x); setChoosing(null); }} /> : null}
      {i && choosing === null ? (
        <div className="stack">
          <Btn look="main" onClick={() => begin(i)} id="next-start">{T.next.start}</Btn>
          <Btn onClick={() => setChoosing('way')} id="change-way">{T.next.changeWay}</Btn>
          <Btn onClick={() => setChoosing('insult')} id="another-insult">{T.next.another}</Btn>
        </div>
      ) : null}
    </Page>
  );
}

/** The insults you can choose. Those that are done for now come last, with their label, so the page is never empty. */
function InsultList({ pick }: { pick: (id: string) => void }) {
  const { store } = useApp();
  const all = lightestFirst(store.insults);
  const list = [...all.filter((i) => i.state !== 'done'), ...all.filter((i) => i.state === 'done')];
  return (
    <Section id="choose-insult-h" title={T.next.another}>
      <div className="stack">
        {list.map((i) => (
          <button key={i.id} type="button" className={`choice${i.state === 'later' ? ' muted' : ''}`} onClick={() => pick(i.id)} translate="no" data-testid="pick-insult">
            <span>{i.name}</span><span className="block muted font-normal">{i.state === 'later' ? T.about.later : [i.state === 'done' ? T.insults.groups.done : '', hurtsLine(i)].filter(Boolean).join(' · ')}</span>
            {isHeavy(i) ? <span className="block muted font-normal">{T.insults.heavy}</span> : null}
          </button>
        ))}
        <Link className="btn btn-line" to="/old-insults?add=1" data-testid="add-insult-here">{T.insults.add}</Link>
      </div>
    </Section>
  );
}

function WayList({ pick, current }: { pick: (id: string) => void; current?: string }) {
  return (
    <Section id="ways-h" title={T.next.ways}>
      <div className="stack">
        {WAYS.map((w) => (
          <button key={w.id} type="button" className="choice" aria-pressed={w.id === current} onClick={() => pick(w.id)} data-testid={`way-${w.id}`}>
            <span>{w.name}</span>
            <span className="block font-normal">{w.text}</span>
            <span className="block muted font-normal">{fill(T.next.steps, { n: w.steps.length })}</span>
          </button>
        ))}
      </div>
      <p className="muted">{T.next.anyTime}</p>
    </Section>
  );
}

/** "Start a way" for one insult: choose a way, and the first step opens. */
export function ChooseWay() {
  const { id = '' } = useParams();
  const { store, update } = useApp();
  const nav = useNavigate();
  const i = store.insults.find((x) => x.id === id);
  if (!i) return <Navigate to="/old-insults" replace />;
  const busy = onItsWay(store);
  return (
    <Page title={i.name} back={{ to: `/old-insults/${i.id}`, label: T.insults.back }} name="ways" mine>
      {isHeavy(i) ? <p className="muted">{T.insults.heavy}</p> : null}
      {busy && busy.id !== i.id ? <p className="muted">{T.insults.already}</p> : null}
      <WayList pick={(w) => {
        const s = update((x, now) => startWay(x, i.id, w, now));
        const ws = wayStart(s, s.insults.find((x) => x.id === i.id)!, isWide());
        nav(ws ? exerciseLink(ws.ex, ws.with) : `/old-insults/${i.id}`);
      }} />
    </Page>
  );
}

/** The two questions after seven days: about the short name, never the insult itself. They come at once; answering them,
 *  or skipping the numbers, ends this check. "Next" without any number is the same as skipping. "Not now" hides it until tomorrow. Then: what next? */
export function CheckPage() {
  const { id = '' } = useParams();
  const { store, update } = useApp();
  const nav = useNavigate();
  const [at, setAt] = useState<'numbers' | 'next'>('numbers');
  const [hurt, setHurt] = useState<number | null>(null);
  const [belief, setBelief] = useState<number | null>(null);
  const i = store.insults.find((x) => x.id === id);
  if (!i) return <Navigate to="/" replace />;
  const [h, b] = MEASURES.filter((m) => m.when.includes('exercise'));
  const done = (state: InsultState) => { update((s, now) => setInsultState(s, i.id, state, now)); nav('/'); };
  const due = !!i.checkDue && i.checkDue <= appDay(new Date());
  const pictures = (ex: string) => { update((s, now) => setInsultState(s, i.id, 'list', now)); nav(exerciseLink(ex, { for: { insult: i.id, kind: 'pictures' } })); };
  return (
    <Page title={T.check.title} back={{ to: '/', label: T.today.title }} name="check">
      <p className="mine-line" translate="no" data-testid="check-about">{fill(T.about.line, { what: i.name })}</p>
      {at === 'numbers' ? (
        <>
          <Scale id={h.id} ask={h.ask} low={h.low} high={h.high} value={hurt ?? undefined} canSkip={false} big onPick={(n) => setHurt(n)} />
          <Scale id={b.id} ask={b.ask} below={b.below} low={b.low} high={b.high} value={belief ?? undefined} canSkip={false} big onPick={(n) => setBelief(n)} />
          <div className="row">
            <Btn look="main" onClick={() => { update((s, now) => endCheck(hurt === null && belief === null ? s : answerCheck(s, i.id, hurt, belief, now), i.id, now)); setAt('next'); }} id="check-save">{T.play.next}</Btn>
            <Btn look="text" onClick={() => { update((s, now) => endCheck(s, i.id, now)); setAt('next'); }} id="check-skip-numbers">{T.play.skipNumbers}</Btn>
          </div>
          {due ? <Btn onClick={() => { update((s, now) => hideCheck(s, i.id, now)); nav('/'); }} id="check-not-now">{T.check.notNow}</Btn> : null}
        </>
      ) : (
        <Section id="what-next-h" title={T.check.whatNext}>
          <p className="muted">{T.check.whatNextBelow}</p>
          <div className="stack">
            <Btn look="main" onClick={() => done('done')} id="check-done">{T.check.done}</Btn>
            <Btn onClick={() => pictures(PICTURE_WORK[0])} id="check-see-again">{`${exerciseById(PICTURE_WORK[0])!.title} (${T.check.pictures})`}</Btn>
            <Btn onClick={() => pictures(PICTURE_WORK[1])} id="check-gentle">{`${T.check.gentle} (${T.check.gentleTime})`}</Btn>
            <Btn onClick={() => { update((s, now) => setInsultState(s, i.id, 'list', now)); nav(`/ways/${i.id}`); }} id="check-another-way">{T.check.another}</Btn>
            <Btn look="text" onClick={() => done('later')} id="check-later">{T.check.later}</Btn>
          </div>
        </Section>
      )}
    </Page>
  );
}
