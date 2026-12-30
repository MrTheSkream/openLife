import type { Nutrients } from './schema.ts'

export const FOOD_SORTS = ['match', 'ratio', 'protein', 'kcal', 'fiber'] as const
/** match: as found. ratio: protein for 100 kcal. The others for 100 g. */
export type FoodSort = typeof FOOD_SORTS[number]
/** The value a food is sorted on, or null when its label does not say. */
export function sortValue(n: Nutrients, by: FoodSort): number | null {
  if (by === 'match') return null
  if (by === 'ratio') return n.protein != null && n.energy ? n.protein / n.energy * 100 : null
  return n[by === 'kcal' ? 'energy' : by] ?? null
}
/** Foods with the value first, best first; those without it keep their order at the end: unknown is never taken for zero. */
export function sortFoods<T>(list: T[], by: FoodSort, of: (x: T) => Nutrients | null): T[] {
  if (by === 'match') return list
  const l = list.map((x, i) => { const n = of(x); return { x, i, v: n && sortValue(n, by) } }), up = by === 'kcal' ? 1 : -1
  return l.sort((a, b) => a.v == null || b.v == null ? +(a.v == null) - +(b.v == null) || a.i - b.i : (a.v - b.v) * up || a.i - b.i).map(y => y.x)
}
