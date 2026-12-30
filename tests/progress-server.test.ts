import { expect, test } from 'vitest'
process.env.PUBLIC_URL = 'https://life.test'; process.env.FOOD_LOOKUP = 'off'
const { openDb } = await import('../server/src/db.ts'), { Store } = await import('../server/src/store.ts'), { buildMcp } = await import('../server/src/mcp.ts'), { dueNow } = await import('../server/src/push.ts'), { profile } = await import('../shared/src/schema.ts'), { addDays, isoIn } = await import('../shared/src/dates.ts')

const setup = () => {
  const db = openDb(':memory:'); db.prepare("INSERT INTO users(id,name,created) VALUES('u','ada',1)").run()
  const store = new Store(db), mcp = buildMcp(store, 'u') as any
  return { store, tool: async (name: string, a: object = {}) => { const t = mcp._registeredTools[name], r = await t.handler(a, {}); return r.isError ? { error: r.content[0].text } : JSON.parse(r.content[0].text) } }
}
test('an assistant reads progress and logs a run', async () => {
  const { store, tool } = setup(), today = isoIn(new Date(), 'UTC')
  store.put('u', 'profile', 'me', profile.parse({ sex: 'male' })); store.put('u', 'weight', 'w', { date: addDays(today, -3), kg: 80 })
  for (const [d, kg] of [[8, 80], [1, 85]] as const) store.put('u', 'workout', `w${d}`, { date: addDays(today, -d), name: 'Force', notes: kg === 85 ? 'Facile' : '', exercises: [{ exerciseId: 'bench-press', name: 'Couché', sets: [{ reps: 5, kg }] }, { exerciseId: 'squat', name: 'Squat', sets: [{ reps: 5, kg: 100 }] }, { exerciseId: 'deadlift', name: 'Soulevé', sets: [{ reps: 5, kg: 120 }] }] })
  const g = await tool('get_progress'); expect(g.lifts).toHaveLength(3); expect(g.lifts.find((x: any) => x.lift === 'bench').level.level).toBeGreaterThan(1); expect(g.total.points.dots).toBeGreaterThan(200); expect(g.trophies.length).toBeGreaterThan(1)
  const run = await tool('log_activity', { type: 'run', min: 45, distanceKm: 8, effort: 'hard' }); expect(run).toMatchObject({ distanceM: 8000, date: today }); expect((await tool('update_activity', { id: run.id, changes: { min: 50 } })).min).toBe(50)
  expect(await tool('list_activities')).toMatchObject([{ type: 'run', label: 'Running', recovery: false, min: 50 }]); expect((await tool('get_recovery')).muscles.calves.hoursLeft).toBeGreaterThan(12)
  expect((await tool('get_recap', { period: 'year' })).sportMin).toBe(50); expect((await tool('get_notes', { query: 'facile' }))[0]).toMatchObject({ from: 'workout', text: 'Facile' })
  store.put('u', 'pressure', 'p', { date: today, sys: 138, dia: 80 }); expect((await tool('get_blood_pressure'))[0].category).toBe('high')
  expect((await tool('update_activity', { id: 'nope', changes: {} })).error).toContain('not found'); expect((await tool('delete_record', { kind: 'activity', id: run.id })).deleted.type).toBe('run')
})
test('a measuring reminder counts from the last measure', () => {
  const { store } = setup(), at = (d: string) => dueNow(store, 'u', new Date(`${d}T08:00:00Z`)).map(x => x.tag)
  store.put('u', 'profile', 'me', profile.parse({ timeZone: 'UTC', reminders: { measure: { on: true, time: '08:00', everyDays: 10 }, photo: { on: false, time: '08:00' } } }))
  expect(at('2026-12-01')).toEqual(['measure']); store.put('u', 'measurement', 'm', { date: '2026-12-01', values: { waist: 90 } })
  expect(at('2026-12-05')).toEqual([]); expect(at('2026-12-11')).toEqual(['measure']); expect(at('2026-12-13')).toEqual(['measure'])
})
