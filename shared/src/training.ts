import type { Cycle, DoneSet, Exercise, Gym, Muscle, Plan, Profile, RoutineItem, TargetSet, Workout } from './schema.ts'
import { addDays, daysBetween, startOfWeek, weekdayOf } from './dates.ts'
import { LB, jumpIn } from './units.ts'

export type Formula = Profile['oneRm']
const r1 = (n: number) => Math.round(n * 10) / 10
export function oneRm(kg: number, reps: number, formula: Formula = 'epley'): number | null {
  if (!(kg > 0) || !(reps > 0) || reps > 15) return null
  if (reps === 1) return kg
  const v = formula === 'brzycki' ? kg * 36 / (37 - reps) : formula === 'lombardi' ? kg * reps ** 0.1 : kg * (1 + reps / 30)
  return r1(v)
}
/** Finished sets that count: ticked and not a warm-up. */
export const counts = (s: DoneSet) => s.done && s.type !== 'warmup'
const repsOf = (s: DoneSet) => (s.reps ?? 0) + (s.repsRight ?? 0)
/** What was really lifted: a band adds its resistance when it is known, and the kg of an assisted set are help, not load. */
export const loadOf = (s: DoneSet) => s.assisted ? 0 : (s.kg ?? 0) + (s.band?.kg ?? 0)
const helpOf = (s: DoneSet) => s.kg || s.band?.kg || 0
/** `bodyKg` is the share of the body lifted on each rep (bodyload.ts). Help comes off it; help nobody measured leaves nothing to count. */
export const setVolume = (s: DoneSet, bodyKg = 0) => !counts(s) ? 0 : (s.assisted ? helpOf(s) ? Math.max(0, bodyKg - helpOf(s)) : 0 : loadOf(s) + bodyKg) * repsOf(s)
export const volumeOf = (w: Workout) => Math.round(w.exercises.reduce((a, e) => a + e.sets.reduce((b, s) => b + setVolume(s, e.bodyKg), 0), 0))
export const setsOf = (w: Workout) => w.exercises.reduce((a, e) => a + e.sets.filter(counts).length, 0)
export const byDate = (a: Workout, b: Workout) => (a.date + (a.start ?? '')) < (b.date + (b.start ?? '')) ? -1 : 1

export type Session = { date: string, sets: DoneSet[], light?: boolean, cycle?: Cycle, gymId?: string }
export const sessionsOf = (exerciseId: string, workouts: Workout[]): Session[] =>
  workouts.filter(w => !w.active).sort(byDate).flatMap(w => {
    const mine = w.exercises.filter(e => e.exerciseId === exerciseId), sets = mine.flatMap(e => e.sets.filter(s => s.done)), cycle = mine.find(e => e.cycle)?.cycle
    return sets.some(counts) ? [{ date: w.date, sets, ...(w.light ? { light: true } : {}), ...(cycle ? { cycle } : {}), ...(w.gymId ? { gymId: w.gymId } : {}) }] : []
  })

export type Best = { kg?: number, reps?: number, sec?: number, distanceM?: number, e1rm?: number, volume?: number }
export function bestOf(sets: DoneSet[], f: Formula = 'epley'): Best {
  const b: Best = {}
  const up = (k: keyof Best, v: number | null | undefined) => { if (v && v > (b[k] ?? 0)) b[k] = v }
  for (const s of sets) {
    if (!counts(s) || s.assisted) continue
    const kg = loadOf(s)
    up('kg', s.reps ? kg : undefined); up('sec', s.sec); up('distanceM', s.distanceM)
    // Reps against a band nobody measured say nothing about another band.
    if (!kg && !s.band) up('reps', s.reps)
    up('e1rm', oneRm(kg, s.reps ?? 0, f))
  }
  up('volume', sets.reduce((a, s) => a + setVolume(s), 0))
  return b
}
/** Records beaten by `sets` compared with everything before. A first session sets no record. */
export function records(sets: DoneSet[], before: Session[], f: Formula = 'epley'): { what: keyof Best, value: number, was: number }[] {
  if (!before.length) return []
  const old = bestOf(before.flatMap(s => s.sets), f), now = bestOf(sets, f)
  old.volume = Math.max(0, ...before.map(s => bestOf(s.sets, f).volume ?? 0))
  return (Object.keys(now) as (keyof Best)[]).filter(k => old[k] != null && now[k]! > old[k]!).map(k => ({ what: k, value: now[k]!, was: old[k]! }))
}

/** Why the target is what it is. `reasonText` in reasons.ts puts it in words. */
export type Reason = { code: string, kg?: number, reps?: number, sec?: number, n?: number, week?: number, of?: number, phase?: Phase }
export type Phase = '5' | '3' | '1' | 'acc' | 'int' | 'light'
export type Next = { sets: TargetSet[], reason: Reason, cycle?: Cycle }
/**
 * Which loads exist where the person trains. The app says so once (kg or lb) and every target then falls on real
 * plates; the server never does, so what it answers stays in the kilos of the routine.
 */
let bar: 'kg' | 'lb' | null = null, ownUnit: (exerciseId: string) => 'kg' | 'lb' | undefined = () => undefined, real: (exerciseId: string, kg: number) => number | undefined = () => undefined
/** `unitOf` gives the unit of an exercise that has its own, `loadOf` the nearest load that exists for it, when that is known. */
export const countIn = (unit: 'kg' | 'lb' | null, o: { unitOf?: typeof ownUnit, loadOf?: typeof real } = {}) => { bar = unit; ownUnit = o.unitOf ?? (() => undefined); real = o.loadOf ?? (() => undefined) }
/** Works something out in the unit of one exercise. */
export function inUnitOf<T>(exerciseId: string | undefined, f: () => T): T {
  const was = bar
  if (bar && exerciseId) bar = ownUnit(exerciseId) ?? bar
  try { return f() } finally { bar = was }
}
/** The jump of a progression, on plates that exist. */
export const stepOf = (kg = 2.5) => bar ? jumpIn(bar, kg) : kg
/** Smallest change worth making to a load: 0.5 kg, or 1 lb. */
export const grain = () => bar === 'lb' ? LB : 0.5
/** An empty bar: 20 kg, or 45 lb. */
export const emptyBar = () => bar === 'lb' ? 45 * LB : 20
const fine = (n: number) => { const f = bar === 'lb' ? 1e4 : 100; return Math.round(n * f) / f }
/** Adds a jump to a load. One already on small plates keeps them: 187.5 lb and 5 lb make 192.5, not 190. */
const addTo = (kg: number, by: number, step: number) => { const n = bar === 'lb' ? kg / LB * 2 : kg * 4; return Math.abs(n - Math.round(n)) < 0.01 ? fine(kg + by) : roundTo(kg + by, step) }
/** A step in pounds needs its four decimals, whichever unit is being counted in just now. */
const roundTo = (v: number, step: number) => { if (!(step > 0)) return v; const f = bar !== 'lb' && Math.abs(step * 100 - Math.round(step * 100)) < 1e-6 ? 100 : 1e4; return Math.round(Math.round(v / step) * step * f) / f }
/** A load written in the other unit goes to a whole number of this one: 60 kg is 132 lb, not 132.28. */
const settle = (kg: number) => { if (!bar) return kg; const n = bar === 'lb' ? kg / LB * 4 : kg * 100; return Math.abs(n - Math.round(n)) < 0.01 ? kg : roundTo(kg, grain()) }
/** Sets the progression judges. Warm-ups, back-off sets, drop sets and the steps of a pyramid follow them. */
export const judged = (s: { type?: string, ramp?: boolean | undefined }) => (s.type === 'work' || s.type === 'cluster') && !s.ramp
export const loadStep = (item?: Partial<Pick<RoutineItem, 'progression' | 'exerciseId'>>) => inUnitOf(item?.exerciseId, () => { const s = item?.progression?.stepKg; return Math.min(s ? stepOf(s) : grain(), stepOf()) })
/** The nearest load that exists for this exercise; a multiple of the step when nothing is known about it. */
export const loadNear = (kg: number, item: Partial<Pick<RoutineItem, 'progression' | 'exerciseId'>>, step = loadStep(item)) => inUnitOf(item.exerciseId, () => (item.exerciseId ? real(item.exerciseId, kg) : undefined) ?? roundTo(kg, step))
/** Fills the loads given in %: a back-off set from the heaviest work set, a drop set from the set just before, the steps of a pyramid from its top. */
export function linkLoads<T extends TargetSet | DoneSet>(sets: T[], step = 0.5, near: (kg: number) => number = kg => roundTo(kg, step)): T[] {
  const top = Math.max(0, ...sets.filter(judged).map(s => s.kg ?? 0)), out: T[] = []
  for (const s of sets) {
    if (s.ramp) { const kg = !top || ('done' in s && s.done) ? 0 : s.pct ? top * s.pct / 100 : s.underKg != null ? top - s.underKg : 0; out.push(kg > 0 ? { ...s, kg: Math.min(top, near(kg)) } : s); continue }
    const from = s.type === 'backoff' ? top : s.type === 'drop' ? out.at(-1)?.kg ?? 0 : 0
    out.push(s.pct && from > 0 && !('done' in s && s.done) ? { ...s, kg: roundTo(from * s.pct / 100, step) } : s)
  }
  return out
}
/** Which sets go to the limit, from the choice made for the exercise. */
export function limits(item: Pick<RoutineItem, 'failure'>, sets: TargetSet[]): TargetSet[] {
  if (!item.failure || item.failure === 'chosen') return sets
  const last = sets.findLastIndex(judged)
  return sets.map((s, i) => { const { failure: _, ...x } = s; return judged(s) && (item.failure === 'all' || (item.failure === 'last' && i === last)) ? { ...x, failure: true } : x })
}
/** Spreads a new total over the mini-sets of a cluster. */
export function spread(parts: number[], reps: number): number[] {
  const n = parts.length
  return n ? parts.map((_, i) => Math.floor(reps / n) + (i < reps % n ? 1 : 0)) : parts
}

type Step = { phase: Phase, sets: { pct: number, reps: number, limit?: boolean }[] }
/** The weeks of a cycle, in % of the training max. */
export function cycleWeeks(item: RoutineItem): Step[] {
  const p = item.progression, light: Step[] = p?.lightWeek === false ? [] : [{ phase: 'light', sets: p?.rule === '531' ? [{ pct: 40, reps: 5 }, { pct: 50, reps: 5 }, { pct: 60, reps: 5 }] : [{ pct: 60, reps: 5 }, { pct: 60, reps: 5 }, { pct: 60, reps: 5 }] }]
  if (p?.rule === '531') return [
    { phase: '5', sets: [{ pct: 65, reps: 5 }, { pct: 75, reps: 5 }, { pct: 85, reps: 5, limit: true }] },
    { phase: '3', sets: [{ pct: 70, reps: 3 }, { pct: 80, reps: 3 }, { pct: 90, reps: 3, limit: true }] },
    { phase: '1', sets: [{ pct: 75, reps: 5 }, { pct: 85, reps: 3 }, { pct: 95, reps: 1, limit: true }] }, ...light]
  const n = Math.max(3, item.sets.filter(judged).length), a = p?.accWeeks ?? 3, b = p?.intWeeks ?? 3, at = (i: number, of: number, lo: number, hi: number) => of > 1 ? lo + (hi - lo) * i / (of - 1) : hi
  return [
    ...Array.from({ length: a }, (_, i): Step => ({ phase: 'acc', sets: Array.from({ length: n }, () => ({ pct: at(i, a, 65, 75), reps: 8 })) })),
    ...Array.from({ length: b }, (_, i): Step => ({ phase: 'int', sets: Array.from({ length: n - 1 }, (_, k) => ({ pct: at(i, b, 80, 90), reps: Math.round(at(i, b, 5, 3)), ...(i === b - 1 && k === n - 2 ? { limit: true } : {}) })) })), ...light]
}
/**
 * 5/3/1 and accumulation then intensification. The week and the training max are read from the last session that had
 * one, so deleting or adding a session moves the cycle with it.
 */
function cycleTarget(item: RoutineItem, history: Session[], light: boolean, near: (kg: number) => number): Next {
  const p = item.progression!, rule = p.rule as Cycle['rule'], weeks = cycleWeeks(item), step = stepOf(p.stepKg), unit = loadStep(item), cut = p.deloadPct ?? 10
  const round = (kg: number) => roundTo(kg, unit), alone = (h: Session) => h.sets.filter(counts).filter(judged).filter(s => !s.assisted)
  const build = (tm: number, week: number, reason: Reason): Next => {
    const w = light ? cycleWeeks({ ...item, progression: { ...p, lightWeek: true } }).at(-1)! : weeks[week - 1]!, main: TargetSet[] = w.sets.map(s => ({ type: 'work', reps: s.reps, kg: round(tm * s.pct / 100), ...(s.limit ? { failure: true } : {}) }))
    const i = item.sets.findIndex(judged), before = item.sets.slice(0, Math.max(0, i)), after = item.sets.slice(Math.max(0, i)).filter(s => !judged(s)), rest = item.sets[i]?.restSec
    const sets = linkLoads([...before, ...main.map(s => rest != null ? { ...s, restSec: rest } : s), ...after], unit, near)
    return { sets, reason: light ? { code: 'plannedDeload' } : { ...reason, week, of: weeks.length, phase: w.phase }, ...(light ? {} : { cycle: { rule, week, tmKg: tm, ...(p.tmKg ? { fromKg: p.tmKg } : {}) } }) }
  }
  const at = history.findLast(h => h.cycle?.rule === rule && h.cycle.week <= weeks.length), c = at?.cycle
  if (!at || !c) {
    const best = bestOf(history.flatMap(alone)).e1rm, tm = p.tmKg || (best ? round(best * (p.tmPct ?? 90) / 100) : 0)
    if (tm) return build(tm, 1, { code: 'cycleStart', kg: tm })
    const i = item.sets.findIndex(judged), goal: TargetSet = { type: 'work', reps: 5, failure: true }
    return { sets: [...item.sets.slice(0, Math.max(0, i)), goal], reason: { code: 'needMax' } }
  }
  // The training max typed in the routine changed since: that one counts, from where the cycle stands.
  const typed = !!p.tmKg && c.fromKg !== p.tmKg, was = weeks[c.week - 1]!, done = alone(at), planned = was.sets.map(s => ({ reps: s.reps, kg: round(c.tmKg * s.pct / 100) }))
  const missed = was.phase !== 'light' && !planned.every((s, i) => { const d = done[i]; return !!d && (d.reps ?? 0) >= s.reps && (d.kg ?? 0) >= s.kg - unit / 2 })
  if (missed && !typed) { const tm = round(c.tmKg * (1 - cut / 100)); return build(tm, 1, { code: 'tmDown', n: cut, kg: tm }) }
  const next = c.week + 1, over = next > weeks.length
  if (typed) return build(p.tmKg!, over ? 1 : next, { code: 'tmSet', kg: p.tmKg! })
  return over ? build(fine(c.tmKg + step), 1, { code: 'tmUp', n: step, kg: c.tmKg + step }) : build(c.tmKg, next, { code: 'cycle', kg: c.tmKg })
}

/**
 * The next target and why. Missed reps never add load, and only sets of the kind the routine asks for
 * are compared: assisted sets are never mixed with unassisted ones. Lighter sessions are read past.
 */
export function nextTarget(item: RoutineItem, past: Session[], deload = false, near?: (kg: number) => number): Next { return inUnitOf(item.exerciseId, () => targetNow(item, past, deload, near ?? (kg => loadNear(kg, item)))) }
function targetNow(item: RoutineItem, past: Session[], deload: boolean, near: (kg: number) => number): Next {
  const rule = item.progression?.rule ?? 'none', all = past.filter(h => !h.light)
  if (rule === '531' || rule === 'block') return cycleTarget(item, all, deload, near)
  const n = plainTarget(item, all, deload), grown = Math.max(0, ...n.sets.filter(judged).map(s => s.reps ?? 0)) - Math.max(0, ...item.sets.filter(judged).map(s => s.reps ?? 0))
  // Without a load, a pyramid grows by its reps: the steps gain as many as the top.
  const sets = n.sets.map(s => judged(s) && s.kg ? { ...s, kg: settle(s.kg) } : s.ramp && s.reps && grown > 0 && !n.sets.some(x => x.kg) ? { ...s, reps: s.reps + grown } : s)
  return { ...n, sets: limits(item, linkLoads(sets, loadStep(item), near)).map(s => s.parts && s.reps != null && s.parts.reduce((a, b) => a + b, 0) !== s.reps ? { ...s, parts: spread(s.parts, s.reps) } : s) }
}
function plainTarget(item: RoutineItem, all: Session[], deload: boolean): Next {
  const pr = item.progression, rule = pr?.rule ?? 'none', planned = item.sets.filter(judged), kinds = new Set(planned.map(s => !!s.assisted))
  const work = (h: Session) => {
    const l = h.sets.filter(counts).filter(judged).filter(s => kinds.has(!!s.assisted))
    // A session from before the pyramid, or logged without its steps: its heaviest sets are the ones to compare.
    if (l.length <= planned.length || !item.sets.some(s => s.ramp) || h.sets.some(s => s.ramp)) return l
    const best = new Set([...l].sort((a, b) => loadOf(b) - loadOf(a)).slice(0, planned.length)); return l.filter(s => best.has(s))
  }
  const history = planned.length ? all.filter(h => work(h).length) : all, last = history.at(-1)
  /** The set done for each planned one: same place among sets of the same kind. */
  const pair = (h: Session): (DoneSet | undefined)[] => { const n = { a: 0, u: 0 }; return planned.map(s => work(h).filter(d => !!d.assisted === !!s.assisted)[s.assisted ? n.a++ : n.u++]) }
  const helped = planned.length > 0 && planned.every(s => s.assisted), step = stepOf(pr?.stepKg), pct = pr?.deloadPct ?? 10, unit = loadStep(item)
  if (!last) return { sets: item.sets.map(s => ({ ...s })), reason: { code: all.length ? helped ? 'firstHelp' : 'firstAlone' : 'first' } }
  const done = pair(last), now = work(last), base: TargetSet[] = item.sets.map(s => {
    const k = planned.indexOf(s), of = now.filter(d => !!d.assisted === !!s.assisted)
    const prev = k >= 0 ? done[k] ?? of.at(-1) : s.pct || s.underKg != null ? undefined : last.sets.filter(d => d.type === s.type && !!d.assisted === !!s.assisted)[item.sets.filter(x => x.type === s.type).indexOf(s)]
    return { ...s, ...(prev?.kg != null ? { kg: prev.kg } : {}), ...(prev?.band && s.band ? { band: prev.band } : {}) }
  })
  const each = (l: TargetSet[], f: (s: TargetSet) => TargetSet) => l.map(s => judged(s) ? f(s) : s), kgTo = (l: TargetSet[], f: (kg: number, help: boolean) => number) => each(l, s => s.kg != null ? { ...s, kg: Math.max(0, roundTo(f(s.kg, !!s.assisted), unit)) } : s), kgBy = (l: TargetSet[], f: (help: boolean) => number) => each(l, s => s.kg != null ? { ...s, kg: Math.max(0, addTo(s.kg, f(!!s.assisted), unit)) } : s)
  const top = Math.max(0, ...base.filter(judged).map(s => s.kg ?? 0)), ease = (by: number) => kgTo(base, (k, help) => k * (help ? 1 + by : 1 - by))
  if (deload) return { sets: ease(0.15), reason: { code: 'plannedDeload' } }
  if (rule === 'none') return { sets: base, reason: { code: 'same' } }
  if (!planned.length) return { sets: base, reason: { code: 'same' } }
  const down = (): Next => ({ sets: ease(pct / 100), reason: { code: helped ? 'moreHelp' : 'deload', n: pct } })
  /** More load; less help when the kg are help; another band when only a band can change. */
  const harder = (l: TargetSet[], add: number): Next => {
    if (helped && top > 0) return top - add <= 0 ? { sets: each(l, ({ kg: _, assisted: __, ...s }) => s), reason: { code: 'tryAlone' } } : { sets: kgBy(l, () => -add), reason: { code: 'lessHelp', kg: add } }
    if (top > 0) return { sets: kgBy(l, help => help ? -add : add), reason: { code: 'addLoad', kg: add } }
    if (helped) return { sets: l, reason: { code: 'lighterBand' } }
    if (l.some(s => judged(s) && s.band)) return { sets: l, reason: { code: 'heavierBand' } }
    const least = Math.min(...done.map(d => d?.reps ?? 0)), goal = Math.max(least, ...l.filter(judged).map(s => s.repsMax ?? s.reps ?? 0)) + 1
    return { sets: each(l, s => s.reps != null ? { ...s, reps: goal, ...(s.repsMax ? { repsMax: goal } : {}) } : s), reason: { code: 'addRep', reps: 1 } }
  }

  if (rule === 'time') {
    const up = pr?.stepSec ?? 5, least = (h: Session) => Math.min(...pair(h).map(d => d?.sec ?? 0)), best = least(last), prev = history.at(-2)
    if (!done.every((d, i) => d && (d.sec ?? 0) >= (planned[i]!.sec ?? 0))) return { sets: base, reason: { code: 'repeat' } }
    if (prev && least(prev) >= best) return { sets: each(base, s => s.sec != null ? { ...s, sec: Math.max(s.sec, least(prev) + up) } : s), reason: { code: 'holdTime', sec: Math.max(least(prev) + up, planned[0]!.sec ?? 0) } }
    return { sets: each(base, s => s.sec != null ? { ...s, sec: Math.max(s.sec, best) + up } : s), reason: { code: 'addTime', sec: up } }
  }
  const met = (h: Session, to: 'reps' | 'repsMax') => pair(h).every((d, i) => d && (d.reps ?? 0) >= (planned[i]![to] ?? planned[i]!.reps ?? 0))
  if (rule === 'greyskull') {
    // Last set to the limit: enough reps adds load, twice as many adds double, a miss takes 10 % off.
    if (!met(last, 'reps')) return top > 0 ? down() : { sets: base, reason: { code: 'repeat' } }
    return harder(base, (now.at(-1)?.reps ?? 0) >= (planned.at(-1)!.reps ?? 5) * 2 ? step * 2 : step)
  }
  const kgOf = (h: Session) => Math.max(0, ...work(h).map(s => s.kg ?? 0))
  /** Sessions in a row that brought nothing, the last one included; one that reached the goal ends the count. */
  const stalled = (score: (h: Session) => number, goal: 'reps' | 'repsMax') => { let n = 1; for (let i = history.length - 1; i > 0; i--) { const a = history[i - 1]!, b = history[i]!; if (kgOf(a) === kgOf(b) && score(b) <= score(a) && !met(a, goal)) n++; else break } return top > 0 && n >= (pr?.stallsBeforeDeload ?? 3) }

  if (rule === 'steady') {
    // One number for all sets, set by the weakest: it only moves when every set follows.
    const least = Math.min(...done.map(d => d?.reps ?? 0)), lo = Math.min(...planned.map(s => s.reps ?? 0)), hi = Math.max(...planned.map(s => s.repsMax ?? s.reps ?? 0))
    if (least >= hi) return harder(base, step)
    if (stalled(h => Math.min(...pair(h).map(d => d?.reps ?? 0)), 'repsMax')) return down()
    const goal = Math.min(hi, Math.max(lo, least + 1)), sets = each(base, s => s.reps != null ? { ...s, reps: goal } : s)
    return { sets, reason: least < lo ? { code: 'repeat' } : done.every(d => d?.reps === least) ? { code: 'steadyUp', n: least, reps: goal } : { code: 'steadyHold', n: least, reps: goal } }
  }
  const goal = rule === 'linear' ? 'reps' : 'repsMax', extra = rule === 'triple' ? Math.max(0, now.length - planned.length) : 0, more = (l: TargetSet[], n: number) => { const k = l.findLastIndex(judged); return [...l.slice(0, k + 1), ...Array.from({ length: n }, () => ({ ...l[k]! })), ...l.slice(k + 1)] }, wide = extra ? more(base, extra) : base
  if (met(last, goal) && (!extra || now.slice(planned.length).every(d => (d.reps ?? 0) >= (planned.at(-1)!.repsMax ?? planned.at(-1)!.reps ?? 0)))) {
    if (rule === 'triple' && now.length < (pr?.maxSets ?? planned.length + 2)) return { sets: more(wide, 1), reason: { code: 'addSet', n: now.length + 1 } }
    return harder(base, step)
  }
  if (stalled(h => work(h).reduce((a, s) => a + (s.reps ?? 0), 0), goal)) return down()
  if (rule === 'linear') return { sets: base, reason: { code: 'repeat' } }
  // Inside the rep range: one more rep than last time on each set, never past the top.
  const was = [...done, ...now.slice(planned.length)]; let k = 0
  return { sets: each(wide, s => { const d = was[k++]; return s.reps == null ? s : { ...s, reps: Math.min(s.repsMax ?? s.reps, Math.max(s.reps, (d?.reps ?? s.reps) + (d ? 1 : 0))) } }), reason: { code: 'addRep', reps: 1 } }
}

/** Plates for one side, heaviest first, from what the gym really has. */
export function plates(totalKg: number, barKg: number, stock: Gym['plates']): { side: number[], reached: number } {
  let left = (totalKg - barKg) / 2
  const side: number[] = []
  for (const p of [...stock].sort((a, b) => b.kg - a.kg)) for (let n = 0; n < p.pairs && left >= p.kg - 0.01; n++) { side.push(p.kg); left -= p.kg }
  return { side, reached: Math.round((barKg + 2 * side.reduce((a, b) => a + b, 0)) * 1e4) / 1e4 }
}
export function warmups(topKg: number, barKg = emptyBar(), step = stepOf()): TargetSet[] {
  if (topKg <= barKg) return []
  const steps: [number, number][] = topKg < 60 ? [[0.5, 8], [0.75, 4]] : [[0.4, 8], [0.6, 5], [0.8, 3]]
  return steps.map(([p, reps]) => ({ type: 'warmup' as const, reps, kg: fine(Math.max(barKg, roundTo(topKg * p, step))) }))
}

/** Hard sets per muscle: 1 for a main mover, one half for a helper. */
export function muscleSets(workouts: Workout[], exerciseOf: (id: string) => Exercise | undefined, from: string, to: string): Partial<Record<Muscle, number>> {
  const out: Partial<Record<Muscle, number>> = {}
  for (const w of workouts) if (w.date >= from && w.date <= to) for (const e of w.exercises) {
    const x = exerciseOf(e.exerciseId), n = e.sets.filter(counts).length
    if (!x || !n) continue
    for (const m of x.primary) out[m] = (out[m] ?? 0) + n
    for (const m of x.secondary) out[m] = (out[m] ?? 0) + n / 2
  }
  return out
}
/** When a workout ended. Noon of its day when no real instant was kept. */
export const endOf = (w: Workout) => new Date([w.end, w.start].find(x => x && !Number.isNaN(Date.parse(x))) ?? `${w.date}T12:00:00`)
/**
 * A week of hard sets per muscle: done so far, and what the plan holds on top. In a rotation the days are open, so
 * the routines still to come count until the weekly goal is met.
 */
export function weekSets(o: { plan: Plan | undefined, routine: (id: string) => { items: RoutineItem[] } | undefined, workouts: Workout[], of: (id: string) => Exercise | undefined, today: string, weekStart?: 0 | 1, goal?: number | undefined }): Partial<Record<Muscle, { done: number, planned: number }>> {
  const from = startOfWeek(o.today, o.weekStart ?? 1), to = addDays(from, 6), all = o.workouts.filter(w => !w.active), done = muscleSets(all, o.of, from, to), ids: string[] = []
  if (o.plan?.mode === 'rotation' && o.plan.rotation.length) {
    const r = o.plan.rotation, first = r.indexOf(plannedFor({ ...o.plan, overrides: {} }, addDays(o.today, 1), all).ids[0]!), n = Math.max(0, (o.goal ?? r.length) - all.filter(w => w.date >= from && w.date <= to).length)
    for (let i = 0; i < Math.min(n, 7); i++) ids.push(r[(first + i) % r.length]!)
  } else for (let d = o.today; d <= to; d = addDays(d, 1)) ids.push(...plannedFor(o.plan, d, all).ids.filter(id => d !== o.today || !all.some(w => w.date === d && w.routineId === id)))
  const coming = muscleSets([{ date: o.today, name: '', exercises: ids.flatMap(id => (o.routine(id)?.items ?? []).map(i => ({ exerciseId: i.exerciseId, name: '', sets: i.sets.map(s => ({ type: s.type, done: true })) }))) }], o.of, from, to)
  return Object.fromEntries([...new Set([...Object.keys(done), ...Object.keys(coming)] as Muscle[])].map(m => [m, { done: done[m] ?? 0, planned: (done[m] ?? 0) + (coming[m] ?? 0) }]))
}
/** Workouts that count for records: all of them, or those since the day the person started afresh. */
export const forRecords = (l: Workout[], from: string | undefined): Workout[] => from ? l.filter(w => w.date >= from) : l
/** 0 = just worked, 1 = rested. More hard sets need more time, from about 1 to 3 days. */
export function recovery(workouts: Workout[], exerciseOf: (id: string) => Exercise | undefined, now: Date): Partial<Record<Muscle, number>> {
  const out: Partial<Record<Muscle, number>> = {}
  for (const w of workouts) {
    const end = endOf(w), hours = (now.getTime() - end.getTime()) / 3600000
    if (hours < 0 || hours > 96) continue
    for (const [m, n] of Object.entries(muscleSets([w], exerciseOf, w.date, w.date)) as [Muscle, number][])
      out[m] = Math.min(out[m] ?? 1, Math.round(Math.min(1, hours / Math.min(72, 24 + n * 4)) * 100) / 100)
  }
  return out
}

type Week = Plan['week']
type Weeks = { week: Week, weeks?: Week[] | undefined, weeksFrom?: string | undefined }
/** The different weeks of a plan, in order. Most plans have one. */
export const weeksOf = (p: Weeks): Week[] => [p.week, ...(p.weeks ?? [])]
export const weekEdit = (l: Week[]): { week: Week, weeks: Week[] } => ({ week: l[0] ?? {}, weeks: l.slice(1) })
/** Which of them a date falls in, from 0. They follow each other from the Monday the first one began, and start again. */
export function weekIndex(p: Weeks, date: string): number {
  const n = 1 + (p.weeks?.length ?? 0); if (n < 2 || !p.weeksFrom) return 0
  return ((Math.floor(daysBetween(startOfWeek(p.weeksFrom), date) / 7) % n) + n) % n
}
/** The week a date follows. A past day follows the plan of that time, not the one of today. */
export function weekPlanOn(plan: Plan, date: string): Week {
  const p: Weeks = (plan.since && date < plan.since ? plan.before?.find(b => b.until >= date) : undefined) ?? plan
  return weeksOf(p)[weekIndex(p, date)] ?? {}
}
/** Routines planned for a date, and where that comes from. */
export function plannedFor(plan: Plan | undefined, date: string, workouts: Workout[]): { ids: string[], from: 'override' | 'week' | 'rotation' | 'none' } {
  if (!plan) return { ids: [], from: 'none' }
  const o = plan.overrides[date]
  if (o) return { ids: o, from: 'override' }
  if (plan.mode === 'week') {
    return { ids: weekPlanOn(plan, date)[String(weekdayOf(date)) as '0'] ?? [], from: 'week' }
  }
  if (!plan.rotation.length) return { ids: [], from: 'none' }
  const last = workouts.filter(w => !w.active && w.routineId && plan.rotation.includes(w.routineId) && w.date < date).sort(byDate).at(-1)
  return { ids: [plan.rotation[last ? (plan.rotation.indexOf(last.routineId!) + 1) % plan.rotation.length : 0]!], from: 'rotation' }
}
export function isDeloadWeek(plan: Plan | undefined, date: string): boolean {
  if (plan?.lightWeeks?.includes(startOfWeek(date))) return true
  if (!plan?.deloadEveryWeeks || !plan.deloadStart) return false
  const w = Math.floor(daysBetween(startOfWeek(plan.deloadStart), date) / 7)
  return w >= 0 && w % plan.deloadEveryWeeks === plan.deloadEveryWeeks - 1
}
/** Weeks in a row with at least one workout. The running week never breaks the streak. */
export function weekStreak(workouts: Workout[], today: string, weekStart: 0 | 1 = 1): number {
  const weeks = new Set(workouts.map(w => startOfWeek(w.date, weekStart)))
  let w = startOfWeek(today, weekStart), n = weeks.has(w) ? 1 : 0
  while (weeks.has(w = addDays(w, -7))) n++
  return n
}
