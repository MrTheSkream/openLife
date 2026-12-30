import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { afterAll, beforeEach, expect, test } from 'vitest'
import { client, fake, type Seen } from './helpers.ts'

const dir = mkdtempSync(join(tmpdir(), 'ol-test-'))
let stravaSays = (_: Seen): { status?: number, body?: string } => ({}), hookSays = 200
const stravaApi = await fake(r => stravaSays(r)), receiver = await fake(() => ({ status: hookSays, body: 'secret answer', headers: { location: 'http://127.0.0.1:1/' } }))
Object.assign(process.env, { PUBLIC_URL: 'https://life.test', FOOD_LOOKUP: 'off', REGISTRATION: 'invite', TRUST_PROXY: 'true', DATA_DIR: dir, ALLOW_PRIVATE_HOSTS: '127.0.0.1', STRAVA_URL: stravaApi.url })
const { buildApp } = await import('../server/src/app.ts'), { openDb } = await import('../server/src/db.ts'), { sign } = await import('../server/src/hooks.ts'), { WAITS } = await import('../server/src/outbox.ts'), { send, checkAddress } = await import('../server/src/fetch.ts'), { fold } = await import('../server/src/calendar.ts'), { TOOL_NEEDS, CATEGORY_OF } = await import('../shared/src/access.ts'), { kindNames, KINDS } = await import('../shared/src/schema.ts'), { seal, unseal } = await import('../server/src/vault.ts')
let s: ReturnType<typeof buildApp>
const { call, signup, friend, rpc } = client(() => s), today = new Date().toISOString().slice(0, 10)
const db = () => s.store.db, uid = async (token: string) => (await call('/api/me', { token })).j.user.id as string
beforeEach(() => { s = buildApp(openDb(dir), { setupCode: 'SETUP12345' }); for (const t of ['users', 'audit', 'clubs', 'codes']) db().exec(`DELETE FROM ${t}`); receiver.seen.length = stravaApi.seen.length = 0; hookSays = 200 })
afterAll(async () => { await receiver.close(); await stravaApi.close(); rmSync(dir, { recursive: true, force: true }) })
const push = (token: string, kind: string, id: string, data: unknown) => call('/api/sync', { token, body: { since: 0, changes: [{ kind, id, updatedAt: Date.now(), data }] } })
const workout = (kg: number, more = {}) => ({ date: today, name: 'Push', start: `${today}T10:00:00.000Z`, end: `${today}T11:00:00.000Z`, durationSec: 3600, exercises: [{ exerciseId: 'bench-press', name: 'Développé couché', sets: [{ type: 'work', reps: 8, kg, done: true }] }], ...more })

test('addresses on the private network are refused, by number and by name', async () => {
  for (const u of ['http://example.com/', 'https://10.0.0.1/', 'https://[::1]/', 'https://[::ffff:127.0.0.1]/', 'https://192.168.1.1/', 'https://example.com:8443/', 'https://a:b@example.com/', 'ftp://example.com/', 'https://0x7f000002/', 'nonsense']) expect(() => checkAddress(u), u).toThrow('address')
  await expect(send('https://localhost/')).rejects.toThrow('address')
  expect(checkAddress('http://127.0.0.1:9/').port).toBe('9'); expect(checkAddress('https://example.com/x').host).toBe('example.com')
})
test('sealed text opens only at its own place', () => {
  const x = seal('a/webdav', { pass: 'hunter2' }); expect(x).not.toContain('hunter2'); expect(unseal('a/webdav', x)).toEqual({ pass: 'hunter2' }); expect(unseal('b/webdav', x)).toBeNull(); expect(unseal('a/webdav', x.slice(0, -4) + 'AAAA')).toBeNull()
  expect(statSync(join(dir, 'platform.key')).mode & 0o777).toBe(0o600)
})

test('webhooks: signed, once per event, with the record', async () => {
  const a = await signup('ada', 'SETUP12345'), { j } = await call('/api/hooks', { token: a, body: { url: `${receiver.url}/in?key=SECRETPATH`, events: ['workout', 'record', 'weighin'] } })
  expect(j.key).toMatch(/^whsec_/)
  await push(a, 'workout', 'w0', workout(60, { date: '2020-01-01' })); await push(a, 'workout', 'imp-1', workout(61))
  await push(a, 'workout', 'w1', workout(70, { active: true })); expect(db().prepare('SELECT count(*) n FROM jobs').get()).toEqual({ n: 0 })
  await push(a, 'workout', 'w1', workout(70)); await push(a, 'workout', 'w1', workout(72)); await push(a, 'weight', 'k1', { date: today, kg: 90.6 })
  await s.platform.outbox.run()
  const got = receiver.seen.map(r => JSON.parse(r.body.toString())), by = (e: string) => got.filter(x => x.event === e)
  expect(by('workout')).toHaveLength(1); expect(by('workout')[0].data).toMatchObject({ name: 'Push', volumeKg: 560, sets: 1 }); expect(by('weighin')[0].data.kg).toBe(90.6)
  expect(by('record').map(x => x.data.what)).toContain('kg'); expect(by('record')[0].data).toMatchObject({ exercise: 'Barbell bench press' })
  for (const r of receiver.seen) { const [, t, v] = String(r.headers['x-openlife-signature']).match(/^t=(\d+),v1=([0-9a-f]{64})$/)!; expect(v).toBe(sign(j.key, +t!, r.body.toString())) }
  const list = await call('/api/hooks', { token: a }); expect(list.j.hooks[0]).toMatchObject({ host: new URL(receiver.url).host, error: null }); expect(list.text).not.toContain('SECRETPATH'); expect(list.text).not.toContain(j.key)
  expect(JSON.stringify(db().prepare('SELECT * FROM hooks').all())).not.toContain('SECRETPATH')
})
test('webhooks: tried again later, then shown as failed, then retried by hand', async () => {
  const a = await signup('ada', 'SETUP12345'), { id } = (await call('/api/hooks', { token: a, body: { url: receiver.url, events: ['weighin'] } })).j; hookSays = 503
  await push(a, 'weight', 'k1', { date: today, kg: 90.6 }); let now = Date.now() + 5
  await s.platform.outbox.run(now); await s.platform.outbox.run(now + 1000); expect(receiver.seen).toHaveLength(1)
  const first = (await call('/api/hooks', { token: a })).j.hooks[0]; expect(first).toMatchObject({ error: 'http 503' }); expect(first.recent[0]).toMatchObject({ state: 'waiting', tries: 1 })
  for (const w of WAITS) await s.platform.outbox.run(now += w + 1)
  expect(receiver.seen).toHaveLength(WAITS.length + 1); expect(new Set(receiver.seen.map(r => r.headers['x-openlife-delivery'])).size).toBe(1)
  expect((await call('/api/hooks', { token: a })).j.hooks[0].recent[0].state).toBe('failed')
  hookSays = 204; await call(`/api/hooks/${id}/retry`, { method: 'POST', token: a }); await s.platform.outbox.run()
  expect((await call('/api/hooks', { token: a })).j.hooks[0]).toMatchObject({ error: null, recent: [{ state: 'ok' }] })
})
test('webhooks: the test says what happened and nothing more; redirects are not followed', async () => {
  const a = await signup('ada', 'SETUP12345'), { id } = (await call('/api/hooks', { token: a, body: { url: receiver.url, events: ['workout'] } })).j
  expect((await call(`/api/hooks/${id}/test`, { method: 'POST', token: a })).j).toEqual({ ok: true })
  hookSays = 302; const r = await call(`/api/hooks/${id}/test`, { method: 'POST', token: a }); expect(r.j).toEqual({ ok: false, error: 'http 302' }); expect(r.text).not.toContain('secret answer')
  expect((await call('/api/hooks', { token: a, body: { url: 'http://10.0.0.8/', events: ['workout'] } })).j.error).toBe('address')
  const inside = (await call('/api/hooks', { token: a, body: { url: 'https://localhost/', events: ['workout'] } })).j; expect((await call(`/api/hooks/${inside.id}/test`, { method: 'POST', token: a })).j.error).toBe('address')
  const b = await friend(a, 'bob'); expect((await call(`/api/hooks/${id}/test`, { method: 'POST', token: b })).j.error).toBe('missing'); await call(`/api/hooks/${id}`, { method: 'DELETE', token: b }); expect((await call('/api/hooks', { token: a })).j.hooks).toHaveLength(2)
})

test('calendar: planned and done workouts at a secret address', async () => {
  const a = await signup('ada', 'SETUP12345'), day = new Date().getUTCDay()
  await push(a, 'profile', 'me', { lang: 'en', timeZone: 'UTC' }); await push(a, 'routine', 'r1', { name: 'Legs; heavy, long', items: [{ exerciseId: 'squat', sets: [{ reps: 5 }] }] }); await push(a, 'plan', 'me', { mode: 'week', week: { [(day + 1) % 7]: ['r1'] } }); await push(a, 'workout', 'w1', workout(70)); await push(a, 'workout', 'w2', workout(70, { active: true }))
  const { url } = (await call('/api/calendar', { method: 'POST', token: a })).j, path = new URL(url).pathname, r = await call(path)
  expect(r.h.get('content-type')).toContain('text/calendar'); expect(r.text.match(/UID:w\d@openlife/g)).toEqual(['UID:w1@openlife'])
  expect(r.text).toContain('SUMMARY:Legs\; heavy\\, long (planned)'); expect(r.text.match(/UID:plan-/g)!.length).toBeGreaterThan(7); expect(r.text).toContain(`DTSTART:${today.replace(/-/g, '')}T100000Z`)
  for (const l of r.text.split('\r\n')) expect(Buffer.byteLength(l)).toBeLessThanOrEqual(75)
  expect(fold('é'.repeat(80)).split('\r\n ').join('')).toBe('é'.repeat(80))
  const again = (await call('/api/calendar', { method: 'POST', token: a })).j; expect((await call(path)).status).toBe(404); expect((await call(new URL(again.url).pathname)).status).toBe(200)
  await call('/api/calendar', { method: 'DELETE', token: a }); expect((await call(new URL(again.url).pathname)).status).toBe(404)
})

async function nas(password = 'pw') {
  const files = new Map<string, Buffer>([['/dav/', Buffer.alloc(0)]]), auth = `Basic ${Buffer.from(`ada:${password}`).toString('base64')}`, x = (p: string) => `<d:response><d:href>${p}</d:href><d:propstat><d:prop><d:getcontentlength>${files.get(p)!.length}</d:getcontentlength></d:prop></d:propstat></d:response>`
  const srv = await fake(r => {
    if (r.headers.authorization !== auth) return { status: 401 }
    if (r.method === 'PROPFIND') return files.has(r.url) ? { status: 207, body: `<?xml version="1.0"?><d:multistatus xmlns:d="DAV:">${[...files.keys()].filter(f => f === r.url || (r.headers.depth === '1' && f.startsWith(r.url) && !f.slice(r.url.length).replace(/\/$/, '').includes('/'))).map(x).join('')}</d:multistatus>` } : { status: 404 }
    if (r.method === 'MKCOL') { files.set(r.url, Buffer.alloc(0)); return { status: 201 } }
    if (r.method === 'PUT') { files.set(r.url, r.body); return { status: 201 } }
    if (r.method === 'DELETE') { files.delete(r.url); return { status: 204 } }
    return files.has(r.url) ? { body: files.get(r.url)! } : { status: 404 }
  })
  return { ...srv, files }
}
const PNG = Buffer.concat([Buffer.from([0x89]), Buffer.from('PNG\r\n\x1a\n'), Buffer.alloc(40, 7)])
test('WebDAV: every day, the photos once, restored on another server', async () => {
  const n = await nas(), a = await signup('ada', 'SETUP12345'), u = await uid(a)
  await push(a, 'weight', 'k1', { date: '2026-01-01', kg: 90.6 })
  const media = await (await s.app.request('https://life.test/api/media', { method: 'POST', headers: { authorization: `Bearer ${a}` }, body: PNG })).json() as { id: string }; await push(a, 'photo', 'p1', { date: today, mediaId: media.id })
  expect((await call('/api/backup', { method: 'PUT', token: a, body: { url: `${n.url}/dav/openlife`, user: 'ada', pass: 'nope' } })).status).toBe(502)
  expect((await call('/api/backup', { method: 'PUT', token: a, body: { url: `${n.url}/dav/openlife`, user: 'ada', pass: 'pw' } })).j).toEqual({ ok: true })
  const st = await call('/api/backup', { token: a }); expect(st.j).toMatchObject({ on: true, error: null, user: 'ada' }); expect(st.text).not.toContain('pw"'); expect(JSON.stringify(db().prepare('SELECT * FROM services').all())).not.toMatch(/dav\/openlife|"pw"/)
  const name = [...n.files.keys()].find(f => f.endsWith('.json.gz'))!; expect(JSON.parse(gunzipSync(n.files.get(name)!).toString()).records.length).toBe(2); expect(n.files.get(`/dav/openlife/media/${media.id}`)).toEqual(PNG)
  // Another address never receives the password already kept.
  expect((await call('/api/backup', { method: 'PUT', token: a, body: { url: `${receiver.url}/dav/`, user: 'ada' } })).j.error).toBe('password'); expect(receiver.seen).toHaveLength(0)
  for (let i = 1; i < 40; i++) n.files.set(`/dav/openlife/openlife-2020-01-${String(i % 28 + 1).padStart(2, '0')}${i > 28 ? '-before-restore' : ''}.json.gz`, Buffer.from('x')); n.files.set('/dav/openlife/mine.txt', Buffer.from('x'))
  const puts = n.seen.filter(r => r.method === 'PUT').length; await s.platform.tick(Date.now() + 86400000 * 2)
  expect(n.seen.filter(r => r.method === 'PUT').length).toBe(puts + 1); expect([...n.files.keys()].filter(f => f.endsWith('.gz'))).toHaveLength(30); expect(n.files.has('/dav/openlife/mine.txt')).toBe(true)
  // Lost, then brought back.
  s.store.remove(u, 'weight', 'k1'); await push(a, 'weight', 'k2', { date: today, kg: 88 }); db().prepare('DELETE FROM media').run(); for (const f of readdirSync(join(dir, 'media'))) rmSync(join(dir, 'media', f))
  const file = (await call('/api/backup/files', { token: a })).j.files.find((f: { name: string }) => f.name.includes(today)).name, look = (await call('/api/backup/restore', { token: a, body: { file } })).j
  expect(look).toMatchObject({ counts: { weight: 1, photo: 1 }, changed: 1 }); expect(s.store.get(u, 'weight', 'k1')).toBeUndefined()
  expect((await call('/api/backup/restore', { token: a, body: { file, apply: true } })).j).toMatchObject({ lost: 0 })
  expect(s.store.get(u, 'weight', 'k1')?.kg).toBe(90.6); expect(s.store.get(u, 'weight', 'k2')?.kg).toBe(88); expect(readFileSync(join(dir, 'media', media.id))).toEqual(PNG); expect([...n.files.keys()].some(f => f.includes('before-restore') && f.includes(today))).toBe(true)
  expect((await call('/api/backup/restore', { token: a, body: { file: '../../etc/passwd' } })).status).toBe(400)
  n.files.set(`/dav/openlife/openlife-2021-01-01.json.gz`, gzipSync('{"app":"other"}')); expect((await call('/api/backup/restore', { token: a, body: { file: 'openlife-2021-01-01.json.gz' } })).j.error).toBe('unreadable')
  expect((await call('/api/services', { token: a })).j).toEqual({ error: null })
  await n.close(); await s.platform.tick(Date.now() + 86400000 * 9); expect((await call('/api/services', { token: a })).j.error).toBe('unreachable'); expect((await call('/api/backup', { token: a })).j).toMatchObject({ error: 'unreachable', fails: 1 })
})

test('Strava: own app, sent once, token renewed, trouble shown', async () => {
  const a = await signup('ada', 'SETUP12345'), cookie = (await call('/api/auth/login', { body: { name: 'ada', password: 'long enough pass' } })).h.get('set-cookie')!.split(';')[0]!, activity = () => stravaApi.seen.filter(r => r.url === '/api/v3/activities')
  await push(a, 'profile', 'me', { timeZone: 'Europe/Paris' })
  let expires = 1; stravaSays = r => r.url === '/api/v3/oauth/token' ? { body: JSON.stringify({ access_token: `at-${r.body.toString().match(/grant_type=(\w+)/)![1]}`, refresh_token: 'rt', expires_at: expires, athlete: { firstname: 'Ada', lastname: 'L' } }) } : { status: 201, body: '{"id":1}' }
  await call('/api/strava', { method: 'PUT', token: a, body: { clientId: '4242', clientSecret: 'sssshhhh-secret' } }); expect((await call('/api/strava', { token: a })).text).not.toContain('sssshhhh')
  const start = async () => new URL((await call('/api/strava/connect', { token: a, body: {} })).j.url), u = await start(); expect(u.searchParams.get('scope')).toContain('activity:write')
  const back = (st: string, scope = 'read,activity:write', c = cookie) => call(`/api/strava/callback?state=${st}&code=cc&scope=${scope}`, { headers: { cookie: c } })
  expect((await back(u.searchParams.get('state')!, undefined, '')).h.get('location')).toContain('expired'); expect((await back(u.searchParams.get('state')!)).h.get('location')).toContain('expired')
  expect((await back((await start()).searchParams.get('state')!, 'read')).h.get('location')).toContain('refused')
  expect((await back((await start()).searchParams.get('state')!)).h.get('location')).toContain('strava=ok')
  await push(a, 'workout', 'w1', workout(70)); await push(a, 'workout', 'w1', workout(71)); await s.platform.outbox.run()
  expect(activity()).toHaveLength(1); const b = new URLSearchParams(activity()[0]!.body.toString()); expect(b.get('sport_type')).toBe('WeightTraining'); expect(b.get('elapsed_time')).toBe('3600'); expect(b.get('description')).toContain('8 × 71 kg'); expect(b.get('start_date_local')).toMatch(/T1[12]:00:00Z$/); expect(activity()[0]!.headers.authorization).toBe('Bearer at-refresh_token')
  expires = Date.now() / 1000 + 9999; stravaSays = r => r.url === '/api/v3/activities' ? { status: 403 } : { body: JSON.stringify({ access_token: 'x', refresh_token: 'y', expires_at: expires }) }
  await push(a, 'workout', 'w2', workout(70)); await s.platform.outbox.run(); expect((await call('/api/strava', { token: a })).j).toMatchObject({ connected: true, error: 'reconnect' })
  await call('/api/strava', { method: 'PUT', token: a, body: { auto: false } }); const before = activity().length; await push(a, 'workout', 'w3', workout(70)); await s.platform.outbox.run(); expect(activity()).toHaveLength(before)
  await call('/api/strava', { method: 'DELETE', token: a }); expect(stravaApi.seen.at(-1)!.url).toBe('/oauth/deauthorize'); expect((await call('/api/strava', { token: a })).j.configured).toBe(false)
})

test('limited tokens open their drawers and nothing else', async () => {
  const a = await signup('ada', 'SETUP12345'), make = async (grants: object, days?: number) => (await call('/api/tokens', { token: a, body: { label: 'script', grants, days } })).j.token as string
  await push(a, 'weight', 'k1', { date: today, kg: 90.6 }); await push(a, 'workout', 'w1', workout(70)); await push(a, 'profile', 'me', { heightCm: 185, timeZone: 'Europe/Paris' }); await push(a, 'notice', 'n1', { type: 'joined', by: 'x', at: today })
  const t = await make({ train: 'write', body: 'read' }); expect(t).toMatch(/^olp_/)
  expect((await call('/api/records/workout', { token: t })).j.records).toHaveLength(1); expect((await call('/api/records/weight/k1', { token: t })).j.data.kg).toBe(90.6)
  for (const k of ['profile', 'diary', 'notice', 'health']) expect((await call(`/api/records/${k}`, { token: t })).status, k).toBe(403)
  expect((await call('/api/records/weight/k1', { method: 'PUT', token: t, body: { date: today, kg: 50 } })).status).toBe(403); expect((await call('/api/records/weight/k1', { method: 'DELETE', token: t })).status).toBe(403)
  expect((await call('/api/records/workout', { token: t, body: workout(80) })).status).toBe(200); expect((await call('/api/records/constructor', { token: t })).status).toBe(404)
  const all = (await call('/api/sync', { token: t, body: { since: 0, changes: [{ kind: 'weight', id: 'k1', updatedAt: Date.now() + 5000, data: { date: today, kg: 50 } }] } })).j; expect(all.invalid).toHaveLength(1); all.changes = (await call('/api/sync', { token: t, body: { since: 0, changes: [] } })).j.changes; expect(new Set(all.changes.map((c: { kind: string }) => c.kind))).toEqual(new Set(['weight', 'workout'])); expect(all.changes.find((c: { kind: string }) => c.kind === 'weight').data.kg).toBe(90.6)
  expect(new Set((await call('/api/export', { token: t })).j.records.map((c: { kind: string }) => c.kind))).toEqual(new Set(['weight', 'workout']))
  for (const [m, p] of [['GET', '/api/devices'], ['POST', '/api/devices/code'], ['GET', '/api/tokens'], ['POST', '/api/tokens'], ['GET', '/api/admin'], ['GET', '/api/admin/log'], ['POST', '/api/me/password'], ['GET', '/api/hooks'], ['GET', '/api/backup'], ['GET', '/api/links'], ['GET', '/api/coach/members'], ['POST', '/api/shares'], ['GET', '/api/glance'], ['GET', '/api/media/x'], ['GET', '/api/foods/search?q=riz'], ['POST', '/api/auth/logout'], ['POST', '/api/me/delete']] as const) expect((await call(p, { method: m, token: t, ...(m === 'POST' ? { body: {} } : {}) })).status, `${m} ${p}`).toBe(403)
  const tools = (await rpc(t, 'tools/list')).j.result.tools.map((x: { name: string }) => x.name); expect(tools).toContain('log_workout'); expect(tools).toContain('get_day'); expect(tools).not.toContain('log_meal'); expect(tools).not.toContain('log_weight'); expect(tools).not.toContain('get_profile')
  const use = async (tok: string, name: string, args: object = {}) => (await rpc(tok, 'tools/call', { name, arguments: args })).j.result
  expect((await use(t, 'delete_record', { kind: 'weight', id: 'k1' })).isError).toBe(true); expect(s.store.get(await uid(a), 'weight', 'k1')?.kg).toBe(90.6)
  const day = JSON.parse((await use(t, 'get_day')).content[0].text); expect(day.weight).toBe(90.6); expect(day.health).toBeNull(); expect((await use(await make({ food: 'read' }), 'get_day')).content[0].text).not.toMatch(/90\.6|Push/)
  const { tokens } = (await call('/api/tokens', { token: a })).j; expect(JSON.stringify(tokens)).not.toContain(t); await call(`/api/tokens/${tokens[0].id}`, { method: 'DELETE', token: a }); expect((await call('/api/me', { token: t })).status).toBe(401); expect((await rpc(t, 'tools/list')).status).toBe(401)
  const short = await make({ body: 'read' }, 1); db().prepare('UPDATE api_tokens SET expires=1').run(); expect((await call('/api/me', { token: short })).status).toBe(401)
  expect((await call('/api/tokens', { token: a, body: { label: 'x', grants: {} } })).status).toBe(400)
})
test('every kind of record and every assistant tool has a drawer', async () => {
  // A new kind or tool must be given a place in shared/src/access.ts, or it stays closed to coaches and tokens.
  expect(kindNames.filter(k => !(k in CATEGORY_OF))).toEqual([]); expect(Object.keys(CATEGORY_OF).filter(k => !(k in KINDS))).toEqual([])
  const { buildMcp } = await import('../server/src/mcp.ts'), names = Object.keys((buildMcp(s.store, 'x') as unknown as { _registeredTools: object })._registeredTools); expect(names.filter(n => !(n in TOOL_NEEDS))).toEqual([]); expect(names.length).toBeGreaterThan(25)
})
test('the activity log: who and what, for the administrator only, never a password typed as a name', async () => {
  const a = await signup('ada', 'SETUP12345'), b = await friend(a, 'bob'); await call('/api/auth/login', { body: { name: 'my-Secret-Password', password: 'whatever it was' } }); await call('/api/auth/login', { body: { name: 'bob', password: 'not the password' } }); await call('/api/tokens', { token: b, body: { label: 'home', grants: { food: 'read' } } })
  const r = await call('/api/admin/log', { token: a }), acts = r.j.log.map((x: { action: string, name: string, note: string }) => `${x.name}:${x.action}:${x.note}`)
  expect(acts.slice(0, 5)).toEqual(['bob:token.created:home', 'null:signin.failed:bob', 'null:signin.failed:null', 'bob:account.created:null', 'ada:invite.created:null']); expect(r.text).not.toContain('Secret'); expect((await call('/api/admin/log', { token: b })).status).toBe(403)
  db().prepare('UPDATE audit SET at=1').run(); s.platform.audit.clean(); expect((await call('/api/admin/log', { token: a })).j.log).toEqual([])
})
test('the phone widget gets its few numbers', async () => {
  const a = await signup('ada', 'SETUP12345'); await push(a, 'profile', 'me', { timeZone: 'UTC', sex: 'male', heightCm: 185, birthYear: 1997 }); await push(a, 'weight', 'k1', { date: today, kg: 90 }); await push(a, 'diary', 'd1', { date: today, slot: 'lunch', name: 'Riz', nutrients: { energy: 500, protein: 12 } }); await push(a, 'health', today, { steps: 7000 }); await push(a, 'workout', 'w1', workout(70))
  expect((await call('/api/glance', { token: a })).j).toMatchObject({ date: today, kcal: 500, protein: 12, steps: 7000, workout: 'Push', workoutDone: true })
})
