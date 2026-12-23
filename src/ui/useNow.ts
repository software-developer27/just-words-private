// The time, for pages that change with it (Today): updated every minute, and at once when you come back to the app.
// A phone keeps the app open in the background for hours; without this, Today would still show the morning in the evening.
import { useEffect, useState } from 'react';

export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let t: number | undefined;
    const tick = () => { setNow(new Date()); t = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50); };
    t = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    const back = () => { if (document.visibilityState === 'visible') setNow(new Date()); };
    document.addEventListener('visibilitychange', back);
    addEventListener('focus', back);
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', back); removeEventListener('focus', back); };
  }, []);
  return now;
}
