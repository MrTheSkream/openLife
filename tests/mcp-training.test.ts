import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { expect, test } from 'vitest'
process.env.PUBLIC_URL = 'https://life.test'; process.env.FOOD_LOOKUP = 'off'
const { buildApp } = await import('../server/src/app.ts'), { openDb } = await import('../server/src/db.ts'), { buildMcp } = await import('../server/src/mcp.ts'), { Store } = await import('../server/src/store.ts')

test('the assistant reads and writes everything a routine can hold', async () => {
  const db = openDb(':memory:'), { app } = buildApp(db, { setupCode: 'SETUP12345' }), user = (await (await app.request('https://life.test/api/auth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'ada', password: 'long enough pass', code: 'SETUP12345', device: 't' }) })).json()).user.id as string
  const store = new Store(db), mcp = buildMcp(store, user), c = new Client({ name: 't', version: '1' }), [a, b] = InMemoryTransport.createLinkedPair(); await Promise.all([mcp.connect(b), c.connect(a)])
  const call = async (name: string, args: object) => { const r = await c.callTool({ name, arguments: args as never }) as { isError?: boolean, content: { text: string }[] }; if (r.isError) throw new Error(r.content[0]!.text); return JSON.parse(r.content[0]!.text) }
  const band = await call('save_band', { band: { name: 'Rouge', color: 'red', kg: 15 } })
  const item = { exerciseId: 'bench-press', restSec: 180, tempo: '3-1-1-0', repHoldSec: 1, progression: { rule: '531', tmKg: 100, stepKg: 2.5 }, sets: [{ reps: 5 }, { reps: 5 }, { reps: 5 }, { type: 'backoff', reps: 10, pct: 60, color: 'blue', restSec: 60 }] }
  const r = await call('save_routine', { routine: { name: 'Force', folder: 'Hiver', notes: 'Cale ton dos', items: [item, { exerciseId: 'band-row', group: 'A', groupRestSec: 10, failure: 'last', progression: { rule: 'steady' }, sets: [{ reps: 10, repsMax: 15, band: { id: band.id, name: 'Rouge', color: 'red', kg: 15 } }] }] } })
  await call('save_routine', { routine: { name: 'Tabata', timed: { mode: 'intervals', rounds: 8, workSec: 20, restSec: 10 }, items: [{ exerciseId: 'burpee', sets: [{ reps: 10 }] }] } })
  const plan = await call('get_training_plan', {}), mine = plan.routines.find((x: { id: string }) => x.id === r.id)
  expect(mine).toMatchObject({ folder: 'Hiver', notes: 'Cale ton dos', items: [{ tempo: '3-1-1-0', repHoldSec: 1, next: { cycle: { week: 1, tmKg: 100 } } }, { groupRestSec: 10, failure: 'last' }] })
  expect(mine.items[0].next.why).toContain('Semaine 1 sur 4'); expect(mine.items[0].next.sets.map((s: { kg: number }) => s.kg)).toEqual([65, 75, 85, 50]); expect(plan.bands).toEqual([band]); expect(plan.routines.find((x: { name: string }) => x.name === 'Tabata').timed.workSec).toBe(20)
  // A pyramid: only the heaviest carries a load, the others follow, on the plates of the gym; a machine counted in pounds says so.
  store.put(user, 'gym', 'g', { name: 'G', current: true, plates: [{ kg: 20, pairs: 2 }, { kg: 10, pairs: 1 }, { kg: 5, pairs: 1 }] }); store.put(user, 'exercisePref', 'leg-press', { unit: 'lb' })
  const pyr = await call('save_routine', { routine: { name: 'Pyramide', items: [{ exerciseId: 'squat', progression: { rule: 'linear', stepKg: 10 }, sets: [{ reps: 12, ramp: true, pct: 60 }, { reps: 8, ramp: true, underKg: 20 }, { reps: 5, kg: 100 }] }, { exerciseId: 'leg-press', sets: [{ reps: 10 }] }] } }), at = async () => (await call('get_training_plan', {})).routines.find((x: { id: string }) => x.id === pyr.id).items
  expect((await at())[0].next.sets.map((s: { kg: number }) => s.kg)).toEqual([60, 80, 100]); expect((await at())[1].countedIn).toBe('lb'); expect((await call('get_exercise', { exerciseId: 'leg-press' })).countedIn).toBe('lb')
  await call('log_workout', { name: 'Pyramide', date: '2026-01-01', exercises: [{ exerciseId: 'squat', sets: [{ reps: 12, kg: 60 }, { reps: 8, kg: 80 }, { reps: 5, kg: 100 }] }] }); expect((await at())[0].next).toMatchObject({ reason: { code: 'addLoad', kg: 10 }, sets: [{ kg: 70 }, { kg: 90 }, { kg: 110 }] })
  // A workout logged by the assistant moves the cycle on, without anyone writing a week number.
  await call('log_workout', { name: 'Force', routineId: r.id, exercises: [{ exerciseId: 'bench-press', sets: [{ reps: 5, kg: 65 }, { reps: 5, kg: 75 }, { reps: 8, kg: 85, failure: true }] }] })
  const after = (await call('get_training_plan', {})).routines.find((x: { id: string }) => x.id === r.id).items[0].next; expect(after.cycle.week).toBe(2); expect(after.sets[2]).toMatchObject({ reps: 3, kg: 90, failure: true })
  expect((await call('get_exercise_history', { exerciseId: 'bench-press' })).repRecords).toHaveLength(8)
  await call('set_plan', { changes: { mode: 'week', week: { 1: [r.id] }, lightWeeks: ['2030-01-07'] } }); expect((await call('get_training_plan', {})).plan).toMatchObject({ lightWeeks: ['2030-01-07'], since: expect.any(String) })
})
