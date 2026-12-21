// Covered words: a grey bar of about the same width. One tap shows the word until you leave the page.
import { useMemo, useState } from 'react';
import { T } from '../content/texts';
import { coverPattern, splitCovered } from '../engine/covered';
import { useApp } from '../state/app';

/** A grey bar for one covered word or text. */
export function Bar({ text }: { text: string }) {
  const [shown, setShown] = useState(false);
  if (shown) return <span className="mine-inline" translate="no">{text}</span>;
  return (
    <button type="button" className="cover" aria-label={T.covered.bar} title={T.covered.bar} onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShown(true); }}
      style={{ width: `${Math.min(18, Math.max(2.5, text.length * 0.55))}em` }} data-testid="cover-bar" />
  );
}

/** The pattern of all covered words, ready to use. */
export function useCoverPattern() {
  const { store } = useApp();
  return useMemo(() => coverPattern(store.covered), [store.covered]);
}

/** A bar that cannot be tapped, for texts inside a link (a row in My entries): tapping opens the entry, where the bar can be tapped. */
const StillBar = ({ text }: { text: string }) => (
  <><span className="cover" aria-hidden="true" style={{ width: `${Math.min(18, Math.max(2.5, text.length * 0.55))}em` }} data-testid="cover-bar" /><span className="sr-only">{T.covered.table}</span></>
);

/** A text you wrote, with every covered word under a grey bar. whole = the whole text is covered (a covered field). still = inside a link. */
export function Covered({ text, whole, still }: { text: string; whole?: boolean; still?: boolean }) {
  const re = useCoverPattern();
  const B = still ? StillBar : Bar;
  if (whole && text.trim()) return <B text={text} />;
  return <span translate="no">{splitCovered(text, re).map((p, i) => (p.covered ? <B key={i} text={p.text} /> : <span key={i}>{p.text}</span>))}</span>;
}
