import { expect, test } from 'vitest'
process.env.PUBLIC_URL = 'https://life.test'; process.env.FOOD_LOOKUP = 'off'
const { buildApp } = await import('../server/src/app.ts'), { openDb } = await import('../server/src/db.ts'), { Store } = await import('../server/src/store.ts'), { happenings } = await import('../server/src/hooks.ts'), { ingest } = await import('../server/src/health.ts')
import type { Written } from '../server/src/store.ts'
import type { Workout } from '../shared/src/schema.ts'
const setup = async () => { const db = openDb(':memory:'), { app } = buildApp(db, { setupCode: 'SETUP12345' }); await app.request('https://life.test/api/auth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'ada', password: 'long enough pass', code: 'SETUP12345' }) }); return { store: new Store(db), user: (db.prepare('SELECT id FROM users').get() as { id: string }).id } }

test('other apps hear about a workout corrected or deleted, whatever its day', async () => {
  const { store, user } = await setup(), said: string[][] = []; let last: ReturnType<typeof happenings> = []; store.onChange = (u: string, l: Written[]) => { last = happenings(store, u, l); said.push(last.map(x => x.event)) }
  const w: Workout = { date: '2026-01-10', name: 'Push', routineId: 'r1', exercises: [{ exerciseId: 'pull-up', name: 'Tractions', sets: [{ type: 'work', reps: 10, done: true }] }] }, put = (d: object) => { store.put(user, 'workout', 'w1', d); return said.at(-1) }
  store.put(user, 'routine', 'r1', { name: 'Push A', items: [] }); store.put(user, 'weight', 'k', { date: '2026-01-09', kg: 80 })
  expect(put(w)).toEqual([]) // an old day, noted today: nothing new happened
  expect(put({ ...w, notes: 'Bien' })).toEqual(['workoutChanged']); expect(last[0]!.data).toMatchObject({ id: 'w1', routineId: 'r1', routine: 'Push A', volumeKg: 800, exercises: [{ name: 'Pull-up', sets: [{ reps: 10 }] }] })
  // The pulse the phone adds later is not a correction.
  expect(put({ ...w, notes: 'Bien', exercises: [{ ...w.exercises[0]!, bodyKg: 80, sets: [{ type: 'work', reps: 10, done: true, hr: 140 }] }] })).toEqual([])
  store.remove(user, 'workout', 'w1'); expect(said.at(-1)).toEqual(['workoutDeleted']); expect(last[0]!.data).toEqual({ id: 'w1', name: 'Push', date: '2026-01-10' })
  // One running and thrown away was never one, and a merge of many says nothing.
  store.put(user, 'workout', 'w2', { ...w, active: true }); store.remove(user, 'workout', 'w2'); expect(said.at(-1)).toEqual([])
  const many = Array.from({ length: 25 }, (_, i) => ({ kind: 'workout' as const, id: `m${i}`, updatedAt: Date.now(), data: w })); store.apply(user, many); store.apply(user, many.map(x => ({ ...x, updatedAt: x.updatedAt + 5, data: { ...w, name: 'Pull' } }))); expect(said.at(-1)).toEqual([])
})
test('who may see workouts but not the weight cannot work it out', async () => {
  const { store, user } = await setup(), { View } = await import('../server/src/access.ts'); store.put(user, 'workout', 'w', { date: '2026-01-10', name: 'Dos', exercises: [{ exerciseId: 'pull-up', name: 'x', bodyKg: 80, sets: [{ reps: 10 }] }] })
  const seen = (g: object) => { const v = new View(store, g); return [v.get(user, 'workout', 'w'), v.list(user, 'workout')[0]!.data, v.since(user, 0).changes.find(c => c.kind === 'workout')!.data] as Workout[] }
  expect(seen({ train: 'read' }).map(w => w.exercises[0]!.bodyKg)).toEqual([undefined, undefined, undefined]); expect(seen({ train: 'read', body: 'read' }).map(w => w.exercises[0]!.bodyKg)).toEqual([80, 80, 80])
  const kept = new View(store, { train: 'write' }).apply(user, [{ kind: 'workout', id: 'w', updatedAt: 1, data: { date: '2026-01-10', name: 'x', exercises: [] } }]).kept; expect(JSON.stringify(kept)).not.toContain('bodyKg')
})
test('body fat from the phone is kept once a day and never comes back once deleted', async () => {
  const { store, user } = await setup(), send = (fats: object[], date = '2026-05-02') => ingest(store, user, { days: [{ date, fats }] }), at = (h: string, pct: number) => ({ id: `f${h}`, time: `2026-05-02T${h}:00:00Z`, pct }), list = () => store.list(user, 'measurement').map(r => r.data)
  expect(send([at('19', 23.4), at('07', 21.34)])).toMatchObject({ fats: 1 }); expect(list()).toEqual([{ date: '2026-05-02', values: { bodyFat: 21.3 } }]); expect(send([at('07', 21.34)])).not.toHaveProperty('fats')
  store.remove(user, 'measurement', 'hc-fat-2026-05-02'); send([at('07', 21.34)]); expect(list()).toEqual([])
  store.put(user, 'measurement', 'mine', { date: '2026-05-03', values: { bodyFat: 20 } }); send([{ ...at('07', 22), id: 'x' }], '2026-05-03'); expect(list()).toEqual([{ date: '2026-05-03', values: { bodyFat: 20 } }])
})
