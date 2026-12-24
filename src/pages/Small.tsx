// The short pages: What's new, About, saved data that cannot be read, an address that does not exist, and the minute from the app icon.
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { APP, VERSION } from '../config';
import { ABOUT, ABOUT_ENTRIES, ABOUT_SIGNS, ABOUT_TEXTS } from '../content/about';
import { MINUTE } from '../content/exercises';
import { SIGNS } from '../content/signs';
import { T, fill } from '../content/texts';
import versions from '../content/versions.json';
import { useApp } from '../state/app';
import { Btn, Page, saveFile } from '../ui/kit';
import { Passage } from '../ui/steps/writing';
import { useStart } from '../ui/start';
import { versionDate } from './Settings';

export function News() {
  return (
    <Page title={T.news.title} back={{ to: '/settings', label: T.settings.back }} name="news">
      {versions.map((v) => (
        <section key={v.version} className="stack" data-testid={`news-${v.version}`}>
          <h2>{fill(T.news.version, { version: v.version })}: {v.title}</h2>
          <p className="muted">{versionDate(v.date)}{v.version === VERSION ? `. ${T.news.now}` : ''}</p>
          <ul className="list-disc pl-6 stack !gap-1">{v.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </section>
      ))}
    </Page>
  );
}

export function About() {
  const now = versions.find((v) => v.version === VERSION) ?? versions[0];
  return (
    <Page title={T.about.title} back={{ to: '/settings', label: T.settings.back }} name="about">
      <p className="font-semibold">{APP.name} · {fill(T.about.version, { version: VERSION })}</p>
      {ABOUT.map((a) => <section key={a.heading} className="stack"><h2>{a.heading}</h2>{a.text.map((p, i) => <p key={i}>{p}</p>)}</section>)}
      <section className="stack"><h2>{ABOUT_SIGNS.heading}</h2><p>{ABOUT_SIGNS.text}</p><ol className="list-decimal pl-6 stack !gap-1">{SIGNS.map((s) => <li key={s}>{s}</li>)}</ol></section>
      <section className="stack"><h2>{ABOUT_ENTRIES.heading}</h2><p>{ABOUT_ENTRIES.text}</p></section>
      <Passage id="P01" />
      <section className="stack"><h2>{ABOUT_TEXTS.heading}</h2><p>{ABOUT_TEXTS.text}</p></section>
      <p className="muted" data-testid="about-version">{APP.name}. {fill(T.settings.version, { version: VERSION, date: versionDate(now.date) })}. <Link className="link" to="/news">{T.settings.whatsNew}</Link></p>
    </Page>
  );
}

export function Recover() {
  const { unreadable, startFresh } = useApp();
  return (
    <Page title={T.recover.title} name="recover">
      <p>{T.recover.text}</p>
      <Btn look="main" onClick={() => saveFile(`${APP.slug}-old-data.txt`, unreadable ?? '', 'text/plain')} id="recover-copy">{T.recover.copy}</Btn>
      <Btn onClick={startFresh} id="recover-fresh">{T.recover.fresh}</Btn>
    </Page>
  );
}

export function NotFound() {
  return <Page title={T.notFound.title} name="not-found"><Link to="/" className="btn btn-main self-start">{T.notFound.go}</Link></Page>;
}

/** The shortcut on the app icon: "A calm minute after an insult" opens the minute at once. "Back" afterwards does not start it again. */
export function Minute() {
  const start = useStart();
  useEffect(() => { start(MINUTE, {}, true); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
