import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { fromOff, parseMeal, searchCatalog, toFood, type CatalogRow } from '@openlife/shared/foods.ts'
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
