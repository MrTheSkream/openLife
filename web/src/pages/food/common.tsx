import { addDays, weekdayOf } from '@openlife/shared/dates.ts'
import { energyFromMacros, scale, sum } from '@openlife/shared/nutrition.ts'
import { newId, type DiaryEntry, type Nutrient, type Nutrients, type Recipe } from '@openlife/shared/schema.ts'
import { planFromEntry } from '@openlife/shared/weekplan.ts'
import { useProfile } from '../../lib/derive.ts'
import { L, fmt } from '../../lib/i18n.ts'
import { U } from '../../lib/units.ts'
import type { Edit } from '../../lib/store.ts'
import { Field, Num } from '../../ui/kit.tsx'
import { UNum } from '../../ui/units.tsx'

export const useEnergy = () => { useProfile(); return { u: U.kcal.u(), e: (k: number | undefined) => U.kcal.n(k) } }
/** Where food goes: a day of the diary, or a weekday of the weekly plan. */
export type Target = { date: string, slot: string, plan?: number | undefined }
export type Entry = Omit<DiaryEntry, 'date' | 'slot'>
export const stamp = (t: Target, today: string): Partial<DiaryEntry> => t.date === today ? { time: new Date().toISOString() } : t.date > today ? { planned: true } : {}
/** One way in for everything that is added, so a photo, a recipe or a search all end up written alike. */
export function logEdits(t: Target, today: string, list: Entry[]): Edit[] {
  const group = list.length > 1 ? newId() : undefined
  return list.map(({ planned: _, time: __, group: own, importId: ___, ...e }) => t.plan != null
    ? { kind: 'mealPlan', id: newId(), data: planFromEntry({ ...e, date: t.date, slot: t.slot }, t.plan) }
    : { kind: 'diary', id: newId(), data: { ...e, date: t.date, slot: t.slot, ...(own ?? group ? { group: own ?? group } : {}), ...stamp(t, today) } })
}
export const nextOn = (today: string, day: number) => addDays(today, (day - weekdayOf(today) + 7) % 7)
/** Meal the clock suggests. */
export function guessSlot(slots: { id: string }[], h = new Date().getHours()) { const want = h < 10 ? 'breakfast' : h < 15 ? 'lunch' : h < 18 ? 'snacks' : 'dinner'; return slots.find(s => s.id === want)?.id ?? slots[Math.min(slots.length - 1, h < 16 ? 0 : 1)]!.id }
export const perServing = (r: Recipe): Nutrients => scale(sum(r.ingredients.map(i => i.nutrients)).total, 1 / r.servings)
/** A dish is one line, a ready-made meal is one line per food. */
export function recipeEntries(id: string, r: Recipe, servings = 1): Entry[] {
  return r.type === 'meal'
    ? r.ingredients.map(i => ({ name: i.name, nutrients: scale(i.nutrients, servings), ...(i.grams != null ? { grams: i.grams * servings } : {}), ...(i.foodId ? { foodId: i.foodId } : {}) }))
    : [{ name: r.name, recipeId: id, nutrients: scale(perServing(r), servings), qty: servings, ...(r.cookedG ? { grams: Math.round(r.cookedG / r.servings * servings) } : {}) }]
}
export const nutrientLabel = (k: Nutrient) => (({ energy: `${L('Énergie', 'Energy')} (${U.kcal.u()})`, protein: L('Protéines (g)', 'Protein (g)'), carbs: L('Glucides (g)', 'Carbs (g)'), fat: L('Lipides (g)', 'Fat (g)'), fiber: L('Fibres (g)', 'Fibre (g)'), sugar: L('Sucres (g)', 'Sugars (g)'), satFat: L('Saturés (g)', 'Saturates (g)'), salt: L('Sel (g)', 'Salt (g)'), alcohol: L('Alcool (g)', 'Alcohol (g)'), caffeineMg: L('Caféine (mg)', 'Caffeine (mg)'), calciumMg: 'Calcium (mg)', ironMg: L('Fer (mg)', 'Iron (mg)'), magnesiumMg: L('Magnésium (mg)', 'Magnesium (mg)'), potassiumMg: 'Potassium (mg)', vitCMg: L('Vitamine C (mg)', 'Vitamin C (mg)'), vitDUg: L('Vitamine D (µg)', 'Vitamin D (µg)'), vitB12Ug: L('Vitamine B12 (µg)', 'Vitamin B12 (µg)') }) as Partial<Record<Nutrient, string>>)[k] ?? k
export const nutrientName = (k: Nutrient) => ({ energy: L('Énergie', 'Energy'), protein: L('Protéines', 'Protein'), carbs: L('Glucides', 'Carbs'), fat: L('Lipides', 'Fat'), fiber: L('Fibres', 'Fibre'), sugar: L('Sucres', 'Sugars'), satFat: L('Graisses saturées', 'Saturated fat'), salt: L('Sel', 'Salt'), alcohol: L('Alcool', 'Alcohol'), calciumMg: 'Calcium', ironMg: L('Fer', 'Iron'), magnesiumMg: L('Magnésium', 'Magnesium'), potassiumMg: 'Potassium', phosphorusMg: L('Phosphore', 'Phosphorus'), zincMg: 'Zinc', copperMg: L('Cuivre', 'Copper'), manganeseMg: L('Manganèse', 'Manganese'), iodineUg: L('Iode', 'Iodine'), seleniumUg: L('Sélénium', 'Selenium'), vitAUg: 'Vitamine A', vitCMg: 'Vitamine C', vitDUg: 'Vitamine D', vitEMg: 'Vitamine E', vitKUg: 'Vitamine K', vitB1Mg: 'Vitamine B1', vitB2Mg: 'Vitamine B2', vitB3Mg: 'Vitamine B3', vitB5Mg: 'Vitamine B5', vitB6Mg: 'Vitamine B6', vitB9Ug: L('Vitamine B9 (folates)', 'Vitamine B9 (folate)'), vitB12Ug: 'Vitamine B12', omega3: L('Oméga-3', 'Omega-3'), caffeineMg: L('Caféine', 'Caffeine') } as Record<Nutrient, string>)[k].replace('Vitamine', L('Vitamine', 'Vitamin'))
export const unitOf = (k: Nutrient) => k === 'energy' ? U.kcal.u() : k.endsWith('Mg') ? 'mg' : k.endsWith('Ug') ? 'µg' : 'g'
export const MAIN = ['energy', 'protein', 'carbs', 'fat'] as const, LABELLED = [...MAIN, 'fiber', 'sugar', 'satFat', 'salt'] as const, MORE = ['alcohol', 'caffeineMg', 'calciumMg', 'ironMg', 'magnesiumMg', 'potassiumMg', 'vitCMg', 'vitDUg', 'vitB12Ug'] as const
/** `filled` marks values that are only approximate; `onN` also says which one the person just typed. */
export function MacroInputs({ n, onN, all, keys, filled }: { n: Nutrients, onN: (n: Nutrients, typed: Nutrient) => void, all?: boolean, keys?: readonly Nutrient[], filled?: Nutrient[] | undefined }) {
  return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.7rem' }}>{(keys ?? (all ? LABELLED : MAIN)).map(k => <Field key={k} label={<>{nutrientLabel(k)}{filled?.includes(k) && ' ≈'}</>}><UNum q={k === 'energy' ? 'kcal' : 'g'} value={n[k]} placeholder={k === 'energy' && energyFromMacros(n) ? U.kcal.n(energyFromMacros(n)) : ''} onValue={v => { const m = { ...n }; if (v == null) delete m[k]; else m[k] = v; onN(m, k) }} /></Field>)}</div>
}
export const macroLine = (n: Nutrients) => `${U.kcal.s(n.energy ?? 0)} · ${L('P', 'P')} ${fmt(n.protein ?? 0)} · ${L('G', 'C')} ${fmt(n.carbs ?? 0)} · ${L('L', 'F')} ${fmt(n.fat ?? 0)}`
export const COUNTRIES: [string, string][] = [['france', 'FR'], ['belgium', 'BE'], ['switzerland', 'CH'], ['luxembourg', 'LU'], ['canada', 'CA'], ['united-kingdom', 'GB'], ['ireland', 'IE'], ['united-states', 'US'], ['germany', 'DE'], ['spain', 'ES'], ['italy', 'IT'], ['portugal', 'PT'], ['netherlands', 'NL'], ['austria', 'AT'], ['poland', 'PL'], ['morocco', 'MA'], ['algeria', 'DZ'], ['tunisia', 'TN'], ['reunion', 'RE'], ['australia', 'AU']]
