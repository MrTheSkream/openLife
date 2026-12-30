import { ArrowDownWideNarrow } from 'lucide-react'
import { useState } from 'react'
import { FOOD_SORTS, sortFoods, sortValue, type FoodSort } from '@openlife/shared/foodsort.ts'
import { scale } from '@openlife/shared/nutrition.ts'
import type { Nutrients } from '@openlife/shared/schema.ts'
import { L, fmt } from '../../lib/i18n.ts'
import { U } from '../../lib/units.ts'

const KEY = 'ol.foodSort'
const saved = (): FoodSort => { try { const v = localStorage.getItem(KEY) as FoodSort; return FOOD_SORTS.includes(v) ? v : 'match' } catch { return 'match' } }
export function useFoodSort() { const [by, set] = useState(saved); return [by, (v: FoodSort) => { set(v); try { localStorage.setItem(KEY, v) } catch { /* private window */ } }] as const }
/** `first` names the usual order of the list it stands above. */
export function SortBy({ by, onBy, first }: { by: FoodSort, onBy: (v: FoodSort) => void, first: string }) {
  const name: Record<FoodSort, string> = { match: first, ratio: L(`Protéines pour ${U.kcal.s(100)}`, `Protein per ${U.kcal.s(100)}`), protein: L('Plus de protéines', 'Most protein'), kcal: L('Moins de calories', 'Fewest calories'), fiber: L('Plus de fibres', 'Most fibre') }
  return <div className="sort"><ArrowDownWideNarrow size={19} /><select className="in" value={by} aria-label={L('Trier les aliments', 'Sort foods')} onChange={e => onBy(e.target.value as FoodSort)}>{FOOD_SORTS.map(k => <option key={k} value={k}>{name[k]}</option>)}</select></div>
}
/** The value the list is sorted on, at the end of the line. */
export function SortTag({ n, by }: { n: Nutrients | null, by: FoodSort }) {
  if (by === 'match') return null
  const v = n && sortValue(n, by)
  return <span className="sortval tn">{v == null ? <span className="small soft">{L('non indiqué', 'not stated')}</span> : <><b>{by === 'kcal' ? U.kcal.s(v) : `${fmt(v, 1)} g`}</b><small className="soft">{by === 'ratio' ? `/ ${U.kcal.s(100)}` : '/ 100 g'}</small></>}</span>
}
export const sortHits = <T extends { per100: Nutrients }>(l: T[], by: FoodSort) => sortFoods(l, by, f => f.per100)
/** What was eaten, brought back to 100 g. Without a weight only the ratio is known. */
export const per100Of = (e: { nutrients: Nutrients, grams?: number | undefined }, by: FoodSort): Nutrients | null => e.grams ? scale(e.nutrients, 100 / e.grams) : by === 'ratio' ? e.nutrients : null
