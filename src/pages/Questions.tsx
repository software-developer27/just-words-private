// Today's questions, one after the other: the 0 to 10 question, how long it stayed, the signs of change, and one good thing.
// A day runs from 4:00 to 3:59, so answers given at 1:00 count for the evening before. "Later" hides them until tomorrow.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { T, fill } from '../content/texts';
import { GOOD_THING, HOW_LONG, MEASURES, SIGNS_QUESTION } from '../content/measures';
import { SIGNS_SHORT } from '../content/signs';
import { dayDone, dayLater, dayOf, removeDayAnswer, saveDay, setDayAnswer } from '../data/actions';
import type { Pair } from '../data/schema';
import { useApp } from '../state/app';
import { Btn, Scale, ThemeButton } from '../ui/kit';

const DAILY = MEASURES.find((m) => m.when.includes('day'))!;

export function Questions() {
  const { store, update } = useApp();
  const nav = useNavigate();
  const day = dayOf(store, new Date());
  const has = (id: string) => day?.answers.some((a) => a.step === id);
  const first = day?.values[DAILY.id] === undefined ? 0 : !has(HOW_LONG.id) ? 1 : !has(SIGNS_QUESTION.id) ? 2 : 3;
  const [at, setAt] = useState(first);
  const [signs, setSigns] = useState<number[]>(() => {
    const v = day?.answers.find((a) => a.step === SIGNS_QUESTION.id)?.value;
    return Array.isArray(v) ? (v as Pair[]).map((p) => Number(p.label) - 1) : [];
  });
  // The good thing is saved while you type, so it is still there if the app closes before "Next".
  const [line, setLine] = useState<string | null>(() => { const v = day?.answers.find((a) => a.step === GOOD_THING.id)?.value; return typeof v === 'string' ? v : null; });
  const good = (text: string) => (s: Parameters<typeof dayDone>[0], n: Date) => (text.trim() ? setDayAnswer(s, { step: GOOD_THING.id, ask: GOOD_THING.ask, value: text }, n) : removeDayAnswer(s, GOOD_THING.id, n));
  const write = (text: string) => { setLine(text); update(good(text)); };
  const next = () => setAt(at + 1);
  const finish = () => { update((s, n) => dayDone(good((line ?? '').trim())(s, n), n)); setAt(4); };

  return (
    <main id="main" tabIndex={-1} className="play outline-none" data-page="questions">
      <div className="play-top">
        <span className="w-12" />
        <h1>{T.questions.title}</h1>
        {at < 4 ? <button type="button" className="btn btn-text !min-h-[44px]" onClick={() => { update((s, n) => dayLater(s, n)); nav('/'); }} data-testid="questions-later">{T.questions.later}</button> : null}
        <ThemeButton />
      </div>
      <div className="path" aria-hidden="true">{[0, 1, 2, 3].map((i) => <span key={i} className={i <= at ? 'done' : ''} />)}</div>
      <div className="play-body" role="group" aria-label={at < 4 ? fill(T.questions.progress, { n: at + 1, all: 4 }) : T.questions.saved}>
        {at === 0 ? (
          <Scale id={DAILY.id} ask={DAILY.ask} below={DAILY.below} low={DAILY.low} high={DAILY.high} value={day?.values[DAILY.id]} big
            onPick={(n) => { update((s, x) => saveDay(s, { [DAILY.id]: n }, x)); next(); }} />
        ) : at === 1 ? (
          <>
            <p className="ask" id="how-long">{HOW_LONG.ask}</p>
            <div className="stack" role="group" aria-labelledby="how-long">
              {HOW_LONG.options.map((o, i) => (
                <button key={o} type="button" className="choice" onClick={() => { update((s, x) => setDayAnswer(s, { step: HOW_LONG.id, ask: HOW_LONG.ask, value: o }, x)); next(); }} data-testid={`how-long-${i}`}>{o}</button>
              ))}
            </div>
          </>
        ) : at === 2 ? (
          <>
            <p className="ask" id="signs">{SIGNS_QUESTION.ask}</p>
            <p className="muted">{SIGNS_QUESTION.below}</p>
            <div className="stack" role="group" aria-labelledby="signs">
              {SIGNS_SHORT.map((sign, i) => (
                <button key={sign} type="button" className="choice" aria-pressed={signs.includes(i)} onClick={() => setSigns(signs.includes(i) ? signs.filter((x) => x !== i) : [...signs, i])} data-testid={`sign-${i}`}>{sign}</button>
              ))}
            </div>
          </>
        ) : at === 3 ? (
          <>
            <p className="ask" id="good">{GOOD_THING.ask}</p>
            {line === null ? <Btn onClick={() => setLine('')} id="good-open">{T.questions.addLine}</Btn>
              : <input className="field" aria-labelledby="good" value={line} onChange={(e) => write(e.target.value)} autoFocus data-testid="good-line" translate="no" />}
          </>
        ) : (
          <div className="stack justify-center flex-1">
            <p className="ask" role="status" data-testid="questions-saved">{T.questions.saved}</p>
            <Link className="btn btn-main" to="/" data-testid="questions-back">{T.questions.back}</Link>
          </div>
        )}
      </div>
      {at < 4 ? (
        <div className="play-foot">
          <span className="flex-1" />
          {at === 2 ? <button type="button" className="btn btn-main" onClick={() => { update((s, n) => setDayAnswer(s, { step: SIGNS_QUESTION.id, ask: SIGNS_QUESTION.ask, value: signs.sort().map((i) => ({ label: String(i + 1), text: SIGNS_SHORT[i] })) }, n)); next(); }} data-testid="signs-next">{T.questions.next}</button>
            : at === 3 ? <button type="button" className="btn btn-main" onClick={finish} data-testid="good-next">{T.questions.next}</button>
            : null}
        </div>
      ) : null}
    </main>
  );
}
