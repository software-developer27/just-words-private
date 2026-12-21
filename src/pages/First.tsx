// The first time: six short screens before Today. Every part has Next and Skip.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { T } from '../content/texts';
import { LIST, MINUTE } from '../content/exercises';
import { MEASURES } from '../content/measures';
import { saveDay, setSettings } from '../data/actions';
import { useApp } from '../state/app';
import { Btn, Page, Scale } from '../ui/kit';
import { Passage } from '../ui/steps/writing';
import { useStart } from '../ui/start';

const DAILY = MEASURES.find((m) => m.when.includes('day'))!;

export function First() {
  const { store, update } = useApp();
  const nav = useNavigate();
  const start = useStart();
  const step = store.settings.firstStep;
  const [daily, setDaily] = useState<number | undefined>();
  const go = (n: number) => update((s) => setSettings(s, { firstStep: n }));
  const s = store.settings;
  const foot = (next: () => void, nextWord: string = T.first.next) => (
    <div className="row">
      <Btn look="main" onClick={next} id="first-next">{nextWord}</Btn>
      <Btn look="text" onClick={() => go(step + 1)} id="first-skip">{T.first.skip}</Btn>
    </div>
  );
  if (step === 0) return (
    <Page title={T.first.s1Title} name="first">
      {T.first.s1.map((p) => <p key={p} className="text-[1.15rem]">{p}</p>)}
      <Passage id="P01" />
      {foot(() => go(1))}
    </Page>
  );
  if (step === 1) return (
    <Page title={T.first.s2Title} name="first">
      <p>{T.first.s2}</p>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-name" className="font-semibold">{T.settings.firstName}</label>
        <p className="muted">{T.first.nameHint}</p>
        <input id="f-name" className="field" value={s.firstName} autoComplete="given-name" translate="no" onChange={(e) => update((x) => setSettings(x, { firstName: e.target.value, nameAsked: true }))} data-testid="first-name" />
      </div>
      {foot(() => go(2))}
    </Page>
  );
  if (step === 2) return (
    <Page title={T.first.s3Title} name="first">
      <p className="text-[1.15rem]">{T.first.s3}</p>
      {foot(() => { go(3); start(MINUTE); }, T.first.s3Go)}
    </Page>
  );
  if (step === 3) return (
    <Page title={T.first.s4Title} name="first">
      <p className="text-[1.15rem]">{T.first.s4}</p>
      {foot(() => { go(4); start(LIST); }, T.first.s4Go)}
    </Page>
  );
  if (step === 4) return (
    <Page title={T.first.s5Title} name="first">
      <p className="text-[1.15rem]">{T.first.s5}</p>
      <Scale id={DAILY.id} ask={DAILY.ask} below={DAILY.below} low={DAILY.low} high={DAILY.high} value={daily} canSkip={false} onPick={(n) => setDaily(n ?? undefined)} />
      {foot(() => { if (daily !== undefined) update((x, now) => saveDay(x, { [DAILY.id]: daily }, now)); go(5); }, T.first.s5Go)}
    </Page>
  );
  return (
    <Page title={T.first.s6Title} name="first">
      <p className="text-[1.15rem]">{T.first.s6}</p>
      <Btn look="main" onClick={() => { go(6); nav('/'); }} id="first-done">{T.first.s6Go}</Btn>
    </Page>
  );
}
