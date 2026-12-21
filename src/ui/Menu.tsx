// The menu: on the left on a tablet or computer, with every page. On a phone, the first four at the bottom and "Menu" for all of them.
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { APP } from '../config';
import { T } from '../content/texts';
import { Icon, type IconName } from './icons';

const MENU: { to: string; label: string; icon: IconName; also?: RegExp }[] = [
  { to: '/', label: T.nav.today, icon: 'today', also: /^\/(questions|check|next-insult)/ },
  { to: '/exercises', label: T.nav.exercises, icon: 'exercises', also: /^\/exercise\// },
  { to: '/old-insults', label: T.nav.oldInsults, icon: 'insults', also: /^\/(old-insults|ways)\// },
  { to: '/own-words', label: T.nav.ownWords, icon: 'words' },
  { to: '/entries', label: T.nav.entries, icon: 'entries', also: /^\/entry\// },
  { to: '/changes', label: T.nav.changes, icon: 'changes', also: /^\/look-back/ },
  { to: '/why', label: T.nav.why, icon: 'why', also: /^\/why\// },
  { to: '/settings', label: T.nav.settings, icon: 'settings', also: /^\/(about|news|app-notes)/ },
];
const ON_PHONE = 4;

export function Menu() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null);
  const here = (m: (typeof MENU)[number]) => pathname === m.to || !!m.also?.test(pathname);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { const d = sheet.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  const elsewhere = MENU.slice(ON_PHONE).some(here);
  return (
    <nav className="menu" aria-label={T.nav.main}>
      <p className="menu-name">{APP.name}</p>
      <ul>
        {MENU.map((m, i) => (
          <li key={m.to} className={i >= ON_PHONE ? 'wide-only' : undefined}>
            <Link to={m.to} aria-current={here(m) ? 'page' : undefined} data-testid={`menu-${m.icon}`}>
              <span className="menu-icon"><Icon name={m.icon} /></span><span>{m.label}</span>
            </Link>
          </li>
        ))}
        <li className="phone-only">
          <button type="button" aria-expanded={open} aria-current={elsewhere ? 'page' : undefined} onClick={() => setOpen(true)} data-testid="menu-more">
            <span className="menu-icon"><Icon name="menu" /></span><span>{T.nav.menu}</span>
          </button>
        </li>
      </ul>
      <dialog ref={sheet} className="sheet" onClose={() => setOpen(false)} aria-label={T.nav.menu}>
        <div className="sheet-in">
          <div className="split"><h2>{T.nav.menu}</h2><button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label={T.nav.close} title={T.nav.close}><Icon name="close" /></button></div>
          <ul className="stack !gap-1">
            {MENU.map((m) => (
              <li key={m.to}><Link to={m.to} className="sheet-link" aria-current={here(m) ? 'page' : undefined} onClick={() => setOpen(false)} data-testid={`sheet-${m.icon}`}><Icon name={m.icon} />{m.label}</Link></li>
            ))}
          </ul>
        </div>
      </dialog>
    </nav>
  );
}
