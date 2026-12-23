// Reads saved data and backups GENTLY: everything that can be understood is used, missing parts get a default,
// and an entry that cannot be read is left out and counted. One bad entry never locks you out of the app.
import {
  emptySettings, emptyStore, SCHEMA_VERSION,
  type About, type Answer, type Check, type CoveredWord, type DayCheck, type Entry, type For, type Insult, type Kept, type LadderWord,
  type LookBack, type OpenExercise, type Pair, type Ratings, type Settings, type Store, type Value,
} from './schema';
import { isLocalDate, isTime, type LocalDate, type Time } from './dates';

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v: unknown, or = ''): string => (typeof v === 'string' ? v : or);
const time = (v: unknown, or: Time): Time => (isTime(v) ? v : or);
const timeOrNull = (v: unknown): Time | null => (isTime(v) ? v : null);
const dateOrNull = (v: unknown): LocalDate | null => (isLocalDate(v) ? v : null);
const texts = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const oneOf = <V extends string>(v: unknown, allowed: readonly V[], or: V): V => (allowed.includes(v as V) ? (v as V) : or);
const num = (v: unknown, or: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : or);
const zeroToTen = (v: unknown): number | null => (typeof v === 'number' && v >= 0 && v <= 10 ? v : null);
const bool = (v: unknown, or: boolean): boolean => (typeof v === 'boolean' ? v : or);

function ratings(v: unknown): Ratings {
  const out: Ratings = {};
  if (isObj(v)) for (const [k, n] of Object.entries(v)) {
    if (n === null || (typeof n === 'number' && n >= 0 && n <= 10)) out[k] = n;
  }
  return out;
}

function value(v: unknown): Value | null {
  if (typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v))) return v;
  if (!Array.isArray(v)) return null;
  if (v.every((x) => typeof x === 'string')) return v as string[];
  const pairs = v.filter((x): x is Pair => isObj(x) && typeof x.label === 'string' && typeof x.text === 'string');
  return pairs.length === v.length ? pairs.map((p) => ({ label: p.label, text: p.text })) : null;
}

function answers(v: unknown): Answer[] {
  const out: Answer[] = [];
  if (Array.isArray(v)) for (const a of v) {
    const val = isObj(a) ? value(a.value) : null;
    if (!isObj(a) || val === null) continue;
    const x: Answer = { step: text(a.step), ask: text(a.ask), value: val };
    if (typeof a.in === 'string' && a.in) x.in = a.in;
    if (a.covered === true) x.covered = true;
    out.push(x);
  }
  return out;
}

function about(v: unknown): About | undefined {
  if (!isObj(v)) return undefined;
  const a: About = {};
  for (const k of ['insult', 'name', 'word', 'sentence'] as const) if (typeof v[k] === 'string' && v[k]) a[k] = v[k] as string;
  if (v.unnamed === true) a.unnamed = true;
  return a;
}

function forOf(v: unknown): For | undefined {
  if (!isObj(v) || !text(v.insult)) return undefined;
  const f: For = { insult: text(v.insult), kind: oneOf(v.kind, ['way', 'pictures', 'month'] as const, 'way') };
  if (typeof v.step === 'number') f.step = v.step;
  return f;
}

function meta(v: unknown): Record<string, string | number> | undefined {
  if (!isObj(v)) return undefined;
  const out: Record<string, string | number> = {};
  for (const [k, x] of Object.entries(v)) if (typeof x === 'string' || (typeof x === 'number' && Number.isFinite(x))) out[k] = x;
  return out;
}

/** Optional parts are only written when they are there, so old entries read back exactly as they were. */
function extras(v: Obj) {
  const out: Partial<Pick<Entry, 'form' | 'part' | 'about' | 'for' | 'meta'>> = {};
  if (typeof v.form === 'string') out.form = v.form;
  if (typeof v.part === 'number') out.part = v.part;
  const a = about(v.about); if (a) out.about = a;
  const f = forOf(v.for); if (f) out.for = f;
  const m = meta(v.meta); if (m) out.meta = m;
  return out;
}

function entry(v: unknown): Entry | null {
  if (!isObj(v) || !text(v.id) || !isTime(v.at)) return null;
  return {
    ...v,
    id: text(v.id), exerciseId: typeof v.exerciseId === 'string' ? v.exerciseId : null, title: text(v.title),
    startedAt: time(v.startedAt, v.at), at: v.at, finished: v.finished !== false,
    before: ratings(v.before), after: ratings(v.after), answers: answers(v.answers),
    note: text(v.note), tags: texts(v.tags), version: text(v.version), updatedAt: time(v.updatedAt, v.at),
    ...extras(v),
  };
}

function day(v: unknown): DayCheck | null {
  if (!isObj(v) || !isLocalDate(v.date)) return null;
  return {
    date: v.date, values: ratings(v.values), answers: answers(v.answers), done: bool(v.done, false), later: bool(v.later, false),
    updatedAt: time(v.updatedAt, `${v.date}T12:00:00Z`),
  };
}

function lookBack(v: unknown): LookBack | null {
  if (!isObj(v) || !text(v.id) || !isTime(v.at)) return null;
  const signs = Array.isArray(v.signs)
    ? v.signs.filter(isObj).filter((s) => text(s.sign)).map((s) => ({ sign: text(s.sign), state: oneOf(s.state, ['no', 'little', 'clear'] as const, 'no') }))
    : [];
  return { id: text(v.id), at: v.at, signs, note: text(v.note) };
}

function open(v: unknown): OpenExercise | null {
  if (!isObj(v) || !text(v.exerciseId) || !isTime(v.startedAt)) return null;
  const ans: Record<string, Value> = {};
  if (isObj(v.answers)) for (const [k, a] of Object.entries(v.answers)) { const val = value(a); if (val !== null) ans[k] = val; }
  const t = v.timer;
  const o: OpenExercise = {
    exerciseId: text(v.exerciseId), startedAt: v.startedAt, round: num(v.round, 0), place: Math.max(0, Math.floor(num(v.place, 0))),
    before: ratings(v.before), after: ratings(v.after), answers: ans, note: text(v.note), tags: texts(v.tags),
    timer: isObj(t) && text(t.step) ? { step: text(t.step), total: num(t.total, 0), endsAt: typeof t.endsAt === 'number' ? t.endsAt : null, left: num(t.left, 0) } : null,
    updatedAt: time(v.updatedAt, v.startedAt),
    ...extras(v),
  };
  if (v.ladderEdit === true) o.ladderEdit = true;
  return o;
}

function check(v: unknown): Check | null {
  if (!isObj(v) || !text(v.id) || !isTime(v.at)) return null;
  return { id: text(v.id), at: v.at, days: num(v.days, 0), hurt: zeroToTen(v.hurt), belief: zeroToTen(v.belief) };
}

function insult(v: unknown, now: Time): Insult | null {
  if (!isObj(v) || !text(v.id)) return null;
  const changed: Record<string, Time> = {};
  if (isObj(v.changed)) for (const [k, t] of Object.entries(v.changed)) if (isTime(t)) changed[k] = t;
  const created = time(v.createdAt, now);
  return {
    id: text(v.id), name: text(v.name), weight: zeroToTen(v.weight), weightAt: timeOrNull(v.weightAt), word: text(v.word),
    state: oneOf(v.state, ['list', 'next', 'resting', 'done', 'later'] as const, 'list'), way: typeof v.way === 'string' ? v.way : null,
    step: Math.max(0, Math.floor(num(v.step, 0))), restFrom: dateOrNull(v.restFrom), checkDue: dateOrNull(v.checkDue), checkHidden: dateOrNull(v.checkHidden),
    firstWayDone: dateOrNull(v.firstWayDone), monthSkipped: dateOrNull(v.monthSkipped), sentence: text(v.sentence), truer: text(v.truer),
    checks: Array.isArray(v.checks) ? v.checks.map(check).filter((c): c is Check => c !== null) : [],
    createdAt: created, updatedAt: time(v.updatedAt, created), changed,
  };
}

function kept(v: unknown, now: Time): Kept | null {
  if (!isObj(v) || !text(v.id) || !text(v.key)) return null;
  const at = time(v.at, now);
  return { id: text(v.id), key: text(v.key), label: text(v.label), lines: texts(v.lines), exerciseId: text(v.exerciseId), title: text(v.title), at, updatedAt: time(v.updatedAt, at), removed: v.removed === true };
}

function coveredWord(v: unknown, now: Time): CoveredWord | null {
  if (!isObj(v) || !text(v.word).trim()) return null;
  const at = time(v.at, now);
  return { key: text(v.key, text(v.word).trim().toLowerCase()), word: text(v.word), at, updatedAt: time(v.updatedAt, at), off: v.off === true };
}

function ladderWord(v: unknown, now: Time): LadderWord | null {
  if (!isObj(v) || !text(v.id)) return null;
  const at = time(v.at, now);
  return { id: text(v.id), word: text(v.word), weight: zeroToTen(v.weight), at, updatedAt: time(v.updatedAt, at) };
}

function settings(v: unknown): Settings {
  const s = isObj(v) ? v : {};
  const e = emptySettings();
  const readAloudBy: Record<string, boolean> = {};
  if (isObj(s.readAloudBy)) for (const [k, b] of Object.entries(s.readAloudBy)) if (typeof b === 'boolean') readAloudBy[k] = b;
  return {
    theme: oneOf(s.theme, ['system', 'light', 'dark'] as const, e.theme),
    textSize: oneOf(s.textSize, ['normal', 'large', 'larger'] as const, e.textSize),
    sound: bool(s.sound, e.sound), readAloud: bool(s.readAloud, e.readAloud), noteButton: bool(s.noteButton, e.noteButton),
    firstName: text(s.firstName), nameAsked: bool(s.nameAsked, false),
    evening: typeof s.evening === 'string' && /^\d{2}:\d{2}$/.test(s.evening) ? s.evening : e.evening,
    csvCovered: bool(s.csvCovered, false),
    firstStep: Math.min(6, Math.max(0, Math.floor(num(s.firstStep, 0)))),
    readAloudBy, lastRead: typeof s.lastRead === 'string' ? s.lastRead : null,
  };
}

export type ReadResult = { ok: true; store: Store; leftOut: number } | { ok: false; why: 'not data' | 'newer' };

export function readStore(v: unknown, now: Time): ReadResult {
  if (!isObj(v) || typeof v.schemaVersion !== 'number' || !Array.isArray(v.entries)) return { ok: false, why: 'not data' };
  if (v.schemaVersion > SCHEMA_VERSION) return { ok: false, why: 'newer' };
  // When SCHEMA_VERSION goes up: change older data here, step by step, before it is read below.
  const empty = emptyStore(now);
  let leftOut = 0;
  const list = <X>(raw: unknown, readOne: (x: unknown) => X | null, key: (x: X) => string): X[] => {
    const out: X[] = [], seen = new Set<string>();
    if (Array.isArray(raw)) for (const r of raw) {
      const x = readOne(r);
      if (x === null) { leftOut++; continue; }
      if (seen.has(key(x))) continue;
      seen.add(key(x)); out.push(x);
    }
    return out;
  };
  const exerciseNotes: Store['exerciseNotes'] = {};
  if (isObj(v.exerciseNotes)) for (const [k, n] of Object.entries(v.exerciseNotes)) {
    if (isObj(n) && typeof n.text === 'string') exerciseNotes[k] = { text: n.text, updatedAt: time(n.updatedAt, now) };
  }
  const wordForms: Store['wordForms'] = {};
  if (isObj(v.wordForms)) for (const [k, f] of Object.entries(v.wordForms)) {
    if (isObj(f)) wordForms[k] = { changes: texts(f.changes), updatedAt: time(f.updatedAt, now) };
  }
  const t = v.tonight;
  const store: Store = {
    ...(v as Partial<Store>), // keep parts this version does not know
    schemaVersion: SCHEMA_VERSION,
    createdAt: time(v.createdAt, now),
    settings: settings(v.settings),
    entries: list(v.entries, entry, (e) => e.id),
    days: list(v.days, day, (d) => d.date),
    lookBacks: list(v.lookBacks, lookBack, (l) => l.id),
    signs: Array.isArray(v.signs) ? texts(v.signs) : null,
    exerciseNotes,
    open: open(v.open),
    deleted: texts(v.deleted),
    seenVersion: typeof v.seenVersion === 'string' ? v.seenVersion : null,
    lastBackupAt: isTime(v.lastBackupAt) ? v.lastBackupAt : null,
    insults: list(v.insults, (x) => insult(x, now), (i) => i.id),
    kept: list(v.kept, (x) => kept(x, now), (k) => k.id),
    covered: list(v.covered, (x) => coveredWord(x, now), (c) => c.key),
    ladder: list(v.ladder, (x) => ladderWord(x, now), (l) => l.id),
    wordForms,
    tonight: isObj(t) && isLocalDate(t.date) ? { date: t.date, taps: texts(t.taps).filter(isTime), updatedAt: time(t.updatedAt, now) } : empty.tonight,
    noteDraft: isObj(v.noteDraft) && typeof v.noteDraft.text === 'string' ? { text: v.noteDraft.text, updatedAt: time(v.noteDraft.updatedAt, now) } : null,
  };
  return { ok: true, store, leftOut };
}
