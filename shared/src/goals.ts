// What a person aims for on one exercise: a load for so many reps, a number of reps, or a time held.
import type { ExercisePref, Workout } from './schema.ts'
import { counts, loadOf, oneRm, sessionsOf, type Formula } from './training.ts'

export type Goal = NonNullable<ExercisePref['goal']>
export type GoalState = { goal: Goal, /** best so far, in the unit of the goal */ best: number | null, /** what the estimated max says is possible today, for a load */ likely: number | null, share: number, reached: string | null }
/** Load the estimated max gives for some reps, the formula read backwards. */
const loadAt = (max: number, reps: number, f: Formula) => { let lo = 0, hi = max; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if ((oneRm(mid, reps, f) ?? Infinity) > max) hi = mid; else lo = mid } return Math.round(lo * 2) / 2 }
export function goalState(goal: Goal, exerciseId: string, workouts: Workout[], f: Formula = 'epley'): GoalState {
  const reps = goal.reps ?? 1, want = goal.kg ?? (goal.sec ? goal.sec : reps); let best: number | null = null, max = 0, reached: string | null = null
  for (const h of sessionsOf(exerciseId, workouts)) for (const s of h.sets) {
    if (!counts(s) || s.assisted) continue
    const kg = loadOf(s), v = goal.kg != null ? (s.reps ?? 0) >= reps ? kg : 0 : goal.sec ? s.sec ?? 0 : s.reps ?? 0
    if (goal.kg != null) max = Math.max(max, oneRm(kg, s.reps ?? 0, f) ?? 0)
    if (v > (best ?? 0)) best = v
    if (v >= want && !reached) reached = h.date
  }
  const likely = goal.kg != null && max && reps <= 15 ? loadAt(max, reps, f) : null
  return { goal, best, likely, share: want > 0 ? Math.min(1, Math.round((best ?? 0) / want * 100) / 100) : 0, reached }
}
export const validGoal = (g: Goal | undefined): g is Goal => !!g && (g.kg != null || g.reps != null || g.sec != null)
