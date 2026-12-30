import type { DoneSet, Exercise, Gym, Muscle, Plan, Profile, RoutineItem, TargetSet, Workout } from './schema.ts'
import { addDays, daysBetween, startOfWeek, weekdayOf } from './dates.ts'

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
export const setVolume = (s: DoneSet) => counts(s) ? (s.kg ?? 0) * repsOf(s) : 0
export const volumeOf = (w: Workout) => Math.round(w.exercises.reduce((a, e) => a + e.sets.reduce((b, s) => b + setVolume(s), 0), 0))
export const setsOf = (w: Workout) => w.exercises.reduce((a, e) => a + e.sets.filter(counts).length, 0)
export const byDate = (a: Workout, b: Workout) => (a.date + (a.start ?? '')) < (b.date + (b.start ?? '')) ? -1 : 1

export type Session = { date: string, sets: DoneSet[] }
export const sessionsOf = (exerciseId: string, workouts: Workout[]): Session[] =>
  workouts.filter(w => !w.active).sort(byDate).flatMap(w => {
    const sets = w.exercises.filter(e => e.exerciseId === exerciseId).flatMap(e => e.sets.filter(s => s.done))
    return sets.some(counts) ? [{ date: w.date, sets }] : []
  })

export type Best = { kg?: number, reps?: number, sec?: number, distanceM?: number, e1rm?: number, volume?: number }
export function bestOf(sets: DoneSet[], f: Formula = 'epley'): Best {
  const b: Best = {}
  const up = (k: keyof Best, v: number | null | undefined) => { if (v && v > (b[k] ?? 0)) b[k] = v }
  for (const s of sets) {
    if (!counts(s) || s.assisted) continue
    up('kg', s.reps ? s.kg : undefined); up('sec', s.sec); up('distanceM', s.distanceM)
    if (!s.kg) up('reps', s.reps)
    up('e1rm', oneRm(s.kg ?? 0, s.reps ?? 0, f))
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

export type Next = { sets: TargetSet[], reason: { code: string, kg?: number, reps?: number, sec?: number, n?: number } }
const roundTo = (v: number, step: number) => step > 0 ? Math.round(Math.round(v / step) * step * 100) / 100 : v
/**
 * The next target and why. Missed reps never add load, and only sets of the kind the routine asks for
 * are compared: band sets are not mixed with unassisted ones.
 */
export function nextTarget(item: RoutineItem, history: Session[], deload = false): Next {
  const rule = item.progression?.rule ?? 'none', last = history.at(-1)
  const plannedWork = item.sets.map((s, i) => ({ s, i })).filter(x => x.s.type === 'work')
  const work = (h: Session) => h.sets.filter(counts).filter(s => s.type === 'work')
  const base = (): TargetSet[] => {
    if (!last) return item.sets.map(s => ({ ...s }))
    const done = work(last)
    return item.sets.map((s, i) => {
      const k = plannedWork.findIndex(x => x.i === i), prev = k >= 0 ? done[k] ?? done.at(-1) : undefined
      return { ...s, ...(prev?.kg != null && !!prev.assisted === !!s.assisted ? { kg: prev.kg } : {}) }
    })
  }
  if (!last) return { sets: base(), reason: { code: 'first' } }
  const sets = base(), step = item.progression?.stepKg ?? 2.5, pct = item.progression?.deloadPct ?? 10
  const setKg = (f: (kg: number) => number) => sets.map(s => s.type === 'work' && s.kg != null ? { ...s, kg: Math.max(0, roundTo(f(s.kg), Math.min(step || 0.5, 2.5))) } : s)
  const topKg = Math.max(0, ...sets.filter(s => s.type === 'work').map(s => s.kg ?? 0))
  if (deload) return { sets: setKg(k => k * 0.85), reason: { code: 'plannedDeload' } }
  if (rule === 'none') return { sets, reason: { code: 'same' } }

  const met = (h: Session, to: 'reps' | 'repsMax') => {
    const d = work(h)
    return d.length >= plannedWork.length && plannedWork.every(({ s }, i) => (d[i]!.reps ?? 0) >= (s[to] ?? s.reps ?? 0))
  }
  if (rule === 'time') {
    const up = item.progression?.stepSec ?? 5, d = work(last), ok = d.length >= plannedWork.length && d.every((x, i) => (x.sec ?? 0) >= (plannedWork[i]?.s.sec ?? 0))
    const best = Math.min(...d.map(x => x.sec ?? 0))
    if (!ok) return { sets, reason: { code: 'repeat' } }
    return { sets: sets.map(s => s.type === 'work' && s.sec != null ? { ...s, sec: Math.max(s.sec, best) + up } : s), reason: { code: 'addTime', sec: up } }
  }
  if (rule === 'greyskull') {
    // Last set to the limit: enough reps adds load, twice as many adds double, a miss takes 10 % off.
    const d = work(last), amrap = d.at(-1)?.reps ?? 0, goal = plannedWork.at(-1)?.s.reps ?? 5
    if (!met(last, 'reps')) return { sets: setKg(k => k * (1 - pct / 100)), reason: { code: 'deload', n: pct } }
    const add = amrap >= goal * 2 ? step * 2 : step
    return { sets: setKg(k => k + add), reason: { code: 'addLoad', kg: add } }
  }
  const goal = rule === 'linear' ? 'reps' : 'repsMax'
  if (met(last, goal)) {
    if (rule === 'triple') {
      const max = item.progression?.maxSets ?? plannedWork.length + 2, n = work(last).length
      if (n < max) return { sets: [...sets, ...Array.from({ length: n + 1 - plannedWork.length }, () => ({ ...sets.findLast(s => s.type === 'work')! }))], reason: { code: 'addSet', n: n + 1 } }
    }
    if (topKg > 0) return { sets: setKg(k => k + step), reason: { code: 'addLoad', kg: step } }
    return { sets: sets.map(s => s.type === 'work' && s.reps != null ? { ...s, reps: (s.repsMax ?? s.reps) + 1, ...(s.repsMax ? { repsMax: s.repsMax + 1 } : {}) } : s), reason: { code: 'addRep', reps: 1 } }
  }
  const kgOf = (h: Session) => Math.max(0, ...work(h).map(s => s.kg ?? 0)), total = (h: Session) => work(h).reduce((a, s) => a + (s.reps ?? 0), 0)
  let stalls = 1
  for (let i = history.length - 1; i > 0; i--) { const a = history[i - 1]!, b = history[i]!; if (kgOf(a) === kgOf(b) && total(b) <= total(a) && !met(a, goal)) stalls++; else break }
  if (stalls >= (item.progression?.stallsBeforeDeload ?? 3) && topKg > 0) return { sets: setKg(k => k * (1 - pct / 100)), reason: { code: 'deload', n: pct } }
  if (rule === 'linear') return { sets, reason: { code: 'repeat' } }
  // Inside the rep range: one more rep than last time on each set, never past the top.
  const d = work(last); let k = 0
  return { sets: sets.map(s => {
    if (s.type !== 'work' || s.reps == null) return s
    const was = d[k++]?.reps ?? s.reps
    return { ...s, reps: Math.min(s.repsMax ?? s.reps, Math.max(s.reps, was + 1)) }
  }), reason: { code: 'addRep', reps: 1 } }
}

/** Plates for one side, heaviest first, from what the gym really has. */
export function plates(totalKg: number, barKg: number, stock: Gym['plates']): { side: number[], reached: number } {
  let left = (totalKg - barKg) / 2
  const side: number[] = []
  for (const p of [...stock].sort((a, b) => b.kg - a.kg)) for (let n = 0; n < p.pairs && left >= p.kg - 1e-6; n++) { side.push(p.kg); left -= p.kg }
  return { side, reached: Math.round((barKg + 2 * side.reduce((a, b) => a + b, 0)) * 100) / 100 }
}
export function warmups(topKg: number, barKg = 20): TargetSet[] {
  if (topKg <= barKg) return []
  const steps: [number, number][] = topKg < 60 ? [[0.5, 8], [0.75, 4]] : [[0.4, 8], [0.6, 5], [0.8, 3]]
  return steps.map(([p, reps]) => ({ type: 'warmup' as const, reps, kg: Math.max(barKg, roundTo(topKg * p, 2.5)) }))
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
/** 0 = just worked, 1 = rested. More hard sets need more time, from about 1 to 3 days. */
export function recovery(workouts: Workout[], exerciseOf: (id: string) => Exercise | undefined, now: Date): Partial<Record<Muscle, number>> {
  const out: Partial<Record<Muscle, number>> = {}
  for (const w of workouts) {
    const end = new Date(w.end ?? w.start ?? `${w.date}T12:00:00`), hours = (now.getTime() - end.getTime()) / 3600000
    if (hours < 0 || hours > 96) continue
    for (const [m, n] of Object.entries(muscleSets([w], exerciseOf, w.date, w.date)) as [Muscle, number][])
      out[m] = Math.min(out[m] ?? 1, Math.round(Math.min(1, hours / Math.min(72, 24 + n * 4)) * 100) / 100)
  }
  return out
}

/** Routines planned for a date, and where that comes from. */
export function plannedFor(plan: Plan | undefined, date: string, workouts: Workout[]): { ids: string[], from: 'override' | 'week' | 'rotation' | 'none' } {
  if (!plan) return { ids: [], from: 'none' }
  const o = plan.overrides[date]
  if (o) return { ids: o, from: 'override' }
  if (plan.mode === 'week') return { ids: plan.week[String(weekdayOf(date)) as '0'] ?? [], from: 'week' }
  if (!plan.rotation.length) return { ids: [], from: 'none' }
  const last = workouts.filter(w => !w.active && w.routineId && plan.rotation.includes(w.routineId) && w.date < date).sort(byDate).at(-1)
  return { ids: [plan.rotation[last ? (plan.rotation.indexOf(last.routineId!) + 1) % plan.rotation.length : 0]!], from: 'rotation' }
}
export function isDeloadWeek(plan: Plan | undefined, date: string): boolean {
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
