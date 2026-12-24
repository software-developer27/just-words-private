// Settings: colours, text size, data, notes for the next version, and the version of the app.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { APP, VERSION } from '../config';
import { T, count, fill } from '../content/texts';
import { MEASURES } from '../content/measures';
import versions from '../content/versions.json';
import { addBackup, coverWord, setSettings, settleOpen, uncoverWord } from '../data/actions';
import { makeBackup, nameBeforeReplacing, readBackup } from '../data/backup';
import { dayHere, fmtLong } from '../data/dates';
import type { Store, TextSize, Theme } from '../data/schema';
import { makeTable, tableName } from '../data/table';
import { canMatch } from '../engine/covered';
import { useApp } from '../state/app';
import { useUpdates } from '../state/updates';
import { Btn, Choice, Page, Section, saveFile, useSaveBackup } from '../ui/kit';
import { Icon } from '../ui/icons';
import { Bar } from '../ui/Covered';

/** "3 entries and one old insult": what is in a backup. */
function insideOf(s: Store): string {
  const parts = [...(s.entries.length ? [count(T.load.entries, s.entries.length)] : []), ...(s.insults.length ? [count(T.load.insults, s.insults.length)] : [])];
  return parts.length === 2 ? fill(T.load.and, { a: parts[0], b: parts[1] }) : parts[0] ?? T.load.nothing;
}

/** "19 December 2026" */
export const versionDate = (d: string) => `${fmtLong(d).split(' ').slice(1).join(' ')} ${d.slice(0, 4)}`;

function Data() {
  const { store, update } = useApp();
  const saveBackup = useSaveBackup();
  const file = useRef<HTMLInputElement>(null);
  const [incoming, setIncoming] = useState<{ store: Store; leftOut: number } | null>(null);
  const [message, setMessage] = useState('');
  const [kept, setKept] = useState<boolean | null>(null);
  useEffect(() => { void navigator.storage?.persisted?.().then((k) => { if (k) setKept(true); }); }, []);
  const read = async (f: File | undefined) => {
    if (!f) return;
    const r = readBackup(await f.text(), new Date());
    setIncoming(r.ok ? { store: r.store, leftOut: r.leftOut } : null);
    setMessage(r.ok ? '' : r.why === 'newer' ? T.load.newer : fill(T.load.notBackup, { app: APP.name }));
    if (file.current) file.current.value = '';
  };
  const something = store.entries.length + store.insults.length + store.days.length + store.kept.length > 0;
  const apply = (how: 'add' | 'replace') => {
    if (!incoming) return;
    // What is here now is saved as a file first, so one wrong tap cannot delete it.
    const now = new Date(), name = how === 'replace' && something ? nameBeforeReplacing(now) : '';
    if (name) saveFile(name, makeBackup(store, now), 'application/json');
    update((s, n) => (how === 'replace' ? settleOpen(incoming.store) : addBackup(s, incoming.store, n)));
    setIncoming(null);
    setMessage(how === 'add' ? T.load.added : name ? fill(T.load.replacedSaved, { file: name }) : T.load.replaced);
  };
  return (
    <Section id="data-h" title={T.settings.dataHeading}>
      <p>{T.settings.dataText}</p>
      <div className="row">
        <Btn id="backup" onClick={saveBackup}><Icon name="save" size={20} />{T.settings.backup}</Btn>
        <label className="btn btn-line cursor-pointer focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-ring">
          <Icon name="load" size={20} />{T.settings.load}
          <input ref={file} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => void read(e.target.files?.[0])} data-testid="load" />
        </label>
      </div>
      <p className="muted" data-testid="last-backup">{store.lastBackupAt ? fill(T.settings.lastBackup, { date: fmtLong(dayHere(store.lastBackupAt)) }) : T.settings.noBackup}</p>
      {incoming ? (
        <div className="panel-soft" role="alert" data-testid="load-choice">
          <p>{fill(T.load.ask, { what: insideOf(incoming.store) })}</p>
          {incoming.leftOut ? <p className="font-semibold" data-testid="load-left-out">{count(T.load.leftOut, incoming.leftOut)}</p> : null}
          <Btn look="main" onClick={() => apply('add')} id="load-add">{T.load.add}</Btn>
          <Btn onClick={() => apply('replace')} id="load-replace">{T.load.replace}</Btn>
          {something ? <p className="muted">{T.load.replaceHint}</p> : null}
          <Btn look="text" onClick={() => setIncoming(null)}>{T.settings.cancel}</Btn>
        </div>
      ) : null}
      {message ? <p role="status" data-testid="load-message">{message}</p> : null}
      <Btn id="table" onClick={() => { const now = new Date(); saveFile(tableName(now), makeTable(store, MEASURES), 'text/csv'); }}>{T.settings.table}</Btn>
      <p className="muted">{T.settings.tableHint}</p>
      {kept === true ? <p className="muted" role="status">{T.settings.kept}</p> : (
        <>
          <Btn look="text" id="keep" onClick={async () => setKept((await navigator.storage?.persist?.()) ?? false)}>{T.settings.keep}</Btn>
          {kept === false ? <p className="muted" role="status">{T.settings.notKept}</p> : null}
        </>
      )}
    </Section>
  );
}

function You() {
  const { store, update } = useApp();
  const s = store.settings;
  return (
    <Section id="you-h" title={T.settings.you}>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="set-name" className="font-semibold">{T.settings.firstName}</label>
        <p id="set-name-h" className="muted">{T.settings.firstNameHint}</p>
        <input id="set-name" className="field" aria-describedby="set-name-h" value={s.firstName} autoComplete="given-name" translate="no"
          onChange={(e) => update((x) => setSettings(x, { firstName: e.target.value, nameAsked: true }))} data-testid="set-name" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="set-evening" className="font-semibold">{T.settings.evening}</label>
        <p id="set-evening-h" className="muted">{T.settings.eveningHint}</p>
        <input id="set-evening" className="field !w-40 max-w-full" type="time" aria-describedby="set-evening-h" value={s.evening}
          onChange={(e) => { if (/^\d{2}:\d{2}$/.test(e.target.value)) update((x) => setSettings(x, { evening: e.target.value })); }} data-testid="set-evening" />
      </div>
    </Section>
  );
}

function CoveredWords() {
  const { store, update } = useApp();
  const [word, setWord] = useState('');
  const [adding, setAdding] = useState(false);
  const [cannot, setCannot] = useState(false);
  const list = store.covered.filter((c) => !c.off);
  const cover = () => {
    if (!canMatch(word)) { setCannot(true); return; } // too long, or a single letter: say so, and keep the field as it is
    update((s, now) => coverWord(s, word, now));
    setWord(''); setAdding(false); setCannot(false);
  };
  return (
    <Section id="covered-h" title={T.settings.covered}>
      <p>{T.settings.coveredText}</p>
      <ul className="stack">
        {list.map((c) => (
          <li key={c.key} className="split" data-testid="covered-word">
            <Bar text={c.word} />
            <button type="button" className="btn btn-text" onClick={() => update((s, now) => uncoverWord(s, c.key, now))}>{T.settings.stopCover}</button>
          </li>
        ))}
      </ul>
      {adding ? (
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); cover(); }}>
          <input className="field" value={word} aria-label={T.settings.typeWord} placeholder={T.settings.typeWord} onChange={(e) => { setWord(e.target.value); setCannot(false); }}
            autoCapitalize="off" autoCorrect="off" spellCheck={false} translate="no" data-testid="cover-word" />
          <button type="submit" className="btn btn-line shrink-0" disabled={!word.trim()}>{T.settings.saveWord}</button>
        </form>
      ) : <Btn look="text" onClick={() => setAdding(true)} id="cover-another">{T.settings.coverAnother}</Btn>}
      <p role="status" data-testid="cannot-cover">{cannot ? T.settings.cannotCover : null}</p>
      <Choice id="csv-covered" label={T.settings.csv} value={store.settings.csvCovered ? 'on' : 'off'} onPick={(v) => update((s) => setSettings(s, { csvCovered: v === 'on' }))} options={[['on', T.settings.on], ['off', T.settings.off]]} />
      <p className="muted">{T.settings.csvHint}</p>
    </Section>
  );
}

function VersionPart() {
  const { look, result, ready, updateNow } = useUpdates();
  const now = versions.find((v) => v.version === VERSION) ?? versions[0];
  const message = result === 'looking' ? T.settings.looking : result === 'newest' ? T.settings.newest : result === 'cannot' ? T.settings.cannotLook
    : result ? fill(ready ? T.settings.found : T.settings.loading, { version: result.found }) : '';
  return (
    <Section id="version-h" title={T.settings.versionHeading}>
      <p className="font-semibold" data-testid="version">{fill(T.settings.version, { version: VERSION, date: versionDate(now.date) })}</p>
      <div className="row">
        <Link className="btn btn-line" to="/news" data-testid="news">{T.settings.whatsNew}</Link>
        <Btn onClick={look} id="look-version">{T.settings.look}</Btn>
      </div>
      <p role="status" data-testid="look-result">{message}</p>
      {ready ? <Btn look="main" onClick={updateNow} id="update-now">{T.notices.updateNow}</Btn> : null}
      <Link className="btn btn-text self-start" to="/about">{T.settings.about}</Link>
    </Section>
  );
}

export function Settings() {
  const { store, update, deleteAll, notes } = useApp();
  const [sure, setSure] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const s = store.settings;
  const set = (change: Partial<typeof s>) => update((x) => setSettings(x, change));
  return (
    <Page title={T.settings.title} name="settings">
      <Choice<Theme> id="theme" label={T.settings.colours} value={s.theme} onPick={(theme) => set({ theme })} options={[['system', T.settings.asDevice], ['light', T.settings.day], ['dark', T.settings.night]]} />
      <Choice<TextSize> id="text" label={T.settings.textSize} value={s.textSize} onPick={(textSize) => set({ textSize })} options={[['normal', T.settings.normal], ['large', T.settings.large], ['larger', T.settings.larger]]} />
      <Choice id="sound" label={T.settings.sound} value={s.sound ? 'on' : 'off'} onPick={(v) => set({ sound: v === 'on' })} options={[['on', T.settings.on], ['off', T.settings.off]]} />
      <You />
      <CoveredWords />
      <Data />
      <Section id="notes-h" title={T.settings.noteHeading}>
        <p>{T.settings.noteText}</p>
        <Choice id="note-button" label={T.settings.noteButton} value={s.noteButton ? 'on' : 'off'} onPick={(v) => set({ noteButton: v === 'on' })} options={[['on', T.settings.on], ['off', T.settings.off]]} />
        {notes.length ? <Link className="btn btn-line self-start" to="/app-notes" data-testid="app-notes">{count(T.settings.noteList, notes.length)}</Link> : null}
      </Section>
      <VersionPart />
      <Section id="delete-h" title={T.settings.deleteHeading}>
        {sure ? (
          <div className="panel-soft" role="alert">
            <p>{T.settings.deleteAsk}</p>
            <div className="row"><Btn look="main" onClick={() => { deleteAll(); setSure(false); setDeleted(true); }} id="delete-yes">{T.settings.deleteYes}</Btn><Btn look="text" onClick={() => setSure(false)}>{T.settings.cancel}</Btn></div>
          </div>
        ) : <Btn onClick={() => { setSure(true); setDeleted(false); }} id="delete">{T.settings.delete}</Btn>}
        {deleted ? <p role="status" data-testid="deleted">{T.settings.deleted}</p> : null}
      </Section>
    </Page>
  );
}
