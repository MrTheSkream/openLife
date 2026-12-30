// Bodyweight skills, from the first step to the hardest. A rung is reached when one unassisted set meets its goal.
import type { DoneSet, Workout } from './schema.ts'

/** [exercise, goal]: seconds for exercises counted in time, repetitions (on each side) for the others. */
export type Rung = [id: string, goal: number]
export const LADDERS = {
  push: [['push-up-wall', 15], ['push-up-incline', 15], ['push-up-knees', 12], ['push-up', 15], ['push-up-diamond', 12], ['push-up-decline', 12], ['push-up-archer', 6], ['push-up-one-arm-incline', 6], ['push-up-one-arm', 3]],
  pull: [['dead-hang', 30], ['scapular-pull-up', 8], ['inverted-row', 10], ['pull-up-negative', 5], ['pull-up', 5], ['pull-up-chest-to-bar', 6], ['pull-up-l-sit', 5], ['pull-up-archer', 4], ['pull-up-one-arm-negative', 3], ['pull-up-one-arm', 1]],
  dip: [['dip-bench', 12], ['dip-support-hold', 30], ['dip-neg', 5], ['dip', 8], ['ring-support-hold', 20], ['dip-ring', 6], ['dip-korean', 5]],
  squat: [['bodyweight-squat', 20], ['split-squat', 12], ['bulgarian-split-squat-bw', 10], ['pistol-squat-box', 8], ['pistol-squat-assisted', 8], ['pistol-squat', 5], ['shrimp-squat', 5], ['dragon-squat', 3]],
  core: [['plank', 60], ['hollow-hold-tuck', 30], ['hollow-hold', 30], ['knee-raise-hanging', 10], ['l-sit-tuck', 15], ['leg-raise-hanging', 8], ['l-sit', 15], ['toes-to-bar', 8], ['dragon-flag-neg', 5], ['dragon-flag', 5]],
  handstand: [['handstand-pike-hold', 30], ['crow-pose', 15], ['wall-walk', 5], ['handstand-hold-chest', 30], ['handstand-shoulder-tap', 10], ['handstand-push-up-negative', 5], ['handstand-free', 10], ['handstand-push-up', 5], ['handstand-push-up-free', 1]],
} satisfies Record<string, Rung[]>
export type LadderId = keyof typeof LADDERS
export const ladderIds = Object.keys(LADDERS) as LadderId[]
export type RungState = { id: string, goal: number, best: number, /** 'passed': not logged, but a harder rung is reached */ state: 'reached' | 'passed' | 'next' | 'later' }

const amount = (s: DoneSet) => s.sec != null && s.reps == null ? s.sec : Math.min(s.reps ?? 0, s.repsRight ?? s.reps ?? 0)
export function ladderState(ladder: LadderId, workouts: Workout[]): { rungs: RungState[], reached: number } {
  const best = new Map<string, number>()
  for (const w of workouts) for (const e of w.exercises) for (const s of e.sets) if (s.done && !s.assisted && s.type !== 'warmup') best.set(e.exerciseId, Math.max(best.get(e.exerciseId) ?? 0, amount(s)))
  const rungs = LADDERS[ladder] as Rung[], top = rungs.findLastIndex(([id, goal]) => (best.get(id) ?? 0) >= goal)
  return { reached: top + 1, rungs: rungs.map(([id, goal], i) => ({ id, goal, best: best.get(id) ?? 0, state: (best.get(id) ?? 0) >= goal ? 'reached' : i < top ? 'passed' : i === top + 1 ? 'next' : 'later' })) }
}
export const ladderOf = (id: string): LadderId | undefined => ladderIds.find(k => (LADDERS[k] as Rung[]).some(r => r[0] === id))
