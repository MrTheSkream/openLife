import type { TargetSet } from './schema.ts'
import { judged, linkLoads } from './training.ts'

// A pyramid is one heavy set, the top, and lighter steps before it, after it, or both. Only the top carries a load of
// its own: the steps say how far below they are, so they move with it and progression has one set to judge.
export type Shape = 'up' | 'down' | 'full'
export type Pyramid = {
  shape: Shape, /** Loads from the lightest to the top, the top included. */ steps: number, topKg?: number,
  /** How much lighter each step is. */ by: { pct: number } | { kg: number },
  /** Reps from the top down: the first is for the top. */ reps: number[],
}
export const STEPS_MAX = 6, LEAST_PCT = 20
/** Reps rise by two for each lighter step, from what the top asks for. */
export const usualReps = (top: number, steps: number) => Array.from({ length: steps }, (_, d) => top + d * 2)
/** Steps that still weigh something: 5 steps of 25 % would end with an empty hand. */
export const mostSteps = (p: Pick<Pyramid, 'by' | 'topKg'>) => Math.max(2, Math.min(STEPS_MAX, 'pct' in p.by ? Math.floor((100 - LEAST_PCT) / p.by.pct + 1e-9) + 1 : p.topKg ? Math.ceil(p.topKg / p.by.kg - 1e-9) : STEPS_MAX))
/** The top that puts the lightest step at this load. */
export const topFrom = (startKg: number, p: Pick<Pyramid, 'by' | 'steps'>) => 'pct' in p.by ? startKg / (1 - p.by.pct * (p.steps - 1) / 100) : startKg + p.by.kg * (p.steps - 1)
/** The order the steps are done in, as distances from the top. */
export const orderOf = (shape: Shape, steps: number) => { const up = Array.from({ length: steps }, (_, i) => steps - 1 - i); return shape === 'up' ? up : shape === 'down' ? up.reverse() : [...up, ...Array.from({ length: steps - 1 }, (_, i) => i + 1)] }
/** The sets, loads included when the top has one. `like` is a set whose extras are kept (tempo of a band, upper reps of the range). */
export function pyramidSets(p: Pyramid, near?: (kg: number) => number, repsMax?: number): TargetSet[] {
  return linkLoads(orderOf(p.shape, p.steps).map((d): TargetSet => {
    const reps = Math.max(1, p.reps[d] ?? p.reps.at(-1) ?? 8)
    if (!d) return { type: 'work', reps, ...(repsMax && repsMax > reps ? { repsMax } : {}), ...(p.topKg ? { kg: p.topKg } : {}) }
    return { type: 'work', ramp: true, reps, ...('pct' in p.by ? { pct: 100 - p.by.pct * d } : { underKg: Math.round(p.by.kg * d * 1e4) / 1e4 }) }
  }), 0.5, near)
}
/** Reads a pyramid back from the sets of a routine, to change it. Null when they are not one, or were rewritten by hand. */
export function pyramidOf(sets: TargetSet[]): Pyramid | null {
  const l = sets.filter(s => s.type !== 'warmup'), top = l.findIndex(judged)
  if (top < 0 || !l.some(s => s.ramp) || l.some((s, i) => i !== top && !s.ramp)) return null
  const before = l.slice(0, top).reverse(), after = l.slice(top + 1), side = before.length ? before : after, first = side[0]!, shape: Shape = !after.length ? 'up' : !before.length ? 'down' : 'full'
  if (shape === 'full' && before.length !== after.length) return null
  const by = first.pct ? { pct: 100 - first.pct } : first.underKg ? { kg: first.underKg } : null
  if (!by || !(('pct' in by ? by.pct! : by.kg!) > 0)) return null
  return { shape, steps: side.length + 1, by, reps: [l[top]!.reps ?? 8, ...side.map(s => s.reps ?? 8)], ...(l[top]!.kg ? { topKg: l[top]!.kg } : {}) }
}
