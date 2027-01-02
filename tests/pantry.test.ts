import { expect, test } from 'vitest'
import { client } from './helpers.ts'
import { readPantry, restock } from '../shared/src/pantry.ts'
process.env.PUBLIC_URL = 'https://life.test'
const { buildApp } = await import('../server/src/app.ts'), { openDb } = await import('../server/src/db.ts'), { coachData } = await import('../server/src/ai-coach.ts')

test('a list as people write it', () => {
  expect(readPantry('6 œufs, skyr 1 kg, 2 boîtes de thon\n- poulet (500 g)\nriz : 1,5 kg; sel')).toEqual([{ name: 'Œufs', amount: '6' }, { name: 'Skyr', amount: '1 kg' }, { name: 'Thon', amount: '2 boîtes' }, { name: 'Poulet', amount: '500 g' }, { name: 'Riz', amount: '1,5 kg' }, { name: 'Sel' }])
  expect(readPantry('500 g de bœuf haché 5 %, 3 tins of tuna, yaourt x4, skyr 0%, 200 g d’emmental')).toEqual([{ name: 'Bœuf haché 5 %', amount: '500 g' }, { name: 'Tuna', amount: '3 tins' }, { name: 'Yaourt', amount: 'x4' }, { name: 'Skyr 0%' }, { name: 'Emmental', amount: '200 g' }])
  expect(readPantry(' ,\n, ')).toEqual([])
  const t = Date.now(); readPantry(`${'a '.repeat(4000)}1`); expect(Date.now() - t).toBeLessThan(1000)
})
test('what is bought again goes with what is left', () => {
  expect(restock({ name: 'Riz', amount: '200 g', place: 'cupboard' }, { amount: '1 kg' }).amount).toBe('200 g + 1 kg'); expect(restock({ name: 'Riz', place: 'cupboard' }, {}).amount).toBeUndefined()
})
test('the assistant reads and keeps the pantry, the coach gets it with what is left today', async () => {
  const s = buildApp(openDb(':memory:'), { setupCode: 'S' }), { call, signup, rpc } = client(() => s), token = await signup('ada', 'S'), id = (await call('/api/me', { token })).j.user.id
  const key = (await call('/api/tokens', { token, body: { label: 'x', grants: { food: 'write', profile: 'read' } } })).j.token
  const use = async (name: string, args: object = {}) => { const r = (await rpc(key, 'tools/call', { name, arguments: args })).j.result; return { bad: !!r.isError, text: r.content[0].text as string } }
  const a = await use('update_pantry', { items: [{ name: 'Thon', amount: '4 boîtes' }, { name: 'Skyr', place: 'fridge', soon: true }, { name: 'Riz' }] }); expect(a.bad, a.text).toBe(false)
  await use('update_pantry', { items: [{ name: 'thon', amount: '3 boîtes' }], finished: ['riz'] })
  const l = s.store.list(id, 'pantry').map(x => x.data); expect(l).toHaveLength(2); expect(l.find(x => /thon/i.test(x.name))).toMatchObject({ amount: '3 boîtes', place: 'cupboard' })
  expect((await use('update_pantry', { finished: ['caviar'] })).bad).toBe(true)
  s.store.put(id, 'profile', 'me', { ...s.store.get(id, 'profile', 'me'), sex: 'male', birthYear: 1990, heightCm: 180, kitchen: 'Pas de porc' } as never)
  expect((await use('get_pantry')).text).toMatch(/Pas de porc/)
  const d = coachData(s.store, id).data; expect(JSON.stringify(d.pantry)).toContain('3 boîtes'); expect(d.kitchen).toBe('Pas de porc')
  s.store.put(id, 'profile', 'me', { ...s.store.get(id, 'profile', 'me'), coach: { share: { food: false } } } as never); expect(JSON.stringify(coachData(s.store, id).data)).not.toMatch(/Skyr|porc/)
})
