import { beforeEach, expect, test } from 'vitest'
import { client } from './helpers.ts'
process.env.PUBLIC_URL = 'https://life.test'; process.env.TRUST_PROXY = 'true'; process.env.FOOD_LOOKUP = 'off'
const { openDb } = await import('../server/src/db.ts'), { buildApp } = await import('../server/src/app.ts')
let s: ReturnType<typeof buildApp>, admin = '', friend = ''
const { call, signup, friend: invite, rpc } = client(() => s)
const foods = [{ name: 'Gratin de la cantine', en: 'Canteen bake', per100: { energy: 140, protein: 6 }, portion: 250 }, { name: 'Barre du midi', brand: 'Moulin', barcode: '3017620422003', per100: { energy: 400 } }]
beforeEach(async () => { s = buildApp(openDb(':memory:'), { setupCode: 'S1' }); admin = await signup('ada', 'S1'); friend = await invite(admin, 'bob') })
const add = (token: string, body: object) => call('/api/admin/tables', { token, body })

test('only the administrator adds, lists and removes a table', async () => {
  expect((await add(friend, { name: 'Cantine', foods })).status).toBe(403); expect((await add('', { name: 'Cantine', foods })).status).toBe(401); expect((await call('/api/admin/tables', { token: friend })).status).toBe(403)
  const t = await add(admin, { name: 'Cantine', source: 'CC0', foods }); expect(t).toMatchObject({ status: 200, j: { name: 'Cantine', count: 2, replaced: false, by: 'ada' } })
  expect((await call('/api/foods/tables', { token: friend })).j.tables).toEqual([{ id: t.j.id, name: 'Cantine', source: 'CC0', count: 2 }])
  expect((await call(`/api/admin/tables/${t.j.id}`, { token: friend, method: 'DELETE' })).status).toBe(403); expect((await call('/api/foods/shared?q=gratin', { token: friend })).j.foods).toHaveLength(1)
  expect((await call(`/api/admin/tables/${t.j.id}`, { token: admin, method: 'DELETE' })).status).toBe(200); expect((await call('/api/foods/shared?q=gratin', { token: friend })).j.foods).toEqual([]); expect((await call(`/api/admin/tables/${t.j.id}`, { token: admin, method: 'DELETE' })).status).toBe(404)
  expect((await call('/api/admin/log', { token: admin })).j.log.map((l: any) => l.action)).toEqual(expect.arrayContaining(['foodtable.added', 'foodtable.removed']))
})
test('everybody finds its foods, in their language, by brand and by barcode', async () => {
  await add(admin, { name: 'Cantine', foods }); const [f] = (await call('/api/foods/shared?q=gratin%20cantine', { token: friend })).j.foods; expect(f).toMatchObject({ name: 'Gratin de la cantine', from: 'Cantine', source: 'server', portions: [{ g: 250 }] }); expect(f.id).toMatch(/^srv-/); expect(f.id.length).toBeLessThanOrEqual(80)
  expect((await call('/api/foods/shared?q=canteen&lang=en', { token: friend })).j.foods[0].name).toBe('Canteen bake'); expect((await call('/api/foods/shared?q=moulin', { token: friend })).j.foods[0].name).toBe('Barre du midi'); expect((await call('/api/foods/barcode/3017620422003', { token: friend })).j.food).toMatchObject({ name: 'Barre du midi', from: 'Cantine' })
  expect((await call('/api/foods/shared?q=gratin')).status).toBe(401)
  const token = (await call('/api/tokens', { token: friend, body: { label: 'x', grants: { food: 'read' } } })).j.token; expect((await call('/api/foods/shared?q=gratin', { token })).j.foods).toHaveLength(1); const blind = (await call('/api/tokens', { token: friend, body: { label: 'y', grants: { train: 'read' } } })).j.token; expect((await call('/api/foods/shared?q=gratin', { token: blind })).status).toBe(403)
})
test('the same name replaces, and a food that stayed keeps its id', async () => {
  const t = await add(admin, { name: 'Cantine', foods }), was = (await call('/api/foods/shared?q=gratin', { token: admin })).j.foods[0].id, r = await add(admin, { name: 'cantine', foods: [{ ...foods[0], per100: { energy: 150 } }] }); expect(r.j).toMatchObject({ id: t.j.id, count: 1, replaced: true })
  const now = (await call('/api/foods/shared?q=gratin', { token: admin })).j.foods[0]; expect([now.id, now.per100.energy]).toEqual([was, 150])
})
test('limits: impossible values, too many tables, too many foods', async () => {
  expect((await add(admin, { name: 'X1', foods: [{ name: 'a', per100: { energy: 5000 } }] })).status).toBe(400); expect((await add(admin, { name: 'X1', foods: [{ name: 'a', per100: { protein: 3 } }] })).status).toBe(400); expect((await add(admin, { name: 'X1', foods: [] })).status).toBe(400); expect((await add(admin, { name: 'x', foods })).status).toBe(400)
  const many = (n: number, p: string) => Array.from({ length: n }, (_, i) => ({ name: `${p} ${i}`, per100: { energy: 100 } })); expect((await add(admin, { name: 'Trop', foods: many(20001, 'a') })).status).toBe(400)
  expect((await add(admin, { name: 'A1', foods: many(20000, 'a') })).status).toBe(200); expect((await add(admin, { name: 'A2', foods: many(20000, 'b') })).status).toBe(200); expect(await add(admin, { name: 'A3', foods })).toMatchObject({ status: 409, j: { error: 'full' } }); expect((await add(admin, { name: 'A2', foods: many(20000, 'c') })).status).toBe(200)
  const t0 = performance.now(); expect((await call('/api/foods/shared?q=c%20199', { token: friend })).j.foods.length).toBeGreaterThan(0); expect(performance.now() - t0).toBeLessThan(5000)
  s = buildApp(openDb(':memory:'), { setupCode: 'S1' }); admin = await signup('eve', 'S1'); for (let i = 0; i < 20; i++) expect((await add(admin, { name: `T${i}`, foods: many(1, 'a') })).status).toBe(200); expect((await add(admin, { name: 'T20', foods: many(1, 'a') })).status).toBe(409)
}, 60000)
test('an assistant finds them and logs one by weight', async () => {
  await add(admin, { name: 'Cantine', foods }); const tool = async (name: string, args: object) => JSON.parse((await rpc(friend, 'tools/call', { name, arguments: args })).j.result.content[0].text)
  friend = (await call('/api/tokens', { token: friend, body: { label: 'mcp', grants: { food: 'write' } } })).j.token
  const r = await tool('search_food', { query: 'gratin' }); expect(r.shared[0]).toMatchObject({ name: 'Gratin de la cantine', from: 'Cantine' }); expect((await tool('search_food', { barcode: '3017620422003' })).name).toBe('Barre du midi')
  const l = await tool('log_meal', { meal: 'lunch', items: [{ name: 'Gratin', foodId: r.shared[0].id, grams: 200 }] }); expect(l.eaten.energy).toBe(280)
})
