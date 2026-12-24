// The exercise box: "What is happening?", ten groups. Each shows at most four exercises at first; "More exercises" opens the rest.
// At the bottom: all exercises, A to Z.
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { T, count } from '../content/texts';
import { BOX, EXERCISES, MINUTE, exerciseById, wayById, type BoxItem } from '../content/exercises';
import { dayHere, fmtLong } from '../data/dates';
import { formOf } from '../engine/exercise';
import { useApp } from '../state/app';
import { Page } from '../ui/kit';
import { exerciseLink, useStart } from '../ui/start';

function Row({ item }: { item: BoxItem }) {
  const { store } = useApp();
  const start = useStart();
  if ('page' in item) return <li><Link to="/old-insults" className="box-row" data-testid="box-old-insults"><span className="toc-title">{T.nav.oldInsults}</span></Link></li>;
  if ('way' in item) {
    const w = wayById(item.way)!;
    return <li><Link to={`/next-insult?way=${w.id}`} className="box-row" data-testid={`box-way-${w.id}`}><span className="toc-title">{w.name}</span><span>{w.text}</span></Link></li>;
  }
  const ex = exerciseById(item.ex)!;
  const form = item.form ? formOf(ex, item.form) : undefined;
  const mine = store.entries.filter((e) => e.exerciseId === ex.id && e.finished);
  const inner = (
    <>
      <span className="split"><span className="toc-title">{ex.title}{form ? ` · ${form.title}` : ''}</span><span className="muted">{form?.time ?? ex.time}</span></span>
      <span>{ex.line}</span>
      {mine.length ? <span className="muted">{count(T.exercises.done, mine.length, { date: fmtLong(dayHere(mine[mine.length - 1].at)) })}</span> : null}
    </>
  );
  // The minute after an insult opens at once: seconds count.
  if (ex.id === MINUTE) return <li><button type="button" className="box-row text-left w-full" onClick={() => start(MINUTE)} data-testid={`exercise-${ex.id}`}>{inner}</button></li>;
  return <li><Link to={exerciseLink(ex.id, { form: item.form })} className="box-row" data-testid={`exercise-${ex.id}`}>{inner}</Link></li>;
}

export function Exercises() {
  const [q] = useSearchParams();
  const group = q.get('group');
  const [more, setMore] = useState<string[]>(group ? [group] : []);
  useEffect(() => { if (group) document.getElementById(`box-${group}`)?.scrollIntoView(); }, [group]);
  const all = [...EXERCISES].sort((a, b) => a.title.localeCompare(b.title));
  return (
    <Page title={T.exercises.title} name="exercises" wide>
      <h2 className="ask">{T.exercises.ask}</h2>
      <div className="toc">
        {BOX.map((g) => {
          const open = more.includes(g.id);
          const items = [...g.first, ...(open ? g.more : [])];
          return (
            <section key={g.id} id={`box-${g.id}`} aria-labelledby={`g-${g.id}`}>
              <h2 id={`g-${g.id}`} className="pb-2">{g.title}</h2>
              <ul>{items.map((it, k) => <Row key={k} item={it} />)}</ul>
              {g.more.length && !open ? <button type="button" className="btn btn-text" onClick={() => setMore([...more, g.id])} data-testid={`more-${g.id}`}>{T.exercises.more}</button> : null}
            </section>
          );
        })}
      </div>
      <details className="stack" data-testid="all-exercises">
        <summary className="btn btn-line self-start">{T.exercises.all}</summary>
        <ul className="toc-plain">{all.map((e) => <Row key={e.id} item={{ ex: e.id }} />)}</ul>
      </details>
    </Page>
  );
}
