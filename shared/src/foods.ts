import type { Food, Nutrients } from './schema.ts'

/** [code, French name, English name, Ciqual group, nutrients per 100 g] */
export type CatalogRow = [string, string, string, string, Nutrients]
export const plain = (s: string) => s.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9%]+/g, ' ').trim()
const STOP = new Set('de du des d l la le les un une a au aux et en avec of the and with in g ml grammes'.split(' '))
const stem = (w: string) => w.length > 3 ? w.replace(/[xs]$/, '') : w
export const words = (s: string) => plain(s).split(' ').filter(w => w && !STOP.has(w)).map(stem)

/** What people say, and how the table names it. */
const SYNONYMS: Record<string, string> = {
  colin: 'lieu', steak: 'steak boeuf', 'steak hache': 'boeuf steak hache', 'viande hachee': 'boeuf steak hache', patate: 'pomme terre', patates: 'pomme terre', 'patate douce': 'patate douce', frites: 'frite pomme terre',
  jambon: 'jambon cuit', yaourt: 'yaourt', soda: 'boisson gazeuse', coca: 'cola', 'coca zero': 'cola edulcorant', chevre: 'fromage chevre', 'pain mie': 'pain mie', semoule: 'couscou graine', mais: 'mai doux', 'huile olive': 'huile olive', beurre: 'beurre doux', cafe: 'cafe',
}
/** What a bare word means on a plate: cooked when it is eaten cooked. Codes of the Ciqual table. */
const EVERYDAY: Record<string, string[]> = Object.fromEntries(Object.entries({
  'oeuf|egg': '22010 22000', 'oeuf dur|boiled egg|hard boiled egg': '22010', 'pomme terre|potato|patate': '4003 4026', 'pate|pasta|spaghetti|coquillette': '9811 9871', 'riz|rice|riz blanc': '9104 9125 9103', 'poulet|chicken|blanc poulet|filet poulet|chicken breast': '36018 36006',
  'steak|steak hache|viande hachee|boeuf hache|ground beef|minced beef': '6251 6255 6259', 'saumon|salmon': '25996 26230', 'colin|lieu|pollock': '26192 26015', 'cabillaud|cod|poisson blanc': '25997', 'thon|tuna|thon boite|thon naturel': '26039', 'carotte|carrot|carotte crue|carotte rapee': '20009 20305', 'lentille|lentil': '20360',
  'yaourt|yogurt|yaourt nature': '19593 19594', 'fromage blanc': '19644 19646', 'pain|bread|baguette': '7001', 'patate douce|sweet potato': '4102', 'brocoli|broccoli': '20351', 'haricot vert|green bean': '20030', 'jambon|ham|jambon blanc': '28900', 'dinde|turkey|escalope dinde': '36306', 'cafe|coffee|cafe noir': '18004',
  'salade|salade verte|lettuce': '25604', 'champignon|mushroom': '20102 20010', 'chou fleur|cauliflower': '20017', 'epinard|spinach': '20336', 'semoule|couscou|couscous': '9683', 'quinoa': '9341', 'poi chiche|chickpea': '20507', 'chevre|fromage chevre|goat cheese': '12812 12805', 'beurre|butter': '16400', 'mayonnaise|mayo': '11054', 'mayonnaise allegee|mayo allegee|mayo light|light mayonnaise': '11079',
  'crevette|shrimp|prawn': '10007', 'frite|french fry|fries': '4030', 'avoine|flocon avoine|oat|oatmeal': '32140', 'amande|almond': '15000', 'soupe|soup|soupe legume': '25903', 'vermicelle|vermicelle riz|rice noodle': '9901', 'courgette|zucchini': '20021 20020', 'oignon|onion': '20035 20034', 'concombre|cucumber': '20019', 'pomme|apple': '13039', 'skyr': 'ol-skyr', 'whey|proteine|proteine poudre|protein powder': 'ol-whey', 'caseine|casein': 'ol-casein',
}).flatMap(([k, v]) => k.split('|').map(w => [words(w).join(' '), v.split(' ')])))
const PLAIN_FORM = /\b(cru|crue|cuit|cuite|nature|aliment moyen|entier|bouilli|bouillie|egoutte|demi ecreme|raw|cooked|boiled|plain)\b/
const ODD = /\b(bebe|nourrisson|poudre|deshydrat\w*|lyophilise\w*|dietetique|preemballe\w*|surgele\w*|infant|baby|powder\w*|dried|prepacked|sans gluten|label rouge|bio)\b/

type Indexed = { row: CatalogRow, fr: string, en: string, hf: string, he: string, wf: string[], we: string[] }
const head = (s: string) => words(s.split(/[,(]/)[0]!).join(' ')
const cache = new WeakMap<CatalogRow[], Indexed[]>()
function index(rows: CatalogRow[]) {
  let i = cache.get(rows)
  if (!i) cache.set(rows, i = rows.map(row => ({ row, fr: plain(row[1]), en: plain(row[2] ?? ''), hf: head(row[1]), he: head(row[2] ?? ''), wf: words(row[1]), we: words(row[2] ?? '') })))
  return i
}
function score(q: string[], name: string, h: string, w: string[]): number {
  let s = 0
  for (let k = 0; k < q.length; k++) {
    let best = 0
    for (let i = 0; i < w.length; i++) {
      const m = w[i] === q[k] ? 10 : w[i]!.startsWith(q[k]!) ? 5 : q[k]!.length > 3 && w[i]!.includes(q[k]!) ? 1.5 : 0
      if (m) best = Math.max(best, m * (i === 0 ? 1.7 : i < 3 ? 1.25 : 1))
    }
    if (!best) return 0
    s += best
  }
  const said = q.join(' ')
  if (h === said) s += 6
  else if (q.length > 1 && w.join(' ').startsWith(said)) s += 4
  // "Salmon" is a food, "quiche with salmon" only contains it.
  return s - w.length * 0.55 + (PLAIN_FORM.test(name) ? 1.6 : 0) - (ODD.test(name) ? 2.5 : 0)
}
export function searchCatalog(rows: CatalogRow[], query: string, limit = 25, lang: 'fr' | 'en' = 'fr'): CatalogRow[] {
  const base = words(query)
  if (!base.length) return []
  const syn = SYNONYMS[plain(query)] ?? SYNONYMS[base.join(' ')], variants = syn ? [base, words(syn)] : [base]
  const found: { row: CatalogRow, s: number }[] = []
  for (const x of index(rows)) {
    let s = 0
    for (const q of variants) s = Math.max(s, score(q, x.fr, x.hf, x.wf) * (lang === 'fr' ? 1 : 0.9), score(q, x.en, x.he, x.we) * (lang === 'en' ? 1 : 0.9))
    if (s > 0) found.push({ row: x.row, s })
  }
  const usual = (EVERYDAY[base.join(' ')] ?? []).map(c => rows.find(r => r[0] === c)).filter(r => r != null)
  return [...new Set([...usual, ...found.sort((a, b) => b.s - a.s).map(f => f.row)])].slice(0, limit)
}

/** Usual weights, matched on the start of the French name. */
const PORTIONS: [RegExp, { name: string, g: number }[]][] = [
  [/^oeuf\b.*blanc/, [{ name: '1 blanc', g: 33 }]], [/^oeuf\b.*jaune/, [{ name: '1 jaune', g: 18 }]], [/^oeuf\b/, [{ name: '1 œuf', g: 55 }]],
  [/^banane/, [{ name: '1 banane', g: 120 }]], [/^pomme de terre|^patate douce/, [{ name: '1 petite', g: 80 }, { name: '1 moyenne', g: 150 }]], [/^pomme\b/, [{ name: '1 pomme', g: 160 }]],
  [/^(orange|poire|peche|nectarine)\b/, [{ name: '1 fruit', g: 150 }]], [/^(clementine|mandarine|kiwi|prune)\b/, [{ name: '1 fruit', g: 70 }]], [/^raisin\b.*(frais|cru)/, [{ name: '1 grappe', g: 125 }]],
  [/^(carotte)\b/, [{ name: '1 carotte', g: 100 }]], [/^tomate\b.*cru/, [{ name: '1 tomate', g: 120 }]], [/^concombre/, [{ name: '½ concombre', g: 175 }]], [/^courgette/, [{ name: '1 courgette', g: 220 }]], [/^oignon/, [{ name: '1 oignon', g: 90 }]], [/^avocat/, [{ name: '½ avocat', g: 75 }]],
  [/^pain de mie|^pain\b/, [{ name: '1 tranche', g: 35 }]], [/^baguette/, [{ name: '¼ de baguette', g: 62 }]], [/^(biscotte)/, [{ name: '1 biscotte', g: 9 }]], [/^croissant/, [{ name: '1 croissant', g: 55 }]],
  [/^(proteine|caseine)/, [{ name: '1 dose', g: 30 }]], [/^skyr/, [{ name: '1 portion', g: 150 }]], [/^(yaourt|fromage blanc|petit suisse)/, [{ name: '1 pot', g: 125 }]], [/^(huile|beurre|margarine)/, [{ name: '1 c. à café', g: 5 }, { name: '1 c. à soupe', g: 12 }]], [/^(mayonnaise|moutarde|ketchup|sauce|vinaigrette|miel|confiture)/, [{ name: '1 c. à café', g: 6 }, { name: '1 c. à soupe', g: 16 }]],
  [/^(lait|jus|cola|boisson|eau|biere|the|cafe|soupe|potage|veloute)\b/, [{ name: '1 verre', g: 200 }, { name: '1 bol', g: 300 }]], [/^vin\b/, [{ name: '1 verre', g: 125 }]],
  [/^(riz|pates|quinoa|semoule|boulgour).*cuit/, [{ name: '1 assiette', g: 200 }]], [/^(riz|pates|quinoa|semoule|boulgour).*cru/, [{ name: '1 portion', g: 70 }]],
  [/^(poulet|dinde|boeuf|veau|agneau|canard|saumon|cabillaud|lieu|colin|merlu|thon|truite)/, [{ name: '1 portion', g: 130 }]], [/^jambon/, [{ name: '1 tranche', g: 45 }]], [/^(camembert|comte|emmental|chevre|fromage)/, [{ name: '1 part', g: 30 }]], [/^(amande|noix|noisette|cacahuete|pistache)/, [{ name: '1 poignée', g: 30 }]], [/^chocolat/, [{ name: '1 carré', g: 8 }]],
]
/** Ciqual groups that are poured rather than weighed. */
const DRINKS = /^06/
export function toFood(r: CatalogRow, lang: 'fr' | 'en' = 'fr'): Food {
  const n = plain(r[1])
  return { name: lang === 'en' && r[2] ? r[2] : r[1], per100: r[4], portions: PORTIONS.find(([re]) => re.test(n))?.[1] ?? [], source: 'ciqual', sourceId: r[0], ...(DRINKS.test(r[3]) ? { liquid: true } : {}) }
}

const UNITS: Record<string, number> = { g: 1, gr: 1, gramme: 1, ml: 1, kg: 1000, l: 1000, cl: 10 }
const NUMBERS: Record<string, number> = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, demi: 0.5, demie: 0.5, half: 0.5, a: 1, one: 1, two: 2, three: 3, four: 4 }
export type Phrase = { text: string, query: string, grams?: number, count?: number }
/** "2 oeufs, 200g de skyr et une banane" becomes three things to look up. No AI involved. */
export function parseMeal(text: string): Phrase[] {
  return text.replace(/(\d),(\d)/g, '$1.$2').split(/[,;\n+]|\bet\b|\bavec\b|\band\b|\bwith\b/i).map(s => s.trim()).filter(Boolean).map(t => {
    let m = t.match(/(\d+(?:\.\d+)?)\s*(kg|g|gr|grammes?|ml|cl|l)\b/i)
    if (m) return { text: t, query: t.replace(m[0], ' ').replace(/^\s*(de |d['’]|of )/i, '').trim(), grams: +m[1]! * (UNITS[m[2]!.toLowerCase().replace(/s$/, '')] ?? 1) }
    m = t.match(/^(\d+(?:\.\d+)?|un|une|deux|trois|quatre|cinq|six|demie?|half|a|one|two|three|four)\s+(.*)$/i)
    if (m) return { text: t, count: NUMBERS[m[1]!.toLowerCase()] ?? +m[1]!, query: m[2]!.replace(/^(tranches?|parts?|portions?|verres?|bols?|slices?|cups?|glass(es)?)\s+(de |d['’]|of )?/i, '') }
    return { text: t, query: t }
  }).filter(p => p.query)
}

/** Open Food Facts product to our own food. Keeps what the label states, invents nothing. */
export function fromOff(p: any): Food | null {
  const n = p?.nutriments, name = p?.product_name_fr || p?.product_name || p?.product_name_en
  if (!n || !name) return null
  const g = (k: string, mul = 1) => { const v = Number(n[`${k}_100g`]); return Number.isFinite(v) && v >= 0 && n[`${k}_100g`] !== '' ? Math.round(v * mul * 1000) / 1000 : undefined }
  const kcal = g('energy-kcal') ?? (g('energy') != null ? Math.round(g('energy')! / 4.184) : undefined)
  if (kcal == null || kcal > 950) return null
  const raw: Record<string, number | undefined> = { energy: kcal, protein: g('proteins'), carbs: g('carbohydrates'), fat: g('fat'), fiber: g('fiber'), sugar: g('sugars'), satFat: g('saturated-fat'), salt: g('salt'),
    calciumMg: g('calcium', 1e3), ironMg: g('iron', 1e3), magnesiumMg: g('magnesium', 1e3), potassiumMg: g('potassium', 1e3), zincMg: g('zinc', 1e3), vitCMg: g('vitamin-c', 1e3), vitDUg: g('vitamin-d', 1e6), vitB12Ug: g('vitamin-b12', 1e6) }
  const per100 = Object.fromEntries(Object.entries(raw).filter(([, v]) => v != null)) as Nutrients
  const portion = Number(p.serving_quantity), pack = Number(p.product_quantity), brand = String(Array.isArray(p.brands) ? p.brands[0] ?? '' : p.brands ?? '').split(',')[0]!.replace(/^[a-z]{2}:/, '').trim()
  const grade = String(p.nutriscore_grade ?? '')
  return {
    name: String(name).trim().slice(0, 200), ...(brand ? { brand: brand.slice(0, 120) } : {}), barcode: String(p.code ?? '').slice(0, 32), per100,
    portions: [...(portion > 0 && portion < 2000 ? [{ name: '1 portion', g: portion }] : []), ...(pack > 0 && pack <= 2000 ? [{ name: '1 paquet', g: pack }] : [])],
    source: 'off', sourceId: String(p.code ?? '').slice(0, 80), ...(/^[a-e]$/.test(grade) ? { nutriScore: grade } : {}),
    ...(p.nova_group >= 1 && p.nova_group <= 4 ? { nova: Number(p.nova_group) } : {}),
    ...(Array.isArray(p.allergens_tags) && p.allergens_tags.length ? { allergens: p.allergens_tags.map((a: string) => a.replace(/^..:/, '')).slice(0, 40) } : {}),
    ...(p.product_quantity_unit === 'ml' ? { liquid: true } : {}),
  }
}
