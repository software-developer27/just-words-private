// A word in large letters that always fits its place. Letters get smaller until the longest word is no wider than the place,
// and until everything is no higher than it may be. Several words may stand on several lines.
import { useLayoutEffect, useRef, type CSSProperties } from 'react';

const SMALLEST = 12;

/** size = the full size ("1.6rem"); inside = the element it must fit into; room = how much of its width may be used;
 *  most = the height it may have, in px; watch = anything else that changes how wide the letters are. */
export function FitWord({ text, size, inside, room = 1, most = 260, watch = '', className, style, id }:
  { text: string; size: string; inside: string; room?: number; most?: number; watch?: string; className?: string; style?: CSSProperties; id?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current, place = el?.closest<HTMLElement>(inside);
    if (!el || !place) return;
    const fit = () => {
      const look = getComputedStyle(place);
      const wide = (place.clientWidth - parseFloat(look.paddingLeft) - parseFloat(look.paddingRight)) * room;
      el.style.maxWidth = `${wide}px`;
      el.style.fontSize = size;
      let px = parseFloat(getComputedStyle(el).fontSize);
      while (px > SMALLEST && (el.scrollWidth > wide + 1 || el.offsetHeight > most)) { px *= 0.94; el.style.fontSize = `${px}px`; }
    };
    fit();
    const seen = new ResizeObserver(fit);
    seen.observe(place);
    void document.fonts?.ready.then(fit);
    return () => seen.disconnect();
  }, [text, size, inside, room, most, watch]);
  return <span ref={ref} className={`fit-word ${className ?? ''}`} style={style} translate="no" data-testid={id}>{text}</span>;
}
