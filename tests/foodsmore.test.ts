import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { CREDITS, foodIdOf, isMore, moreRow, prepareSearch, rowById, searchCatalog, toFood, type CatalogRow, type MoreTable } from '@openlife/shared/foods.ts'
import { parseMeal } from '@openlife/shared/mealtext.ts'
import { NUTRIENTS, food } from '@openlife/shared/schema.ts'
const read = (f: string) => JSON.parse(readFileSync(`shared/data/${f}.json`, 'utf8'))
const rows = read('ciqual') as CatalogRow[], more = read('foods-more') as MoreTable, all = more.foods.map((_, i) => moreRow(more, i))
const find = (q: string, n = 5, lang: 'fr' | 'en' = 'fr') => searchCatalog(rows, q, n, lang, more), ids = (l: CatalogRow[]) => l.map(foodIdOf)

test('more than 13,600 foods, each with its own id, both names and a source', () => {
  expect(rows.length + all.length).toBeGreaterThan(13600)
  const seen = new Set([...rows, ...all].map(foodIdOf)); expect(seen.size).toBe(rows.length + all.length)
  expect(all.filter(r => !/^(cnf-\d+|usda-\d+|swiss-\d+|uk-\d\d-\d+)$/.test(r[0]) || !r[1].trim() || !r[2].trim() || !/^\d{4}$/.test(r[3]))).toEqual([])
  expect(new Set(all.map(r => r[1])).size).toBe(all.length)
  for (const r of all) expect(CREDITS[toFood(r).source!]).toBeDefined()
})
test('values hold together, and what is missing stays missing', () => {
  expect(more.nutrients.every(k => NUTRIENTS.includes(k))).toBe(true)
  const bad = all.filter(r => { const n = r[4], sum = n.protein! + n.carbs! + n.fat! + (n.fiber ?? 0) + (n.alcohol ?? 0); return !(n.energy! >= 0 && n.energy! <= 905 && sum <= 103.5) || Object.values(n).some(v => !(v! >= 0)) || (n.salt ?? 0) > 101 })
  expect(bad.map(r => r[1])).toEqual([])
  expect(all.some(r => r[4].fiber == null)).toBe(true); expect(all.some(r => 'fiber' in r[4] && r[4].fiber === undefined)).toBe(false)
  for (let i = 0; i < all.length; i += 97) expect(food.safeParse(toFood(all[i]!)).success).toBe(true)
})
test('definitions are those of the everyday table: carbohydrates without fibre, salt from sodium', () => {
  const n = rowById('cnf-3392', rows, more)![4] // dry lentils: 63.35 g in total, 10.7 g of fibre, 6 mg of sodium
  expect(n.carbs).toBeCloseTo(52.7, 1); expect(n.fiber).toBe(10.7); expect(n.salt).toBeCloseTo(0.015, 3)
})
test('ordinary words still give the everyday food first', () => {
  const words = 'riz;oeuf;oeufs;poulet;skyr;pain;pâtes;pomme;banane;yaourt;lait;fromage blanc;jambon;steak haché;saumon;thon;pomme de terre;patate douce;brocoli;carotte;courgette;haricots verts;lentilles;pois chiches;quinoa;semoule;avoine;amandes;chocolat;beurre;huile d’olive;salade;tomate;concombre;avocat;fraise;orange;poire;raisin;kiwi;melon;ananas;mangue;crevettes;cabillaud;dinde;porc;boeuf;agneau;canard;emmental;camembert;mozzarella;comté;parmesan;crème fraîche;mayonnaise;moutarde;ketchup;miel;confiture;sucre;farine;croissant;brioche;baguette;biscotte;pizza;quiche;soupe;frites;purée;ratatouille;couscous;café;thé;vin;bière;eau;whey;compote;noix;noisette;cacahuète;épinards;chou-fleur;champignon;oignon;ail;poivron;aubergine;betterave;radis;endive;petits pois;maïs;tofu;houmous;sardine;maquereau;chips'.split(';')
  expect(words.filter(q => isMore(find(q, 1)[0]?.[0] ?? 'cnf-0'))).toEqual([])
  expect('egg;chicken;rice;bread;potato;apple;banana;salmon;yogurt;milk;cheese;tuna;butter;oats;pasta;broccoli'.split(';').filter(q => isMore(find(q, 1, 'en')[0]?.[0] ?? 'cnf-0'))).toEqual([])
  // The first one is the very same as without the other tables.
  for (const q of words) expect([q, ids(find(q, 1))]).toEqual([q, ids(searchCatalog(rows, q, 1))])
})
test('a described meal picks the same foods as before', () => {
  const meal = parseMeal('2 oeufs, 150 g de poulet, 200 g de riz, une courgette, 1 banane, 30 g de comté, 20 g de beurre et un café')
  expect(meal.map(p => ids(find(p.query, 1))[0])).toEqual(meal.map(p => ids(searchCatalog(rows, p.query, 1))[0])); expect(meal).toHaveLength(8)
})
test('dishes of elsewhere are found, in both languages, whatever the accents and the order', () => {
  const want: [string, RegExp][] = [['bibimbap', /bibimbap/i], ['pad thai poulet', /pad thaï/i], ['poulet tikka masala', /tikka/i], ['burrito boeuf', /burrito/i], ['mojito', /mojito/i], ['poutine', /poutine/i], ['cheeseburger', /cheeseburger/i], ['masala tikka', /tikka/i], ['samoussa agneau', /samoussa/i], ['myrtilles pancake', /pancake/i], ['bleuets', /myrtille/i]]
  expect(want.filter(([q, re]) => !re.test(find(q)[0]?.[1] ?? '')).map(([q]) => [q, find(q).map(r => r[1])])).toEqual([])
  expect(find('shepherd’s pie', 5, 'en').some(r => /shepherd/i.test(r[2]))).toBe(true)
})
test('portions of the table itself, in the language asked', () => {
  const r = rowById('cnf-1704', rows, more)! // banana
  expect(toFood(r).portions[0]).toEqual({ name: '1 pièce moyenne', g: 118 }); expect(toFood(r, 'en').portions[0]!.name).toBe('1 medium')
  expect(toFood(r).sourceId).toBe('cnf-1704'); expect(all.filter(x => x[5]!.length).length).toBeGreaterThan(5000)
  expect(rowById('ciqual-22010', rows, more)![1]).toBe('Oeuf dur'); expect(rowById('cnf-0', rows, more)).toBeUndefined(); expect(rowById('cnf-1704', rows)).toBeUndefined()
})
test('drinks are poured, powders are weighed', () => {
  expect(toFood(find('mojito', 1)[0]!).liquid).toBe(true); expect(toFood(rowById('usda-2710410', rows, more)!).liquid).toBe(true)
  expect(all.filter(r => toFood(r).liquid && /en poudre$|, sèche$/.test(r[1])).map(r => r[1])).toEqual([])
})
test('made ready in slices, it gives the same answers', async () => {
  const other = read('foods-more') as MoreTable; let pauses = 0
  await prepareSearch(other.foods, async () => { pauses++ }); expect(pauses).toBeGreaterThan(20)
  for (const q of ['riz', 'poulet curry', 'gâteau au chocolat']) expect(ids(searchCatalog(rows, q, 10, 'fr', other))).toEqual(ids(find(q, 10)))
})
test('the server searches the whole table and finds a food by its id', async () => {
  const { searchLocal, catalogFood, isCatalogId } = await import('../server/src/foods.ts')
  const hit = searchLocal('bibimbap', 3)[0]!; expect(hit.id).toMatch(/^usda-/); expect(catalogFood(hit.id)!.per100.energy).toBe(hit.per100.energy)
  expect(catalogFood('ciqual-22000')!.name).toBe('Oeuf cru'); expect(catalogFood('uk-0')).toBeUndefined(); expect(isCatalogId('off-123')).toBe(false)
  expect(searchLocal('poulet', 1)[0]!.id).toBe('ciqual-36018')
})
