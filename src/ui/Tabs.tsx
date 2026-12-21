// Tabs inside a page that the person can switch freely (WAI-ARIA tabs pattern, automatic activation).
// Mouse or touch: tap a tab. Keyboard: Left and Right arrows, Home and End move between tabs and show them.
// Usage: <Tabs label="Parts of this exercise" tabs={[{ id, label, panel }]} value={id} onChange={setId} />
import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';

export interface TabDef { id: string; label: string; panel: ReactNode }

export function Tabs({ label, tabs, value, onChange }: { label: string; tabs: TabDef[]; value: string; onChange: (id: string) => void }) {
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = Math.max(0, tabs.findIndex((t) => t.id === value));
  const go = (i: number) => { const n = tabs.length; const j = (i + n) % n; onChange(tabs[j].id); refs.current[j]?.focus(); };
  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    if (k === 'ArrowRight') go(current + 1);
    else if (k === 'ArrowLeft') go(current - 1);
    else if (k === 'Home') go(0);
    else if (k === 'End') go(tabs.length - 1);
    else return;
    e.preventDefault();
  };
  return (
    <div>
      <div className="tabs" role="tablist" aria-label={label} onKeyDown={onKey}>
        {tabs.map((t, i) => (
          <button key={t.id} ref={(el) => { refs.current[i] = el; }} type="button" role="tab" className="tab"
            id={`${base}-tab-${t.id}`} aria-controls={`${base}-panel-${t.id}`} aria-selected={i === current}
            tabIndex={i === current ? 0 : -1} onClick={() => onChange(t.id)} data-testid={`tab-${t.id}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.id} role="tabpanel" className="tabpanel" id={`${base}-panel-${t.id}`} aria-labelledby={`${base}-tab-${t.id}`}
          tabIndex={0} hidden={i !== current} data-testid={`panel-${t.id}`}>
          {i === current ? t.panel : null}
        </div>
      ))}
    </div>
  );
}
