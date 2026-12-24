// Doing an exercise: one thing on the screen at a time. Every answer is saved as you go, so you can stop and carry on later.
// First "What is this about?" where the exercise needs it, then the numbers, the steps, and the numbers again.
// In an old scene, "Stop" shows the closing line first.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { T, fill } from '../content/texts';
import { MINUTE, exerciseById } from '../content/exercises';
import { MEASURES } from '../content/measures';
import type { Step } from '../content/types';
import {
  changeOpen, closeOpen, commitDraft, doneMessage, leaveScreen, setAnswer, setDraft, setInsultState, setMeta, setRating, setSettings, startExercise, toggleKeep, updateKept,
} from '../data/actions';
import type { About, Entry, OpenExercise, Store, Value } from '../data/schema';
import { aboutKindOf, fieldsOf, formOf, hasDraft, isEmpty, keepTargets, keptNow, linesOf, measuresFor, nextPart, stepsOf, timerKey, type Screen } from '../engine/exercise';
import { aboveStep, earlierItems, screensNow } from '../engine/shown';
import { aboutWords, tokens } from '../engine/tokens';
import { useApp } from '../state/app';
import { Btn, Scale, ThemeButton, ratingLines } from '../ui/kit';
import { Icon } from '../ui/icons';
import { AboutScreen } from '../ui/AboutScreen';
import { Covered } from '../ui/Covered';
import { ChooseStep, ListStep, OutsideStep, PickStep, PlanStep, RateStep, ReadStep, Shown, ViewsStep, WriteStep, type Env } from '../ui/steps/writing';
import { BreatheStep, Clock, TimerStep } from '../ui/steps/time';
import { SortStep, TalkStep } from '../ui/steps/playing';
import { BeatStep, ClosingStep, EarlierStep, LadderStep, OldListStep, WordStep } from '../ui/steps/word';

type Message = ReturnType<typeof doneMessage>;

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

function Done({ entry, message }: { entry: Entry; message: Message }) {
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
          {message === 'waits' ? <p className="text-[1.15rem]" data-testid="done-waits">{T.play.waits}</p> : null}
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

/** What this exercise is about, above the numbers. The short name of an old insult is never covered, and in the exercises that work with a
 *  word (7, 8 and 20) the word is there as you typed it. A sentence, or a few words of yours, keep their covered words under a grey bar. */
function AboutLine({ store, open, openly }: { store: Store; open: OpenExercise; openly: boolean }) {
  const shown = open.answers.show; // 20: the words that were on the screen
  const words = Array.isArray(shown) ? (shown as string[]).join(', ') : aboutWords(store, open.about, open.for?.insult);
  if (!words) return null;
  const isName = !open.about?.sentence && !!(open.about?.insult ?? open.for?.insult);
  const [before, after] = T.about.line.split('{what}');
  return <p className="mine-line" translate="no" data-testid="about-line">{before}{openly || isName || Array.isArray(shown) ? words : <Covered text={words} />}{after}</p>;
}

export function Play() {
  const { store, update } = useApp();
  const nav = useNavigate();
  const body = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState<{ entry: Entry; message: Message } | null>(null);
  const [stopping, setStopping] = useState(false);
  const [named, setNamed] = useState(false);
  const open = store.open;
  const ex = open ? exerciseById(open.exerciseId) : undefined;
  const values = useMemo(() => tokens(store, open, new Date()), [store, open]);
  const screens: Screen[] = ex && open ? screensNow(store, ex, open, values) : [];
  const place = Math.min(open?.place ?? 0, Math.max(0, screens.length - 1));
  const screen = screens[place] as Screen | undefined, last = place === screens.length - 1;
  const progress = fill(T.play.progress, { part: place + 1, parts: screens.length });

  useEffect(() => { if (ex) document.title = `${ex.title}, ${progress.toLowerCase()}`; }, [ex, progress]);
  // Another screen: from the top, and the keyboard starts there. Not when only the number of screens changes while you type,
  // because that would take the cursor out of the field.
  const here = !open || !ex ? '' : [open.startedAt, open.form, place, stopping ? 'stop' : screen?.kind === 'step' ? screen.index : screen?.kind].join('|');
  useEffect(() => {
    if (!here) return;
    scrollTo(0, 0);
    body.current?.focus({ preventScroll: true });
  }, [here]);

  if (saved) return <Done entry={saved.entry} message={saved.message} />;
  if (!open) return <Navigate to="/" replace />;
  if (!ex) {
    return (
      <main id="main" className="play"><div className="play-body justify-center">
        <p className="ask">{T.play.gone}</p>
        <button type="button" className="btn btn-main" onClick={() => { update((s, n) => closeOpen(s, undefined, false, n)); nav('/'); }}>{T.play.doneToday}</button>
      </div></main>
    );
  }

  const minute = ex.id === MINUTE;
  const steps = stepsOf(ex, open.form, open.part);
  // Leaving the minute in the middle ends it: what was open before it is open again, and the minute can always be started anew.
  const later = () => { if (minute) update((s, n) => closeOpen(s, ex, false, n)); nav('/'); };
  const go = (to: number) => update((s, n) => changeOpen(leaveScreen(s, ex, n), { place: to, timer: null }, n));
  const finish = () => {
    let before = store;
    const s = update((x, n) => { before = x; return closeOpen(x, ex, true, n); });
    const entry = s.entries[s.entries.length - 1];
    setSaved({ entry, message: doneMessage(before, s, entry) });
  };
  const next = () => (last ? finish() : go(place + 1));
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
    setDraft: (key, d) => update((s, n) => setDraft(s, key, d, n)),
    commit: (key) => update((s, n) => commitDraft(s, key, n)),
    // The step may appear only after this choice, so the screens are counted again with what is chosen now.
    go: (stepId: string) => update((s, n) => {
      const x = leaveScreen(s, ex, n);
      const i = screensNow(x, ex, x.open!).findIndex((sc) => sc.kind === 'step' && (steps[sc.index] as { id?: string }).id === stepId);
      return i >= 0 ? changeOpen(x, { place: i, timer: null }, n) : x;
    }),
    next,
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
    above: (step) => aboveStep(store, ex, open, step),
  };

  // The first name, asked once, for the exercises that speak to you by name. The minute never asks: right after an insult, nothing to type.
  const askName = ex.name && !store.settings.firstName && !store.settings.nameAsked && !named && place === 0;

  const kind = aboutKindOf(ex, open);
  // An exercise in parts: which part it is, and with a new choice in "What is this about?" the next part for that insult.
  const form = formOf(ex, open.form);
  const partLine = form?.parts ? fill(T.today.part, { n: open.part ?? 1, total: form.parts.length }) : '';
  const setAbout = (a: About | undefined) => update((s, n) => changeOpen(s, { about: a, ...(form?.parts && !open.for ? { part: nextPart(s, ex, form, a) } : {}) }, n));

  const measures = measuresFor(ex, MEASURES, screen?.kind === 'before' ? 'before' : 'after');
  const numbers = (when: 'before' | 'after') => (
    <>
      <h2 className="muted !text-base">{when === 'before' ? T.play.before : T.play.after}</h2>
      <AboutLine store={store} open={open} openly={kind === 'word' || !!open.about?.word} />
      {measures.map((m) => (
        <Scale key={m.id} id={m.id} ask={m.ask} below={m.below} low={m.low} high={m.high} value={open[when][m.id]} big canSkip={false}
          onPick={(n) => update((s, x) => setRating(s, when, m.id, n, x))} />
      ))}
      <button type="button" className="btn btn-text self-start" onClick={() => { update((s, x) => { let y = s; for (const m of measures) y = setRating(y, when, m.id, null, x); return y; }); next(); }} data-testid="skip-numbers">{T.play.skipNumbers}</button>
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
  const needsWord = screen?.kind === 'about' && kind === 'word' && !open.about?.word?.trim();
  const nextWord = current?.optional && empty && !hasDraft(ex, open) ? T.play.skip : last ? T.play.finish : T.play.next;

  return (
    <main id="main" tabIndex={-1} className="play outline-none" data-page="play">
      <div className="play-top">
        <button type="button" className="icon-btn -ml-3" onClick={stop} aria-label={T.play.stop} title={T.play.stop} data-testid="stop"><Icon name="close" /></button>
        <h1>{ex.title}{partLine && screen?.kind !== 'about' ? <span className="block muted font-normal" data-testid="part-line">{partLine}</span> : null}</h1>
        <ThemeButton />
      </div>
      <div className="path" aria-hidden="true">{screens.map((_, i) => <span key={i} className={i <= place ? 'done' : ''} />)}</div>
      {ex.clock && !stopping ? <Clock minutes={ex.clock} id="exercise" since={open.startedAt} /> : null}
      <div ref={body} tabIndex={-1} role="group" aria-label={progress} className="play-body" data-testid="play-body"
        data-kind={stopping ? 'closing' : askName ? 'name' : current ? current.do : screen?.kind}>
        {stopping ? <ClosingStep />
          : askName ? <NameAsk done={() => setNamed(true)} />
          : screen?.kind === 'about' ? <AboutScreen kind={kind} env={env} set={setAbout} part={partLine} />
          : screen?.kind === 'before' ? numbers('before')
          : screen?.kind === 'after' ? numbers('after')
          : screen?.kind === 'step' && current ? (
            <div key={`${screen.index}-${open.form}-${open.part}`} className="contents">
              {/* What this screen asks you to read or say stands above it. Steps to read and to write place it themselves. */}
              {current.do === 'read' || current.do === 'write' ? null : <Shown items={env.above(current)} />}
              {stepScreen(current, screen.index)}
            </div>
          ) : null}
      </div>
      <div className="play-foot">
        {stopping ? <button type="button" className="btn btn-main" onClick={later} data-testid="stop-for-now">{T.play.stopForNow}</button>
          : askName ? null : (
            <>
              {place > 0 ? <button type="button" className="btn btn-line" onClick={() => go(place - 1)} data-testid="back">{T.play.back}</button> : <span className="flex-1" />}
              <button type="button" className="btn btn-main" disabled={needsWord} onClick={next} data-testid="next">{nextWord}</button>
            </>
          )}
      </div>
    </main>
  );
}
