import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { searchFoods, type CatalogRow } from '@openlife/shared/foods.ts'
import { sortFoods, sortValue } from '@openlife/shared/foodsort.ts'
import { foodOf, guessTable, isFoodTable, keyOf, readTable, tableOf } from '@openlife/shared/foodtable.ts'
import { foodOut, type Sent } from '@openlife/shared/health-out.ts'
import { NUTRIENTS, food, profile, type DiaryEntry, type Nutrient } from '@openlife/shared/schema.ts'
import { references } from '@openlife/shared/nutrition.ts'
import { allergensOf, canFind, everydayCodes, sourcesOf } from '@openlife/shared/sources.ts'
const rows = JSON.parse(readFileSync('shared/data/ciqual.json', 'utf8')) as CatalogRow[]

test('foods are sorted on one value, and an unknown one is last, never zero', () => {
  const l = [{ id: 'a', n: { energy: 200, protein: 10 } }, { id: 'b', n: { energy: 60, protein: 11, fiber: 0 } }, { id: 'c', n: { energy: 100 } }, { id: 'd', n: { protein: 30, fiber: 8 } }, { id: 'e', n: { energy: 0, protein: 0 } }], by = (k: Parameters<typeof sortValue>[1]) => sortFoods(l, k, x => x.n).map(x => x.id).join('')
  expect(by('match')).toBe('abcde'); expect(by('ratio')).toBe('bacde'); expect(by('protein')).toBe('dbaec'); expect(by('kcal')).toBe('ebcad'); expect(by('fiber')).toBe('dbace')
  expect(sortValue({ energy: 60, protein: 12 }, 'ratio')).toBe(20)
})

const find = (k: Nutrient, o: Partial<Parameters<typeof sourcesOf>[1]> = {}) => sourcesOf(k, { rows, diary: [], today: '2026-05-10', target: ({ ...references('male') } as Record<string, number>)[k]!, lang: 'fr', ...o })
test('every everyday food exists, and every nutrient people look for has sources', () => {
  expect(everydayCodes.filter(c => !rows.some(r => r[0] === c))).toEqual([])
  for (const k of NUTRIENTS.filter(k => canFind(k) && references('male')[k])) expect(find(k).common.length, k).toBeGreaterThan(3)
  expect(canFind('salt') || canFind('sugar') || canFind('energy')).toBe(false); expect(references('female').omega3).toBeGreaterThan(1)
})
test('sources count a usual portion, so dried herbs do not win', () => {
  const iron = find('ironMg').common; expect(iron[0]!.name).toBe('Lentilles'); expect(iron[0]!.share).toBeGreaterThan(0.3); expect(iron.map(x => x.name).join()).not.toMatch(/séché|poudre|foie/i)
  expect(iron[0]!.entry.grams).toBe(200); expect(find('ironMg', { lang: 'en' }).common[0]!.name).toBe('Lentils'); expect(find('vitEMg').unknown).toBeGreaterThan(0.5)
})
test('sources respect allergens and choices', () => {
  expect(find('calciumMg', { allergens: ['milk'] }).common.map(x => x.name)).not.toContain('Emmental'); expect(find('calciumMg', { allergens: ['milk'] }).common.map(x => x.name)).toContain('Boisson au soja enrichie en calcium')
  expect(find('omega3', { allergens: ['fish', 'nuts'] }).common.map(x => x.name).join()).not.toMatch(/Maquereau|Saumon|Sardine|Noix(?! de Saint)/); expect(find('vitB12Ug', { avoid: ['meat', 'fish'] }).common.map(x => x.name).join()).not.toMatch(/Steak|Moules|Huîtres|Truite/)
  expect(allergensOf(rows.find(r => r[0] === '10004')!)).toEqual(['molluscs']); expect(allergensOf(rows.find(r => r[0] === '18901')!)).toEqual(['soybeans'])
})
test('what the person already eats comes first, in their own amount', () => {
  const e = (date: string, grams: number): DiaryEntry => ({ date, slot: 'lunch', name: 'Lentilles, cuites', foodId: 'ciqual-20360', grams, nutrients: { ironMg: grams * 0.025, energy: grams } }), diary = [e('2026-05-01', 100), e('2026-05-03', 160), e('2026-05-05', 160), { ...e('2026-05-06', 400), planned: true }, { date: '2026-05-02', slot: 'dinner', name: 'Saumon (Marque)', foodId: 'off-1', grams: 100, nutrients: { ironMg: 5 } }]
  const r = find('ironMg', { diary }); expect(r.mine.map(x => [x.name, x.g, Math.round(x.value * 10) / 10])).toEqual([['Saumon (Marque)', 100, 5], ['Lentilles, cuites', 160, 4]]); expect(r.common.map(x => x.name)).not.toContain('Lentilles'); expect(r.mine[1]!.shop).toBe('Lentilles')
  expect(find('ironMg', { diary, allergens: ['fish'] }).mine).toHaveLength(1); expect(find('ironMg', { diary, allergens: ['eggs'], food: () => ({ allergens: ['eggs'] }) }).mine.map(x => x.key)).toEqual(['ciqual-20360'])
})

test('a table of foods: columns guessed, units converted, odd lines left out', () => {
  const t = tableOf('Ma table;;;\nNom;Name EN;Marque;EAN;Énergie (kJ/100 g);Énergie (kcal/100 g);Protéines (g);Lipides (g);dont AG saturés (g);Glucides (g);Sodium (mg);Vitamine B12 (µg);Magnésium (g);Portion\nPain des bois;Forest bread;Moulin;3017620422003;1000;239;9,1;2;0,4;41;400;< 0,5;0,03;1 tranche (35 g)\n;;;;1;1;;;;;;;;\nHuile folle;;;;;2000;;;;;;;;\nPain des bois;Forest bread;Moulin;3017620422003;1000;239;;;;;;;;')!
  const g = guessTable(t); expect(isFoodTable(t)).toBe(true); expect(g).toMatchObject({ name: 'Nom', nameEn: 'Name EN', energy: 'Énergie (kcal/100 g)', fat: 'Lipides (g)', satFat: 'dont AG saturés (g)', salt: 'Sodium (mg)', barcode: 'EAN' })
  const r = readTable(t, g); expect(r.skipped).toBe(3); expect(r.foods).toEqual([{ name: 'Pain des bois', en: 'Forest bread', brand: 'Moulin', barcode: '3017620422003', portion: 35, per100: { energy: 239, protein: 9.1, fat: 2, satFat: 0.4, carbs: 41, salt: 1, vitB12Ug: 0.25, magnesiumMg: 30 } }])
  expect(food.parse(foodOf(r.foods[0]!, 'en', { source: 'import', from: 'Ma table' }))).toMatchObject({ name: 'Forest bread', from: 'Ma table', portions: [{ name: '1 serving', g: 35 }] })
})
test('tabs, energy in kJ without saying so, energy worked out from the macros', () => {
  const t = tableOf('food_name\tenergy\tprotein\tcarbs\ttotal_fat\nBread\t1000\t8\t48\t1\nOil\t3700\t0\t0\t100')!; expect(readTable(t, guessTable(t)).foods.map(f => f.per100.energy)).toEqual([239, 884.3])
  const u = tableOf('name,protein,carbs,fat\nBread,8,48,1')!; expect(isFoodTable(u)).toBe(true); expect(readTable(u, guessTable(u)).foods[0]!.per100.energy).toBe(233)
  expect(isFoodTable(tableOf('date,name,calories\n2026-01-01,Bread,200')!)).toBe(false); expect(tableOf('hello')).toBeNull(); expect(readTable(u, guessTable(u), 0)).toMatchObject({ foods: [], over: 1 })
})
test('ten thousand foods are read and searched without a wait', () => {
  let s = 'name,brand,kcal,protein\n'; for (let i = 0; i < 10000; i++) s += `"${rows[i % rows.length]![1]} ${i}",Marque${i % 40},${i % 900},5\n`
  const t0 = performance.now(), t = tableOf(s)!, foods = readTable(t, guessTable(t)).foods.map(f => ({ id: keyOf(f), ...f })); expect(foods.length).toBe(10000); searchFoods(foods, 'pomme'); expect(performance.now() - t0).toBeLessThan(8000)
  const t1 = performance.now(), hit = searchFoods(foods, 'pomme de terre marque7'); expect(performance.now() - t1).toBeLessThan(1000); expect(hit[0]!.brand).toMatch(/^Marque7/)
})

const now = new Date(2026, 4, 10, 15, 0), rec = <T,>(kind: 'diary' | 'water', id: string, updatedAt: number, data: T) => ({ kind, id, updatedAt, data }) as any
const eat = (id: string, date: string, v = 1, more: object = {}) => rec('diary', id, v, { date, slot: 'lunch', name: id, nutrients: { energy: 100 }, ...more })
test('meals and water go to Health Connect once, and changes follow', () => {
  const diary = [eat('old', '2026-04-01'), eat('a', '2026-05-09'), eat('plan', '2026-05-10', 1, { planned: true }), eat('future', '2026-05-12'), eat('own', '2026-05-10', 1, { slot: 'x1', time: new Date(2026, 4, 10, 9, 20).toISOString() })], water = [rec('water', 'w', 5, { date: '2026-05-10', ml: 250 })]
  const go = (sent: Sent, d = diary, w = water, o = {}) => foodOut({ diary: d, water: w, sent, since: '2026-05-04', now, ...o }), one = go({})
  expect(one.meals.map(m => [m.id, m.meal, new Date(m.start).getHours()])).toEqual([['a', 'lunch', 12], ['own', 'unknown', 9]]); expect(one.waters).toMatchObject([{ id: 'w', ml: 250, version: 5 }]); expect(Date.parse(one.meals[0]!.end)).toBeGreaterThan(Date.parse(one.meals[0]!.start))
  const two = go(one.sent); expect([two.meals, two.waters, two.gone]).toEqual([[], [], { meals: [], waters: [] }])
  const three = go(one.sent, [eat('a', '2026-05-09', 2, { name: 'b' }), eat('own', '2026-05-11', 3, { planned: true })], []); expect(three.meals).toMatchObject([{ id: 'a', version: 2, name: 'b' }]); expect(three.gone).toEqual({ meals: ['own'], waters: ['w'] }); expect(three.sent).toEqual({ 'm/a': 2 })
  // Records still arriving on this device are not deleted ones; a refused permission keeps its place for later.
  const wait = go(one.sent, [], [], { settled: false }); expect(wait.gone).toEqual({ meals: [], waters: [] }); expect(wait.sent).toEqual(one.sent)
  const dry = go({}, diary, water, { drinks: false }); expect(dry.waters).toEqual([]); expect(dry.sent['w/w']).toBeUndefined()
})
test('a meal never starts in the future, and an old time on a moved entry is dropped', () => {
  const [d, m] = foodOut({ diary: [eat('d', '2026-05-10', 1, { slot: 'dinner' }), eat('m', '2026-05-08', 1, { time: new Date(2026, 4, 1, 9).toISOString() })], water: [], sent: {}, since: '2026-05-04', now }).meals; expect(Date.parse(d!.end)).toBeLessThanOrEqual(now.getTime()); expect(new Date(m!.start).getDate()).toBe(8)
})
test('older records stay valid', () => { expect(profile.parse({}).avoid).toBeUndefined(); expect(food.parse({ name: 'x', per100: {} }).from).toBeUndefined() })
