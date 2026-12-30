// A week, a month or a year told in numbers, and every note in one place.
import type { DataOf, HealthDay, Muscle, Profile, Rec, Workout } from './schema.ts'
import { isRecovery } from './activities.ts'
import { addDays, daysBetween, startOfWeek } from './dates.ts'
import { challenges, fullDays, monthEnd, motivation, type Goal, type Log, type Trophy } from './motivation.ts'
import type { RecordHit } from './progress.ts'
import { nightOf } from './summary.ts'
import { muscleSets, setsOf, volumeOf } from './training.ts'

export type Period = 'week' | 'month' | 'year'
export function periodOf(p: Period, date: string, weekStart: 0 | 1 = 1): { from: string, to: string } {
  if (p === 'week') { const from = startOfWeek(date, weekStart); return { from, to: addDays(from, 6) } }
  return p === 'month' ? { from: `${date.slice(0, 7)}-01`, to: monthEnd(date.slice(0, 7)) } : { from: `${date.slice(0, 4)}-01-01`, to: `${date.slice(0, 4)}-12-31` }
}
export type Recap = {
  period: Period, from: string, to: string, days: number, workouts: number, minutes: number, volume: number, sets: number, activeDays: string[], was: { workouts: number, volume: number, sportMin: number, steps: number | null, sleepMin: number | null },
  records: RecordHit[], topRecord: RecordHit | null, topExercises: { exerciseId: string, name: string, sets: number }[], muscles: Partial<Record<Muscle, number>>,
  sports: { type: string, n: number, min: number, distanceM: number }[], sportMin: number, recoveryMin: number, steps: { mean: number, total: number, best: { date: string, n: number } } | null, sleep: { mean: number, nights: number, atGoal: number } | null,
  foodDays: number, weight: { from: number, to: number } | null, streak: number, trophies: Trophy[], challenges: Goal[], byMonth: number[] | null,
}
const avg = (l: number[]) => l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : null
export function recap(l: Log, period: Period, date: string): Recap {
  const { from, to: end } = periodOf(period, date, l.profile.weekStart), to = end < l.today ? end : l.today, before = { from: periodOf(period, addDays(from, -1), l.profile.weekStart).from, to: addDays(from, -1) }
  const inside = (d: string, f = from, t = to) => d >= f && d <= t, done = l.workouts.filter(w => !w.active), ws = done.filter(w => inside(w.date)), old = done.filter(w => inside(w.date, before.from, before.to))
  // The state of things on the last day of the period, not today's.
  const then = motivation({ ...l, today: to, workouts: done.filter(w => w.date <= to), activities: l.activities.filter(a => a.date <= to), health: l.health.filter(h => h.id <= to), diary: l.diary.filter(d => d.data.date <= to) })
  const records = then.hits.filter(h => inside(h.date)), sum = (x: Workout[]) => x.reduce((a, w) => a + volumeOf(w), 0)
  // Today's steps are not finished.
  const steps = (f: string, t: string) => l.health.filter(h => inside(h.id, f, t) && h.id < l.today && h.data.steps).map(h => ({ date: h.id, n: h.data.steps! })), st = steps(from, to), nights = (f: string, t: string) => l.health.filter(h => inside(h.id, f, t)).flatMap(h => nightOf(h.data as HealthDay)?.min || []), ns = nights(from, to)
  const sports = new Map<string, Recap['sports'][number]>(); let recoveryMin = 0
  const acts = l.activities.filter(a => inside(a.date)); for (const a of acts) { if (isRecovery(a.type)) { recoveryMin += a.min; continue } const x = sports.get(a.type) ?? { type: a.type, n: 0, min: 0, distanceM: 0 }; x.n++; x.min += a.min; x.distanceM += a.distanceM ?? 0; sports.set(a.type, x) }
  const ex = new Map<string, Recap['topExercises'][number]>(); for (const w of ws) for (const e of w.exercises) { const n = setsOf({ ...w, exercises: [e] }); if (n) ex.set(e.exerciseId, { exerciseId: e.exerciseId, name: e.name, sets: (ex.get(e.exerciseId)?.sets ?? 0) + n }) }
  const first = l.trend.findLast(p => p.date < from) ?? l.trend.find(p => inside(p.date)), last = l.trend.findLast(p => inside(p.date)), kinds = [...sports.values()].sort((a, b) => b.min - a.min)
  return {
    period, from, to, days: daysBetween(from, to) + 1, workouts: ws.length, minutes: Math.round(ws.reduce((a, w) => a + (w.durationSec ?? 0), 0) / 60), volume: sum(ws), sets: ws.reduce((a, w) => a + setsOf(w), 0),
    activeDays: [...new Set([...ws.map(w => w.date), ...acts.filter(a => !isRecovery(a.type)).map(a => a.date)])].sort(),
    was: { workouts: old.length, volume: sum(old), sportMin: l.activities.filter(a => !isRecovery(a.type) && inside(a.date, before.from, before.to)).reduce((a, x) => a + x.min, 0), steps: avg(steps(before.from, before.to).map(x => x.n)), sleepMin: avg(nights(before.from, before.to)) },
    records, topRecord: records.filter(r => r.what === 'kg' || r.what === 'e1rm' || r.what === 'reps').sort((a, b) => b.value / b.was - a.value / a.was)[0] ?? records[0] ?? null, topExercises: [...ex.values()].sort((a, b) => b.sets - a.sets).slice(0, 5), muscles: muscleSets(ws, l.of, from, to),
    sports: kinds, sportMin: kinds.reduce((a, x) => a + x.min, 0), recoveryMin, steps: st.length ? { mean: avg(st.map(x => x.n))!, total: st.reduce((a, x) => a + x.n, 0), best: st.reduce((b, x) => x.n > b.n ? x : b) } : null,
    sleep: ns.length ? { mean: avg(ns)!, nights: ns.length, atGoal: ns.filter(n => n >= l.profile.sleepGoalMin).length } : null, foodDays: [...fullDays(l.diary)].filter(d => inside(d)).length,
    weight: first && last && first !== last ? { from: first.kg, to: last.kg } : null, streak: then.streak.weeks, trophies: then.trophies.filter(t => t.date && inside(t.date)), challenges: period === 'month' ? challenges({ ...l, today: to }, from.slice(0, 7)) : [],
    byMonth: period === 'year' ? Array.from({ length: 12 }, (_, i) => ws.filter(w => +w.date.slice(5, 7) === i + 1).length) : null,
  }
}
export const emptyRecap = (r: Recap) => !r.workouts && !r.sportMin && !r.recoveryMin && !r.steps && !r.sleep && !r.foodDays

export type Note = { date: string, from: 'day' | 'workout' | 'exercise' | 'food' | 'weight' | 'measure' | 'photo' | 'sport' | 'pressure' | 'pause', title: string, text: string, href: string }
type Lists = { dayNote: Rec<'dayNote'>[], workout: Rec<'workout'>[], diary: Rec<'diary'>[], weight: Rec<'weight'>[], measurement: Rec<'measurement'>[], photo: Rec<'photo'>[], activity: Rec<'activity'>[], pressure: Rec<'pressure'>[], pause: Rec<'pause'>[] }
/** Every note written anywhere, newest first. */
export function journal(l: Lists): Note[] {
  const out: Note[] = [], put = (date: string, from: Note['from'], title: string, text: string | undefined, href: string) => { if (text?.trim()) out.push({ date, from, title, text: text.trim(), href }) }
  for (const r of l.dayNote) put(r.id, 'day', '', (r.data as DataOf<'dayNote'>).text, `/day/${r.id}`)
  // A routine copies its own note into every workout: only the first time is kept.
  const seen = new Set<string>()
  for (const r of [...l.workout].sort((a, b) => a.data.date < b.data.date ? -1 : 1)) { put(r.data.date, 'workout', r.data.name, r.data.notes, `/workout/${r.id}`); for (const e of r.data.exercises) { const k = `${e.exerciseId}/${e.note}`; if (e.note && !seen.has(k)) { seen.add(k); put(r.data.date, 'exercise', e.name, e.note, `/workout/${r.id}`) } } }
  for (const r of l.diary) put(r.data.date, 'food', r.data.name, r.data.note, `/food/${r.data.date}`)
  for (const r of l.weight) put(r.data.date, 'weight', '', r.data.note, '/weight')
  for (const r of l.measurement) put(r.data.date, 'measure', '', r.data.note, '/measures')
  for (const r of l.photo) put(r.data.date, 'photo', '', r.data.note, '/photos')
  for (const r of l.activity) if (!r.data.hidden) put(r.data.date, 'sport', r.data.name ?? r.data.type, r.data.note, `/activities/${r.id}`)
  for (const r of l.pressure) put(r.data.date, 'pressure', '', r.data.note, '/pressure')
  for (const r of l.pause) put(r.data.from, 'pause', '', r.data.note, '/streak')
  return out.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0)
}

/** Days on which something is due when it is repeated every so many days from the last time. */
export function dueDates(last: string | null, everyDays: number, today: string, n = 1): string[] {
  const first = last ? addDays(last, everyDays) : today, start = first < today ? today : first
  return Array.from({ length: n }, (_, i) => addDays(start, i * everyDays))
}
export const MEASURE_REMINDERS = { measure: { every: 14, time: '08:00' }, photo: { every: 14, time: '08:00' }, pressure: { every: 7, time: '08:00' } } as const
export type MeasureReminder = keyof typeof MEASURE_REMINDERS
export const reminderOf = (p: Profile, k: MeasureReminder) => ({ on: false, time: MEASURE_REMINDERS[k].time as string, everyDays: MEASURE_REMINDERS[k].every as number, ...Object.fromEntries(Object.entries(p.reminders[k] ?? {}).filter(([, v]) => v != null)) }) as { on: boolean, time: string, everyDays: number }

/** 2024 ESC guidelines: 120/70 and 140/90 at the doctor's; 135/85 is the same mark for readings taken at home. */
export type PressureClass = 'normal' | 'raised' | 'high' | 'veryHigh'
export const pressureClass = (sys: number, dia: number): PressureClass => sys >= 180 || dia >= 110 ? 'veryHigh' : sys >= 135 || dia >= 85 ? 'high' : sys >= 120 || dia >= 70 ? 'raised' : 'normal'
