// Joins two copies of the data: a backup from another device, or the app open in two windows.
// Nothing is lost: entries are joined by id, the newer change wins, and what you deleted stays deleted.
// Old insults with the same id are joined field by field: for each field the newer change counts, and the questions after seven days are united.
import type { Check, Insult, Store } from './schema';
import { ms, type Time } from './dates';

const newer = <X extends { updatedAt: Time }>(a: X, b: X): X => (ms(b.updatedAt) > ms(a.updatedAt) ? b : a);
const latest = (a: Time | null, b: Time | null): Time | null => (a && b ? (ms(b) > ms(a) ? b : a) : a ?? b);
const byTime = <X extends { at: Time; id: string }>(a: X, b: X) => ms(a.at) - ms(b.at) || (a.id < b.id ? -1 : 1);

const FIELDS = ['name', 'weight', 'weightAt', 'word', 'state', 'way', 'step', 'restFrom', 'checkDue', 'checkHidden', 'firstWayDone', 'sentence', 'truer'] as const;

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

export function mergeStores(base: Store, other: Store): Store {
  const deleted = [...new Set([...base.deleted, ...other.deleted])];
  const gone = new Set(deleted);

  const entries = new Map(base.entries.map((e) => [e.id, e]));
  for (const e of other.entries) { const mine = entries.get(e.id); entries.set(e.id, mine ? newer(mine, e) : e); }
  const days = new Map(base.days.map((d) => [d.date, d]));
  for (const d of other.days) { const mine = days.get(d.date); days.set(d.date, mine ? newer(mine, d) : d); }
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
    open: base.open ?? other.open,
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
