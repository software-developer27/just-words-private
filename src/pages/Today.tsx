// The first page. On a phone, a normal evening fits on one screen. From top to bottom, each part only when it fits: the minute after an
// insult, the exercises you are in the middle of, ten minutes tonight, my reasons in the morning, today's questions in the evening,
// the two questions after seven days, what happened today, the next step with an old insult, the practice for next time, something short,
// and everything else. At the bottom, quietly: today's answers again, and an old backup.
import { useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { T, fill } from '../content/texts';
import { HINTED, LIST, MINUTE, MONTH, OPENLY, REASONS, SHORT, TONIGHT, WAYS, exerciseById } from '../content/exercises';
import { NOTHING_TODAY } from '../content/measures';
import { LOOK_BACK_DAYS } from '../content/signs';
import { carryOn, closeOpen, dayLater, hideCheck, skipMonth, stopWaiting, tapTonight } from '../data/actions';
import { appDay, appDayOf, dayHere, fmtShort, isEvening, isSoon, localDate } from '../data/dates';
import { backupDue, lookBackDue } from '../data/stats';
import type { OpenExercise } from '../data/schema';
import { formOf, lastAnswer } from '../engine/exercise';
import { checkDue, formFor, monthDue, nextPractice, nextStep, onItsWay, reasonsWritten, suggestInsult, firstStep } from '../engine/insults';
import { screensNow } from '../engine/shown';
import { useApp } from '../state/app';
import { Btn, Page, Section, useSaveBackup } from '../ui/kit';
import { exerciseLink, isWide, useStart, wayStart } from '../ui/start';
import { useNow } from '../ui/useNow';

/** A card that opens something: a small heading, the name, and a line below it. A tap anywhere on it opens it; side = one more button. */
function Card({ to, label, title, line, id, side }: { to: string; label?: string; title: string; line?: string; id: string; side?: ReactNode }) {
  return (
    <section className="today-card" aria-labelledby={label ? `${id}-h` : undefined}>
      <div className="today-text">
        {label ? <h2 id={`${id}-h`} className="today-label">{label}</h2> : null}
        <Link className="today-link" to={to} data-testid={id}><span className="toc-title">{title}</span>{line ? <span className="muted">{line}</span> : null}</Link>
      </div>
      {side}
    </section>
  );
}

const exTime = (id: string, form?: string) => { const ex = exerciseById(id); return (ex && formOf(ex, form)?.time) ?? ex?.time ?? ''; };

/** The exercises you are in the middle of: the open one, then those that wait because you began another one. Three at most; all others are in My entries. */
const MOST = 3;
function Middle() {
  const { store, update } = useApp();
  const nav = useNavigate();
  const o = store.open;
  const waiting = [...store.entries].reverse().filter((e) => e.waiting && !e.finished && e.id !== o?.entry && exerciseById(e.exerciseId ?? ''));
  const rows: { key: string; id: string; open: OpenExercise | null; exerciseId: string; go: () => void; end: () => void }[] = [
    ...(o ? [{ key: o.startedAt, id: 'open', open: o, exerciseId: o.exerciseId, go: () => nav('/do'), end: () => update((s, now) => closeOpen(s, exerciseById(o.exerciseId), false, now)) }] : []),
    ...waiting.map((e, i) => ({
      key: e.id, id: `waiting-${i}`, exerciseId: e.exerciseId ?? '', open: e.resume ? { ...e, exerciseId: e.exerciseId ?? '', timer: null, ...e.resume } : null,
      go: () => { update((s, now) => carryOn(s, e.id, now)); nav('/do'); }, end: () => { update((s, now) => stopWaiting(s, e.id, now)); },
    })),
  ].slice(0, MOST);
  if (!rows.length) return null;
  return (
    <div className="panel-soft" data-testid="open">
      {rows.map((r) => {
        const ex = exerciseById(r.exerciseId), title = fill(T.today.carryOn, { exercise: ex?.title ?? r.exerciseId });
        const parts = ex && r.open ? screensNow(store, ex, r.open).length : 0;
        return (
          <section key={r.key} className="middle" aria-label={title}>
            <button type="button" className="middle-go" onClick={r.go} data-testid={`${r.id}-go`}><span className="toc-title">{title}</span>
              {parts ? <span className="muted">{fill(T.today.openAt, { part: Math.min(r.open!.place + 1, parts), parts })}</span> : null}</button>
            <Btn look="text" onClick={r.end} id={`${r.id}-end`}>{T.today.openEnd}</Btn>
          </section>
        );
      })}
      <p className="muted">{T.today.openSaved}</p>
    </div>
  );
}

function Tonight({ now }: { now: Date }) {
  const { store, update } = useApp();
  const start = useStart();
  const [tapped, setTapped] = useState(false);
  const today = appDay(now);
  const done = (form: string) => store.entries.some((e) => e.exerciseId === TONIGHT && e.form === form && e.finished && appDayOf(e.at) === today);
  if (!done('time') || done('ten')) return null;
  // Without a time the button is here too: the words are sent to this evening, and the ten minutes can begin at any time.
  const at = lastAnswer(store.entries, TONIGHT, 'at', (e) => appDayOf(e.at) === today)?.value;
  const time = typeof at === 'string' && /^\d{2}:\d{2}$/.test(at) ? at : null;
  return (
    <section className="panel stack" aria-labelledby="tonight-h" data-testid="tonight">
      <h2 id="tonight-h">{time ? fill(T.today.tonight, { time }) : T.today.tonightNoTime}</h2>
      {tapped ? (
        <>
          <p role="status">{time ? fill(T.today.tonightTapped, { time }) : T.today.tonightTappedNoTime}</p>
          <Btn onClick={() => setTapped(false)} id="tonight-back">{T.today.backToToday}</Btn>
        </>
      ) : <Btn onClick={() => { update((s, n) => tapTonight(s, n)); setTapped(true); }} id="tonight-tap">{time ? fill(T.today.tonightTap, { time }) : T.today.tonightTapNoTime}</Btn>}
      {!time || isSoon(time, now) ? <Btn look="main" onClick={() => start(TONIGHT, { form: 'ten' })} id="tonight-start">{T.today.tonightStart}</Btn> : null}
    </section>
  );
}

export function Today() {
  const { store, update } = useApp();
  const start = useStart();
  const saveBackup = useSaveBackup();
  const [another, setAnother] = useState(0);
  const now = useNow(), today = appDay(now), wide = isWide();
  // The minute was left with "Back" on the phone, or the app was closed during it: it is over, and what was open before it is open again.
  const minuteLeft = store.open?.exerciseId === MINUTE;
  useEffect(() => { if (minuteLeft) update((s, n) => closeOpen(s, exerciseById(MINUTE), false, n)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (store.settings.firstStep < 6) return <Navigate to="/first" replace />;

  const day = store.days.find((d) => d.date === today);
  const evening = isEvening(store.settings.evening, now);
  const showQuestions = !day?.done && !day?.later;
  const howLong = day?.answers.find((a) => a.step === 'how-long')?.value;
  const minuteToday = store.entries.some((e) => e.exerciseId === MINUTE && appDayOf(e.at) === today);
  const happened = (typeof howLong === 'string' && howLong !== NOTHING_TODAY) || minuteToday;

  const reasonsRead = store.entries.some((e) => e.exerciseId === REASONS && e.form === 'read' && e.finished && localDate(new Date(e.at)) === localDate(now));
  const morning = reasonsWritten(store) && !reasonsRead && now.getHours() < 12 && now.getHours() >= 4;

  const check = checkDue(store, today);
  const month = monthDue(store, today);
  const due = lookBackDue(store, LOOK_BACK_DAYS, now);
  const backup = backupDue(store, now);

  // Next step with an old insult: the one on its way, or the next one on the list.
  const way = onItsWay(store);
  const step = way ? nextStep(way, wide) : null;
  const ws = way ? wayStart(store, way, wide) : null;
  const suggested = suggestInsult(store);
  const anyOnList = store.insults.some((i) => i.state === 'list');
  let next: { to: string; title: string; line: string };
  if (step && ws) {
    const ex = exerciseById(step.step.ex)!;
    const part = step.step.part ? fill(T.today.part, { n: step.step.part, total: formOf(ex, step.step.form)?.parts?.length ?? 3 }) : '';
    next = { to: exerciseLink(ex.id, ws.with), title: ex.title, line: [part, exTime(ex.id, step.step.form)].filter(Boolean).join(' · ') };
  } else if (suggested || anyOnList) {
    const first = WAYS[0].steps[suggested ? firstStep(suggested, 'truer') : 0];
    next = { to: '/next-insult', title: exerciseById(first.ex)!.title, line: T.today.withNext };
  } else {
    next = { to: `/exercise/${LIST}`, title: T.today.addFirst, line: exTime(LIST) };
  }
  const practice = nextPractice(store, today, another);
  const practiceForm = formFor(store, practice);

  return (
    <Page title={T.today.title} name="today">
      <button type="button" className="minute" onClick={() => start(MINUTE)} data-testid="minute">
        <span className="minute-title">{T.today.minute}</span>
        <span>{T.today.minuteBelow}</span>
      </button>
      {minuteLeft ? null : <Middle />}
      <Tonight now={now} />
      {morning ? <Card to={exerciseLink(REASONS, { form: 'read' })} title={T.today.reasons} line={T.today.reasonsTime} id="reasons" /> : null}
      {showQuestions && evening ? (
        <section className="panel stack" aria-labelledby="questions-h" data-testid="questions">
          <div className="split"><h2 id="questions-h">{T.today.questions}</h2><span className="muted">{T.today.questionsTime}</span></div>
          <div className="row">
            <Link className="btn btn-main" to="/questions" data-testid="questions-start">{T.today.questionsStart}</Link>
            <Btn look="text" onClick={() => update((s, n) => dayLater(s, n))} id="questions-later">{T.today.questionsLater}</Btn>
          </div>
        </section>
      ) : null}
      {check ? (
        <section className="panel stack" aria-label={T.today.check} data-testid="check">
          <p className="font-semibold">{T.today.check}</p>
          <div className="row">
            <Link className="btn btn-main" to={`/check/${check.id}`} data-testid="check-answer">{T.today.checkAnswer}</Link>
            <Btn look="text" onClick={() => update((s, n) => hideCheck(s, check.id, n))} id="check-not-now">{T.today.checkNotNow}</Btn>
          </div>
        </section>
      ) : null}
      {happened ? (
        <section className="panel stack" aria-labelledby="happened-h">
          <h2 id="happened-h">{T.today.happened}</h2>
          <ul className="short-list">
            <li><Link to={`/exercise/${OPENLY}`} data-testid="openly"><span className="font-semibold">{T.today.openly}</span><span className="muted">{`${exerciseById(OPENLY)!.title} · ${exTime(OPENLY)}`}</span></Link></li>
            <li><Link to={`/exercise/${HINTED}`} data-testid="hinted"><span className="font-semibold">{T.today.hinted}</span><span className="muted">{`${exerciseById(HINTED)!.title} · ${exTime(HINTED)}`}</span></Link></li>
          </ul>
          <Link className="btn btn-text self-start -mt-2" to="/exercises">{T.today.happenedElse}</Link>
        </section>
      ) : null}
      <Card label={T.today.next} {...next} id="next-step" />
      {month ? (
        <div className="row !gap-x-4 !gap-y-0">
          <Link className="btn btn-text" to={exerciseLink(MONTH, { for: { insult: month.id, kind: 'month' } })} data-testid="month">{fill(T.today.orMonth, { exercise: exerciseById(MONTH)!.title, time: exTime(MONTH) })}</Link>
          <Btn look="text" onClick={() => update((s, n) => skipMonth(s, month.id, n))} id="month-skip">{T.today.monthSkip}</Btn>
        </div>
      ) : null}
      <Card label={T.today.ready} to={exerciseLink(practice, { form: practiceForm })} title={exerciseById(practice)!.title} line={exTime(practice, practiceForm)} id="practice"
        side={<Btn look="text" onClick={() => setAnother(another + 1)} id="practice-another">{T.today.another}</Btn>} />
      {due ? (
        <Section id="look-h" title={T.today.lookHeading}>
          <p>{due.first ? T.today.lookFirst : fill(T.today.lookAgain, { days: due.days })}</p>
          <Link className="btn btn-line self-start" to="/look-back" data-testid="look-go">{T.today.lookGo}</Link>
        </Section>
      ) : null}
      <details className="tired" data-testid="short">
        <summary className="btn btn-line">{T.today.short}</summary>
        <ul className="short-list">
          {SHORT.map((id) => <li key={id}><Link to={`/exercise/${id}`} data-testid={`short-${id}`}><span className="font-semibold">{exerciseById(id)!.title}</span><span className="muted">{exTime(id)}</span></Link></li>)}
        </ul>
      </details>
      <Link className="btn btn-line" to="/exercises" data-testid="else">{T.today.else}</Link>
      {day?.done ? <Link className="btn btn-text self-start" to="/questions?change=1" data-testid="questions-change">{T.today.questionsChange}</Link>
        : !showQuestions || !evening ? <Link className="btn btn-text self-start" to="/questions" data-testid="questions-now">{T.today.questionsNow}</Link> : null}
      {backup ? (
        <div className="row !gap-x-4 !gap-y-0" data-testid="backup-due">
          <span className="muted">{store.lastBackupAt ? fill(T.today.backupOld, { date: fmtShort(dayHere(store.lastBackupAt)) }) : T.today.backupNone}</span>
          <Btn look="text" onClick={saveBackup} id="backup-now">{T.settings.backup}</Btn>
        </div>
      ) : null}
    </Page>
  );
}
