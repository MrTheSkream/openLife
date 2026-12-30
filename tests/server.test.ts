import { createHash } from 'node:crypto'
import { beforeEach, expect, test } from 'vitest'
process.env.PUBLIC_URL = 'https://life.test'; process.env.FOOD_LOOKUP = 'off'; process.env.REGISTRATION = 'invite'; process.env.TRUST_PROXY = 'true'
const { buildApp } = await import('../server/src/app.ts'), { openDb } = await import('../server/src/db.ts')

let s: ReturnType<typeof buildApp>, ip = 0
const call = async (path: string, o: { method?: string, body?: unknown, token?: string, headers?: Record<string, string>, form?: Record<string, string> } = {}) => {
  const r = await s.app.request(`https://life.test${path}`, { method: o.method ?? (o.body || o.form ? 'POST' : 'GET'), redirect: 'manual', headers: { 'x-forwarded-for': `10.0.0.${ip % 250}`, ...(o.token ? { authorization: `Bearer ${o.token}` } : {}), ...(o.body ? { 'content-type': 'application/json' } : {}), ...o.headers }, ...(o.form ? { body: new URLSearchParams(o.form) } : o.body ? { body: JSON.stringify(o.body) } : {}) })
  const t = await r.text(); let j: any; try { j = JSON.parse(t) } catch { j = t }
  return { status: r.status, j, h: r.headers }
}
const signup = async (name: string, code: string) => (await call('/api/auth/register', { body: { name, password: 'long enough pass', code, device: 'test' } })).j.token as string
beforeEach(() => { ip++; s = buildApp(openDb(':memory:'), { setupCode: 'SETUP12345' }) })

test('the first account needs the setup code, the next one an invite that works once', async () => {
  expect((await call('/api/auth/register', { body: { name: 'eve', password: 'long enough pass', code: 'x' } })).status).toBe(403)
  const a = await signup('ada', 'setup-12345'); expect(a).toMatch(/^ol_/)
  expect((await call('/api/auth/register', { body: { name: 'bob', password: 'long enough pass' } })).status).toBe(403)
  const { code } = (await call('/api/admin/invite', { method: 'POST', token: a })).j
  const b = await signup('bob', code); expect(b).toMatch(/^ol_/)
  expect((await call('/api/auth/register', { body: { name: 'cat', password: 'long enough pass', code } })).status).toBe(403)
  expect((await call('/api/admin/invite', { method: 'POST', token: b })).status).toBe(403)
  expect((await call('/api/auth/login', { body: { name: 'ADA', password: 'long enough pass' } })).status).toBe(200)
  expect((await call('/api/auth/login', { body: { name: 'ada', password: 'wrong wrong wrong' } })).status).toBe(401)
})
test('cookies are refused when the change comes from another site', async () => {
  await signup('ada', 'SETUP12345')
  const r = await call('/api/auth/login', { body: { name: 'ada', password: 'long enough pass' } }), cookie = r.h.get('set-cookie')!.split(';')[0]!
  expect(r.h.get('set-cookie')).toMatch(/HttpOnly.*Secure|Secure.*HttpOnly/i)
  expect((await call('/api/me', { headers: { cookie } })).status).toBe(200)
  expect((await call('/api/sync', { body: { since: 0, changes: [] }, headers: { cookie, origin: 'https://evil.test' } })).status).toBe(403)
  expect((await call('/api/sync', { body: { since: 0, changes: [] }, headers: { cookie, origin: 'https://life.test' } })).status).toBe(200)
})
test('password guessing is slowed down', async () => {
  await signup('ada', 'SETUP12345')
  const codes = []; for (let i = 0; i < 12; i++) codes.push((await call('/api/auth/login', { body: { name: 'ada', password: `guess number ${i}` } })).status)
  expect(codes.at(-1)).toBe(429)
})
test('sign-in code works once', async () => {
  const a = await signup('ada', 'SETUP12345'), { code } = (await call('/api/devices/code', { method: 'POST', token: a })).j
  expect((await call('/api/auth/code', { body: { code, device: 'phone' } })).j.token).toMatch(/^ol_/)
  expect((await call('/api/auth/code', { body: { code, device: 'phone' } })).status).toBe(401)
})
const w = (id: string, kg: number, updatedAt: number) => ({ kind: 'weight', id, updatedAt, data: { date: '2026-12-30', kg } })
test('sync: newest wins, bad data refused, people never see each other', async () => {
  const a = await signup('ada', 'SETUP12345'), sync = (token: string, since: number, changes: unknown[]) => call('/api/sync', { token, body: { since, changes } })
  const r1 = (await sync(a, 0, [w('a', 90, 1000), { ...w('b', 5, 1000) }])).j
  expect(r1.invalid.map((x: any) => x.id)).toEqual(['b']); expect(r1.changes).toEqual([])
  const phone = (await sync(a, 0, [])).j; expect(phone.changes).toHaveLength(1)
  await sync(a, 0, [w('a', 91, 2000)])
  const late = (await sync(a, phone.rev, [w('a', 80, 1500)])).j
  expect(late.changes[0].data.kg).toBe(91)
  await sync(a, 0, [{ kind: 'weight', id: 'a', updatedAt: 3000, deleted: true }])
  expect((await sync(a, phone.rev, [])).j.changes[0].deleted).toBe(true)
  const b = await signup('bob', (await call('/api/admin/invite', { method: 'POST', token: a })).j.code)
  expect((await sync(b, 0, [])).j.changes).toEqual([])
  expect((await call('/api/sync', { body: { since: 0, changes: [] } })).status).toBe(401)
})
const day = { date: '2026-12-30', steps: 7000, sleep: [{ id: 's1', start: '2026-12-29T23:21:00Z', end: '2026-12-30T07:57:00Z', inBedMin: 516, asleepMin: 469, stages: { deep: 104, rem: 129 } }], weights: [{ id: 'w1', time: '2026-12-30T08:33:00Z', kg: 90.6 }] }
test('health days can be sent again without doubling, and never erase', async () => {
  const a = await signup('ada', 'SETUP12345'), send = (d: object) => call('/api/health/ingest', { token: a, body: { timeZone: 'Europe/Paris', days: [d] } })
  expect((await send(day)).j).toEqual({ days: 1, weights: 1 })
  expect((await send({ ...day, weights: [...day.weights, { id: 'copy', time: '2026-12-30T08:34:00Z', kg: 90.6 }] })).j.weights).toBe(0)
  await send({ date: '2026-12-30', steps: 9000 })
  const u = (await call('/api/me', { token: a })).j.user.id
  expect(s.store.get(u, 'health', '2026-12-30')).toMatchObject({ steps: 9000, sleep: [{ asleepMin: 469 }] })
  // A year of resting estimates from days without a record leaves no trace.
  expect((await send({ date: '2026-03-01', totalKcal: 1565 })).j.days).toBe(0); expect(s.store.get(u, 'health', '2026-03-01')).toBeFalsy()
  s.store.remove(u, 'weight', 'hc-w1'); expect((await send(day)).j.weights).toBe(0)
  expect((await call('/api/health/ingest', { token: a, body: { days: [{ date: 'x' }] } })).status).toBe(400)
})

async function connect(token: string) {
  const redirect = 'https://claude.ai/api/mcp/auth_callback', verifier = 'v'.repeat(50), challenge = createHash('sha256').update(verifier).digest('base64url')
  const { client_id } = (await call('/oauth/register', { body: { client_name: 'Claude', redirect_uris: [redirect] } })).j
  const cookie = (await call('/api/auth/login', { body: { name: 'ada', password: 'long enough pass' } })).h.get('set-cookie')!.split(';')[0]!
  const q = { client_id, redirect_uri: redirect, response_type: 'code', code_challenge: challenge, code_challenge_method: 'S256', state: 'st' }
  return { redirect, verifier, client_id, cookie, q, token }
}
test('assistant: consent, PKCE, tools, refresh', async () => {
  const c = await connect(await signup('ada', 'SETUP12345')), headers = { cookie: c.cookie, origin: 'https://life.test' }
  expect((await call(`/oauth/authorize?${new URLSearchParams(c.q)}`)).h.get('location')).toMatch(/^\/\?next=/)
  expect((await call(`/oauth/authorize?${new URLSearchParams({ ...c.q, redirect_uri: 'https://evil.test' })}`, { headers })).status).toBe(400)
  expect((await call(`/oauth/authorize?${new URLSearchParams(c.q)}`, { headers })).j).toContain('Autoriser Claude')
  expect((await call('/oauth/authorize', { form: { ...c.q, ok: '1' }, headers: { ...headers, origin: 'https://evil.test' } })).status).toBe(400)
  const grant = async () => new URL((await call('/oauth/authorize', { form: { ...c.q, ok: '1' }, headers })).h.get('location')!).searchParams.get('code')!
  const trade = (code: string, verifier: string) => call('/oauth/token', { form: { grant_type: 'authorization_code', code, code_verifier: verifier, client_id: c.client_id, redirect_uri: c.redirect } })
  expect((await trade(await grant(), 'wrong')).status).toBe(400)
  const code = await grant(), t = (await trade(code, c.verifier)).j
  expect((await trade(code, c.verifier)).status).toBe(400)
  expect((await call('/api/me', { token: t.access_token })).status).toBe(401)
  expect((await call('/mcp', { token: c.token, body: {} })).status).toBe(401)
  const rpc = async (method: string, params: object) => (await call('/mcp', { token: t.access_token, headers: { accept: 'application/json, text/event-stream' }, body: { jsonrpc: '2.0', id: 1, method, params } })).j
  const tool = async (name: string, args: object = {}) => { const r = (await rpc('tools/call', { name, arguments: args })).result; return r.isError ? { error: r.content[0].text } : JSON.parse(r.content[0].text) }
  expect((await rpc('tools/list', {})).result.tools.length).toBeGreaterThan(25)
  await tool('log_weight', { kg: 90.6 }); await tool('update_profile', { changes: { goal: 'lose', goalKg: 80, heightCm: 185, sex: 'male', birthYear: 1997 } })
  const m = await tool('log_meal', { meal: 'dinner', items: [{ name: 'Oeufs', foodId: 'ciqual-22000', grams: 200 }, { name: 'Soupe', nutrients: { energy: 120, protein: 3 }, estimated: true }] })
  expect(m.eaten.energy).toBeGreaterThan(300); expect(m.left.kcal).toBeGreaterThan(1000)
  expect((await tool('log_meal', { meal: 'nope', items: [{ name: 'x', nutrients: { energy: 1 } }] })).error).toContain('Use one of')
  const wo = await tool('log_workout', { name: 'Pull', exercises: [{ exerciseId: 'curl-incline', sets: [{ reps: 8, kg: 7 }] }] }); expect(wo.volumeKg).toBe(56)
  expect((await tool('log_workout', { name: 'Pull', exercises: [{ exerciseId: 'curl-incline', sets: [{ reps: 8, kg: 8 }] }] })).records.length).toBeGreaterThan(0)
  expect((await tool('get_day')).entries).toHaveLength(2)
  expect((await tool('get_report')).days).toHaveLength(7)
  expect((await tool('delete_record', { kind: 'workout', id: wo.id })).deleted.name).toBe('Pull')
  const r = (await call('/oauth/token', { form: { grant_type: 'refresh_token', refresh_token: t.refresh_token, client_id: c.client_id } })).j
  expect(r.access_token).toMatch(/^ol_/)
  expect((await call('/oauth/token', { form: { grant_type: 'refresh_token', refresh_token: t.refresh_token, client_id: c.client_id } })).status).toBe(400)
})
test('files outside the site are never served', async () => {
  for (const p of ['/..%2f..%2fpackage.json', '/%2e%2e/package.json']) expect(JSON.stringify((await call(p)).j)).not.toContain('workspaces')
})
