import { expect, test } from 'vitest'
process.env.PUBLIC_URL = 'https://life.test'
const { applyProposals, checkProposals, shares } = await import('@openlife/shared/coach.ts'), S = await import('@openlife/shared/schema.ts'), { exerciseById } = await import('@openlife/shared/exercises.ts')
const { openDb } = await import('../server/src/db.ts'), { Store } = await import('../server/src/store.ts'), { askCoach, coachData, reviewDue, writeReview } = await import('../server/src/ai-coach.ts'), { buildApp } = await import('../server/src/app.ts'), { AiError } = await import('../server/src/ai.ts')
const profile = S.profile.parse({ sex: 'male', heightCm: 185, birthYear: 1997, timeZone: 'Europe/Paris', coach: { weekly: true } }), item = (o: object = {}) => ({ exerciseId: 'curl-db', sets: 3, reps: 8, repsMax: 12, seconds: null, kg: 7, restSec: 90, group: null, rule: 'double' as const, stepKg: 1, note: null, pyramid: null, ...o })
const world = { exercise: (id: string) => exerciseById.has(id), routines: [{ id: 'r', name: 'Pull' }], profile, kg: 90, year: 2026 }, routine = (o: object = {}) => ({ type: 'routine' as const, why: 'w', routineId: null, name: 'Bras', notes: null, items: [item()], ...o })
test('invented exercises, unknown routines and dangerous targets never reach the person', () => {
  const a = checkProposals([routine({ routineId: 'nope', items: [item(), item({ exerciseId: 'magic-lift' })] }), routine({ name: 'Vide', items: [item({ exerciseId: 'x' })] }), { type: 'week', why: '', days: [{ weekday: 1, routines: ['pull', 'Fantôme'] }, { weekday: 9, routines: ['Pull'] }] }, { type: 'targets', why: '', kcal: 900, proteinG: 170, paceKgWeek: 3 }], world)
  expect(a.good.map(p => p.type)).toEqual(['routine', 'week', 'targets']); expect(a.good[0]).toMatchObject({ routineId: null, items: [{ exerciseId: 'curl-db' }] }); expect(a.good[1]).toMatchObject({ days: [{ weekday: 1, routines: ['pull'] }] }); expect(a.good[2]).toMatchObject({ kcal: null, proteinG: 170, paceKgWeek: null }); expect(a.dropped).toBeGreaterThan(2)
  expect(checkProposals([routine({ items: [item({ sets: 400, reps: -3, seconds: 9e9, kg: 1e6 })] })], world).good[0]).toMatchObject({ items: [{ sets: 10, reps: null, seconds: 7200, kg: 500 }] })
})
test('accepting: a changed routine keeps what the coach does not know, a week points at new routines', () => {
  const old = S.routine.parse({ name: 'Pull', folder: 'Bloc 1', items: [{ exerciseId: 'curl-db', restSec: 60, backupId: 'curl-cable', tempo: '3-1-1-0', sets: [{ reps: 8 }], progression: { rule: 'double', stepKg: 2 } }] })
  const e = applyProposals([routine({ routineId: 'r', name: 'Pull' }), routine({ name: 'Jambes' }), { type: 'week', why: '', days: [{ weekday: 1, routines: ['Pull'] }, { weekday: 3, routines: ['Jambes'] }] }], { routines: [{ id: 'r', data: old }], plan: undefined, profile })
  expect(e[0]).toMatchObject({ kind: 'routine', id: 'r', data: { folder: 'Bloc 1', items: [{ backupId: 'curl-cable', tempo: '3-1-1-0', restSec: 90, progression: { stepKg: 2 } }] } }); expect(e[2]).toMatchObject({ kind: 'plan', data: { week: { 1: ['r'], 3: [e[1]!.id] } } })
  for (const x of e) expect(S.KINDS[x.kind].safeParse(x.data).success).toBe(true)
})
const setup = () => { const db = openDb(':memory:'), store = new Store(db); db.prepare("INSERT INTO users(id,name,created) VALUES('u','u',1)").run(); store.put('u', 'profile', 'me', profile); store.put('u', 'health', S.profile ? new Date().toISOString().slice(0, 10) : '', { restingHr: 57 }); store.put('u', 'dayNote', new Date().toISOString().slice(0, 10), { text: 'SECRET-NOTE' }); store.put('u', 'weight', 'w', { date: '2026-12-20', kg: 91.3 }); return store }
test('the coach only reads what is shared', () => {
  const store = setup(), text = () => JSON.stringify(coachData(store, 'u').data)
  expect(shares(profile, 'health')).toBe(false); expect(text()).not.toMatch(/SECRET-NOTE|91\.3|restingHr/)
  store.put('u', 'profile', 'me', { ...profile, coach: { share: { notes: true, body: true, health: true, training: false } } }); expect(text()).toMatch(/SECRET-NOTE/); expect(text()).toMatch(/91\.3/); expect(text()).not.toContain('"training"')
})
const fake = (reply: object) => ({ status: () => ({ on: true }), allow() {}, seen: [] as any[], async ask(o: any) { this.seen.push(o); return o.schema.parse(reply) } })
test('answer checked, review written once on Sunday evening', async () => {
  const store = setup(), ai = fake({ reply: ' Bien. ', proposals: [routine()] }) as any, a = await askCoach(ai, store, 'u', [{ role: 'me', text: 'x' }]); expect(a).toMatchObject({ reply: 'Bien.', dropped: 0 }); expect(a.proposals).toHaveLength(1); expect(ai.seen[0].system).toContain('chin-up')
  expect(reviewDue(store, 'u', new Date('2027-01-03T16:30:00Z'))).toBeNull(); const id = reviewDue(store, 'u', new Date('2027-01-03T17:30:00Z'))!; expect(id).toBe('review-2026-12-28')
  await writeReview(ai, store, 'u', id); expect(store.get('u', 'chat', id)).toMatchObject({ unread: true, kind: 'review' }); expect(reviewDue(store, 'u', new Date('2027-01-03T18:30:00Z'))).toBeNull(); store.remove('u', 'chat', id); expect(reviewDue(store, 'u', new Date('2027-01-03T18:30:00Z'))).toBeNull()
})
test('route: signed in only, clear error without an AI', async () => {
  const { app } = buildApp(openDb(':memory:'), { setupCode: 'S', ai: { status: () => ({ on: false }), allow() {}, ask() { throw new AiError('not_configured') } } as any }), j = (p: string, body: object, t = '') => app.request(`https://life.test${p}`, { method: 'POST', headers: { 'content-type': 'application/json', ...(t ? { authorization: `Bearer ${t}` } : {}) }, body: JSON.stringify(body) })
  expect((await j('/api/coach', { messages: [{ role: 'me', text: 'x' }] })).status).toBe(401)
  const { token } = await (await j('/api/auth/register', { name: 'ada', password: 'long enough pass', code: 'S', device: 't' })).json() as any, r = await j('/api/coach', { messages: [{ role: 'me', text: 'x' }] }, token); expect(r.status).toBe(409); expect(await r.json()).toEqual({ error: 'ai_not_configured' })
  expect((await j('/api/coach', { messages: [{ role: 'coach', text: 'x' }] }, token)).status).toBe(400)
})
