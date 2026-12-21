// Line icons on a 24 x 24 grid, in the colour of the text. To add one: add a name and its shapes.
// An icon never stands alone without a name for screen readers: the button or link around it has the words.
import type { ReactElement } from 'react';

export type IconName = 'today' | 'exercises' | 'entries' | 'changes' | 'settings' | 'back' | 'check' | 'save' | 'load' | 'sun' | 'moon' | 'close' | 'pen' | 'plus' | 'insults' | 'words' | 'why' | 'menu';

const PATHS: Record<IconName, ReactElement> = {
  today: <><rect x="4" y="5.5" width="16" height="14.5" rx="2.5" /><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5" /><circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none" /></>,
  exercises: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3.5" /></>,
  entries: <><path d="M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H6z" /><path d="M6 3.5v17M9.8 8.5h5M9.8 12.5h5" /></>,
  changes: <><path d="M4 17.5l5-5 3.5 3L20 8" /><path d="M15 7.5h5v5" /></>,
  settings: <><path d="M4 7.5h8M17 7.5h3M4 16.5h3M12 16.5h8" /><circle cx="14.5" cy="7.5" r="2.3" /><circle cx="9.5" cy="16.5" r="2.3" /></>,
  back: <path d="M15 5l-7 7 7 7" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  save: <><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" /></>,
  load: <><path d="M12 15.5V4.5M7 9l5-5 5 5M5 20h14" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7" /></>,
  moon: <path d="M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2z" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  pen: <><path d="M4 20l1-4.5L16.2 4.3a1.8 1.8 0 0 1 2.5 0l1 1a1.8 1.8 0 0 1 0 2.5L8.5 19z" /><path d="M14.5 6l3.5 3.5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  insults: <><path d="M9 4.5C5.5 7 5.5 17 9 19.5" /><path d="M13 8.5h6M13 12h7M13 15.5h6" /></>,
  words: <><path d="M5 5.5h14v10H10l-4 3.5v-3.5H5z" /><path d="M8.5 9.5h7M8.5 12.5h4.5" /></>,
  why: <><path d="M4.5 5.5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2h-6z" /><path d="M19.5 5.5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" /></>,
  menu: <path d="M4.5 7h15M4.5 12h15M4.5 17h15" />,
};

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{PATHS[name]}</svg>
  );
}
