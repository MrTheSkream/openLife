import type { DiaryEntry, HealthDay, Plan, Profile, Rec, Weight, Workout } from './schema.ts'
import { addDays, range } from './dates.ts'
import { dailyWeights, measuredBurn, sum, targets, trend, type Burn, type Point, type Targets } from './nutrition.ts'
import { plannedFor, weeksOf } from './training.ts'

export type Source = {
  profile: Profile, plan: Plan | undefined, today: string,
  diary: Rec<'diary'>[], weights: Rec<'weight'>[], workouts: Rec<'workout'>[],
}
export type Body = { points: Point[], trend: Point[], kg: number | null, burn: Burn, trainingDays: number }
const isEaten = (e: DiaryEntry) => !e.planned
export function energyByDay(list: Rec<'diary'>[]): Map<string, number> {
  const m = new Map<string, number>()
  for (const { data: e } of list) if (isEaten(e)) m.set(e.date, (m.get(e.date) ?? 0) + (e.nutrients.energy ?? 0))
  return m
}
/** Training days in an average week, for sharing food out over the week. */
function trainingDays(plan: Plan | undefined) {
  if (!plan) return 0
  return plan.mode === 'week' ? weeksOf(plan).reduce((a, w) => a + Object.values(w).filter(x => x?.length).length, 0) / weeksOf(plan).length : Math.min(7, plan.rotation.length)
}
export function bodyOf(s: Source): Body {
  const points = dailyWeights(s.weights.map(w => w.data as Weight)), t = trend(points)
  return { points, trend: t, kg: t.at(-1)?.kg ?? null, trainingDays: trainingDays(s.plan), burn: measuredBurn({ profile: s.profile, today: s.today, weights: points, intakeByDay: energyByDay(s.diary) }) }
}
export function targetsOn(s: Source, b: Body, date: string): Targets | null {
  if (b.kg == null) return null
  const training = isTraining(s, date)
  return targets(s.profile, { burn: b.burn.value, kg: b.kg, date, training, trainingDays: Math.max(b.trainingDays, s.profile.dayTypes?.[date] === 'training' ? 1 : 0) })
}
/** Counted as a training day: what the person said, else a workout done or planned. */
export function isTraining(s: Source, date: string): boolean {
  const said = s.profile.dayTypes?.[date]
  if (said) return said === 'training'
  const done = s.workouts.some(w => w.data.date === date), planned = date >= s.today && plannedFor(s.plan, date, s.workouts.map(w => w.data as Workout)).ids.length > 0
  return done || planned
}
export function dayTotals(list: DiaryEntry[]) {
  const eaten = sum(list.filter(isEaten).map(e => e.nutrients)), planned = sum(list.filter(e => e.planned).map(e => e.nutrients))
  return { eaten: eaten.total, partial: [...eaten.partial], planned: planned.total }
}
/** Meals with at least 0.4 g of protein per kg: the amount one meal needs to build muscle well. */
export const proteinMeals = (list: DiaryEntry[], kg: number) => {
  const by = new Map<string, number>()
  for (const e of list) if (isEaten(e)) by.set(e.slot, (by.get(e.slot) ?? 0) + (e.nutrients.protein ?? 0))
  return [...by.values()].filter(p => p >= kg * 0.4).length
}
/** The night people remember: the longest session of the day, not the naps. */
export const nightOf = (h: HealthDay | undefined) => {
  const s = [...(h?.sleep ?? [])].sort((a, b) => (b.asleepMin ?? b.inBedMin ?? 0) - (a.asleepMin ?? a.inBedMin ?? 0))[0]
  return s ? { ...s, min: s.asleepMin ?? s.inBedMin ?? 0 } : null
}
const avg = (l: number[]) => l.length ? l.reduce((a, b) => a + b, 0) / l.length : null
export type Report = {
  from: string, to: string, days: number, loggedDays: number, kcal: number | null, targetKcal: number | null, protein: number | null, proteinTarget: number | null, daysProteinOk: number,
  steps: number | null, sleepMin: number | null, restingHr: number | null, hrvMs: number | null, workouts: number, trendStart: number | null, trendEnd: number | null, change: number | null,
}
export function report(s: Source, health: Rec<'health'>[], from: string, to: string): Report {
  const b = bodyOf(s), days = range(from, to), by = new Map<string, DiaryEntry[]>()
  for (const { data: e } of s.diary) if (e.date >= from && e.date <= to) by.set(e.date, [...(by.get(e.date) ?? []), e])
  const full = days.map(d => ({ d, t: dayTotals(by.get(d) ?? []).eaten })).filter(x => (x.t.energy ?? 0) >= 500)
  const h = health.filter(x => x.id >= from && x.id <= to).map(x => x.data)
  // Today's steps are not finished.
  const steps = health.filter(x => x.id >= from && x.id <= to && x.id < s.today).flatMap(x => x.data.steps ?? [])
  const at = (d: string) => b.trend.filter(p => p.date <= d).at(-1)?.kg ?? null
  const t = targetsOn(s, b, to), start = at(addDays(from, -1)) ?? b.trend.find(p => p.date >= from)?.kg ?? null, end = at(to), r = (n: number | null) => n == null ? null : Math.round(n)
  return {
    from, to, days: days.length, loggedDays: full.length, kcal: r(avg(full.map(x => x.t.energy!))), targetKcal: t?.kcal ?? null, protein: r(avg(full.map(x => x.t.protein ?? 0))), proteinTarget: t?.protein ?? null,
    daysProteinOk: t ? full.filter(x => (x.t.protein ?? 0) >= t.proteinMin).length : 0, steps: r(avg(steps)), sleepMin: r(avg(h.flatMap(x => nightOf(x)?.min || []))),
    restingHr: r(avg(h.flatMap(x => x.restingHr ?? []))), hrvMs: r(avg(h.flatMap(x => x.hrvMs ?? []))), workouts: s.workouts.filter(w => !w.data.active && w.data.date >= from && w.data.date <= to).length,
    trendStart: start, trendEnd: end, change: start != null && end != null ? Math.round((end - start) * 100) / 100 : null,
  }
}
