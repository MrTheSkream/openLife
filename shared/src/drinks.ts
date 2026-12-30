import type { DiaryEntry, Nutrients } from './schema.ts'
import { energyFromMacros } from './nutrition.ts'

/** Usual values for one serving, entered by us. Caffeine: EFSA, Scientific opinion on the safety of caffeine, 2015. */
export type Drink = { id: string, fr: string, en: string, ml: number, kcal: number, sugar?: number, carbs?: number, protein?: number, fat?: number, abv?: number, caffeineMg?: number }
export const DRINKS: Drink[] = [
  { id: 'espresso', fr: 'Expresso', en: 'Espresso', ml: 60, kcal: 2, caffeineMg: 80 },
  { id: 'coffee', fr: 'Café filtre', en: 'Filter coffee', ml: 200, kcal: 3, caffeineMg: 90 },
  { id: 'cappuccino', fr: 'Cappuccino', en: 'Cappuccino', ml: 180, kcal: 80, protein: 4.5, carbs: 6.5, sugar: 6.5, fat: 4, caffeineMg: 80 },
  { id: 'decaf', fr: 'Café décaféiné', en: 'Decaf coffee', ml: 200, kcal: 3, caffeineMg: 3 },
  { id: 'tea', fr: 'Thé noir', en: 'Black tea', ml: 220, kcal: 2, caffeineMg: 50 },
  { id: 'greentea', fr: 'Thé vert', en: 'Green tea', ml: 220, kcal: 2, caffeineMg: 30 },
  { id: 'herbal', fr: 'Tisane', en: 'Herbal tea', ml: 220, kcal: 2 },
  { id: 'cola', fr: 'Cola', en: 'Cola', ml: 330, kcal: 139, carbs: 35, sugar: 35, caffeineMg: 37 },
  { id: 'colazero', fr: 'Cola sans sucres', en: 'Sugar-free cola', ml: 330, kcal: 1, caffeineMg: 37 },
  { id: 'energy', fr: 'Boisson énergisante', en: 'Energy drink', ml: 250, kcal: 115, carbs: 28, sugar: 27.5, caffeineMg: 80 },
  { id: 'juice', fr: 'Jus d’orange', en: 'Orange juice', ml: 200, kcal: 90, protein: 1.4, carbs: 20, sugar: 18 },
  { id: 'beer', fr: 'Bière 5 % (demi)', en: 'Beer 5% (half pint)', ml: 250, kcal: 105, protein: 1, carbs: 8, sugar: 0.3, abv: 5 },
  { id: 'beer33', fr: 'Bière 5 % (bouteille)', en: 'Beer 5% (bottle)', ml: 330, kcal: 139, protein: 1.3, carbs: 10.5, sugar: 0.4, abv: 5 },
  { id: 'beer0', fr: 'Bière sans alcool', en: 'Alcohol-free beer', ml: 330, kcal: 80, protein: 1.3, carbs: 17, sugar: 9 },
  { id: 'wine', fr: 'Vin', en: 'Wine', ml: 125, kcal: 93, carbs: 1.5, sugar: 0.5, abv: 12.5 },
  { id: 'champagne', fr: 'Champagne', en: 'Champagne', ml: 100, kcal: 76, carbs: 1.5, sugar: 1.2, abv: 12 },
  { id: 'cider', fr: 'Cidre brut', en: 'Dry cider', ml: 150, kcal: 59, carbs: 4, sugar: 3.5, abv: 4.5 },
  { id: 'spirit', fr: 'Alcool fort 40 %', en: 'Spirit 40%', ml: 40, kcal: 88, abv: 40 },
  { id: 'cocktail', fr: 'Cocktail sucré', en: 'Sweet cocktail', ml: 200, kcal: 190, carbs: 22, sugar: 21, abv: 9 },
]
/** Grams of pure alcohol: volume, strength, and the weight of ethanol (0.789 g per ml). */
export const alcoholG = (ml: number, abv: number) => Math.round(ml * abv / 100 * 0.789 * 10) / 10
/** French standard glass: 10 g of pure alcohol. */
export const glasses = (g: number) => Math.round(g / 10 * 10) / 10
export function drinkNutrients(d: Omit<Drink, 'id' | 'fr' | 'en' | 'kcal'> & { kcal?: number | undefined }, ml = d.ml): Nutrients {
  const f = ml / d.ml, r = (v: number) => Math.round(v * f * 10) / 10, n: Nutrients = { protein: r(d.protein ?? 0), carbs: r(d.carbs ?? d.sugar ?? 0), fat: r(d.fat ?? 0), sugar: r(d.sugar ?? 0), alcohol: alcoholG(ml, d.abv ?? 0), caffeineMg: Math.round((d.caffeineMg ?? 0) * f) }
  return { energy: d.kcal != null ? Math.round(d.kcal * f) : energyFromMacros(n), ...n }
}
export type DrinkSum = { ml: number, waterMl: number, sugar: number, alcohol: number, caffeineMg: number, kcal: number, count: number }
/** Drinks of a list of entries. Alcoholic ones never count towards water. */
export function drinkSum(list: DiaryEntry[]): DrinkSum {
  const s: DrinkSum = { ml: 0, waterMl: 0, sugar: 0, alcohol: 0, caffeineMg: 0, kcal: 0, count: 0 }
  for (const e of list) {
    if (e.planned) continue
    s.caffeineMg += e.nutrients.caffeineMg ?? 0; s.alcohol += e.nutrients.alcohol ?? 0
    if (e.ml == null) continue
    s.count++; s.ml += e.ml; s.sugar += e.nutrients.sugar ?? 0; s.kcal += e.nutrients.energy ?? 0; if (!e.nutrients.alcohol) s.waterMl += e.ml
  }
  return s
}
/** Caffeine still in the body at an instant, with the average half-life of five hours. */
export const caffeineAt = (list: DiaryEntry[], at: number) => Math.round(list.reduce((a, e) => { const t = e.time ? Date.parse(e.time) : NaN; return e.planned || !e.nutrients.caffeineMg || !(t <= at) ? a : a + e.nutrients.caffeineMg * 0.5 ** ((at - t) / 18000000) }, 0))
