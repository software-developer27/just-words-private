// My changes: the signs of change by day, how long stings stayed, the daily question, the old insults you worked on,
// and before and after each exercise. Each part says which days it shows. The look back every two weeks shows the same,
// with nothing older than the last 14 days. No score, no goal.
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { T, count, fill } from '../content/texts';
import { ENOUGH_TIMES, HOW_LONG, MEASURES, NOTHING_TODAY } from '../content/measures';
import { SIGNS } from '../content/signs';
import { addLookBack } from '../data/actions';
import { addDays, appDay, appDayOf, fmtLong, fmtShort } from '../data/dates';
import type { Pair } from '../data/schema';
import { beforeAfter, dayLine, daysBetween, oneDecimal, type BeforeAfter } from '../data/stats';
import { insultNumbers, lightestFirst } from '../engine/insults';
import { useApp } from '../state/app';
import { Choice, Page, Section } from '../ui/kit';
import { Covered } from '../ui/Covered';

/** The real width of a chart, so that its words stay the same size on a phone and on a computer. */
function useWidth(): [RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(340);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new ResizeObserver(() => setWidth(Math.max(240, Math.round(el.clientWidth))));
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return [ref, width];
}

/** Which days a part shows, under its heading. */
const Days = ({ children }: { children: string }) => <p className="muted -mt-2" data-testid="which-days">{children}</p>;

/** The app days from "days" ago until today. */
const lastDays = (days: number) => { const today = appDay(new Date()); return Array.from({ length: days }, (_, i) => addDays(today, i - days + 1)); };

export function SignsPart({ quiet }: { quiet?: boolean }) {
  const { store } = useApp();
  const days = lastDays(14);
  const tapped = (i: number) => days.filter((d) => {
    const v = store.days.find((x) => x.date === d)?.answers.find((a) => a.step === 'signs')?.value;
    return Array.isArray(v) && (v as Pair[]).some((p) => p.label === String(i + 1));
  });
  return (
    <Section id="signs-h" title={T.changes.signs}>
      {quiet ? null : <Days>{T.changes.p14}</Days>}
      <ul>
        {SIGNS.map((sign, i) => {
          const on = tapped(i);
          return (
            <li key={sign} className="sign" data-testid="sign">
              <span className="font-semibold">{sign}</span>
              {on.length ? <span className="muted">{count(T.changes.noticed, on.length)}</span> : null}
              <span className="sign-steps" aria-hidden="true">{days.map((d) => <span key={d} className={`sign-dot${on.includes(d) ? ' clear' : ''}`} title={fmtLong(d)} />)}</span>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/** choose = the switch "Which days?". It belongs to this part only. */
export function HowLongPart({ days, choose }: { days: number | null; choose?: ReactNode }) {
  const { store } = useApp();
  const from = days === null ? '0000-00-00' : lastDays(days)[0];
  const answers = store.days.filter((d) => d.date >= from).map((d) => d.answers.find((a) => a.step === HOW_LONG.id)?.value).filter((v): v is string => typeof v === 'string');
  const none = answers.filter((a) => a === NOTHING_TODAY).length;
  const rows = HOW_LONG.options.slice(1).map((o) => ({ o, n: answers.filter((a) => a === o).length })).filter((r) => r.n);
  return (
    <Section id="how-long-h" title={T.changes.howLong}>
      {choose}
      {rows.length || none ? (
        <ul className="stack !gap-1" data-testid="how-long">
          {rows.map((r) => <li key={r.o}>{count(T.changes.howLongLine, r.n, { option: r.o })}</li>)}
          {none ? <li>{fill(T.changes.noneDays, { n: none })}</li> : null}
        </ul>
      ) : <p className="muted">{T.changes.nothingYet}</p>}
    </Section>
  );
}

export function DailyPart({ days, quiet }: { days: number; quiet?: boolean }) {
  const { store } = useApp();
  const m = MEASURES.find((x) => x.when.includes('day'))!;
  const now = new Date(), today = appDay(now);
  const line = dayLine(store, m.id, days, now);
  const [at, setAt] = useState<number | null>(null);
  const [box, W] = useWidth();
  return (
    <Section id="daily-h" title={T.changes.daily}>
      {quiet ? null : <Days>{T.changes.p30}</Days>}
      <div className="stack" ref={box}>
        {line.length < 3 ? <p className="muted">{T.changes.dayNone}</p> : (() => {
          const H = 190, L = 28, R = 10, TOP = 14, B = 28;
          const x = (d: string) => W - R - (daysBetween(d, today) / (days - 1)) * (W - L - R);
          const y = (n: number) => TOP + (1 - n / 10) * (H - TOP - B);
          const pts = line.map((p) => ({ ...p, x: x(p.date), y: y(p.n) }));
          const shown = at !== null ? pts[at] : pts[pts.length - 1];
          const nearest = (e: React.PointerEvent<SVGSVGElement>) => {
            const r = e.currentTarget.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * W;
            setAt(pts.reduce((best, p, i) => (Math.abs(p.x - px) < Math.abs(pts[best].x - px) ? i : best), 0));
          };
          return (
            <>
              <p className="muted" data-testid="day-shown">{fmtLong(shown.date)}: {shown.n}</p>
              <svg className="chart w-full h-auto touch-pan-y" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${m.name}. ${count(T.changes.dayCount, line.length)}.`} onPointerMove={nearest} onPointerDown={nearest} onPointerLeave={() => setAt(null)}>
                {[0, 5, 10].map((n) => <g key={n}><line className="axis" x1={L} x2={W - R} y1={y(n)} y2={y(n)} /><text x={L - 8} y={y(n) + 4} textAnchor="end">{n}</text></g>)}
                <polyline className="series" points={pts.map((p) => `${p.x},${p.y}`).join(' ')} />
                {pts.map((p) => <circle key={p.date} className="dot" cx={p.x} cy={p.y} r={p === shown ? 6 : 4} />)}
                <text x={pts[0].x} y={H - 6} textAnchor={pts[0].x < 60 ? 'start' : 'middle'}>{fmtShort(pts[0].date)}</text>
                {pts[pts.length - 1].x - pts[0].x > 120 ? <text x={pts[pts.length - 1].x} y={H - 6} textAnchor="end">{fmtShort(pts[pts.length - 1].date)}</text> : null}
              </svg>
              <p className="muted">{T.changes.dailyBelow}</p>
              <details>
                <summary className="btn btn-text">{T.changes.table}</summary>
                <table className="plain">
                  <thead><tr><th scope="col">{T.changes.dayColumn}</th><th scope="col" className="num">{T.changes.valueColumn}</th></tr></thead>
                  <tbody>{[...line].reverse().map((d) => <tr key={d.date}><td>{fmtLong(d.date)}</td><td className="num">{d.n}</td></tr>)}</tbody>
                </table>
              </details>
            </>
          );
        })()}
      </div>
    </Section>
  );
}

/** since = only the numbers from this app day on. */
export function InsultsPart({ since }: { since?: string }) {
  const { store } = useApp();
  const list = lightestFirst(store.insults).map((i) => ({ i, n: insultNumbers(store, i, since) })).filter((x) => x.n.worked);
  if (!list.length) return null;
  const v = (n: number | null) => (n === null ? '' : n);
  return (
    <Section id="insults-h" title={T.changes.insults}>
      {since ? null : <Days>{T.changes.allDays}</Days>}
      {list.map(({ i, n }) => (
        <div key={i.id} className="stack !gap-1" data-testid="insult-table">
          <h3 className="font-semibold" translate="no">{i.name}</h3>
          <table className="plain">
            <thead><tr><td /><th scope="col" className="num">{T.changes.before}</th><th scope="col" className="num">{T.changes.rightAfter}</th><th scope="col" className="num">{T.changes.sevenDays}</th></tr></thead>
            <tbody>
              <tr><th scope="row" className="font-normal">{T.changes.hurt}</th><td className="num">{v(n.before.hurt)}</td><td className="num">{v(n.after.hurt)}</td><td className="num">{v(n.seven.hurt)}</td></tr>
              <tr><th scope="row" className="font-normal">{T.changes.true}</th><td className="num">{v(n.before.belief)}</td><td className="num">{v(n.after.belief)}</td><td className="num">{v(n.seven.belief)}</td></tr>
            </tbody>
          </table>
        </div>
      ))}
    </Section>
  );
}

function KeptPart({ since }: { since: string }) {
  const { store } = useApp();
  const list = store.kept.filter((k) => !k.removed && appDayOf(k.at) >= since);
  if (!list.length) return null;
  return (
    <Section id="kept-h" title={T.changes.kept}>
      <ul className="stack">{list.map((k) => <li key={k.id} className="mine-block pre"><Covered text={k.lines.join('\n')} /></li>)}</ul>
    </Section>
  );
}

function Pair({ r, W }: { r: BeforeAfter; W: number }) {
  const y = 14, x = (n: number) => 12 + (n / 10) * (W - 24);
  const enough = r.pairs >= ENOUGH_TIMES;
  return (
    <li className="sign" data-testid={`pair-${r.exerciseId}`}>
      <span className="split"><span className="font-semibold">{r.title}</span><span className="muted">{count(T.changes.doneTimes, r.times)}</span></span>
      {enough ? (
        <>
          <svg className="chart w-full h-auto" viewBox={`0 0 ${W} 28`} aria-hidden="true">
            <line className="axis" x1={x(0)} x2={x(10)} y1={y} y2={y} />
            <line className="bridge" x1={x(r.before)} x2={x(r.after)} y1={y} y2={y} />
            <circle className="dot-open" cx={x(r.before)} cy={y} r={8} /><circle className="dot" cx={x(r.after)} cy={y} r={9} />
          </svg>
          <span className="muted">{fill(T.changes.helpsAverage, { before: oneDecimal(r.before), after: oneDecimal(r.after), n: r.pairs })}</span>
        </>
      ) : r.pairs ? <span className="muted">{count(T.changes.helpsTooFew, r.pairs, { min: ENOUGH_TIMES })}</span> : null}
    </li>
  );
}

function Helps() {
  const { store } = useApp();
  const around = MEASURES.filter((m) => m.when.includes('exercise'));
  const rowsOf = (measure: string) => beforeAfter(store, measure).filter((r) => r.pairs > 0);
  // Start with a question that has numbers. The switch stays, also when the chosen question has none.
  const [id, setId] = useState(() => around.find((x) => rowsOf(x.id).length > 0)?.id ?? around[0]?.id ?? '');
  const m = around.find((x) => x.id === id);
  const rows = rowsOf(id);
  const any = around.some((x) => rowsOf(x.id).length > 0);
  const [box, W] = useWidth();
  return (
    <Section id="helps-h" title={T.changes.helpsHeading}>
      <Days>{T.changes.allDays}</Days>
      <div ref={box} />
      {!any ? <p className="muted">{T.changes.helpsNone}</p> : (
        <>
          {around.length > 1 ? <Choice id="which" label={T.changes.helpsWhich} value={id} options={around.map((x) => [x.id, x.name] as [string, string])} onPick={setId} chips /> : null}
          {m ? <p className="font-semibold">{m.ask}</p> : null}
          {rows.length === 0 ? <p className="muted">{T.changes.helpsNone}</p> : null}
          {m && rows.some((r) => r.pairs >= ENOUGH_TIMES) ? <><p>{T.changes.helpsText}</p><div className="scale-ends"><span>0 = {m.low}</span><span>10 = {m.high}</span></div></> : null}
          <ul>{rows.map((r) => <Pair key={r.exerciseId} r={r} W={W} />)}</ul>
        </>
      )}
    </Section>
  );
}

export function Changes() {
  const [period, setPeriod] = useState<'14' | '30' | 'all'>('14');
  return (
    <Page title={T.changes.title} name="changes">
      <Link className="btn btn-line self-start" to="/look-back" data-testid="look-back">{T.lookBack.go}</Link>
      <SignsPart />
      <HowLongPart days={period === 'all' ? null : Number(period)}
        choose={<Choice id="period" label={T.changes.period} value={period} onPick={setPeriod} chips options={[['14', T.changes.p14], ['30', T.changes.p30], ['all', T.changes.pAll]]} />} />
      <DailyPart days={30} />
      <InsultsPart />
      <Helps />
      <p className="muted">{T.changes.end}</p>
    </Page>
  );
}

/** The look back every two weeks: the same parts for the last 14 days, and the sentences kept in them. */
export function LookBack() {
  const { update } = useApp();
  const since = lastDays(14)[0];
  useEffect(() => {
    update((s, now) => (s.lookBacks.some((l) => appDay(new Date(l.at)) === appDay(now)) ? s : addLookBack(s, [], '', now)));
  }, [update]);
  return (
    <Page title={T.lookBack.title} back={{ to: '/changes', label: T.lookBack.back }} name="look-back">
      <p>{T.lookBack.text}</p>
      <SignsPart quiet />
      <HowLongPart days={14} />
      <DailyPart days={14} quiet />
      <InsultsPart since={since} />
      <KeptPart since={since} />
      <p className="muted">{T.changes.end}</p>
    </Page>
  );
}
