import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { beforeEach, describe, expect, test } from 'vitest'
process.env.PUBLIC_URL = 'https://life.test'; process.env.FOOD_LOOKUP = 'off'
const { buildApp } = await import('../server/src/app.ts'), { openDb } = await import('../server/src/db.ts'), { buildMcp } = await import('../server/src/mcp.ts'), { Store } = await import('../server/src/store.ts')
import { addDays, isoIn } from '../shared/src/dates.ts'
import { TOOL_NEEDS } from '../shared/src/access.ts'
import type { Workout } from '../shared/src/schema.ts'

let store: InstanceType<typeof Store>, user: string, call: (name: string, args?: object) => Promise<any>, fails: (name: string, args: object) => Promise<string>, tools: any[]
const today = isoIn(new Date(), 'Europe/Paris')
beforeEach(async () => {
  const db = openDb(':memory:'), { app } = buildApp(db, { setupCode: 'SETUP12345' }); await app.request('https://life.test/api/auth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'ada', password: 'long enough pass', code: 'SETUP12345' }) })
  user = (db.prepare('SELECT id FROM users').get() as { id: string }).id; store = new Store(db); store.put(user, 'profile', 'me', { timeZone: 'Europe/Paris' })
  const mcp = buildMcp(store, user), c = new Client({ name: 't', version: '1' }), [a, b] = InMemoryTransport.createLinkedPair(); await Promise.all([mcp.connect(b), c.connect(a)])
  const raw = async (name: string, args: object = {}) => await c.callTool({ name, arguments: args as never }) as { isError?: boolean, content: { text: string }[] }
  call = async (name, args) => { const r = await raw(name, args); if (r.isError) throw new Error(r.content[0]!.text); return JSON.parse(r.content[0]!.text) }
  fails = async (name, args) => { const r = await raw(name, args); expect(r.isError, `${name} should refuse`).toBe(true); return r.content[0]!.text }
  tools = (await c.listTools()).tools
})
const bench = (...sets: object[]) => [{ exerciseId: 'bench-press', sets }]

describe('nothing is said to be saved when it was not', () => {
  test('a field nobody knows is refused, at any depth, with the right name when there is one', async () => {
    expect(await fails('log_workout', { name: 'P', exercises: [{ exerciseId: 'bench-press', superset: 'A', sets: [{ reps: 8 }] }] })).toMatch(/superset.*group.*Nothing was saved/s)
    expect(await fails('log_weight', { kg: 80, bodyFat: 20 })).toContain('bodyFat'); expect(await fails('save_routine', { routine: { name: 'R', items: [{ exerciseId: 'squat', sets: [{ reps: 5, weight: 80 }] }] } })).toContain('kg')
    expect(await fails('update_profile', { changes: { quiet: { on: true, from: '22:00', to: '07:00', loud: 1 } } })).toContain('loud')
    expect(store.list(user, 'workout')).toHaveLength(0); expect(store.list(user, 'weight')).toHaveLength(0)
    for (const t of tools) { expect(t.inputSchema.additionalProperties, t.name).toBe(false); expect(t.name in TOOL_NEEDS, t.name).toBe(true) }
  })
  test('RPE becomes reps in reserve, and what a read tool gives can be sent back', async () => {
    await call('log_workout', { name: 'P', exercises: bench({ reps: 8, kg: 60, rpe: 8 }) }); const w = (await call('list_workouts'))[0]; expect(w.exercises[0].sets[0].rir).toBe(2)
    await call('update_workout', { id: w.id, changes: { exercises: w.exercises } }); expect((await call('list_workouts'))[0].exercises).toEqual(w.exercises)
    const r = await call('save_routine', { routine: { name: 'R', items: [{ exerciseId: 'squat', sets: [{ reps: 5, kg: 80 }] }] } }), plan = await call('get_training_plan'), { id, ...routine } = plan.routines[0]
    await call('save_routine', { id, routine }); expect(store.get(user, 'routine', r.id)!.items[0]).not.toHaveProperty('next')
  })
})
describe('workouts told to an assistant', () => {
  test('a clock time is the person\'s own, and recovery reads it', async () => {
    await call('log_workout', { name: 'P', date: '2026-07-01', start: '18:30', durationMin: 60, exercises: bench({ reps: 8, kg: 60 }) }); await call('log_workout', { name: 'P', date: '2026-01-05', start: '23:30', end: '00:15', exercises: bench({ reps: 8, kg: 61 }) })
    const [winter, summer] = store.list(user, 'workout').map(w => w.data); expect(summer).toMatchObject({ start: '2026-07-01T16:30:00.000Z', end: '2026-07-01T17:30:00.000Z', durationSec: 3600 }); expect(winter).toMatchObject({ start: '2026-01-05T22:30:00.000Z', end: '2026-01-05T23:15:00.000Z', durationSec: 2700 })
    expect(await fails('log_workout', { name: 'P', start: 'after lunch', exercises: bench({ reps: 1 }) })).toContain('18:30')
    // Written by an earlier version, which kept the words as they came.
    store.put(user, 'workout', 'old', { date: today, name: 'Old', start: '18:30', exercises: [{ exerciseId: 'squat', name: 'Squat', sets: Array.from({ length: 4 }, () => ({ reps: 5, kg: 100 })) }] })
    expect(Object.keys((await call('get_recovery')).muscles)).toContain('quads')
  })
  test('the same sets are not saved twice, and the future is refused', async () => {
    const w = { name: 'P', date: '2026-03-02', exercises: bench({ reps: 8, kg: 60 }, { reps: 7, kg: 60 }) }, a = await call('log_workout', w)
    expect(await call('log_workout', { ...w, name: 'Push' })).toMatchObject({ saved: false, alreadyLogged: true, id: a.id }); expect(store.list(user, 'workout')).toHaveLength(1)
    expect(await call('log_workout', { ...w, exercises: bench({ reps: 8, kg: 62.5 }) })).toMatchObject({ saved: true, sameDay: [{ id: a.id }] }); expect((await call('log_workout', { ...w, allowDuplicate: true })).saved).toBe(true)
    for (const [t, x] of [['log_workout', { ...w, date: addDays(today, 2) }], ['log_weight', { kg: 80, date: addDays(today, 2) }], ['log_activity', { type: 'run', min: 30, date: addDays(today, 2) }]] as const) expect(await fails(t, x)).toContain('future')
  })
  test('a preview saves nothing', async () => {
    expect(await call('log_workout', { name: 'P', dryRun: true, exercises: bench({ reps: 8, kg: 60 }) })).toMatchObject({ saved: false, volumeKg: 480, workout: { exercises: [{ exerciseId: 'bench-press' }] } })
    expect((await call('save_routine', { dryRun: true, routine: { name: 'R', items: [{ exerciseId: 'squat', sets: [{ reps: 5, kg: 80 }] }] } })).routine.items[0].next.sets[0].kg).toBe(80)
    expect((await call('set_plan', { dryRun: true, changes: { deloadEveryWeeks: 6 } })).saved).toBe(false)
    expect(store.list(user, 'workout')).toHaveLength(0); expect(store.list(user, 'routine')).toHaveLength(0); expect(store.get(user, 'plan', 'me')).toBeUndefined()
  })
})
describe('plan', () => {
  const routine = async (name: string) => (await call('save_routine', { routine: { name, items: [{ exerciseId: 'squat', sets: [{ reps: 5 }] }] } })).id as string
  test('a deleted routine leaves the plan, even when a phone deleted it', async () => {
    const [a, b] = [await routine('A'), await routine('B')]; await call('set_plan', { changes: { week: { 1: [a, b] }, rotation: [a, b], overrides: { [addDays(today, 3)]: [a] } } })
    expect(await call('delete_record', { kind: 'routine', id: a })).toMatchObject({ alsoTakenOutOfThePlan: true }); expect(store.get(user, 'plan', 'me')).toMatchObject({ week: { 1: [b] }, rotation: [b], overrides: { [addDays(today, 3)]: [] } })
    store.remove(user, 'routine', b); expect((await call('set_plan', { changes: { deloadEveryWeeks: 6 } })).week).toEqual({ 1: [] })
    expect(await fails('set_plan', { changes: { week: { 2: ['nope'] } } })).toContain('nope')
  })
  test('weeks that differ take turns', async () => {
    const [a, b] = [await routine('A'), await routine('B')], all = (id: string) => Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(d => [d, [id]]))
    const p = await call('set_plan', { changes: { week: all(a), weeks: [all(b)] } }), names = p.next.map((x: { names: string[] }) => x.names[0]); expect(p.next).toHaveLength(14); expect(new Set(names)).toEqual(new Set(['A', 'B'])); expect(names[0]).toBe('A'); expect(names[7]).toBe('B')
    expect(await call('get_training_plan')).toMatchObject({ weekNow: 1, weeksInTurn: 2 })
  })
})
test('measurements, blood pressure, gyms and exercise settings go both ways', async () => {
  store.put(user, 'measureType', 'wr', { name: 'Poignet', unit: 'cm' })
  await call('log_measurements', { date: '2026-05-01', values: { waist: 92, bodyFat: 24 } }); await call('log_measurements', { date: '2026-06-01', values: { waist: 89.5 }, custom: { poignet: 17 } })
  const m = await call('get_measurements'); expect(m.entries).toHaveLength(2); expect(m.summary).toMatchObject({ waist: { latest: 89.5, change: -2.5, since: '2026-05-01', unit: 'cm' }, bodyFat: { latest: 24, unit: '%' }, wr: { name: 'Poignet', latest: 17 } })
  expect(Object.keys((await call('get_measurements', { fields: ['Poignet'] })).summary)).toEqual(['wr']); expect(await fails('log_measurements', { custom: { cheville: 20 } })).toContain('Poignet')
  await call('log_blood_pressure', { sys: 121, dia: 78, pulse: 60, date: '2026-06-01', time: '07:30' }); expect((await call('get_blood_pressure'))[0]).toMatchObject({ sys: 121, time: '2026-06-01T05:30:00.000Z' }); expect(await fails('log_blood_pressure', { sys: 70, dia: 110 })).toContain('higher')
  const g = await call('save_gym', { gym: { name: 'Home', dumbbells: [10, 12, 14], current: true } }), h = await call('save_gym', { gym: { name: 'Club', barKg: 15, current: true } }); expect(h.barKg).toBe(15)
  await call('save_gym', { id: h.id, gym: { smithKg: 20 } }); expect(store.get(user, 'gym', h.id)).toMatchObject({ barKg: 15, smithKg: 20, current: true }); expect(store.get(user, 'gym', g.id)).toMatchObject({ dumbbells: [10, 12, 14], current: false })
  await call('set_favorite_exercise', { exerciseId: 'bench-press', favorite: true }); await call('set_exercise_settings', { exerciseId: 'bench-press', note: 'Banc cran 3', goal: { kg: 100, reps: 1 } }); await call('log_workout', { name: 'P', date: '2026-06-02', exercises: bench({ reps: 5, kg: 80 }) })
  expect((await call('get_progress')).goals[0]).toMatchObject({ exerciseId: 'bench-press', best: 80, share: 0.8, reached: null }); await call('set_exercise_settings', { exerciseId: 'bench-press', goal: null }); expect(store.get(user, 'exercisePref', 'bench-press')).toEqual({ favorite: true, note: 'Banc cran 3' })
})

describe('the workout running now', () => {
  const start = async () => { const r = await call('save_routine', { routine: { name: 'Push', items: [{ exerciseId: 'bench-press', sets: [{ reps: 8, kg: 60 }, { reps: 8, kg: 60 }] }, { exerciseId: 'dip', sets: [{ reps: 10 }] }] } }); return call('start_live_workout', { routineId: r.id }) }
  const live = () => store.list(user, 'workout').find(w => w.data.active)!
  test('is followed, changed and finished from a conversation', async () => {
    expect(await call('get_live_workout')).toEqual({ running: false }); const w = await start(); expect(w).toMatchObject({ running: true, setsPlanned: 3, next: { ex: 1, set: 1, of: 2 } }); expect(await fails('start_live_workout', {})).toContain('already')
    const x = await call('change_live_workout', { actions: [{ type: 'done', ex: 1, set: 1, reps: 9, rir: 1 }, { type: 'set', ex: 1, kg: 62.5 }, { type: 'replace', ex: 2, exerciseId: 'dip', by: 'push-up' }, { type: 'add', exerciseId: 'plank' }, { type: 'note', text: 'Banc pris' }] })
    expect(x.exercises.map((e: { exerciseId: string }) => e.exerciseId)).toEqual(['bench-press', 'push-up', 'plank']); expect(x.exercises[0].sets).toMatchObject([{ reps: 9, kg: 60, rir: 1, done: true }, { kg: 62.5, done: false }]); expect(x).toMatchObject({ notes: 'Banc pris', next: { ex: 1, set: 2 } })
    expect(live().data.exercises[1]).toMatchObject({ planned: 'dip', sets: [{ done: false }] })
    // One impossible change stops them all.
    expect(await fails('change_live_workout', { actions: [{ type: 'done', ex: 1, set: 2 }, { type: 'done', ex: 1, set: 9 }] })).toContain('Nothing was changed'); expect(live().data.exercises[0]!.sets[1]!.done).toBe(false)
    expect((await call('change_live_workout', { dryRun: true, actions: [{ type: 'remove', ex: 3 }] })).exercises).toHaveLength(2); expect(live().data.exercises).toHaveLength(3)
    expect(await call('finish_live_workout')).toMatchObject({ saved: true, volumeKg: 540 }); const done = store.list(user, 'workout')[0]!.data; expect(done.active).toBeUndefined(); expect(done.asked).toBeUndefined(); expect(done.exercises).toHaveLength(1)
  })
  test('a phone and an assistant changing it at once lose nothing', async () => {
    await start(); const before = live(), tick = (w: Workout, i: number, at: string): Workout => ({ ...w, exercises: w.exercises.map((e, k) => k ? e : { ...e, sets: e.sets.map((s, n) => n === i ? { ...s, done: true, at } : s) }) })
    // The phone ticked a set and only says so after the assistant changed something else.
    const early = before.updatedAt + 1; await new Promise(r => setTimeout(r, 5)); await call('change_live_workout', { actions: [{ type: 'replace', ex: 2, by: 'push-up' }] })
    const a = store.apply(user, [{ kind: 'workout', id: before.id, updatedAt: early, data: tick(before.data, 0, '2026-01-01T10:00:00.000Z') }]); expect(a.kept).toHaveLength(1)
    expect(live().data.exercises[0]!.sets[0]).toMatchObject({ done: true, at: '2026-01-01T10:00:00.000Z' }); expect(live().data.exercises[1]!.exerciseId).toBe('push-up')
    // The phone, still without that change, sends a newer version: the change is put back on top of it.
    const late = store.apply(user, [{ kind: 'workout', id: before.id, updatedAt: Date.now() + 1000, data: tick(tick(before.data, 0, '2026-01-01T10:00:00.000Z'), 1, '2026-01-01T10:03:00.000Z') }]); expect((late.kept[0]!.data as Workout).exercises[1]!.exerciseId).toBe('push-up')
    expect(live().data.exercises[0]!.sets.map(s => s.done)).toEqual([true, true]); const rev = store.rev(user)
    // Once the phone has it, its edits are taken as they are.
    const now = live(); expect(store.apply(user, [{ kind: 'workout', id: now.id, updatedAt: now.updatedAt + 1, data: { ...now.data, notes: 'ok' } }]).kept).toEqual([]); expect(store.rev(user)).toBe(rev + 1); expect(live().data.notes).toBe('ok')
  })
})
