// The first page. From top to bottom, each part only when it fits: the minute after an insult, carry on, ten minutes tonight,
// my reasons in the morning, today's questions in the evening, the two questions after seven days, what happened today,
// the next step with an old insult, the practice for next time, something short, and everything else.
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { T, fill } from '../content/texts';
import { HINTED, LIST, MINUTE, MONTH, OPENLY, REASONS, SHORT, TONIGHT, WAYS, exerciseById } from '../content/exercises';
import { MEASURES, NOTHING_TODAY } from '../content/measures';
import { LOOK_BACK_DAYS } from '../content/signs';
import { closeOpen, dayLater, hideCheck, tapTonight } from '../data/actions';
import { appDay, appDayOf, clockOf, localDate } from '../data/dates';
import { lookBackDue } from '../data/stats';
import { formOf, screensOf, lastAnswer } from '../engine/exercise';
import { checkDue, formFor, monthDue, nextPractice, nextStep, onItsWay, suggestInsult, firstStep } from '../engine/insults';
import { useApp } from '../state/app';
import { Btn, Page, Section } from '../ui/kit';
import { exerciseLink, isWide, useStart, wayStart } from '../ui/start';

/** A card that opens an exercise: its name, and a line with the part and the minutes. */
function Card({ to, title, lines, id, onClick }: { to?: string; title: string; lines: string[]; id: string; onClick?: () => void }) {
  const inner = <><span className="toc-title !text-[1.15rem]">{title}</span>{lines.filter(Boolean).map((l) => <span key={l} className="muted">{l}</span>)}</>;
  return onClick
    ? <button type="button" className="card-link" onClick={onClick} data-testid={id}>{inner}</button>
    : <Link className="card-link" to={to!} data-testid={id}>{inner}</Link>;
}

const exTime = (id: string, form?: string) => { const ex = exerciseById(id); return (ex && formOf(ex, form)?.time) ?? ex?.time ?? ''; };

/** The evening has begun (the time in Settings), or it is after midnight and before 4:00. */
export const isEvening = (evening: string, now: Date) => clockOf(now) >= evening || now.getHours() < 4;

function Open() {
  const { store, update } = useApp();
  const nav = useNavigate();
  const o = store.open;
  if (!o) return null;
  const ex = exerciseById(o.exerciseId);
  const parts = ex ? screensOf(ex, MEASURES, { open: o, store }).length : 1;
  return (
    <section className="panel-soft" aria-label={fill(T.today.carryOn, { exercise: ex?.title ?? o.exerciseId })} data-testid="open">
      <Card title={fill(T.today.carryOn, { exercise: ex?.title ?? o.exerciseId })} lines={[fill(T.today.openText, { part: Math.min(o.place + 1, parts), parts })]} id="open-go" onClick={() => nav('/do')} />
      <Btn look="text" onClick={() => update((s, now) => closeOpen(s, ex, false, now))} id="open-end">{T.today.openEnd}</Btn>
    </section>
  );
}

function Tonight() {
  const { store, update } = useApp();
  const start = useStart();
  const [tapped, setTapped] = useState(false);
  const now = new Date(), today = appDay(now);
  const done = (form: string) => store.entries.some((e) => e.exerciseId === TONIGHT && e.form === form && e.finished && appDayOf(e.at) === today);
  if (!done('time') || done('ten')) return null;
  const time = lastAnswer(store.entries, TONIGHT, 'at', (e) => appDayOf(e.at) === today)?.value;
  if (typeof time !== 'string' || !/^\d{2}:\d{2}$/.test(time)) return null;
  const [h, m] = time.split(':').map(Number);
  const soon = (h * 60 + m) - (now.getHours() * 60 + now.getMinutes()) <= 15;
  return (
    <section className="panel stack" aria-labelledby="tonight-h" data-testid="tonight">
      <h2 id="tonight-h">{fill(T.today.tonight, { time })}</h2>
      {tapped ? (
        <>
          <p role="status">{fill(T.today.tonightTapped, { time })}</p>
          <Btn onClick={() => setTapped(false)} id="tonight-back">{T.today.backToToday}</Btn>
        </>
      ) : <Btn onClick={() => { update((s, n) => tapTonight(s, n)); setTapped(true); }} id="tonight-tap">{fill(T.today.tonightTap, { time })}</Btn>}
      {soon ? <Btn look="main" onClick={() => start(TONIGHT, { form: 'ten' })} id="tonight-start">{T.today.tonightStart}</Btn> : null}
    </section>
  );
}

export function Today() {
  const { store, update } = useApp();
  const start = useStart();
  const [another, setAnother] = useState(0);
  const now = new Date(), today = appDay(now), wide = isWide();
  if (store.settings.firstStep < 6) return <Navigate to="/first" replace />;

  const day = store.days.find((d) => d.date === today);
  const evening = isEvening(store.settings.evening, now);
  const showQuestions = !day?.done && !day?.later;
  const howLong = day?.answers.find((a) => a.step === 'how-long')?.value;
  const minuteToday = store.entries.some((e) => e.exerciseId === MINUTE && appDayOf(e.at) === today);
  const happened = (typeof howLong === 'string' && howLong !== NOTHING_TODAY) || minuteToday;

  const reasonsWritten = store.entries.some((e) => e.exerciseId === REASONS && e.form === 'write' && e.finished);
  const reasonsRead = store.entries.some((e) => e.exerciseId === REASONS && e.form === 'read' && e.finished && localDate(new Date(e.at)) === localDate(now));
  const morning = reasonsWritten && !reasonsRead && now.getHours() < 12 && now.getHours() >= 4;

  const check = checkDue(store, today);
  const month = monthDue(store, today);
  const due = lookBackDue(store, LOOK_BACK_DAYS, now);

  // Next step with an old insult: the one on its way, or the next one on the list.
  const way = onItsWay(store);
  const step = way ? nextStep(way, wide) : null;
  const ws = way ? wayStart(way, wide) : null;
  const suggested = suggestInsult(store);
  const anyOnList = store.insults.some((i) => i.state === 'list');
  let nextCard;
  if (step && ws) {
    const ex = exerciseById(step.step.ex)!;
    nextCard = <Card to={exerciseLink(ex.id, ws.with)} title={ex.title} id="next-step"
      lines={[step.step.part ? fill(T.today.part, { n: step.step.part, total: formOf(ex, step.step.form)?.parts?.length ?? 3 }) : '', exTime(ex.id, step.step.form)]} />;
  } else if (suggested || anyOnList) {
    const first = WAYS[0].steps[suggested ? firstStep(suggested, 'truer') : 0];
    const ex = exerciseById(first.ex)!;
    nextCard = <Card to="/next-insult" title={ex.title} lines={[T.today.withNext]} id="next-step" />;
  } else {
    nextCard = <Card to={`/exercise/${LIST}`} title={T.today.addFirst} lines={[exTime(LIST)]} id="next-step" />;
  }
  const practice = nextPractice(store, today, another);
  const practiceForm = formFor(store, practice);

  return (
    <Page title={T.today.title} name="today">
      <button type="button" className="minute" onClick={() => start(MINUTE)} data-testid="minute">
        <span className="minute-title">{T.today.minute}</span>
        <span>{T.today.minuteBelow}</span>
      </button>
      <Open />
      <Tonight />
      {morning ? <Card to={exerciseLink(REASONS, { form: 'read' })} title={T.today.reasons} lines={[T.today.reasonsTime]} id="reasons" /> : null}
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
        <Section id="happened-h" title={T.today.happened}>
          <div className="cards">
            <Card to={`/exercise/${OPENLY}`} title={T.today.openly} lines={[`${exerciseById(OPENLY)!.title} · ${exTime(OPENLY)}`]} id="openly" />
            <Card to={`/exercise/${HINTED}`} title={T.today.hinted} lines={[`${exerciseById(HINTED)!.title} · ${exTime(HINTED)}`]} id="hinted" />
          </div>
          <Link className="btn btn-text self-start" to="/exercises">{T.today.happenedElse}</Link>
        </Section>
      ) : null}
      <Section id="next-h" title={T.today.next}>
        {nextCard}
        {month ? <Link className="btn btn-text self-start" to={exerciseLink(MONTH, { for: { insult: month.id, kind: 'month' } })} data-testid="month">{fill(T.today.orMonth, { exercise: exerciseById(MONTH)!.title, time: exTime(MONTH) })}</Link> : null}
      </Section>
      <Section id="ready-h" title={T.today.ready}>
        <Card to={exerciseLink(practice, { form: practiceForm })} title={exerciseById(practice)!.title} lines={[exTime(practice, practiceForm)]} id="practice" />
        <Btn look="text" onClick={() => setAnother(another + 1)} id="practice-another">{T.today.another}</Btn>
      </Section>
      <Section id="short-h" title={T.today.short}>
        <ul className="short-list">
          {SHORT.map((id) => <li key={id}><Link to={`/exercise/${id}`} data-testid={`short-${id}`}><span className="font-semibold">{exerciseById(id)!.title}</span><span className="muted">{exTime(id)}</span></Link></li>)}
        </ul>
      </Section>
      {due ? (
        <Section id="look-h" title={T.today.lookHeading}>
          <p>{due.first ? T.today.lookFirst : fill(T.today.lookAgain, { days: due.days })}</p>
          <Link className="btn btn-line self-start" to="/look-back" data-testid="look-go">{T.today.lookGo}</Link>
        </Section>
      ) : null}
      <Link className="btn btn-line" to="/exercises" data-testid="else">{T.today.else}</Link>
      {showQuestions && !evening ? <Link className="btn btn-text self-start" to="/questions" data-testid="questions-now">{T.today.questionsNow}</Link> : null}
    </Page>
  );
}
