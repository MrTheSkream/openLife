import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { expect, test } from 'vitest'
process.env.PUBLIC_URL = 'https://life.test'; process.env.FOOD_LOOKUP = 'off'
const { buildApp } = await import('../server/src/app.ts'), { openDb } = await import('../server/src/db.ts'), { buildMcp } = await import('../server/src/mcp.ts')

async function assistant() {
  const db = openDb(':memory:'), s = buildApp(db, { setupCode: 'SETUP12345' })
  const r = await s.app.request('https://life.test/api/auth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'ada', password: 'long enough pass', code: 'SETUP12345', device: 't' }) }); expect(r.status).toBe(200)
  const user = (db.prepare('SELECT id FROM users').get() as { id: string }).id, [a, b] = InMemoryTransport.createLinkedPair(), client = new Client({ name: 't', version: '1' })
  await buildMcp(s.store, user).connect(a); await client.connect(b)
  return { store: s.store, user, tool: async (name: string, args: object = {}) => { const x = await client.callTool({ name, arguments: args as Record<string, unknown> }) as { isError?: boolean, content: { text: string }[] }; return x.isError ? { error: x.content[0]!.text } : JSON.parse(x.content[0]!.text) } }
}
test('favourites come first, instructions follow the language', async () => {
  const { tool, store, user } = await assistant()
  expect((await tool('search_exercises', { query: 'one-arm row' }))[0]).toMatchObject({ id: 'db-row', perSide: true })
  expect(await tool('search_exercises', { query: 'curl', limit: 3 })).toHaveLength(3)
  expect(await tool('set_favorite_exercise', { exerciseId: 'curl-zottman', favorite: true })).toEqual({ exerciseId: 'curl-zottman', favorite: true })
  expect((await tool('search_exercises', { query: 'curl' }))[0]).toMatchObject({ id: 'curl-zottman', favorite: true })
  expect((await tool('search_exercises', { favoritesOnly: true })).map((e: { id: string }) => e.id)).toEqual(['curl-zottman'])
  expect((await tool('search_exercises', { muscle: 'chest', equipment: 'cable', type: 'isolation' })).length).toBeGreaterThan(5)
  expect((await tool('get_exercise', { exerciseId: 'bench-press-pause' })).instructions).toMatchObject({ mistakes: expect.any(Array), variant: [expect.stringContaining('1 à 2 secondes')] })
  store.put(user, 'profile', 'me', { lang: 'en' }); expect((await tool('get_exercise', { exerciseId: 'bench-press-pause' })).instructions.variant[0]).toContain('1 to 2 seconds')
  // A favourite that also has a photo keeps it when it stops being one.
  store.put(user, 'exercisePref', 'squat', { favorite: true, mediaId: 'm1' }); await tool('set_favorite_exercise', { exerciseId: 'squat', favorite: false }); expect(store.get(user, 'exercisePref', 'squat')).toEqual({ mediaId: 'm1' })
  expect((await tool('set_favorite_exercise', { exerciseId: 'nope', favorite: true })).error).toContain('not found')
})
test('a copy keeps the instructions of its model, and ladders read the history', async () => {
  const { tool, store, user } = await assistant()
  store.put(user, 'exercise', 'my-1', { name: 'Ma presse', primary: ['quads'], secondary: [], equipment: ['machine'], measure: 'weightReps', baseId: 'leg-press', ownEquipment: ['Presse bleue'] })
  expect(await tool('get_exercise', { exerciseId: 'my-1' })).toMatchObject({ own: true, equipment: ['machine', 'Presse bleue'], instructions: { setup: expect.stringContaining('dossier') } })
  await tool('log_workout', { name: 'x', exercises: [{ exerciseId: 'push-up', sets: [{ reps: 20 }] }] })
  expect((await tool('get_skill_ladders')).push.reached).toBe(4); expect((await tool('get_exercise', { exerciseId: 'push-up' })).ladder).toMatchObject({ name: 'push', reached: 4 })
})
