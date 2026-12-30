import type { Food, Nutrients } from './schema.ts'

/** [code, French name, English name, Ciqual group, nutrients per 100 g, portions of the table itself: French, English, grams] */
export type CatalogRow = [string, string, string, string, Nutrients, [string, string, number][]?]
export const plain = (s: string) => s.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9%]+/g, ' ').trim()
const STOP = new Set('de du des d l la le les un une a au aux et en avec of the and with in g ml grammes'.split(' '))
const stem = (w: string) => w.length > 3 ? w.replace(/[xs]$/, '') : w
/** "Thé" is a drink, "the" is nothing: the accent decides. */
export const words = (s: string) => plain(s.replace(/(^|[^\p{L}])thés?(?!\p{L})/giu, '$1thee')).split(' ').filter(w => w && !STOP.has(w)).map(stem)

/** What people say, and how the table names it. */
const SYNONYMS: Record<string, string> = {
  bleuet: 'myrtille', yogourt: 'yaourt', arachide: 'cacahuete', beigne: 'donut', pouding: 'pudding', hambourgeois: 'hamburger', 'mais souffle': 'popcorn', croustille: 'chips', // Quebec
  colin: 'lieu', steak: 'steak boeuf', 'steak hache': 'boeuf steak hache', 'viande hachee': 'boeuf steak hache', patate: 'pomme terre', patates: 'pomme terre', 'patate douce': 'patate douce', frites: 'frite pomme terre',
  jambon: 'jambon cuit', yaourt: 'yaourt', soda: 'boisson gazeuse', coca: 'cola', 'coca zero': 'cola edulcorant', chevre: 'fromage chevre', 'pain mie': 'pain mie', semoule: 'couscou graine', mais: 'mai doux', 'huile olive': 'huile olive', beurre: 'beurre doux', cafe: 'cafe',
}
/** What a bare word means on a plate: cooked when it is eaten cooked. Codes of the Ciqual table. */
const EVERYDAY: Record<string, string[]> = Object.fromEntries(Object.entries({
  'oeuf|egg': '22010 22000', 'oeuf dur|boiled egg|hard boiled egg': '22010', 'pomme terre|potato|patate': '4003 4026', 'pate|pasta|spaghetti|coquillette': '9811 9871', 'riz|rice|riz blanc': '9104 9125 9103', 'poulet|chicken|blanc poulet|filet poulet|chicken breast': '36018 36006',
  'steak|steak hache|viande hachee|boeuf hache|ground beef|minced beef': '6251 6255 6259', 'saumon|salmon': '25996 26230', 'colin|lieu|pollock': '26192 26015', 'cabillaud|cod|poisson blanc': '25997', 'thon|tuna|thon boite|thon naturel': '26039', 'carotte|carrot|carotte crue|carotte rapee': '20009 20305', 'lentille|lentil': '20360',
  'yaourt|yogurt|yaourt nature': '19593 19594', 'fromage blanc': '19644 19646', 'pain|bread|baguette': '7001', 'patate douce|sweet potato': '4102', 'brocoli|broccoli': '20351', 'haricot vert|green bean': '20030', 'jambon|ham|jambon blanc': '28900', 'dinde|turkey|escalope dinde': '36306', 'cafe|coffee|cafe noir': '18004', 'thé|tea': '18020', 'creme fraiche': '19410 19430',
  'salade|salade verte|lettuce': '25604', 'champignon|mushroom': '20102 20010', 'chou fleur|cauliflower': '20017', 'epinard|spinach': '20336', 'semoule|couscou|couscous': '9683', 'quinoa': '9341', 'poi chiche|chickpea': '20507', 'chevre|fromage chevre|goat cheese': '12812 12805', 'beurre|butter': '16400', 'mayonnaise|mayo': '11054', 'mayonnaise allegee|mayo allegee|mayo light|light mayonnaise': '11079',
  'crevette|shrimp|prawn': '10007', 'frite|french fry|fries': '4030', 'avoine|flocon avoine|oat|oatmeal': '32140', 'amande|almond': '15000', 'soupe|soup|soupe legume': '25903', 'vermicelle|vermicelle riz|rice noodle': '9901', 'courgette|zucchini': '20021 20020', 'oignon|onion': '20035 20034', 'concombre|cucumber': '20019', 'pomme|apple': '13039', 'skyr': 'ol-skyr', 'whey|proteine|proteine poudre|protein powder': 'ol-whey', 'caseine|casein': 'ol-casein',
}).flatMap(([k, v]) => k.split('|').map(w => [words(w).join(' '), v.split(' ')])))
const PLAIN_FORM = /\b(cru|crue|cuit|cuite|nature|aliment moyen|entier|bouilli|bouillie|egoutte|demi ecreme|raw|cooked|boiled|plain)\b/
const ODD = /\b(bebe|nourrisson|poudre|deshydrat\w*|lyophilise\w*|dietetique|preemballe\w*|surgele\w*|infant|baby|powder\w*|dried|prepacked|sans gluten|label rouge|bio)\b/

/** A list of names made ready to be searched: numbers of words instead of texts, so that 14,000 foods answer while someone types. */
type Side = { ids: Uint16Array, at: Uint32Array, head: Uint8Array, form: Uint8Array }
type Index = { vocab: string[], sides: [Side, Side], size: number }
const head = (s: string) => words(s.split(/[,(]/)[0]!).length
const vocabOf = () => ({ list: [] as string[], of: new Map<string, number>(), raw: new Map<string, { text: string, ids: number[] }>() })
/** Yields now and then, so a page can prepare the big table without holding up the person typing. */
function* indexing(rows: readonly (readonly unknown[])[]): Generator<void, Index> {
  const v = vocabOf(), n = rows.length, side = (): Side & { all: number[] } => ({ ids: new Uint16Array(), all: [], at: new Uint32Array(n + 1), head: new Uint8Array(n), form: new Uint8Array(n) }), sides = [side(), side()] as const
  const read = (t: string) => { let r = v.raw.get(t); if (!r) v.raw.set(t, r = { text: plain(t), ids: words(t).map(w => { let i = v.of.get(w); if (i == null) { i = v.list.push(w) - 1; v.of.set(w, i) } return i }) }); return r }
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 2; k++) {
      const s = sides[k]!, name = rows[i]![k + 1] as string ?? '', cut = name.search(/[,(]/), parts = name.split(/[^\p{L}\p{M}\p{N}%]+/u).filter(Boolean).map(read), text = parts.map(p => p.text).join(' ')
      for (const p of parts) s.all.push(...p.ids)
      s.at[i + 1] = s.all.length; s.head[i] = cut < 0 ? s.at[i + 1]! - s.at[i]! : head(name); s.form[i] = +PLAIN_FORM.test(text) + 2 * +ODD.test(text)
    }
    if (i % 400 === 399) yield
  }
  for (const s of sides) { s.ids = Uint16Array.from(s.all); s.all = [] }
  return { vocab: v.list, sides: sides as unknown as [Side, Side], size: n }
}
const cache = new WeakMap<object, Index>()
const indexOf = (rows: readonly (readonly unknown[])[]) => { let i = cache.get(rows); if (!i) { const g = indexing(rows); let r = g.next(); while (!r.done) r = g.next(); cache.set(rows, i = r.value) } return i }
/** The same, in small slices. `pause` gives the hand back to the page. */
export async function prepareSearch(rows: readonly (readonly unknown[])[], pause: () => Promise<unknown>) { if (cache.has(rows)) return; const g = indexing(rows); let r = g.next(); while (!r.done) { await pause(); r = g.next() } cache.set(rows, r.value) }

/** Best score of each row for one way of saying it, kept in `out` when higher. */
function rate(x: Index, k: 0 | 1, q: string[], mul: number, out: Float64Array) {
  const { ids, at, head, form } = x.sides[k], V = x.vocab, m = q.map(w => { const r = new Float32Array(V.length); for (let i = 0; i < V.length; i++) { const v = V[i]!; r[i] = v === w ? 10 : v.startsWith(w) ? 5 : w.length > 3 && v.includes(w) ? 1.5 : 0 } return r })
  for (let r = 0; r < x.size; r++) {
    const a = at[r]!, n = at[r + 1]! - a; let s = 0, all = true
    for (const mk of m) { let best = 0; for (let i = 0; i < n; i++) { const v = mk[ids[a + i]!]!; if (v) { const w = v * (i === 0 ? 1.7 : i < 3 ? 1.25 : 1); if (w > best) best = w } } if (!best) { all = false; break } s += best }
    if (!all) continue
    if (head[r] === q.length && m.every((mk, i) => mk[ids[a + i]!] === 10)) s += 6
    else if (q.length > 1 && n >= q.length && m.every((mk, i) => mk[ids[a + i]!]! >= (i === q.length - 1 ? 5 : 10))) s += 4
    // "Salmon" is a food, "quiche with salmon" only contains it.
    s = (s - n * 0.55 + (form[r]! & 1 ? 1.6 : 0) - (form[r]! & 2 ? 2.5 : 0)) * mul
    if (s > out[r]!) out[r] = s
  }
}
function scores(rows: readonly (readonly unknown[])[], base: string[], syn: string[] | null, lang: 'fr' | 'en') {
  const x = indexOf(rows), out = new Float64Array(x.size)
  for (const q of syn ? [base, syn] : [base]) { rate(x, 0, q, lang === 'fr' ? 1 : 0.9, out); rate(x, 1, q, lang === 'en' ? 1 : 0.9, out) }
  return out
}
/** Everyday foods come first; `more` is the table of the other countries, whose rows are only read when they are found. */
export function searchCatalog(rows: CatalogRow[], query: string, limit = 25, lang: 'fr' | 'en' = 'fr', more?: MoreTable | null): CatalogRow[] {
  if (lang === 'fr') query = query.replace(/(^|\s)thes?(?=\s|$)/gi, '$1thé')
  const base = words(query)
  if (!base.length) return []
  const said = SYNONYMS[plain(query)] ?? SYNONYMS[base.join(' ')], syn = said ? words(said) : null, found: { i: number, s: number, far: boolean }[] = []
  scores(rows, base, syn, lang).forEach((s, i) => { if (s > 0) found.push({ i, s, far: false }) })
  if (more) {
    // As soon as an everyday food starts with these words it stays first: "bread" is the bread of the table people know.
    const top = found.reduce<typeof found[number] | undefined>((a, f) => !a || f.s > a.s ? f : a, undefined), x = indexOf(rows), starts = top && x.sides.some(d => [base[0]!, syn?.[0]].some(w => w && x.vocab[d.ids[d.at[top.i]!]!]?.startsWith(w))), cap = starts ? top.s - 0.01 : Infinity
    scores(more.foods, base, syn, lang).forEach((s, i) => { if (s > 0 && (s = s * FAR - 1) > 0) found.push({ i, s: Math.min(s, cap), far: true }) })
  }
  const usual = (EVERYDAY[base.join(' ')] ?? []).map(c => rows.find(r => r[0] === c)).filter(r => r != null)
  return [...new Set([...usual, ...found.sort((a, b) => b.s - a.s).slice(0, limit + usual.length).map(f => f.far ? moreRow(more!, f.i) : rows[f.i]!)])].slice(0, limit)
}
/** An everyday food wins over the same words in another table, a closer name elsewhere still wins over a vague one. */
const FAR = 0.85

/** Foods of Canada, Switzerland, the United Kingdom and the United States (shared/data/foods-more.json, made by scripts/foods/build.py).
 *  Values follow the order of `nutrients`, null when the table does not say; portions are pairs: number of a name in `portions`, grams. */
export type MoreTable = { nutrients: (keyof Nutrients)[], portions: [string, string][], foods: [string, string, string, string, (number | null)[], number[]?][] }
export function moreRow(t: MoreTable, i: number): CatalogRow {
  const [id, fr, en, g, v, p = []] = t.foods[i]!, n: Nutrients = {}
  v.forEach((x, k) => { if (x != null) n[t.nutrients[k]!] = x })
  return [id, fr, en, g, n, p.flatMap((x, k) => k % 2 ? [] : [[...t.portions[x]!, p[k + 1]!] as [string, string, number]])]
}
const FROM = /^(cnf|usda|swiss|uk)-/
export const isMore = (id: string) => FROM.test(id)
/** The id kept in the diary. Those of Ciqual have not changed since the first version. */
export const foodIdOf = (r: CatalogRow) => isMore(r[0]) ? r[0] : `ciqual-${r[0]}`
export function rowById(id: string, rows: CatalogRow[], more?: MoreTable | null): CatalogRow | undefined {
  if (!isMore(id)) return rows.find(r => `ciqual-${r[0]}` === id)
  const i = more ? more.foods.findIndex(f => f[0] === id) : -1
  return i < 0 ? undefined : moreRow(more!, i)
}
/** Where a food of a table comes from, in the words each licence asks for. */
export const CREDITS: Record<string, { fr: string, en: string }> = {
  ciqual: { fr: 'Ciqual 2025, Anses, CC BY 4.0', en: 'Ciqual 2025, Anses, CC BY 4.0' },
  cnf: { fr: 'Fichier canadien sur les éléments nutritifs 2026, Santé Canada. Contient de l’information visée par la Licence du gouvernement ouvert – Canada', en: 'Canadian Nutrient File 2026, Health Canada. Contains information licensed under the Open Government Licence – Canada' },
  swiss: { fr: 'Base de données suisse des valeurs nutritives 7.1, OSAV', en: 'Swiss Food Composition Database 7.1, FSVO' },
  uk: { fr: 'CoFID 2021, Office for Health Improvement and Disparities. Contient des informations du secteur public sous Open Government Licence v3.0', en: 'CoFID 2021, Office for Health Improvement and Disparities. Contains public sector information licensed under the Open Government Licence v3.0' },
  usda: { fr: 'FoodData Central, ministère de l’Agriculture des États-Unis, domaine public (CC0)', en: 'FoodData Central, U.S. Department of Agriculture, public domain (CC0)' },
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
  return { name: lang === 'en' && r[2] ? r[2] : r[1], per100: r[4], portions: r[5]?.length ? r[5].map(([fr, en, g]) => ({ name: lang === 'en' ? en : fr, g })) : PORTIONS.find(([re]) => re.test(n))?.[1] ?? [], source: FROM.exec(r[0])?.[1] ?? 'ciqual', sourceId: r[0], ...(DRINKS.test(r[3]) ? { liquid: true } : {}) }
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
