// Joins two copies of the data: a backup from another device, or the app open in two windows.
// Nothing is lost: entries are joined by id, the newer change wins, and what you deleted stays deleted.
// Old insults with the same id are joined field by field: for each field the newer change counts, and the questions after seven days are united.
// Today's questions are joined answer by answer, so an answer given on one device is never lost because of the other.
import type { Check, DayCheck, Insult, OpenExercise, Settings, Store } from './schema';
import { ms, type Time } from './dates';

const newer = <X extends { updatedAt: Time }>(a: X, b: X): X => (ms(b.updatedAt) > ms(a.updatedAt) ? b : a);
const latest = (a: Time | null, b: Time | null): Time | null => (a && b ? (ms(b) > ms(a) ? b : a) : a ?? b);
const byTime = <X extends { at: Time; id: string }>(a: X, b: X) => ms(a.at) - ms(b.at) || (a.id < b.id ? -1 : 1);

const FIELDS = ['name', 'weight', 'weightAt', 'word', 'state', 'way', 'step', 'restFrom', 'checkDue', 'checkHidden', 'firstWayDone', 'monthSkipped', 'sentence', 'truer'] as const;

export function mergeInsult(a: Insult, b: Insult): Insult {
  const out: Insult = { ...a, changed: { ...a.changed } };
  for (const f of FIELDS) {
    const ta = a.changed[f] ?? a.createdAt, tb = b.changed[f] ?? b.createdAt;
    if (ms(tb) > ms(ta)) { (out as unknown as Record<string, unknown>)[f] = b[f]; out.changed[f] = tb; }
  }
  const checks = new Map<string, Check>(a.checks.map((c) => [c.id, c]));
  for (const c of b.checks) if (!checks.has(c.id)) checks.set(c.id, c);
  out.checks = [...checks.values()].sort(byTime);
  out.createdAt = ms(b.createdAt) < ms(a.createdAt) ? b.createdAt : a.createdAt;
  out.updatedAt = ms(b.updatedAt) > ms(a.updatedAt) ? b.updatedAt : a.updatedAt;
  return out;
}

/** One day of today's questions from two copies: every answer stays; where both have the same question, the newer copy counts,
 *  but a number always counts more than a skipped question. */
export function mergeDay(a: DayCheck, b: DayCheck): DayCheck {
  const [old, nw] = ms(b.updatedAt) > ms(a.updatedAt) ? [a, b] : [b, a];
  const values = { ...old.values };
  for (const [k, n] of Object.entries(nw.values)) if (n !== null || typeof values[k] !== 'number') values[k] = n;
  const answers = new Map(old.answers.map((x) => [x.step, x]));
  for (const x of nw.answers) answers.set(x.step, x);
  return { date: a.date, values, answers: [...answers.values()], done: a.done || b.done, later: a.later || b.later, updatedAt: nw.updatedAt };
}

export function mergeStores(base: Store, other: Store): Store {
  const deleted = [...new Set([...base.deleted, ...other.deleted])];
  const gone = new Set(deleted);

  const entries = new Map(base.entries.map((e) => [e.id, e]));
  for (const e of other.entries) { const mine = entries.get(e.id); entries.set(e.id, mine ? newer(mine, e) : e); }
  const days = new Map(base.days.map((d) => [d.date, d]));
  for (const d of other.days) { const mine = days.get(d.date); days.set(d.date, mine ? mergeDay(mine, d) : d); }
  const lookBacks = new Map(base.lookBacks.map((l) => [l.id, l]));
  for (const l of other.lookBacks) if (!lookBacks.has(l.id)) lookBacks.set(l.id, l);
  const exerciseNotes = { ...base.exerciseNotes };
  for (const [k, n] of Object.entries(other.exerciseNotes)) exerciseNotes[k] = exerciseNotes[k] ? newer(exerciseNotes[k], n) : n;

  const insults = new Map(base.insults.map((i) => [i.id, i]));
  for (const i of other.insults) { const mine = insults.get(i.id); insults.set(i.id, mine ? mergeInsult(mine, i) : i); }
  const kept = new Map(base.kept.map((k) => [k.id, k]));
  for (const k of other.kept) { const mine = kept.get(k.id); kept.set(k.id, mine ? newer(mine, k) : k); }
  // A card (My reasons, My three lines) is one card: if both devices have one, the newer counts.
  const cards = new Map<string, string>();
  for (const k of [...kept.values()].sort((a, b) => ms(a.updatedAt) - ms(b.updatedAt))) {
    if (k.key.includes('|')) continue;
    const old = cards.get(k.key);
    if (old && old !== k.id) kept.delete(old);
    cards.set(k.key, k.id);
  }
  const covered = new Map(base.covered.map((c) => [c.key, c]));
  for (const c of other.covered) { const mine = covered.get(c.key); covered.set(c.key, mine ? newer(mine, c) : c); }
  const ladder = new Map(base.ladder.map((l) => [l.id, l]));
  for (const l of other.ladder) { const mine = ladder.get(l.id); ladder.set(l.id, mine ? newer(mine, l) : l); }
  // An exercise that was open in the other copy, and was finished or saved here in the meantime, does not open again.
  const over = (o: OpenExercise) => [...entries.values()].some((e) => e.exerciseId === o.exerciseId && e.startedAt === o.startedAt && (e.finished || ms(e.updatedAt) >= ms(o.updatedAt)));
  const wordForms = { ...base.wordForms };
  for (const [k, f] of Object.entries(other.wordForms)) wordForms[k] = wordForms[k] ? newer(wordForms[k], f) : f;
  const t = base.tonight && other.tonight && base.tonight.date === other.tonight.date
    ? { date: base.tonight.date, taps: [...new Set([...base.tonight.taps, ...other.tonight.taps])].sort(), updatedAt: latest(base.tonight.updatedAt, other.tonight.updatedAt)! }
    : base.tonight && other.tonight ? (base.tonight.date > other.tonight.date ? base.tonight : other.tonight) : base.tonight ?? other.tonight;

  return {
    ...base,
    createdAt: ms(other.createdAt) < ms(base.createdAt) ? other.createdAt : base.createdAt,
    entries: [...entries.values()].filter((e) => !gone.has(e.id)).sort(byTime),
    days: [...days.values()].sort((a, b) => (a.date < b.date ? -1 : 1)),
    lookBacks: [...lookBacks.values()].filter((l) => !gone.has(l.id)).sort(byTime),
    signs: base.signs ?? other.signs,
    exerciseNotes,
    open: base.open ?? (other.open && !over(other.open) ? other.open : null),
    deleted,
    lastBackupAt: latest(base.lastBackupAt, other.lastBackupAt),
    insults: [...insults.values()].filter((i) => !gone.has(i.id)).sort((a, b) => ms(a.createdAt) - ms(b.createdAt) || (a.id < b.id ? -1 : 1)),
    kept: [...kept.values()].filter((k) => !gone.has(k.id)).sort(byTime),
    covered: [...covered.values()].sort((a, b) => ms(a.at) - ms(b.at) || (a.key < b.key ? -1 : 1)),
    ladder: [...ladder.values()].filter((l) => !gone.has(l.id)).sort(byTime),
    wordForms,
    tonight: t,
  };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** The app is open in two windows. This window has changes that are not saved yet ("mine"), and the other window has just saved ("incoming").
 *  "shared" is what this window last saved or took over. Only what really changed counts: a setting or an open exercise that this window
 *  did not touch is taken from the other window, and one that only this window changed is kept.
 *  If both windows changed the open exercise, the newer one stays open; the other one is returned as "dropped", to be saved as unfinished.
 *  If one window did the minute meanwhile, the exercise of the other window is the one that waits beside it. */
export function joinWindows(shared: Store | null, mine: Store, incoming: Store): { store: Store; dropped: OpenExercise | null } {
  const joined = mergeStores(incoming, mine);
  const settings = { ...incoming.settings } as Record<string, unknown>;
  for (const k of Object.keys(mine.settings) as (keyof Settings)[]) if (!same(mine.settings[k], shared?.settings[k])) settings[k] = mine.settings[k];

  let open = incoming.open, dropped: OpenExercise | null = null;
  if (!same(mine.open, shared?.open)) {
    if (same(incoming.open, shared?.open) || !incoming.open) open = mine.open;
    else if (mine.open && incoming.open.aside?.startedAt === mine.open.startedAt) open = { ...incoming.open, aside: newer(incoming.open.aside, mine.open) };
    else if (mine.open && mine.open.aside?.startedAt === incoming.open.startedAt) open = { ...mine.open, aside: newer(mine.open.aside, incoming.open) };
    else if (mine.open) {
      const mineNewer = ms(mine.open.updatedAt) >= ms(incoming.open.updatedAt);
      open = mineNewer ? mine.open : incoming.open;
      if (mine.open.startedAt !== incoming.open.startedAt) dropped = mineNewer ? incoming.open : mine.open;
    }
  }
  const noteDraft = same(mine.noteDraft, shared?.noteDraft) ? incoming.noteDraft : mine.noteDraft;
  return { store: { ...joined, settings: settings as unknown as Settings, open, noteDraft }, dropped };
}
