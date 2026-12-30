import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { fromOff, searchCatalog, toFood, type CatalogRow } from '@openlife/shared/foods.ts'
import { gramsOf, parseMeal } from '@openlife/shared/mealtext.ts'
const rows = JSON.parse(readFileSync('shared/data/ciqual.json', 'utf8')) as CatalogRow[]
const first = (q: string) => searchCatalog(rows, q, 3).map(r => r[1])

test('everyday words find the everyday food first', () => {
  const want: [string, RegExp][] = [['oeuf', /^oeuf/i], ['oeufs durs', /^oeuf.*dur/i], ['saumon', /^saumon/i], ['banane', /^banane, chair/i], ['courgette', /^courgette/i], ['colin', /^(colin|lieu)/i], ['poulet', /^poulet/i], ['patate douce', /^patate douce/i], ['steak haché', /b(oe|œ)uf|steak/i], ['riz', /^riz/i], ['pomme de terre', /^pomme de terre/i], ['pomme', /^pomme(?! de terre)/i], ['concombre', /^concombre/i], ['huile d’olive', /^huile d.olive/i], ['mayonnaise allégée', /mayonnaise.*all/i], ['thon', /^thon/i], ['pain de mie', /^pain de mie/i], ['chèvre', /ch[eè]vre/i], ['carotte', /^carotte/i]]
  const bad = want.filter(([q, re]) => !re.test(first(q)[0] ?? '')).map(([q]) => [q, first(q)])
  expect(bad).toEqual([])
})
test('nonsense finds nothing', () => { expect(first('xqzvb')).toEqual([]); expect(first('  ')).toEqual([]) })
test('portions and drinks', () => {
  expect(toFood(searchCatalog(rows, 'oeuf cru', 1)[0]!).portions[0]).toEqual({ name: '1 œuf', g: 55 })
  expect(toFood(searchCatalog(rows, 'jus orange', 1)[0]!).liquid).toBe(true)
})
test('a described meal is cut into foods', () => {
  expect(parseMeal('2 oeufs, 200g de skyr et une banane').map(({ query, grams, count }) => ({ query, grams, count }))).toEqual([{ query: 'oeufs', grams: undefined, count: 2 }, { query: 'skyr', grams: 200, count: undefined }, { query: 'banane', grams: undefined, count: 1 }])
  expect(parseMeal('1,5 kg de pommes')[0]!.grams).toBe(1500)
})
test('Open Food Facts: units, missing values, impossible energy', () => {
  const f = fromOff({ code: '1', product_name: 'Skyr', brands: 'Marque, Autre', nutriments: { 'energy-kcal_100g': 60, proteins_100g: 10, calcium_100g: 0.12 }, serving_quantity: '140', nutriscore_grade: 'a' })!
  expect(f.per100).toEqual({ energy: 60, protein: 10, calciumMg: 120 }); expect(f.brand).toBe('Marque'); expect(f.portions[0]!.g).toBe(140)
  expect(fromOff({ product_name: 'x', nutriments: {} })).toBeNull(); expect(fromOff({ product_name: 'x', nutriments: { 'energy-kcal_100g': 5000 } })).toBeNull()
})
test('a bare word means the food on the plate', () => {
  const want: [string, RegExp][] = [['oeufs', /^Oeuf dur/], ['pommes de terre', /bouillie/], ['steak haché', /cuit/], ['pâtes', /cuites/], ['skyr', /^Skyr/], ['mayo allégée', /allégée/], ['courgettes', /cuite/], ['protéine', /whey/], ['sweet potato', /^Patate douce, cuite/]]
  expect(want.filter(([q, re]) => !re.test(first(q)[0] ?? '')).map(([q]) => [q, first(q)])).toEqual([])
  expect(toFood(searchCatalog(rows, 'oeufs', 1)[0]!).portions[0]!.g).toBe(55)
})
const said = (s: string, lang?: 'fr' | 'en') => parseMeal(s, lang).map(p => [p.query, p.grams ?? p.count, p.measure ?? p.size].filter(x => x != null).join('|'))
test('numbers said in words, in French', () => {
  expect(said('J’ai mangé deux œufs cent cinquante grammes de riz et une demi courgette', 'fr')).toEqual(['œufs|2', 'riz|150', 'courgette|0.5'])
  expect(said('quatre-vingt-dix grammes de pâtes, soixante-dix-sept grammes de thon, mille deux cents grammes de pommes, vingt et une crevettes')).toEqual(['pâtes|90', 'thon|77', 'pommes|1200', 'crevettes|21'])
  expect(said('un verre et demi de lait, un kilo et demi de moules, trois quarts de pomme, un virgule cinq litre d’eau, une demi-douzaine d’huîtres, une pizza et demie')).toEqual(['lait|1.5|glass', 'moules|1500', 'pomme|0.75', 'eau|1500', 'huîtres|6', 'pizza|1.5'])
  expect(said('une cuillère à soupe d’huile, 2 c. à café de miel, une tasse de thé vert', 'fr')).toEqual(['huile|1|tbsp', 'miel|2|tsp', 'thé vert|1|cup'])
})
test('numbers said in words, in English', () => {
  expect(said('I had a cup and a half of rice with a hundred and fifty grams of chicken', 'en')).toEqual(['rice|1.5|cup', 'chicken|150'])
  expect(said('two and a half cups of oats, half an avocado, a pound of beef, a small apple and two large eggs', 'en')).toEqual(['oats|2.5|cup', 'avocado|0.5', 'beef|453.6', 'apple|1|small', 'eggs|2|large'])
})
test('a number inside a name stays there', () => {
  expect(said('lait 1/2 écrémé 250 ml, pizza 4 fromages, fromage blanc 0% 100 g, un quatre-quarts, deux mille-feuilles, beurre demi-sel, pain a l’ail, un petit-suisse, omega 3', 'fr')).toEqual(['lait 1/2 écrémé|250', 'pizza 4 fromages', 'fromage blanc 0%|100', 'quatre-quarts|1', 'mille-feuilles|2', 'beurre demi-sel', 'pain a l’ail', 'petit-suisse|1', 'omega 3'])
  expect(said('un steak de 150 g, 2 yaourts de 125 g, trois œufs (165 g), riz 150 g poulet 200 g')).toEqual(['steak|150', 'yaourts|250', 'œufs|165', 'riz|150', 'poulet|200'])
  expect(said('trois, un peu de beurre')).toEqual(['beurre'])
})
test('amounts become grams with the portions of the food', () => {
  const g = (s: string, food: string) => gramsOf(parseMeal(s)[0]!, toFood(searchCatalog(rows, food, 1)[0]!))
  expect(g('un avocat', 'avocat')).toBe(150); expect(g('avocat', 'avocat')).toBe(75); expect(g('une demi courgette', 'courgette')).toBe(110); expect(g('deux cuillères à soupe d’huile d’olive', 'huile olive')).toBe(24); expect(g('une tasse de lait', 'lait')).toBe(240); expect(g('dix amandes', 'amande')).toBe(12); expect(g('deux petites pommes de terre', 'pomme de terre')).toBe(160)
})
