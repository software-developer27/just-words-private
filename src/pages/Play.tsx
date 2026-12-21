// Doing an exercise: one thing on the screen at a time. Every answer is saved as you go, so you can stop and carry on later.
// First "What is this about?" where the exercise needs it, then the numbers, the steps, and the numbers again.
// In an old scene, "Stop" shows the closing line first.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { T, fill } from '../content/texts';
import { exerciseById } from '../content/exercises';
import { MEASURES } from '../content/measures';
import type { Exercise, Step } from '../content/types';
import { changeOpen, closeOpen, setAnswer, setInsultState, setMeta, setRating, setSettings, startExercise, toggleKeep, updateKept, wayMessage } from '../data/actions';
import type { Entry, OpenExercise, Store, Value } from '../data/schema';
import { aboutKindOf, answersOf, asText, fieldsOf, isEmpty, measuresFor, screensOf, stepsOf, timerKey, type Screen } from '../engine/exercise';
import { aboutWords, tokens } from '../engine/tokens';
import { useApp } from '../state/app';
import { Btn, Scale, ThemeButton, ratingLines } from '../ui/kit';
import { Icon } from '../ui/icons';
import { AboutScreen } from '../ui/AboutScreen';
import { ChooseStep, ListStep, OutsideStep, PickStep, PlanStep, RateStep, ReadStep, ViewsStep, WriteStep, rateRows, type Env } from '../ui/steps/writing';
import { BreatheStep, Clock, TimerStep } from '../ui/steps/time';
import { SortStep, TalkStep } from '../ui/steps/playing';
import { BeatStep, ClosingStep, EarlierStep, LadderStep, OldListStep, WordStep } from '../ui/steps/word';

const aboutKey = (a: OpenExercise['about']) => a?.insult ?? a?.sentence ?? a?.name ?? '';

/** Where "Keep this sentence" can be pressed in this exercise, and which answers make up each kept text. */
function keepTargets(ex: Exercise, o: OpenExercise) {
  const out: { key: string; label: string; from: string[] }[] = [];
  const own = (id: string) => `${o.startedAt}|${id}`;
  for (const s of stepsOf(ex, o.form, o.part)) {
    if ((s.do === 'write' || s.do === 'list') && s.card && s.keep) out.push({ key: s.card.id, label: s.keep, from: s.card.from });
    if (s.do === 'list' && s.keep && !s.card) out.push({ key: own(s.id), label: s.keep, from: [s.id] });
    if (s.do === 'choose' && s.keep) out.push({ key: own(s.id), label: s.keep, from: [s.id] });
    for (const f of fieldsOf(s, o.answers)) if (f.keep) out.push({ key: own(f.id), label: f.keep, from: [f.id] });
  }
  return out;
}
const linesOf = (o: OpenExercise, from: string[]) => from.flatMap((id) => { const v = o.answers[id]; return Array.isArray(v) ? (v as (string | { text: string })[]).map((x) => (typeof x === 'string' ? x : x.text)) : typeof v === 'string' ? [v] : []; }).map((x) => x.trim()).filter(Boolean);
const keptNow = (s: Store, key: string) => s.kept.some((k) => k.key === key && !k.removed && k.updatedAt >= (s.open?.startedAt ?? ''));

/** The label of a step or field in this exercise, for showing an earlier answer. */
function labelOf(ex: Exercise, o: OpenExercise, id: string): string {
  for (const s of stepsOf(ex, o.form, o.part)) {
    if ('id' in s && s.id === id && 'ask' in s && s.ask) return typeof s.ask === 'string' ? s.ask : s.ask[0];
    const f = fieldsOf(s, o.answers).find((x) => x.id === id);
    if (f) return f.label ?? ('ask' in s && s.ask ? (typeof s.ask === 'string' ? s.ask : s.ask[0]) : '');
  }
  return '';
}

/** Earlier answers: from this time first, then from the newest entry of this exercise (about the same thing, if this one is about something). */
function earlierOf(store: Store, ex: Exercise, o: OpenExercise, ids: string[], opts: { form?: string; sameAbout?: boolean; onlyBefore?: boolean } = {}) {
  const out: { label: string; text: string; covered?: boolean }[] = [];
  const key = aboutKey(o.about);
  for (const id of ids) {
    if (!opts.onlyBefore && !opts.form && !isEmpty(o.answers[id])) { out.push({ label: labelOf(ex, o, id), text: asText(o.answers[id]) }); continue; }
    const e = [...store.entries].reverse().find((x) => x.exerciseId === ex.id && (!opts.form || x.form === opts.form)
      && (!(opts.sameAbout ?? !!key) || aboutKey(x.about) === key) && x.answers.some((a) => a.step === id && !isEmpty(a.value)));
    const a = e?.answers.find((x) => x.step === id);
    if (a) out.push({ label: a.ask, text: asText(a.value), covered: a.covered });
  }
  return out;
}

function earlierItems(store: Store, ex: Exercise, o: OpenExercise, step: Extract<Step, { do: 'earlier' }>) {
  if (step.insult) {
    const i = store.insults.find((x) => x.id === (o.about?.insult ?? o.for?.insult));
    return i ? [{ label: T.insults.sentence, text: i.sentence }, { label: T.insults.truer, text: i.truer }].filter((x) => x.text.trim()) : [];
  }
  return earlierOf(store, ex, o, step.from ?? [], { form: step.form, sameAbout: step.sameAbout, onlyBefore: true });
}

function NameAsk({ done }: { done: () => void }) {
  const { update } = useApp();
  const [name, setName] = useState('');
  return (
    <>
      <label htmlFor="first-name" className="ask">{T.name.ask}</label>
      <p className="muted">{T.name.hint}</p>
      <input id="first-name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" translate="no" data-testid="name-field" />
      <div className="row">
        <Btn look="main" disabled={!name.trim()} onClick={() => { update((s) => setSettings(s, { firstName: name.trim(), nameAsked: true })); done(); }} id="name-save">{T.name.save}</Btn>
        <Btn look="text" onClick={() => { update((s) => setSettings(s, { nameAsked: true })); done(); }} id="name-skip">{T.name.skip}</Btn>
      </div>
    </>
  );
}

function Done({ entry, message }: { entry: Entry; message: 'next' | 'rest' | null }) {
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => { scrollTo(0, 0); h.current?.focus(); }, []);
  const ex = exerciseById(entry.exerciseId ?? '');
  const head = message === 'next' ? T.play.wayNext : message === 'rest' ? T.play.wayRest : T.play.saved;
  return (
    <main id="main" tabIndex={-1} className="play outline-none" data-page="done">
      <div className="play-top"><span className="flex-1" /><ThemeButton /></div>
      <div className="play-body justify-center">
        <h1 ref={h} tabIndex={-1} className="!text-[1.5rem]">{head}</h1>
        <div className="stack" data-testid="done-ratings">
          {ex?.end ? <p className="text-[1.15rem]">{ex.end}</p> : null}
          {ratingLines(ex ? measuresFor(ex, MEASURES) : MEASURES, entry.before, entry.after).map((l) => <p key={l}>{l}</p>)}
        </div>
        <div className="stack">
          <Link className="btn btn-main" to="/" data-testid="done-today">{T.play.doneToday}</Link>
          <Link className="btn btn-line" to={`/entry/${entry.id}`} data-testid="done-read">{T.play.doneRead}</Link>
        </div>
      </div>
    </main>
  );
}

export function Play() {
  const { store, update } = useApp();
  const nav = useNavigate();
  const body = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState<{ entry: Entry; message: 'next' | 'rest' | null } | null>(null);
  const [stopping, setStopping] = useState(false);
  const [named, setNamed] = useState(false);
  const open = store.open;
  const ex = open ? exerciseById(open.exerciseId) : undefined;
  const values = useMemo(() => tokens(store, open, new Date()), [store, open]);
  const shown = (s: Step) => {
    if (!open || !ex) return true;
    if (s.do === 'earlier') return earlierItems(store, ex, open, s).length > 0;
    if (s.do === 'rate' && s.rows) return rateRows(s, { open, values }).length > 0;
    return true;
  };
  const screens: Screen[] = ex && open ? screensOf(ex, MEASURES, { open, store }, shown) : [];
  const place = Math.min(open?.place ?? 0, Math.max(0, screens.length - 1));
  const progress = fill(T.play.progress, { part: place + 1, parts: screens.length });

  useEffect(() => {
    if (!ex) return;
    document.title = `${ex.title}, ${progress.toLowerCase()}`;
    scrollTo(0, 0);
    body.current?.focus({ preventScroll: true });
  }, [ex, progress, stopping]);

  if (saved) return <Done entry={saved.entry} message={saved.message} />;
  if (!open) return <Navigate to="/" replace />;
  const later = () => nav('/');
  if (!ex) {
    return (
      <main id="main" className="play"><div className="play-body justify-center">
        <p className="ask">{T.play.gone}</p>
        <button type="button" className="btn btn-main" onClick={() => { update((s, n) => closeOpen(s, undefined, false, n)); later(); }}>{T.play.doneToday}</button>
      </div></main>
    );
  }

  const screen = screens[place], last = place === screens.length - 1;
  const steps = stepsOf(ex, open.form, open.part);
  const go = (to: number) => update((s, n) => changeOpen(s, { place: to, timer: null }, n));
  const finish = () => {
    let before = store;
    const s = update((x, n) => { before = x; return closeOpen(x, ex, true, n); });
    const entry = s.entries[s.entries.length - 1];
    setSaved({ entry, message: wayMessage(before, s, entry) });
  };
  const oldScene = ex.oldScene === 'yes' || (ex.oldScene === 'if-old' && !!(open.about?.insult || open.for));
  const stop = () => { if (oldScene) setStopping(true); else later(); };
  const targets = keepTargets(ex, open);
  const env: Env = {
    ex, open, store, values,
    set: (id: string, v: Value) => update((s, n) => {
      let x = setAnswer(s, id, v, n);
      for (const t of targets) if (t.from.includes(id) && keptNow(x, t.key)) x = updateKept(x, t.key, linesOf(x.open!, t.from), n);
      return x;
    }),
    setMeta: (k, v) => update((s, n) => setMeta(s, k, v, n)),
    setInsult: (id, state) => update((s, n) => setInsultState(s, id, state, n)),
    go: (stepId: string) => {
      const i = screens.findIndex((sc) => sc.kind === 'step' && 'id' in steps[sc.index] && (steps[sc.index] as { id?: string }).id === stepId);
      if (i >= 0) go(i);
      else { // a step that appears only after this choice: find it once the screens are known again
        update((s, n) => {
          const sc = screensOf(ex, MEASURES, { open: s.open!, store: s }, shown);
          const j = sc.findIndex((x) => x.kind === 'step' && (steps[x.index] as { id?: string }).id === stepId);
          return j >= 0 ? changeOpen(s, { place: j, timer: null }, n) : s;
        });
      }
    },
    later,
    stop,
    action: (a) => {
      update((x, n) => closeOpen(x, ex, true, n));
      if (a === 'work-old') nav('/exercises?group=old');
      else { update((x, n) => startExercise(x, ex, n, undefined, { form: a.form, about: open.about })); }
    },
    kept: (key) => keptNow(store, key),
    keep: (key) => {
      const t = targets.find((x) => x.key === key);
      if (t) update((s, n) => toggleKeep(s, { key, label: t.label, lines: linesOf(s.open!, t.from), exerciseId: ex.id, title: ex.title }, n));
    },
    keyOf: (field) => `${open.startedAt}|${field}`,
    earlier: (ids) => earlierOf(store, ex, open, ids),
  };

  // The first name, asked once, for the exercises that speak to you by name.
  const askName = ex.name && !store.settings.firstName && !store.settings.nameAsked && !named && place === 0;

  const measures = measuresFor(ex, MEASURES, screen?.kind === 'before' ? 'before' : 'after');
  const aboutLine = (() => {
    const shownWords = open.answers.show;
    const words = Array.isArray(shownWords) ? (shownWords as string[]).join(', ') : aboutWords(store, open.about, open.for?.insult);
    return words ? fill(T.about.line, { what: words }) : '';
  })();
  const numbers = (when: 'before' | 'after') => (
    <>
      <h2 className="muted !text-base">{when === 'before' ? T.play.before : T.play.after}</h2>
      {aboutLine ? <p className="mine-line" translate="no" data-testid="about-line">{aboutLine}</p> : null}
      {measures.map((m) => (
        <Scale key={m.id} id={m.id} ask={m.ask} below={m.below} low={m.low} high={m.high} value={open[when][m.id]} big canSkip={false}
          onPick={(n) => update((s, x) => setRating(s, when, m.id, n, x))} />
      ))}
      <button type="button" className="btn btn-text self-start" onClick={() => { update((s, x) => { let y = s; for (const m of measures) y = setRating(y, when, m.id, null, x); return y; }); if (!last) go(place + 1); else finish(); }} data-testid="skip-numbers">{T.play.skipNumbers}</button>
    </>
  );

  const stepScreen = (step: Step, index: number) => {
    const key = timerKey(step, index);
    switch (step.do) {
      case 'read': return <ReadStep step={step} env={env} />;
      case 'write': return <WriteStep step={step} env={env} />;
      case 'list': return <ListStep step={step} env={env} />;
      case 'choose': return <ChooseStep step={step} env={env} />;
      case 'pick': return <PickStep step={step} env={env} />;
      case 'rate': return <RateStep step={step} env={env} />;
      case 'breathe': return <BreatheStep step={step} env={env} />;
      case 'timer': return <TimerStep step={step} env={env} timerKey={key} />;
      case 'sort': return <SortStep step={step} env={env} />;
      case 'talk': return <TalkStep step={step} env={env} />;
      case 'views': return <ViewsStep step={step} env={env} />;
      case 'plan': return <PlanStep step={step} env={env} />;
      case 'outside': return <OutsideStep step={step} env={env} />;
      case 'earlier': return <EarlierStep step={step} env={env} items={earlierItems(store, ex, open, step)} />;
      case 'oldlist': return <OldListStep step={step} env={env} />;
      case 'word': return <WordStep step={step} env={env} />;
      case 'beat': return <BeatStep step={step} env={env} />;
      case 'closing': return <ClosingStep step={step} />;
      case 'ladder': return <LadderStep step={step} env={env} />;
    }
  };

  const current = screen?.kind === 'step' ? steps[screen.index] : undefined;
  const empty = current ? (fieldsOf(current, open.answers).length ? fieldsOf(current, open.answers).every((f) => isEmpty(open.answers[f.id])) : isEmpty(open.answers[(current as { id?: string }).id ?? ''])) : false;
  const kind = aboutKindOf(ex, open);
  const needsWord = screen?.kind === 'about' && kind === 'word' && !open.about?.word?.trim();
  const nextWord = current?.optional && empty ? T.play.skip : last ? T.play.finish : T.play.next;

  return (
    <main id="main" tabIndex={-1} className="play outline-none" data-page="play">
      <div className="play-top">
        <button type="button" className="icon-btn -ml-3" onClick={stop} aria-label={T.play.stop} title={T.play.stop} data-testid="stop"><Icon name="close" /></button>
        <h1>{ex.title}</h1>
        <ThemeButton />
      </div>
      <div className="path" aria-hidden="true">{screens.map((_, i) => <span key={i} className={i <= place ? 'done' : ''} />)}</div>
      {ex.clock && !stopping ? <Clock minutes={ex.clock} id="exercise" since={open.startedAt} /> : null}
      <div ref={body} tabIndex={-1} role="group" aria-label={progress} className="play-body" data-testid="play-body"
        data-kind={stopping ? 'closing' : askName ? 'name' : screen?.kind === 'step' ? steps[screen.index].do : screen?.kind}>
        {stopping ? <ClosingStep />
          : askName ? <NameAsk done={() => setNamed(true)} />
          : screen?.kind === 'about' ? <AboutScreen ex={ex} kind={kind} store={store} about={open.about} set={(a) => update((s, n) => changeOpen(s, { about: a }, n))} />
          : screen?.kind === 'before' ? numbers('before')
          : screen?.kind === 'after' ? numbers('after')
          : screen?.kind === 'step' ? <div key={`${screen.index}-${open.form}-${open.part}`} className="contents">{stepScreen(steps[screen.index], screen.index)}</div>
          : null}
      </div>
      <div className="play-foot">
        {stopping ? <button type="button" className="btn btn-main" onClick={later} data-testid="stop-for-now">{T.play.stopForNow}</button>
          : askName ? null : (
            <>
              {place > 0 ? <button type="button" className="btn btn-line" onClick={() => go(place - 1)} data-testid="back">{T.play.back}</button> : <span className="flex-1" />}
              <button type="button" className="btn btn-main" disabled={needsWord} onClick={last ? finish : () => go(place + 1)} data-testid="next">{nextWord}</button>
            </>
          )}
      </div>
    </main>
  );
}

/** True if there is something to finish here: used by the Today page. */
export const somethingWritten = (open: OpenExercise): boolean => {
  const ex = exerciseById(open.exerciseId);
  return ex ? answersOf(ex, open).length > 0 : true;
};
