// Steps that take time: breathing with a circle, a guided time with sentences, and the quiet clock above a field.
import { useEffect, useRef, useState } from 'react';
import { T, fill } from '../../content/texts';
import type { Step } from '../../content/types';
import { setSettings } from '../../data/actions';
import { ms } from '../../data/dates';
import { askFor } from '../../engine/exercise';
import { fillIn } from '../../engine/tokens';
import { breathAt, clock } from '../../engine/timer';
import { useApp } from '../../state/app';
import { Filled } from '../Covered';
import { useTimer } from '../useTimer';
import type { Env } from './writing';

type Of<K extends Step['do']> = Extract<Step, { do: K }>;
type Run = ReturnType<typeof useTimer>;

function Buttons({ t }: { t: Run }) {
  if (t.over) return <button type="button" className="btn btn-line self-center" onClick={t.again} data-testid="timer-again">{T.steps.timerAgain}</button>;
  return t.running
    ? <button type="button" className="btn btn-line self-center" onClick={t.pause} data-testid="timer-pause">{T.steps.timerPause}</button>
    : <button type="button" className="btn btn-main self-center" onClick={t.go} data-testid="timer-start">{t.started ? T.steps.timerGoOn : T.steps.timerStart}</button>;
}

const TimeLeft = ({ t }: { t: Run }) => (
  <p className="time" data-testid="time-left">{t.over ? T.steps.timerOver : fill(T.steps.timerLeft, { time: clock(t.left) })}</p>
);

/** A quiet clock: it only shows the time and never closes a field. "since" = it runs from that moment (the whole exercise). */
export function Clock({ minutes, id, since }: { minutes: number; id: string; since?: string }) {
  const t = useTimer(`clock-${id}`, minutes);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { if (!since && !t.started) t.go(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!since) return; const i = window.setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, [since]);
  const left = since ? Math.max(0, ms(since) + minutes * 60_000 - now) : t.left;
  const over = since ? left === 0 : t.over;
  return <p className="clock muted" role={over ? 'status' : undefined} data-testid="clock">{over ? T.steps.clockOver : fill(T.steps.timerLeft, { time: clock(left) })}</p>;
}

export function BreatheStep({ step, env }: { step: Of<'breathe'>; env: Env }) {
  const key = step.id ?? 'breathe';
  const t = useTimer(key, step.minutes);
  const circle = useRef<HTMLDivElement>(null);
  const more = step.more ?? 0, hold = step.hold ?? 0;
  const at = (elapsed: number) => breathAt(elapsed, step.in + more, hold, step.out);
  const b = at(t.elapsed);
  const inMore = b.part === 'in' && more > 0 && (t.elapsed / 1000) % (step.in + more + hold + step.out) >= step.in;

  // The circle moves smoothly between the timer's steps. With "reduce motion" on the device it stays still, and the words lead.
  useEffect(() => {
    const el = circle.current;
    if (!el) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = (elapsed: number) => { el.style.transform = `scale(${still ? 0.75 : 0.45 + 0.55 * at(elapsed).size})`; };
    if (!t.running || still) { draw(t.started ? t.elapsed : 0); return; }
    const from = performance.now(), start = t.elapsed;
    let frame = requestAnimationFrame(function move() { draw(start + performance.now() - from); frame = requestAnimationFrame(move); });
    return () => cancelAnimationFrame(frame);
  }, [t.running, t.started, t.elapsed, step]); // eslint-disable-line react-hooks/exhaustive-deps

  const words = inMore ? T.steps.breatheMore : { in: T.steps.breatheIn, hold: T.steps.breatheHold, out: T.steps.breatheOut }[b.part];
  return (
    <>
      <p className="ask text-center"><Filled text={askFor(step.ask, env.open.round)} values={env.values} /></p>
      <div className="circle-box">
        <div className="circle">
          <div ref={circle} className="circle-fill" />
          <div className="circle-words" data-testid="breath">{t.running ? <span>{words}</span> : null}</div>
        </div>
        {t.started || t.over ? <TimeLeft t={t} /> : <p className="muted">{T.steps.breatheReady}</p>}
        <Buttons t={t} />
      </div>
      <span className="sr-only-live" role="status">{t.running ? words : t.over ? T.steps.timerOver : ''}</span>
    </>
  );
}

/** True if this device can read English aloud. Android can; on Fedora it depends on the browser. */
export function useCanSpeak(): boolean {
  const look = () => 'speechSynthesis' in window && speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith('en'));
  const [can, setCan] = useState(look);
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const on = () => setCan(look());
    speechSynthesis.addEventListener('voiceschanged', on);
    return () => speechSynthesis.removeEventListener('voiceschanged', on);
  }, []);
  return can;
}

const speak = (text: string) => { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 0.9; speechSynthesis.speak(u); };

/** The switch "Read aloud": one for each exercise; exercises with closed eyes start with it on. */
export function useReadAloud(env: Env): [boolean, () => void] {
  const { update } = useApp();
  const on = env.store.settings.readAloudBy[env.ex.id] ?? !!env.ex.readAloud;
  return [on, () => update((s) => setSettings(s, { readAloudBy: { ...s.settings.readAloudBy, [env.ex.id]: !on } }))];
}

/** How long a timer runs: its own minutes, or the number chosen in an earlier step ("8 minutes"). */
export function timerMinutes(step: Of<'timer'>, answers: Record<string, unknown>): number {
  if (step.minutesFrom) { const n = parseInt(String(answers[step.minutesFrom] ?? ''), 10); if (n > 0) return n; }
  return step.minutes;
}

export function TimerStep({ step, env, timerKey }: { step: Of<'timer'>; env: Env; timerKey: string }) {
  const minutes = timerMinutes(step, env.open.answers);
  const t = useTimer(timerKey, minutes || 1);
  const canSpeak = useCanSpeak();
  const [on, flip] = useReadAloud(env);
  const aloud = canSpeak && !!step.aloud && on;
  type Sentence = { text: string | string[]; empty?: string | string[] };
  const wording = (s: Sentence): [string, string | undefined] => [askFor(s.text, env.open.round), s.empty === undefined ? undefined : askFor(s.empty, env.open.round)];
  const text = (s: Sentence) => { const [w, empty] = wording(s); return fillIn(w, env.values, empty); };
  const show = (s: Sentence) => { const [w, empty] = wording(s); return <Filled text={w} values={env.values} empty={empty} />; };
  const total = minutes * 60;
  const say = [...step.say];
  if (step.again) for (let at = step.say[step.say.length - 1].at + step.again.every; at < total; at += step.again.every) say.push({ at, text: step.again.text });
  const now = [...say].reverse().find((s) => s.at * 1000 <= t.elapsed) ?? say[0];
  // What was said so far, each sentence once: "When your mind wanders …" comes back every minute and a half.
  const once = (list: typeof say, not?: string) => list.filter((s, i) => text(s) !== not && list.findIndex((x) => text(x) === text(s)) === i);
  const earlier = once(say.filter((s) => s.at < now.at), text(now));

  useEffect(() => { if (step.auto && !t.started && !t.over && minutes > 0) t.go(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // With closed eyes you cannot read, so the app can read each sentence when its time comes.
  const nowText = text(now);
  useEffect(() => {
    if (!aloud || !t.running) return;
    speak(nowText);
    return () => speechSynthesis.cancel();
  }, [aloud, t.running, nowText]);
  useEffect(() => { if (aloud && t.over && step.end) speak(step.end); }, [aloud, t.over, step.end]);
  // The voice stops when you leave this screen, also with "Stop for now".
  useEffect(() => () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); }, []);

  const aloudSwitch = canSpeak && step.aloud ? (
    <button type="button" className="chip" aria-pressed={on} onClick={flip} data-testid="read-aloud">{T.steps.readAloud}</button>
  ) : null;

  // No fixed length: every sentence is shown at once, and each round lasts until you tap Next.
  if (minutes === 0) {
    return (
      <>
        {step.title ? <p className="ask">{step.title}</p> : null}
        <ul className="stack read">{step.say.map((s) => <li key={s.at}>{show(s)}</li>)}</ul>
        <div className="circle-box">
          {aloudSwitch}
          {aloud ? <button type="button" className="btn btn-line" onClick={() => { speechSynthesis.cancel(); step.say.forEach((s) => speak(text(s))); }} data-testid="timer-start">{T.steps.timerStart}</button> : null}
        </div>
        {step.jump ? <button type="button" className="btn btn-text self-start" onClick={() => env.go(step.jump!.to)} data-testid="jump">{step.jump.label}</button> : null}
      </>
    );
  }

  const ring = step.auto;
  const share = t.total ? t.elapsed / t.total : 0;
  return (
    <>
      {step.title ? <p className="ask">{step.title}</p> : null}
      {t.started || t.over ? (
        <div className="stack">
          {t.over ? (step.end ? <p className="ask" role="status">{step.end}</p> : null) : <p className="ask" role="status" data-testid="say-now">{show(now)}</p>}
          {earlier.length || t.over ? (
            <ul className="stack muted" data-testid="said">{(t.over ? once(say) : earlier).map((s) => <li key={s.at}>{show(s)}</li>)}</ul>
          ) : null}
        </div>
      ) : step.before ? <p className="ask">{step.before}</p> : (
        <ol className="stack list-decimal pl-6">{step.say.map((s) => <li key={s.at}>{show(s)}</li>)}</ol>
      )}
      <div className="circle-box">
        {ring ? (
          <svg className="time-ring" viewBox="0 0 120 120" aria-hidden="true">
            <circle className="ring-back" cx="60" cy="60" r="52" />
            <circle className="ring-time" cx="60" cy="60" r="52" style={{ strokeDasharray: `${(share * 326.7).toFixed(1)} 326.7` }} />
          </svg>
        ) : null}
        {t.started || t.over ? <TimeLeft t={t} /> : null}
        <Buttons t={t} />
        {aloudSwitch}
      </div>
      {step.jump ? <button type="button" className="btn btn-text self-start" onClick={() => env.go(step.jump!.to)} data-testid="jump">{step.jump.label}</button> : null}
    </>
  );
}
