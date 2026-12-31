// Body weight as a load: on a pull-up or a push-up the body is what goes up, so the volume counts the share of it that is lifted.
import type { Exercise, Workout } from './schema.ts'
import { addDays } from './dates.ts'

/**
 * Share of the body weight lifted on each rep. Hanging and dipping: all of it. Push-ups: measured on a force plate by
 * Ebben and others, 2011 (knees 49 %, floor 64 %, feet raised 74 %, hands raised 41 to 55 %). Rows under a bar are an
 * estimate for a body at a slant. Squats and lunges are left out on purpose: next to a barbell squat, whose volume is
 * the bar alone, they could not be compared.
 */
const SHARES: [RegExp, number][] = [
  [/^(scapular|aqua|plank|side-plank|copenhagen|jerk-dip|handstand-(?!push)|push-up-(scapular|walkout|row|wall|plank)|dip-(walk|floor|machine)|machine-dip|leg-raise-dip|drill-|walking-inverted|press-to-handstand|bridge)/, 0],
  [/^dip-(bench|chair)|^chair-push-up/, 0.5],
  [/pull-up|chin-up|muscle-up|^dip(-|$)|handstand-push-up|push-up-(planche|90)/, 1],
  [/inverted-row|ring-row/, 0.6],
  [/push-up-knees/, 0.49],
  [/push-up-(incline|trx(?!-feet)|one-arm-incline)|prenatal-incline-push-up/, 0.5],
  [/push-up-(decline|diamond-decline|ball-feet|bosu-feet|trx-feet|ring-feet)/, 0.74],
  [/push-up/, 0.64],
]
export function bodyShare(exerciseId: string, ex?: Pick<Exercise, 'baseId' | 'measure'>): number {
  if (ex?.measure === 'time' || ex?.measure === 'distanceTime') return 0
  const id = ex?.baseId ?? exerciseId
  return SHARES.find(([r]) => r.test(id))?.[1] ?? 0
}

type Point = { date: string, kg: number }
/** Body weight on a day: the trend up to then, or the first weigh-in when it came at most a month later. */
export function bodyOn(trend: Point[], date: string): number | null {
  const before = trend.findLast(p => p.date <= date)
  if (before) return before.date >= addDays(date, -90) ? before.kg : null
  return trend[0] && trend[0].date <= addDays(date, 30) ? trend[0].kg : null
}
/** Exercises made of help: a band or a machine takes weight off. */
const HELPED = /assist|(pull-up|chin-up|dip|muscle-up)-band/
type Of = (id: string) => Pick<Exercise, 'baseId' | 'measure'> | undefined
/** Writes on each exercise the kilos of the body it lifts. What a finished workout already says stays: that was the weight of the day. */
export function withBody(w: Workout, trend: Point[], of: Of): Workout {
  let kg: number | null | undefined, changed = false
  const exercises = w.exercises.map(e => {
    if (e.bodyKg != null) return e
    const share = bodyShare(e.exerciseId, of(e.exerciseId)); if (!share) return e
    // Help that was not marked as help would be added instead of taken off: better not to count the body at all.
    if (HELPED.test(e.exerciseId) && e.sets.some(s => s.done && !s.assisted)) return e
    kg ??= bodyOn(trend, w.date); if (!kg) return e
    changed = true; return { ...e, bodyKg: Math.round(kg * share * 10) / 10 }
  })
  return changed ? { ...w, exercises } : w
}
