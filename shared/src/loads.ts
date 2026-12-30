import type { Exercise, Gym } from './schema.ts'
import { nearestLoad } from './progress.ts'
import { gymDefaults, unitsOf } from './units.ts'

type Unit = 'kg' | 'lb'
export type Gear = { equipment: Exercise['equipment'], gym?: Gym | undefined, /** gap between two loads of the stack */ stackKg?: number | undefined, /** unit of this exercise */ unit: Unit, /** unit the person's own gear is written in */ mine: Unit }
/** Bar and plates for an exercise. Plates in kilos are no help on a bar marked in pounds: the usual ones of that unit are used then. */
export function barOf(o: Gear): { barKg: number, plates: Gym['plates'] } | null {
  const usual = gymDefaults(unitsOf({ units: 'metric', energyUnit: 'kcal', weightUnit: o.unit })), here = o.unit === o.mine ? o.gym : undefined, k = (['ezBar', 'trapBar', 'smith', 'barbell'] as const).find(x => o.equipment.includes(x))
  return k ? { barKg: (here ?? usual)[`${k === 'barbell' ? 'bar' : k}Kg`], plates: here?.plates.length ? here.plates : usual.plates } : null
}
/** The nearest load that exists for this exercise: its stack, the dumbbells or the plates of the gym. Undefined when nothing tells. */
export function existing(kg: number, o: Gear): number | undefined {
  if (o.stackKg) return Math.round(Math.max(1, Math.round(kg / o.stackKg)) * o.stackKg * 1e4) / 1e4
  if (o.equipment.includes('dumbbell')) return o.unit === o.mine && o.gym?.dumbbells.length ? nearestLoad(kg, o.gym, 'dumbbell') : undefined
  const b = barOf(o); return b && kg >= b.barKg ? nearestLoad(kg, { name: '', ezBarKg: 0, trapBarKg: 0, smithKg: 0, dumbbells: [], ...b }) : undefined
}
/** A rack of dumbbells: from, to, and the gap between two. */
export const rack = (from: number, to: number, gap: number): number[] => from > 0 && to >= from && gap > 0 ? Array.from({ length: Math.min(100, Math.floor((to - from) / gap + 1e-6) + 1) }, (_, i) => Math.round((from + i * gap) * 1e4) / 1e4) : []
