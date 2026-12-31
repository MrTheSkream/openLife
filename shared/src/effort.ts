// What a workout cost: the pulse through it, and the energy.
import type { Profile, Workout } from './schema.ts'
import { counts } from './training.ts'

type Heart = NonNullable<Workout['heart']>
/** The pulse of a workout out of raw samples: at most `max` points, each the mean of its stretch, so that a long workout stays small. */
export function heartOf(samples: [at: number, bpm: number][], start: string, end: string, max = 240): Heart | null {
  const from = Date.parse(start), to = Date.parse(end), l = samples.filter(([t, v]) => t >= from && t <= to && v >= 20 && v <= 260).sort((a, b) => a[0] - b[0]); if (l.length < 10 || !(to > from)) return null
  const step = Math.max(5000, (to - from) / max), by = new Map<number, number[]>(); for (const [t, v] of l) { const k = Math.floor((t - from) / step); by.set(k, [...by.get(k) ?? [], v]) }
  const line = [...by].map(([k, v]): [number, number] => [Math.round(k * step / 1000), Math.round(v.reduce((a, b) => a + b, 0) / v.length)])
  return { avg: Math.round(line.reduce((a, x) => a + x[1], 0) / line.length), max: Math.max(...l.map(x => x[1])), line: line.slice(0, 400) }
}

export type Kcal = { kcal: number, /** a watch counted it, or it is worked out from the pulse or from the time alone */ from: 'watch' | 'pulse' | 'time' }
/**
 * Active calories of a workout, on top of what the body burns at rest anyway.
 * - Counted by a watch when it did.
 * - From the pulse: Keytel and others, J Sports Sci 23(3), 2005. Made on people running and cycling. Lifting raises the
 *   pulse more than the breathing, so it reads high there: it is kept under the vigorous value below.
 * - From the time: resistance training is 3.5 MET, 6 when vigorous (Compendium of Physical Activities, 2011).
 */
export function workoutKcal(w: Workout, o: { kg: number | null, year: number, profile: Pick<Profile, 'sex' | 'birthYear'> }): Kcal | null {
  if (w.kcal) return { kcal: Math.round(w.kcal), from: 'watch' }
  const min = (w.durationSec ?? 0) / 60, kg = o.kg; if (!kg || min < 3 || min > 360 || !w.exercises.some(e => e.sets.some(counts))) return null
  const met = (m: number) => (m - 1) * kg * min / 60, age = o.profile.birthYear ? o.year - o.profile.birthYear : null, hr = w.heart?.avg
  if (hr && hr >= 90 && age && age >= 14) {
    const man = (-55.0969 + 0.6309 * hr + 0.1988 * kg + 0.2017 * age) / 4.184, woman = (-20.4022 + 0.4472 * hr - 0.1263 * kg + 0.074 * age) / 4.184, gross = (o.profile.sex === 'male' ? man : o.profile.sex === 'female' ? woman : (man + woman) / 2) * min
    return { kcal: Math.round(Math.min(met(6), Math.max(met(2.5), gross - kg * min / 60)) / 5) * 5, from: 'pulse' }
  }
  return { kcal: Math.round(met(3.5) / 5) * 5, from: 'time' }
}
