import { NUTRIENTS, type Food, type Nutrient, type Nutrients } from './schema.ts'
import { scale } from './nutrition.ts'

/** Values of a label printed for one serving, brought back to 100 g. */
export const per100From = (serving: Nutrients, grams: number): Nutrients => grams > 0 ? scale(serving, 100 / grams) : {}
export const gapsOf = (n: Nutrients) => NUTRIENTS.filter(k => n[k] == null)
/** Completes only what is missing, from a similar food. The filled values are listed so they always show as approximate. */
export function fillGaps(f: Food, from: Nutrients, only?: Nutrient[]): Food {
  const add = gapsOf(f.per100).filter(k => from[k] != null && (!only || only.includes(k)))
  return { ...f, per100: { ...f.per100, ...Object.fromEntries(add.map(k => [k, from[k]!])) }, filled: [...new Set([...(f.filled ?? []), ...add])] }
}
/** A copy that belongs to the person: the original product stays as it was published. */
export function copyFood(f: Food & { id?: string }): Food { const { id: _, sourceId: __, favorite: ___, ...r } = f; return { ...r, source: 'own' } }
