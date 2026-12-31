import { addDays, startOfWeek } from './dates.ts'
import type { DoneSet, Exercise, Gym, Plan, Routine, RoutineItem, TargetSet, Workout } from './schema.ts'
import { bestOf, byDate, counts, isDeloadWeek, judged, linkLoads, loadNear, loadOf, loadStep, nextTarget, oneRm, plannedFor, sessionsOf, weeksOf, type Best, type Formula, type Next, type Session } from './training.ts'

/** Drops empty keys, so records stay small and comparable. */
export const tidy = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T

// --- One gym, its machines and its numbers ---------------------------------------------------------------------
type GymRec = { id: string, data: Gym }
/** Whether the loads of this exercise only mean something in that gym (a machine's stack, a pulley). */
export const ownNumbers = (g: Gym | undefined, exerciseId: string, ex?: Pick<Exercise, 'equipment'>) => g?.exercises?.[exerciseId]?.own ?? (!!g?.ownMachines && !!ex?.equipment.some(x => x === 'machine' || x === 'cable' || x === 'smith'))
export function sessionsAt(exerciseId: string, workouts: Workout[], gyms: GymRec[], gymId: string | undefined, ex?: Pick<Exercise, 'equipment'>): Session[] {
  const own = (id: string | undefined) => ownNumbers(gyms.find(g => g.id === id)?.data, exerciseId, ex), here = own(gymId)
  return sessionsOf(exerciseId, workouts).filter(s => here ? s.gymId === gymId : !own(s.gymId))
}

// --- From a routine to a session ---------------------------------------------------------------------------------
export function toDo(sets: TargetSet[], done = false): DoneSet[] { return sets.map(({ repsMax: _, ...s }) => ({ ...s, done })) }
export function sessionExercise(item: RoutineItem, name: string, next: Next, done = false): Workout['exercises'][number] {
  return tidy({ exerciseId: item.exerciseId, name, restSec: item.restSec, group: item.group, note: item.note || undefined, groupRestSec: item.groupRestSec, tempo: item.tempo || undefined, repHoldSec: item.repHoldSec, cycle: next.cycle, sets: toDo(next.sets, done) })
}
export function sessionFrom(r: Routine, o: { workouts: Workout[], gyms: GymRec[], gymId?: string, light?: boolean, done?: boolean, exerciseOf: (id: string) => (Exercise & { en?: string }) | undefined }): Workout['exercises'] {
  return r.items.map(i => { const ex = o.exerciseOf(i.exerciseId); return sessionExercise(i, ex?.name ?? '?', nextTarget(i, sessionsAt(i.exerciseId, o.workouts, o.gyms, o.gymId, ex), o.light), o.done) })
}
/** A routine out of a past workout, with what was really done as the new targets. */
export function routineFrom(w: Workout): Routine {
  return { name: w.name, ...(w.timer ? { timed: timedOf(w.timer) } : {}), items: w.exercises.flatMap(e => {
    const sets = e.sets.filter(s => s.done).map(({ done: _, at: _a, hr: _h, rir: _r, mini: _m, repsRight: _rr, ...s }): TargetSet => s)
    return sets.length ? [tidy({ exerciseId: e.exerciseId, restSec: e.restSec ?? 90, group: e.group, note: e.note || undefined, groupRestSec: e.groupRestSec, tempo: e.tempo, repHoldSec: e.repHoldSec, sets: w.timer ? sets.slice(0, 1) : sets, progression: { rule: 'none' as const } })] : []
  }) }
}
const timedOf = ({ i: _i, since: _s, begun: _b, paused: _p, got: _g, ...t }: NonNullable<Workout['timer']>) => t

/** An exercise that joins a running session: the sets of the one it stands in for, last time's, or blank ones. */
export function joining(e: Pick<Exercise, 'measure' | 'name' | 'equipment'> & { id: string }, history: Session[], like?: RoutineItem): Workout['exercises'][number] {
  const last = history.at(-1)?.sets.filter(counts), t = e.measure === 'time' ? { sec: 45 } : e.measure === 'distanceTime' ? { sec: 1200 } : {}
  const sets: TargetSet[] = like ? like.sets.map(({ kg: _, band: _b, ...s }) => s) : last?.length ? last.map(({ done: _, at: _a, hr: _h, rir: _r, mini: _m, ...s }) => s) : Array.from({ length: e.measure === 'distanceTime' ? 1 : 3 }, () => ({ type: 'work' as const, ...t }))
  const item: RoutineItem = { exerciseId: e.id, restSec: like?.restSec ?? 90, sets, group: like?.group, progression: { rule: 'none', stepKg: like?.progression?.stepKg } }
  return sessionExercise(item, e.name, nextTarget(item, history))
}
/** What the exercise replaced asked for, seen as an item of a routine. */
export const standIn = (was: Workout['exercises'][number]): RoutineItem => ({ exerciseId: was.exerciseId, restSec: was.restSec ?? 90, group: was.group, sets: was.sets.map(({ type, reps, sec }) => tidy({ type, reps, sec })) })

// --- Records -----------------------------------------------------------------------------------------------------
export type RepRecord = { reps: number, kg: number, date: string }
/** Heaviest load for at least 1, 2 … 12 reps. */
export function repRecords(history: Session[], upTo = 12): RepRecord[] {
  const best: RepRecord[] = []
  for (const h of history) for (const s of h.sets) {
    const kg = loadOf(s)
    if (!counts(s) || !(kg > 0) || !s.reps) continue
    for (let n = 1; n <= Math.min(upTo, s.reps); n++) if (kg > (best[n]?.kg ?? 0)) best[n] = { reps: n, kg, date: h.date }
  }
  return best.filter(Boolean)
}
export type SetRecord = { what: Exclude<keyof Best, 'volume'> | 'repMax', value: number, was: number, reps?: number }
/** Records this one set just beat, against every session before and the sets already ticked today. */
export function setRecords(set: DoneSet, earlier: DoneSet[], history: Session[], f: Formula = 'epley'): SetRecord[] {
  if (!counts(set) || set.assisted || !history.length) return []
  const all = [...history, { date: '', sets: earlier }], old = bestOf(all.flatMap(h => h.sets), f), now = bestOf([set], f), out: SetRecord[] = []
  for (const k of ['kg', 'e1rm', 'reps', 'sec', 'distanceM'] as const) if (old[k] != null && now[k] != null && now[k]! > old[k]!) out.push({ what: k, value: now[k]!, was: old[k]! })
  const kg = loadOf(set), n = Math.min(12, set.reps ?? 0), was = repRecords(all).find(r => r.reps === n)
  if (kg > 0 && n > 1 && was && kg > was.kg && !out.some(r => r.what === 'kg')) out.push({ what: 'repMax', value: kg, was: was.kg, reps: n })
  return out
}
export type Near = { what: 'reps' | 'repsAt' | 'e1rm' | 'sec', need: number, was: number, kg?: number, more: number }
/** What the coming set has to do to be a record: the shortest way there, or nothing when it is far off. */
export function nearRecord(set: DoneSet, earlier: DoneSet[], history: Session[], f: Formula = 'epley'): Near | null {
  if (set.assisted || set.type === 'warmup' || !history.length) return null
  const sets = [...history.flatMap(h => h.sets), ...earlier].filter(s => counts(s) && !s.assisted), old = bestOf(sets, f), kg = loadOf(set)
  if (set.sec != null && !set.reps) return old.sec ? { what: 'sec', need: old.sec + 1, was: old.sec, more: old.sec + 1 - set.sec } : null
  const goal = set.reps ?? 0
  if (!kg) return old.reps && !set.band ? { what: 'reps', need: old.reps + 1, was: old.reps, more: old.reps + 1 - goal } : null
  const ways: Near[] = [], at = Math.max(0, ...sets.filter(s => loadOf(s) >= kg).map(s => s.reps ?? 0))
  if (at || (old.kg && kg > old.kg)) ways.push({ what: 'repsAt', need: at + 1, was: at, kg, more: at + 1 - goal })
  if (old.e1rm) for (let r = 1; r <= 15; r++) if ((oneRm(kg, r, f) ?? 0) > old.e1rm) { ways.push({ what: 'e1rm', need: r, was: old.e1rm, kg, more: r - goal }); break }
  // Beating a load already done with those reps comes first; the estimated 1RM only when it is closer.
  const best = ways.sort((a, b) => a.need - b.need)[0]
  return best && best.need <= 30 ? best : null
}

// --- What changed against the routine ----------------------------------------------------------------------------
export type Change =
  | { kind: 'added', exerciseId: string, at: number } | { kind: 'removed', exerciseId: string } | { kind: 'replaced', exerciseId: string, by: string }
  | { kind: 'sets', exerciseId: string, was: number, now: number } | { kind: 'rest', exerciseId: string, was: number, now: number }
  | { kind: 'reps', exerciseId: string, was: number, now: number } | { kind: 'load', exerciseId: string, was: number, now: number } | { kind: 'order' }
const key = (c: Change) => c.kind + ('exerciseId' in c ? c.exerciseId : '')
export const changeKey = key
/** Differences worth keeping. Loads and reps only when no rule moves them, since a rule reads them by itself. */
export function routineChanges(r: Routine, w: Workout): Change[] {
  if (r.timed || w.timer) return []
  const out: Change[] = [], ids = r.items.map(i => i.exerciseId), used = new Set<number>(), order: string[] = []
  w.exercises.forEach((e, at) => {
    const was = e.planned && ids.includes(e.planned) && e.planned !== e.exerciseId ? e.planned : e.exerciseId, k = r.items.findIndex((i, n) => i.exerciseId === was && !used.has(n)), sets = e.sets.filter(s => s.done)
    if (k < 0) return void (sets.length && out.push({ kind: 'added', exerciseId: e.exerciseId, at }))
    if (!sets.length) return
    used.add(k); order.push(was); const i = r.items[k]!
    if (was !== e.exerciseId) out.push({ kind: 'replaced', exerciseId: was, by: e.exerciseId })
    const rule = i.progression?.rule ?? 'none', plan = i.sets.filter(s => s.type !== 'warmup'), done = sets.filter(counts), cycled = rule === '531' || rule === 'block'
    if (!cycled && done.length !== plan.length && !(rule === 'triple' && done.length > plan.length)) out.push({ kind: 'sets', exerciseId: was, was: plan.length, now: done.length })
    if (e.restSec != null && e.restSec !== i.restSec) out.push({ kind: 'rest', exerciseId: was, was: i.restSec, now: e.restSec })
    if (rule === 'none' && was === e.exerciseId) {
      const a = plan.find(s => s.type === 'work' && !s.ramp), b = done.find(s => s.type === 'work' && !s.ramp)
      if (a?.reps != null && b?.reps != null && (b.reps < a.reps || b.reps > (a.repsMax ?? a.reps))) out.push({ kind: 'reps', exerciseId: was, was: a.reps, now: b.reps })
      if (a?.kg != null && b?.kg != null && a.kg !== b.kg) out.push({ kind: 'load', exerciseId: was, was: a.kg, now: b.kg })
    }
  })
  r.items.forEach((i, k) => { if (!used.has(k)) out.push({ kind: 'removed', exerciseId: i.exerciseId }) })
  if (order.join() !== ids.filter((_, k) => used.has(k)).join()) out.push({ kind: 'order' })
  return out
}
export function keepChanges(r: Routine, w: Workout, keep: Change[]): Routine {
  let items = r.items.map(i => ({ ...i }))
  const of = (id: string) => items.find(i => i.exerciseId === id), done = (id: string) => w.exercises.find(e => e.exerciseId === id || e.planned === id)
  for (const c of keep) {
    if (c.kind === 'sets') {
      const i = of(c.exerciseId); if (!i) continue
      const extra = c.now - c.was, last = i.sets.findLast(judged) ?? i.sets.findLast(s => s.type !== 'warmup') ?? i.sets.at(-1)!
      if (extra > 0) i.sets = [...i.sets, ...Array.from({ length: extra }, () => ({ ...last }))]
      else { let drop = -extra; i.sets = [...i.sets].reverse().filter(s => s.type === 'warmup' || drop-- <= 0).reverse(); if (!i.sets.length) i.sets = [last] }
    }
    if (c.kind === 'rest') { const i = of(c.exerciseId); if (i) i.restSec = c.now }
    if (c.kind === 'reps') { const i = of(c.exerciseId); if (i) i.sets = i.sets.map(s => s.type === 'work' && !s.ramp ? { ...s, reps: c.now, ...(s.repsMax ? { repsMax: Math.max(s.repsMax, c.now) } : {}) } : s) }
    if (c.kind === 'load') { const i = of(c.exerciseId); if (i) i.sets = linkLoads(i.sets.map(s => s.type === 'work' && !s.ramp ? { ...s, kg: c.now } : s), loadStep(i), kg => loadNear(kg, i)) }
  }
  if (keep.some(c => c.kind === 'order')) {
    const at = (id: string) => { const n = w.exercises.findIndex(e => (e.planned ?? e.exerciseId) === id || e.exerciseId === id); return n < 0 ? 1e6 : n }
    items = items.map((i, n) => ({ i, n })).sort((a, b) => at(a.i.exerciseId) - at(b.i.exerciseId) || a.n - b.n).map(x => x.i)
  }
  for (const c of keep) {
    if (c.kind === 'removed' && items.length > 1) items = items.filter(i => i.exerciseId !== c.exerciseId)
    if (c.kind === 'added') {
      const e = done(c.exerciseId), i = e && routineFrom({ ...w, exercises: [e] }).items[0]
      if (i) items.splice(Math.min(items.length, c.at), 0, { ...i, progression: { rule: i.sets[0]!.sec != null ? 'time' : 'double' } })
    }
    if (c.kind === 'replaced') { const i = of(c.exerciseId); if (i) { i.exerciseId = c.by; i.sets = i.sets.map(({ kg: _, ...s }) => s); if (i.backupId === c.by) i.backupId = c.exerciseId } }
  }
  return { ...r, items }
}

// --- Still training? ---------------------------------------------------------------------------------------------
/** Last sign of life of a running session. */
export const lastActivity = (w: Workout) => Math.max(...[w.start, w.seenAt, w.timer && !w.timer.paused ? w.timer.since : w.timer?.paused, ...w.exercises.flatMap(e => e.sets.map(s => s.done ? s.at : undefined))].map(x => x ? Date.parse(x) || 0 : 0))
/**
 * Ends a forgotten session at its last ticked set. Sets that were not ticked stay in it, unticked: they count
 * nowhere, and "resume" brings the session back exactly as it was.
 */
export function autoEnd(w: Workout): Workout {
  const { active: _, seenAt: _s, asked: _q, pausedAt: _p, locker: _l, ...x } = w, start = Date.parse(w.start ?? ''), last = Math.max(0, ...w.exercises.flatMap(e => e.sets.map(s => s.done && s.at ? Date.parse(s.at) || 0 : 0))), end = last || start || lastActivity(w)
  return { ...x, autoEnded: true, end: new Date(end).toISOString(), durationSec: Math.min(172800, Math.max(0, Math.round((end - (start || end)) / 1000) - (w.pausedSec ?? 0))) }
}
/** The running session once it is over: ticked sets only. Null when nothing was ticked, there is nothing to keep then. */
export function finished(w: Workout, now: Date): Workout | null {
  const exercises = w.exercises.map(e => ({ ...e, sets: e.sets.filter(s => s.done) })).filter(e => e.sets.length); if (!exercises.length) return null
  // Left paused: it ended when the pause began.
  const end = w.pausedAt ? new Date(Math.min(now.getTime(), Date.parse(w.pausedAt) || now.getTime())) : now, left = leftOf(w), { active: _, seenAt: _s, asked: _q, pausedAt: _p, locker: _l, ...x } = w
  return { ...x, exercises, end: end.toISOString(), durationSec: Math.min(172800, Math.max(0, elapsedSec(w, now))), ...(left.length ? { left } : {}) }
}
/** Seconds of training so far, pauses out. */
export const elapsedSec = (w: Pick<Workout, 'start' | 'pausedAt' | 'pausedSec'>, now: Date) => { const at = Date.parse(w.start ?? '') || now.getTime(), stop = w.pausedAt ? Math.min(now.getTime(), Date.parse(w.pausedAt) || now.getTime()) : now.getTime(); return Math.round((stop - at) / 1000 - (w.pausedSec ?? 0)) }
export const pauseWorkout = (w: Workout, now: Date): Workout => w.pausedAt || !w.active ? w : { ...w, pausedAt: now.toISOString() }
export function goOn(w: Workout, now: Date): Workout { if (!w.pausedAt) return w; const { pausedAt, ...x } = w; return { ...x, pausedSec: Math.min(172800, (w.pausedSec ?? 0) + Math.max(0, Math.round((now.getTime() - (Date.parse(pausedAt) || now.getTime())) / 1000))), seenAt: now.toISOString() } }
/** Sets planned and not done. Warm-ups alone are not worth coming back for. */
export function leftOf(w: Workout): NonNullable<Workout['left']> {
  if (w.timer) return []
  return w.exercises.flatMap(e => { const sets = e.sets.filter(s => !s.done).map(({ at: _, hr: _h, mini: _m, ...s }) => s); return sets.some(s => s.type !== 'warmup') ? [tidy({ exerciseId: e.exerciseId, name: e.name, restSec: e.restSec, group: e.group, planned: e.planned, sets })] : [] }).slice(0, 60)
}
/** The last workout when something of it was left undone, within a week, minus what was done since. */
export function toPickUp(workouts: { id: string, data: Workout }[], today: string): { id: string, name: string, date: string, left: NonNullable<Workout['left']> } | null {
  const l = workouts.filter(w => !w.data.active).sort((a, b) => byDate(a.data, b.data)), at = l.findLastIndex(w => (w.data.left?.length || (w.data.autoEnded && leftOf(w.data).length)) && w.data.date >= addDays(today, -7)); if (at < 0) return null
  const w = l[at]!, since = new Set(l.slice(at + 1).flatMap(x => x.data.exercises.map(e => e.exerciseId))), left = (w.data.left ?? leftOf(w.data)).filter(e => !since.has(e.exerciseId))
  return left.length ? { id: w.id, name: w.data.name, date: w.data.date, left } : null
}
/** Once taken up or let go, it is not offered again. */
export function letGo(w: Workout): Workout { const { left: _, ...x } = w; return x.autoEnded ? { ...x, exercises: x.exercises.map(e => ({ ...e, sets: e.sets.filter(s => s.done) })).filter(e => e.sets.length) } : x }
export function resume(w: Workout, now: Date): Workout { const { end: _, durationSec: _d, autoEnded: _a, left: _l, heart: _h, kcal: _k, ...x } = w; return { ...x, active: true, seenAt: now.toISOString() } }

// --- Calendar and lighter weeks ----------------------------------------------------------------------------------
export type DayState = { date: string, done: string[], planned: string[], missed: string[], light: boolean }
/** One day of the calendar. A planned routine counts as done when it was done that day; before the first plan nothing is missed. */
export function dayState(plan: Plan | undefined, date: string, today: string, workouts: { id: string, data: Workout }[]): DayState {
  const mine = workouts.filter(w => w.data.date === date && !w.data.active), p = plannedFor(plan, date, workouts.map(w => w.data)), left = new Set(mine.map(w => w.data.routineId))
  const open = p.ids.filter(id => !left.has(id)), first = [plan?.before?.[0]?.until, plan?.since, ...workouts.map(w => w.data.routineId ? w.data.date : undefined)].filter(Boolean).sort()[0]
  // A rotation has no fixed days: it is only ever due today.
  const free = p.from === 'rotation' && date !== today
  return { date, done: mine.map(w => w.id), planned: date >= today && !free ? open : [], missed: date < today && !free && !!first && date >= first && !mine.length ? open : [], light: isDeloadWeek(plan, date) }
}
/** Changes the plan and keeps the old week for the days already gone. */
export function changePlan(old: Plan, c: Partial<Plan>, today: string): Plan {
  const next = { ...old, ...c }, sig = (p: Plan) => JSON.stringify([weeksOf(p), p.weeks?.length ? p.weeksFrom : 0])
  if (!next.weeks?.length) { delete next.weeks; delete next.weeksFrom } else next.weeksFrom = startOfWeek(next.weeksFrom ?? today)
  if (sig(next) === sig(old)) return next
  const had = weeksOf(old).some(w => Object.values(w).some(x => x?.length))
  if (!had || old.since === today) return { ...next, since: old.since ?? today }
  return { ...next, since: today, before: [...(old.before ?? []), tidy({ until: addDays(today, -1), week: old.week as Record<string, string[]>, weeks: old.weeks, weeksFrom: old.weeksFrom })].slice(-60) }
}
/** The plan once a routine is gone, or null when it was not in it. The days already past keep what they were. */
export function withoutRoutine(plan: Plan | undefined, gone: (id: string) => boolean, today: string): Plan | null {
  if (!plan) return null
  const cut = (l: string[] | undefined) => (l ?? []).filter(id => !gone(id)), week = (w: Plan['week']) => Object.fromEntries(Object.entries(w).map(([d, l]) => [d, cut(l)])) as Plan['week']
  const next = { ...plan, week: week(plan.week), rotation: cut(plan.rotation), overrides: Object.fromEntries(Object.entries(plan.overrides).map(([d, l]) => [d, d < today ? l : cut(l)])), ...(plan.weeks ? { weeks: plan.weeks.map(week) } : {}) }
  return JSON.stringify(next) === JSON.stringify(plan) ? null : changePlan(plan, next, today)
}
export type LightAdvice = { weeks: number, lifts: string[] }
/** Suggests a lighter week after a long hard run, or sooner when several lifts go down. */
export function suggestLight(workouts: Workout[], plan: Plan | undefined, today: string, f: Formula = 'epley'): LightAdvice | null {
  if (isDeloadWeek(plan, today) || (plan?.lightSnooze && plan.lightSnooze > today)) return null
  const all = workouts.filter(w => !w.active).sort(byDate); let weeks = 0
  for (let m = addDays(startOfWeek(today), -7); weeks < 30; m = addDays(m, -7)) {
    const l = all.filter(w => w.date >= m && w.date <= addDays(m, 6))
    if (l.length < 2 || isDeloadWeek(plan, m) || l.some(w => w.light)) break
    weeks++
  }
  if (weeks < 3) return null
  const from = addDays(today, -28), ids = new Set(all.filter(w => w.date >= from).flatMap(w => w.exercises.map(e => e.exerciseId))), lifts: string[] = []
  for (const id of ids) {
    const v = sessionsOf(id, all).filter(s => !s.light && s.date >= addDays(today, -60)).map(s => bestOf(s.sets, f).e1rm ?? 0).filter(Boolean)
    if (v.length >= 4 && v.at(-1)! < v.at(-3)! * 0.985 && v.at(-2)! < v.at(-3)!) lifts.push(id)
  }
  return weeks >= 6 || lifts.length >= 2 ? { weeks, lifts } : null
}
