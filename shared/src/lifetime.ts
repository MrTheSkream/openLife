import { isRecovery, type Done } from './activities.ts'
import type { Workout } from './schema.ts'
import { counts, setVolume } from './training.ts'

export type Lifetime = { kg: number, sets: number, reps: number, minutes: number, workouts: number, distanceM: number, /** first day anything was logged */ since: string | null }
/** Everything ever done, or done between two days. Distance is the runs and rides noted as sports too; hours are those of the workouts. */
export function lifetime(workouts: Workout[], sports: Done[] = [], from = '', to = '9999'): Lifetime {
  const out: Lifetime = { kg: 0, sets: 0, reps: 0, minutes: 0, workouts: 0, distanceM: 0, since: null }, seen = (d: string) => { if (!out.since || d < out.since) out.since = d }
  for (const w of workouts) {
    if (w.active || w.date < from || w.date > to) continue
    const l = w.exercises.flatMap(e => e.sets.filter(counts).map(s => ({ s, body: e.bodyKg }))); if (!l.length) continue
    out.workouts++; out.minutes += (w.durationSec ?? 0) / 60; seen(w.date)
    for (const { s, body } of l) { out.sets++; out.reps += (s.reps ?? 0) + (s.repsRight ?? 0); out.kg += setVolume(s, body); out.distanceM += s.distanceM ?? 0 }
  }
  for (const a of sports) if (a.distanceM && !isRecovery(a.type) && a.date >= from && a.date <= to) { out.distanceM += a.distanceM; seen(a.date) }
  return { ...out, kg: Math.round(out.kg), minutes: Math.round(out.minutes), distanceM: Math.round(out.distanceM) }
}
/** Things everybody can picture, with their usual weight in kg. */
export const THINGS = { cat: 4.5, washer: 70, piano: 480, car: 1200, elephant: 6000, bus: 12000, whale: 30000, plane: 41000, blueWhale: 150000, liberty: 204000, train: 400000, eiffel: 7300000 } as const
export type Thing = keyof typeof THINGS
/** The heaviest of them that was lifted at least once, and how many times. */
export function likened(kg: number): { thing: Thing, n: number } | null {
  const l = (Object.keys(THINGS) as Thing[]).filter(k => THINGS[k] <= kg), thing = l.at(-1)
  return thing ? { thing, n: Math.round(kg / THINGS[thing]) } : null
}

export type DayDone = { date: string, workouts: { id: string, name: string, sets: number }[], sports: { id: string, type: string, name?: string | undefined, min: number }[] }
/** Days with something done, the oldest first. */
export function doneDays(workouts: { id: string, data: Workout }[], sports: Done[] = []): Map<string, DayDone> {
  const m = new Map<string, DayDone>(), day = (date: string) => { let d = m.get(date); if (!d) m.set(date, d = { date, workouts: [], sports: [] }); return d }
  for (const { id, data: w } of workouts) if (!w.active) day(w.date).workouts.push({ id, name: w.name, sets: w.exercises.reduce((n, e) => n + e.sets.filter(counts).length, 0) })
  for (const a of sports) if (!isRecovery(a.type)) day(a.date).sports.push({ id: a.id, type: a.type, name: a.name, min: a.min })
  return new Map([...m].sort(([a], [b]) => a < b ? -1 : 1))
}
/** Where each shade of the map begins, in sets. A day of sport alone is 0. */
export const SHADES = [1, 10, 20, 30] as const
export const shadeOf = (d: DayDone | undefined): number | null => { if (!d) return null; if (!d.workouts.length) return 0; const n = d.workouts.reduce((a, w) => a + w.sets, 0); return Math.max(1, SHADES.filter(x => n >= x).length) }
