import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeEach, expect, test } from 'vitest'
import { client } from './helpers.ts'

const dir = mkdtempSync(join(tmpdir(), 'ol-coach-'))
Object.assign(process.env, { PUBLIC_URL: 'https://life.test', FOOD_LOOKUP: 'off', REGISTRATION: 'invite', TRUST_PROXY: 'true', DATA_DIR: dir })
const { buildApp } = await import('../server/src/app.ts'), { openDb } = await import('../server/src/db.ts')
let s: ReturnType<typeof buildApp>
const { call, signup, friend, elsewhere } = client(() => s), today = new Date().toISOString().slice(0, 10)
afterAll(() => rmSync(dir, { recursive: true, force: true }))
type P = { t: string, id: string }
let admin: P, coach: P, other: P, mia: P, tom: P
const who = async (t: string): Promise<P> => ({ t, id: (await call('/api/me', { token: t })).j.user.id })
const role = (p: P, on: boolean) => call(`/api/admin/users/${p.id}`, { method: 'PUT', token: admin.t, body: { coach: on } })
const put = (p: P, kind: string, id: string, data: object) => s.store.put(p.id, kind as 'weight', id, data)
const join1 = async (m: P, c: P, grants: object, club?: string) => { elsewhere(); const { code } = (await call('/api/coach/code', { token: c.t, body: { club } })).j; return call('/api/links', { token: m.t, body: { code, grants } }) }
const links = async (m: P) => (await call('/api/links', { token: m.t })).j.links as { id: string, name: string, grants: object, kind: string }[]
const routine = { name: 'Push', items: [{ exerciseId: 'bench-press', sets: [{ reps: 8, kg: 60 }] }] }
beforeEach(async () => {
  s = buildApp(openDb(':memory:'), { setupCode: 'SETUP12345' })
  admin = await who(await signup('admin', 'SETUP12345')); coach = await who(await friend(admin.t, 'coach')); other = await who(await friend(admin.t, 'other')); mia = await who(await friend(admin.t, 'mia')); tom = await who(await friend(admin.t, 'tom'))
  await role(coach, true); await role(other, true)
  for (const p of [mia, tom]) { put(p, 'profile', 'me', { heightCm: 170, birthYear: 1990, goal: 'lose' }); put(p, 'weight', 'k1', { date: today, kg: 70 }); put(p, 'workout', 'w1', { date: today, name: 'Legs', exercises: [{ exerciseId: 'squat', name: 'Squat', sets: [{ reps: 5, kg: 80 }] }] }); put(p, 'routine', 'r1', { name: 'Mine', items: [] }); put(p, 'dayNote', today, { text: 'private note' }); put(p, 'photo', 'p1', { date: today, mediaId: 'pic' }) }
})
/** Every door a coach has, tried one after the other. */
const doors = (m: P): [string, string, unknown?][] => [['GET', `/api/coach/members/${m.id}`], ['PUT', `/api/coach/members/${m.id}/records/routine/r1`, { data: routine }], ['PUT', `/api/coach/members/${m.id}/records/plan/me`, { data: { mode: 'week' } }], ['PUT', `/api/coach/members/${m.id}/records/profile/me`, { data: { kcalOverride: 1500 } }], ['PUT', `/api/coach/members/${m.id}/records/recipe/x`, { data: { name: 'x', servings: 1, ingredients: [] } }], ['DELETE', `/api/coach/members/${m.id}/records/routine/r1`], ['POST', `/api/coach/members/${m.id}/assign`, { routine }], ['POST', `/api/coach/members/${m.id}/comments`, { workoutId: 'w1', text: 'hi' }], ['DELETE', `/api/coach/members/${m.id}/comments/x`], ['GET', `/api/coach/members/${m.id}/media/pic`]]
const allShut = async (c: P, m: P) => { const before = JSON.stringify(s.store.since(m.id, 0).changes.filter(x => x.kind !== 'notice')); for (const [method, path, body] of doors(m)) expect([403, 404], `${method} ${path}`).toContain((await call(path, { method, token: c.t, ...(body ? { body } : {}) })).status); expect((await call('/api/coach/members', { token: c.t })).j.members?.some((x: P) => x.id === m.id) ?? false).toBe(false); expect(JSON.stringify(s.store.since(m.id, 0).changes.filter(x => x.kind !== 'notice'))).toBe(before) }

test('without a link nobody sees anybody, coach, administrator or not', async () => { for (const c of [coach, admin, tom]) await allShut(c, mia); await allShut(coach, coach) })
test('only the administrator gives roles and makes gyms', async () => {
  for (const p of [coach, mia]) { expect((await call(`/api/admin/users/${p.id}`, { method: 'PUT', token: p.t, body: { coach: true } })).status).toBe(403); expect((await call('/api/admin/clubs', { token: p.t, body: { name: 'Gym', staff: [p.id] } })).status).toBe(403); expect((await call('/api/admin/clubs', { token: p.t })).status).toBe(403) }
  expect((await call('/api/coach/code', { token: mia.t, body: {} })).status).toBe(403); expect((await call('/api/admin/clubs', { token: admin.t, body: { name: 'Gym', staff: [mia.id] } })).status).toBe(400)
})
test('joining: the code says who, works once, and only what was ticked is shared', async () => {
  const { code } = (await call('/api/coach/code', { token: coach.t, body: {} })).j
  expect((await call('/api/links/preview', { token: mia.t, body: { code } })).j).toEqual({ kind: 'coach', name: 'coach', by: 'coach' }); expect((await call('/api/links/preview', { token: coach.t, body: { code } })).status).toBe(400)
  expect((await call('/api/links', { token: mia.t, body: { code, grants: {} } })).status).toBe(400)
  expect((await call('/api/links', { token: mia.t, body: { code, grants: { train: 'read' } } })).status).toBe(200); expect((await call('/api/links', { token: tom.t, body: { code, grants: { train: 'read' } } })).status).toBe(404)
  const v = await call(`/api/coach/members/${mia.id}`, { token: coach.t }); expect(new Set(v.j.records.map((r: { kind: string }) => r.kind))).toEqual(new Set(['workout', 'routine'])); expect(v.text).not.toMatch(/private note|1990|"kg":70/)
  expect((await call('/api/coach/members', { token: coach.t })).j.members).toMatchObject([{ id: mia.id, name: 'mia', grants: { train: 'read' }, lastWorkout: today }]); await allShut(coach, tom); await allShut(other, mia)
  expect(s.store.list(coach.id, 'notice').map(n => [n.data.type, n.data.by])).toEqual([['joined', 'mia']])
})
test('reading does not allow changing, and each category is checked on its own', async () => {
  await join1(mia, coach, { train: 'read', body: 'write', food: 'write' }); const m = `/api/coach/members/${mia.id}`, tryPut = async (k: string, id: string, data: object) => (await call(`${m}/records/${k}/${id}`, { method: 'PUT', token: coach.t, body: { data } })).status
  expect((await links(mia))[0]!.grants).toEqual({ train: 'read', body: 'read', food: 'write' })
  expect(await tryPut('routine', 'r1', routine)).toBe(403); expect((await call(`${m}/assign`, { token: coach.t, body: { routine } })).status).toBe(403); expect((await call(`${m}/records/routine/r1`, { method: 'DELETE', token: coach.t })).status).toBe(403)
  expect(await tryPut('weight', 'k1', { date: today, kg: 60 })).toBe(403); expect(await tryPut('profile', 'me', { kcalOverride: 1500 })).toBe(403); expect(await tryPut('workout', 'w1', { date: today, name: 'x', exercises: [] })).toBe(403); expect(await tryPut('notice', 'n', { type: 'left', by: 'x', at: 'x' })).toBe(403); expect(await tryPut('comment', 'n', {})).toBe(403); expect(await tryPut('constructor', 'n', {})).toBe(403)
  expect(await tryPut('recipe', 'x1', { name: 'Riz', servings: 2, ingredients: [] })).toBe(200); expect(await tryPut('diary', 'd1', { date: today, slot: 'lunch', name: 'Riz', nutrients: { energy: 1 } })).toBe(403); expect(await tryPut('diary', 'd1', { date: today, slot: 'lunch', name: 'Riz', nutrients: { energy: 1 }, planned: true })).toBe(200)
  put(mia, 'diary', 'd2', { date: today, slot: 'lunch', name: 'Mangé', nutrients: { energy: 1 } }); expect(await tryPut('diary', 'd2', { date: today, slot: 'lunch', name: 'Riz', nutrients: { energy: 1 }, planned: true })).toBe(403); expect((await call(`${m}/records/diary/d2`, { method: 'DELETE', token: coach.t })).status).toBe(403)
  expect(s.store.get(mia.id, 'weight', 'k1')?.kg).toBe(70); expect((await call(`${m}/comments`, { token: coach.t, body: { workoutId: 'w1', text: 'Bravo' } })).status).toBe(200)
})
test('targets: a coach sets goals, never who the person is', async () => {
  await join1(mia, coach, { profile: 'write' }); const go = (data: object) => call(`/api/coach/members/${mia.id}/records/profile/me`, { method: 'PUT', token: coach.t, body: { data } })
  expect((await go({ kcalOverride: 1800, proteinG: 130 })).status).toBe(200); expect(s.store.get(mia.id, 'profile', 'me')).toMatchObject({ kcalOverride: 1800, heightCm: 170, birthYear: 1990 })
  expect((await go({ name: 'x' })).status).toBe(403); expect((await go({ reminders: {} })).status).toBe(403); expect((await go({ kcalOverride: null })).status).toBe(200); expect(s.store.get(mia.id, 'profile', 'me')?.kcalOverride).toBeUndefined(); expect((await go({ kcalOverride: 5 })).status).toBe(400)
})
test('a workout is sent for a date, with the coach’s own exercise, and the member is told', async () => {
  await join1(mia, coach, { train: 'write' }); put(coach, 'exercise', 'my-x', { name: 'Fente du coach', primary: ['quads'], equipment: ['bodyweight'], measure: 'reps', mediaId: 'zz' }); put(coach, 'exercise', 'my-y', { name: 'Autre', primary: ['quads'], equipment: ['bodyweight'], measure: 'reps' })
  const r = await call(`/api/coach/members/${mia.id}/assign`, { token: coach.t, body: { routine: { name: 'Jambes', items: [{ exerciseId: 'my-x', sets: [{ reps: 8 }] }] }, date: today } })
  expect(s.store.get(mia.id, 'routine', r.j.id)).toMatchObject({ name: 'Jambes', from: 'coach' }); expect(s.store.get(mia.id, 'plan', 'me')?.overrides[today]).toEqual([r.j.id]); expect(s.store.get(mia.id, 'exercise', 'my-x')).toMatchObject({ name: 'Fente du coach' }); expect(s.store.get(mia.id, 'exercise', 'my-x')?.mediaId).toBeUndefined(); expect(s.store.get(mia.id, 'exercise', 'my-y')).toBeUndefined()
  expect(s.store.list(mia.id, 'notice').at(-1)?.data).toMatchObject({ type: 'assigned', by: 'coach', what: 'Jambes', url: `/routine/${r.j.id}` })
  expect((await call(`/api/coach/members/${mia.id}/assign`, { token: coach.t, body: { routine, date: '2020-01-01' } })).status).toBe(400)
})
test('comments go both ways, and only their author removes them', async () => {
  await join1(mia, coach, { train: 'read' }); await join1(mia, other, { train: 'read' })
  const { id } = (await call(`/api/coach/members/${mia.id}/comments`, { token: coach.t, body: { workoutId: 'w1', text: 'Descends plus' } })).j; expect(s.store.list(mia.id, 'notice').at(-1)?.data).toMatchObject({ type: 'comment', url: '/workout/w1' })
  await call('/api/sync', { token: mia.t, body: { since: 0, changes: [{ kind: 'comment', id: 'c2', updatedAt: Date.now(), data: { workoutId: 'w1', by: mia.id, byName: 'mia', text: 'Ok', at: new Date().toISOString() } }] } })
  expect(s.store.list(coach.id, 'notice').at(-1)?.data).toMatchObject({ type: 'reply', by: 'mia', what: 'Legs' }); expect(s.store.list(other.id, 'notice').some(n => n.data.type === 'reply')).toBe(false)
  expect((await call(`/api/coach/members/${mia.id}/comments/${id}`, { method: 'DELETE', token: other.t })).status).toBe(404); expect((await call(`/api/coach/members/${mia.id}/comments/c2`, { method: 'DELETE', token: coach.t })).status).toBe(404); expect((await call(`/api/coach/members/${mia.id}/comments/${id}`, { method: 'DELETE', token: coach.t })).status).toBe(200)
  expect((await call(`/api/coach/members/${mia.id}/comments`, { token: coach.t, body: { workoutId: 'nope', text: 'x' } })).status).toBe(404)
})
test('a sharing choice counts at once, and stopping closes every door', async () => {
  await join1(mia, coach, { train: 'write', body: 'read', profile: 'write', food: 'write' }); const [l] = await links(mia), m = `/api/coach/members/${mia.id}`
  expect((await call(m, { token: coach.t })).j.records.some((r: { kind: string }) => r.kind === 'weight')).toBe(true)
  expect((await call(`/api/links/${l!.id}`, { method: 'PUT', token: tom.t, body: { grants: { body: 'read' } } })).status).toBe(404); expect((await call(`/api/links/${l!.id}`, { method: 'PUT', token: coach.t, body: { grants: { health: 'read' } } })).status).toBe(404); expect((await call(`/api/links/${l!.id}`, { method: 'DELETE', token: tom.t })).status).toBe(404)
  await call(`/api/links/${l!.id}`, { method: 'PUT', token: mia.t, body: { grants: { train: 'read' } } })
  expect((await call(m, { token: coach.t })).j.records.some((r: { kind: string }) => r.kind === 'weight')).toBe(false); expect((await call(`${m}/assign`, { token: coach.t, body: { routine } })).status).toBe(403); expect((await call(`${m}/media/pic`, { token: coach.t })).status).toBe(404)
  await call(`/api/links/${l!.id}`, { method: 'PUT', token: mia.t, body: { grants: {} } }); expect((await call(m, { token: coach.t })).j.records).toEqual([]); expect((await call(`${m}/comments`, { token: coach.t, body: { workoutId: 'w1', text: 'x' } })).status).toBe(404)
  await call(`/api/links/${l!.id}`, { method: 'DELETE', token: mia.t }); await allShut(coach, mia); expect(s.store.list(coach.id, 'notice').at(-1)?.data.type).toBe('left')
})
test('losing the role closes every door, and getting it back does not reopen them', async () => {
  await join1(mia, coach, { train: 'write', body: 'read', profile: 'write', food: 'write' }); const { code } = (await call('/api/coach/code', { token: coach.t, body: {} })).j
  await role(coach, false); await allShut(coach, mia); expect((await call('/api/coach/members', { token: coach.t })).status).toBe(403); expect(s.store.list(mia.id, 'notice').at(-1)?.data).toMatchObject({ type: 'left', by: 'coach' })
  expect((await call('/api/links', { token: tom.t, body: { code, grants: { train: 'read' } } })).status).toBe(404)
  await role(coach, true); await allShut(coach, mia); expect(await links(mia)).toEqual([]); expect((await call('/api/links', { token: tom.t, body: { code, grants: { train: 'read' } } })).status).toBe(404)
})
test('a gym: its coaches come and go, the member sees who works there', async () => {
  const { id } = (await call('/api/admin/clubs', { token: admin.t, body: { name: 'Salle du port', staff: [coach.id] } })).j; expect((await call('/api/coach/code', { token: other.t, body: { club: id } })).status).toBe(403)
  await join1(mia, coach, { train: 'write' }, id); expect((await links(mia))[0]).toMatchObject({ kind: 'club', name: 'Salle du port', people: ['coach'] }); expect((await call(`/api/coach/members/${mia.id}`, { token: coach.t })).status).toBe(200); await allShut(other, mia)
  const staff = (l: string[]) => call(`/api/admin/clubs/${id}`, { method: 'PUT', token: admin.t, body: { name: 'Salle du port', staff: l } })
  await staff([other.id]); await allShut(coach, mia); expect((await call(`/api/coach/members/${mia.id}`, { token: other.t })).j.grants).toEqual({ train: 'write' })
  // A code made while working there is worth nothing afterwards.
  const { code } = (await call('/api/coach/code', { token: other.t, body: { club: id } })).j; await staff([coach.id]); expect((await call('/api/links', { token: tom.t, body: { code, grants: { train: 'read' } } })).status).toBe(404)
  // Rights of a personal link and of the gym add up, and go away separately.
  await join1(mia, coach, { body: 'read' }); expect((await call(`/api/coach/members/${mia.id}`, { token: coach.t })).j.grants).toEqual({ train: 'write', body: 'read' })
  await call(`/api/admin/clubs/${id}`, { method: 'DELETE', token: admin.t }); expect((await call(`/api/coach/members/${mia.id}`, { token: coach.t })).j.grants).toEqual({ body: 'read' })
})
test('codes cannot be guessed at speed, and expire', async () => {
  const { code } = (await call('/api/coach/code', { token: coach.t, body: {} })).j; s.store.db.prepare("UPDATE codes SET expires=1 WHERE kind='link'").run(); expect((await call('/api/links/preview', { token: mia.t, body: { code } })).status).toBe(404)
  const l = []; for (let i = 0; i < 14; i++) l.push((await call('/api/links/preview', { token: mia.t, body: { code: `AAAAAAAA${i}` } })).status); expect(l.at(-1)).toBe(429)
})
test('nobody signed out gets in, and a coach’s limited token is no key to members', async () => {
  await join1(mia, coach, { train: 'write' }); for (const [method, path, body] of doors(mia)) expect((await call(path, { method, ...(body ? { body } : {}) })).status).toBe(401)
  const t = (await call('/api/tokens', { token: coach.t, body: { label: 'x', grants: { train: 'write', food: 'write', profile: 'write' } } })).j.token; for (const [method, path, body] of doors(mia)) expect((await call(path, { method, token: t, ...(body ? { body } : {}) })).status).toBe(403)
  expect((await call(`/api/coach/members/${mia.id}/records/routine/r9`, { method: 'PUT', body: { data: routine }, headers: { origin: 'https://evil.test' } })).status).toBe(401)
})
test('an account that is deleted takes its links with it', async () => { await join1(mia, coach, { train: 'read' }); expect((await call('/api/me/delete', { token: mia.t, body: { password: 'long enough pass' } })).status).toBe(200); expect((await call('/api/coach/members', { token: coach.t })).j.members).toEqual([]) })
