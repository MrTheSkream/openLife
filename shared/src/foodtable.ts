// A table of foods somebody else made, or typed in a spreadsheet: one line per food, values per 100 g.
import { plain, type CatalogRow } from './foods.ts'
import { csvRows, hash, num } from './import.ts'
import { energyFromMacros } from './nutrition.ts'
import { NUTRIENTS, type Food, type Nutrient, type Nutrients } from './schema.ts'

export const TABLE_LIMIT = 20000
export const TABLE_FIELDS = ['name', 'nameEn', 'brand', 'barcode', 'portion', ...NUTRIENTS] as const
export type TableField = typeof TABLE_FIELDS[number]
export type TableMap = Partial<Record<TableField, string>>
export type Table = { columns: string[], rows: string[][], sample: Record<string, string> }
/** One line, once read. `name` and `en` are kept apart: each person sees theirs. */
export type TableFood = { name: string, en?: string, brand?: string, barcode?: string, portion?: number, per100: Nutrients }

/** The first line with several filled cells names the columns; a title above it is skipped. */
export function tableOf(text: string): Table | null {
  const all = csvRows(text), at = all.findIndex(r => r.filter(c => c.trim()).length > 1); if (at < 0) return null
  const columns: string[] = []; for (const [i, c] of all[at]!.entries()) { const n = c.trim().replace(/\s+/g, ' ').slice(0, 80); columns.push(!n ? `#${i + 1}` : columns.includes(n) ? `${n} (${i + 1})` : n) }
  const rows = all.slice(at + 1).filter(r => r.some(c => c.trim())); if (!rows.length) return null
  return { columns, rows, sample: Object.fromEntries(columns.map((c, i) => [c, (rows.find(r => r[i]?.trim())?.[i] ?? '').trim()])) }
}
// Read on the plain header. The order counts: "saturated fat" has to be taken before "fat".
const LIKE: [TableField, RegExp, RegExp?][] = [
  ['nameEn', /\b(nom|name|food|aliment|description|libelle)\b.*\b(en|eng|english|anglais)\b|^(english|anglais|en)\b/], ['barcode', /\b(barcode|bar code|code barres?|ean|gtin|upc|codigo de barras)\b/], ['brand', /\b(brands?|marques?|marke|marca|manufacturer|fabricant)\b/],
  ['name', /\b(nom|name|food|foods|aliments?|product|produit|item|description|libelle|designation|lebensmittel|bezeichnung|alimento|nombre|nome|prodotto)\b/, /\b(code|id|group|groupe|grp|type|category|categorie|scientifique|scientific|marque|brand)\b/], ['portion', /\b(portion|serving|portionsgrosse|racion|porzione|porcao)\b/, /\b(kcal|kj|protein\w*|energ\w*|calor\w*|par portion|per serving)\b/],
  ['energy', /\b(kcal|calories|calorie|calorias|calorien|cal)\b/, /\bfrom\b/], ['energy', /\b(energie|energy|energia|energetique|brennwert|kj|kilojoules)\b/], ['protein', /\b(proteines?|proteins?|prot|eiweiss|eiwei|proteinas?|proteine)\b/],
  ['satFat', /\b(satures?|saturated|saturates|sat|ags|gesattigte|saturadas?|saturi)\b/], ['sugar', /\b(sucres?|sugars?|zucker|azucar\w*|zuccheri|acucar\w*)\b/, /\b(added|ajoutes?|alcohols?)\b/], ['fiber', /\b(fibres?|fibers?|ballaststoffe|fibras?)\b/], ['carbs', /\b(glucides?|carbohydrates?|carbs?|kohlenhydrate|carboidrati|carbohidratos|hidratos|carboidratos)\b/],
  ['fat', /\b(lipides?|fats?|matieres? grasses?|mg totales|fett|grasas?|grassi|gorduras?|lipidos)\b/, /\b(mono\w*|poly\w*|trans|acides?|acids?)\b/], ['salt', /\b(sel|salt|salz|sale|sal)\b/], ['salt', /\b(sodium|natrium|sodio)\b/], ['alcohol', /\b(alcool|alcohol|alkohol)\b/], ['caffeineMg', /\b(cafeine|caffeine|koffein|caffeina|cafeina)\b/],
  ['omega3', /\bomega 3\b|\bn 3\b/], ['calciumMg', /\b(calcium|calcio|kalzium)\b/], ['ironMg', /\b(fer|iron|eisen|hierro|ferro)\b/], ['magnesiumMg', /\b(magnesium|magnesio)\b/], ['potassiumMg', /\b(potassium|kalium|potasio|potassio)\b/], ['phosphorusMg', /\b(phosphore|phosphorus|phosphor|fosforo)\b/], ['zincMg', /\b(zinc|zink|zinco)\b/], ['copperMg', /\b(cuivre|copper|kupfer|cobre|rame)\b/], ['manganeseMg', /\b(manganese|mangan|manganeso)\b/], ['iodineUg', /\b(iode|iodine|jod|yodo|iodio|iodo)\b/], ['seleniumUg', /\b(selenium|selen|selenio)\b/],
  ...([['vitAUg', 'a', 'retinol'], ['vitCMg', 'c', 'ascorbic'], ['vitDUg', 'd3?', 'cholecalciferol'], ['vitEMg', 'e', 'tocopherol'], ['vitKUg', 'k1?', 'phylloquinone'], ['vitB12Ug', 'b ?12', 'cobalamine?'], ['vitB1Mg', 'b ?1', 'thiamine?'], ['vitB2Mg', 'b ?2', 'riboflavine?'], ['vitB3Mg', 'b ?3', 'niacine?'], ['vitB5Mg', 'b ?5', 'pantothenique|pantothenic'], ['vitB6Mg', 'b ?6', 'pyridoxine'], ['vitB9Ug', 'b ?9', 'folates?|folic|folique']] as const).map(([k, l, n]): [TableField, RegExp] => [k, new RegExp(`\\b(vit|vitamine?|vitamina) ${l}\\b|\\b(${n})\\b${l.length > 2 ? `|^${l}\\b` : ''}`)]),
]
export function guessTable(t: Table): TableMap {
  const g: TableMap = {}, used = new Set<string>(), heads = t.columns.map(c => ({ c, p: plain(c.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2')) }))
  for (const [f, re, not] of LIKE) { if (g[f]) continue; const x = heads.find(h => !used.has(h.c) && re.test(h.p) && !not?.test(h.p)); if (x) { g[f] = x.c; used.add(x.c) } }
  if (!g.name && g.nameEn) { g.name = g.nameEn; delete g.nameEn }
  return g
}
/** A table of foods, rather than a diary: names and energy, and no day. */
export const isFoodTable = (t: Table, g = guessTable(t)) => !!g.name && (!!g.energy || !!(g.protein && g.carbs && g.fat)) && !t.columns.some(c => /^(date|day|jour|time|heure|meal|repas|datum|fecha|data)\b/.test(plain(c)))

const GRAMS: Record<string, number> = { g: 1, mg: 1e-3, 'µg': 1e-6, 'μg': 1e-6, ug: 1e-6, mcg: 1e-6 }
const unitIn = (head: string) => /(?:^|[^\p{L}])(kcal|kj|mg|[µμu]g|mcg|g)(?=$|[^\p{L}])/iu.exec(head)?.[1]?.toLowerCase()
const value = (s: string | undefined) => { const t = (s ?? '').trim().toLowerCase(); if (!t || t === '-' || t === 'n/a' || t === 'nd') return undefined; if (/^trace/.test(t) || t === 'tr') return 0; const n = num(t.replace(/^[<≤~≈]\s*/, '')); return n == null || n < 0 ? undefined : /^[<≤]/.test(t) ? n / 2 : n }
/** From what the heading says to what a record holds: g, mg or µg by nutrient, kcal, and salt rather than sodium. */
function converter(k: Nutrient, head: string, values: () => number[]): (v: number) => number {
  const u = unitIn(head), p = plain(head)
  if (k === 'energy') return u === 'kj' || (u !== 'kcal' && (/\bkj|joule/.test(p) || Math.max(0, ...values()) > 950)) ? v => v / 4.184 : v => v
  const sodium = k === 'salt' && /\b(sodium|natrium|sodio)\b/.test(p) && !/\b(sel|salt|salz|sale|sal)\b/.test(p), to = k.endsWith('Mg') ? 1e-3 : k.endsWith('Ug') ? 1e-6 : 1, from = u && GRAMS[u] ? GRAMS[u]! : sodium ? 1e-3 : to
  return v => v * from / to * (sodium ? 2.5 : 1)
}
/** Reads every line. One without a name or an energy, or with values no food can have, is left out and counted. */
export function readTable(t: Table, m: TableMap, limit = TABLE_LIMIT): { foods: TableFood[], skipped: number, over: number } {
  const at = (f: TableField) => m[f] ? t.columns.indexOf(m[f]!) : -1, col = Object.fromEntries(TABLE_FIELDS.map(f => [f, at(f)])) as Record<TableField, number>, cell = (r: string[], f: TableField) => col[f] < 0 ? undefined : r[col[f]]?.trim()
  const uses = NUTRIENTS.filter(k => col[k] >= 0).map(k => ({ k, i: col[k], f: converter(k, t.columns[col[k]]!, () => t.rows.slice(0, 2000).map(r => value(r[col[k]]) ?? 0)) }))
  const foods: TableFood[] = [], seen = new Set<string>(); let skipped = 0, over = 0
  for (const r of t.rows) {
    const name = (cell(r, 'name') || cell(r, 'nameEn') || '').replace(/\s+/g, ' ').slice(0, 200), per100: Nutrients = {}
    for (const { k, i, f } of uses) { const v = value(r[i]); if (v != null) per100[k] = k === 'energy' ? Math.round(f(v) * 10) / 10 : Math.round(f(v) * 1000) / 1000 }
    if (per100.energy == null && per100.protein != null && per100.carbs != null && per100.fat != null) per100.energy = energyFromMacros(per100)
    if (!name || per100.energy == null || per100.energy > 950 || [per100.protein, per100.carbs, per100.fat, per100.fiber, per100.sugar, per100.satFat, per100.salt, per100.alcohol].some(v => v != null && v > 101)) { skipped++; continue }
    const en = cell(r, 'nameEn')?.replace(/\s+/g, ' ').slice(0, 200), brand = cell(r, 'brand')?.slice(0, 120), code = cell(r, 'barcode')?.replace(/\s/g, ''), said = cell(r, 'portion') ?? '', g = num(/(\d+(?:[.,]\d+)?)\s*(?:g|ml)\b/i.exec(said)?.[1] ?? said)
    const x: TableFood = { name, per100, ...(en && en !== name ? { en } : {}), ...(brand ? { brand } : {}), ...(code && /^\d{6,14}$/.test(code) ? { barcode: code } : {}), ...(g && g >= 0.1 && g <= 10000 ? { portion: g } : {}) }, key = keyOf(x)
    if (seen.has(key)) { skipped++; continue }
    if (foods.length >= limit) { over++; continue }
    seen.add(key); foods.push(x)
  }
  return { foods, skipped, over }
}
/** The same food keeps its id when the table comes back later with better values. */
export const keyOf = (x: Pick<TableFood, 'name' | 'brand' | 'barcode'>) => hash(`${plain(x.name)}|${plain(x.brand ?? '')}|${x.barcode ?? ''}`)
export const foodOf = (x: TableFood, lang: 'fr' | 'en', more: Partial<Food> = {}): Food => ({ name: lang === 'en' && x.en ? x.en : x.name, ...(x.brand ? { brand: x.brand } : {}), ...(x.barcode ? { barcode: x.barcode } : {}), per100: x.per100, portions: x.portion ? [{ name: lang === 'en' ? '1 serving' : '1 portion', g: x.portion }] : [], ...more })
/** Same shape as the built-in table, so that the same search ranks it. The brand counts as a word of the name. */
export const rowOf = (x: TableFood, code: string): CatalogRow => [code, x.brand ? `${x.name}, ${x.brand}` : x.name, x.en ? x.brand ? `${x.en}, ${x.brand}` : x.en : '', '', x.per100]
