// Why words get in: 28 short pages to read, in five groups. One screen each. The last page you read is marked "Read".
import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { T } from '../content/texts';
import { READING, READING_INTRO, readingById } from '../content/reading';
import { setSettings } from '../data/actions';
import { useApp } from '../state/app';
import { Page, Section } from '../ui/kit';

export function Why() {
  const { store } = useApp();
  return (
    <Page title={T.why.title} name="why">
      <p>{READING_INTRO}</p>
      {READING.map((g, i) => (
        <Section key={g.title} id={`why-${i}`} title={g.title}>
          <ul>
            {g.pages.map((p) => (
              <li key={p.id}>
                <Link to={`/why/${p.id}`} className="box-row" data-testid={`why-${p.id}`}>
                  <span className="split"><span className="toc-title">{p.title}</span>{store.settings.lastRead === p.id ? <span className="muted">{T.why.read}</span> : null}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </Page>
  );
}

export function WhyPage() {
  const { id = '' } = useParams();
  const { update } = useApp();
  const p = readingById(id);
  useEffect(() => { if (p) update((s) => (s.settings.lastRead === p.id ? s : setSettings(s, { lastRead: p.id }))); }, [p, update]);
  if (!p) return <Navigate to="/why" replace />;
  return (
    <Page title={p.title} back={{ to: '/why', label: T.why.back }} name="why-page">
      <p className="read-page">{p.text}</p>
    </Page>
  );
}
