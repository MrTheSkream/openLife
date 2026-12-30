import { createHash, generateKeyPairSync, sign as rsa, type KeyObject } from 'node:crypto'
import { afterAll, beforeEach, expect, test } from 'vitest'
import { client, fake } from './helpers.ts'

const good = generateKeyPairSync('rsa', { modulusLength: 2048 }), evil = generateKeyPairSync('rsa', { modulusLength: 2048 }), b64 = (o: object | Buffer) => (Buffer.isBuffer(o) ? o : Buffer.from(JSON.stringify(o))).toString('base64url')
const jwt = (claims: object, o: { key?: KeyObject, head?: object } = {}) => { const h = { alg: 'RS256', kid: 'k1', ...o.head }, m = `${b64(h)}.${b64(claims)}`; return `${m}.${b64(rsa('sha256', Buffer.from(m), o.key ?? good.privateKey))}` }
let claims: (nonce: string) => object, make = (c: object) => jwt(c), challenge = '', info: object = {}
const idp = await fake(r => {
  if (r.url.endsWith('openid-configuration')) return { body: JSON.stringify({ issuer: idp.url, authorization_endpoint: `${idp.url}/auth`, token_endpoint: `${idp.url}/token`, jwks_uri: `${idp.url}/keys`, userinfo_endpoint: `${idp.url}/me` }) }
  if (r.url === '/keys') return { body: JSON.stringify({ keys: [{ ...good.publicKey.export({ format: 'jwk' }), kid: 'k1', use: 'sig', alg: 'RS256' }] }) }
  if (r.url === '/me') return { body: JSON.stringify(info) }
  const b = new URLSearchParams(r.body.toString()), ok = createHash('sha256').update(b.get('code_verifier') ?? '').digest('base64url') === challenge && r.headers.authorization === `Basic ${Buffer.from('openlife:sh%2Bh').toString('base64')}`
  return ok ? { body: JSON.stringify({ access_token: 'at', id_token: make(claims(b.get('code')!)) }) } : { status: 400, body: '{}' }
})
Object.assign(process.env, { PUBLIC_URL: 'https://life.test', FOOD_LOOKUP: 'off', REGISTRATION: 'invite', TRUST_PROXY: 'true', OIDC_ISSUER: idp.url, OIDC_CLIENT_ID: 'openlife', OIDC_CLIENT_SECRET: 'sh+h', OIDC_GROUPS: 'family, gym', OIDC_NAME: 'Maison' })
const { buildApp } = await import('../server/src/app.ts'), { openDb } = await import('../server/src/db.ts')
let s: ReturnType<typeof buildApp>
const { call, signup, elsewhere } = client(() => s), base = (nonce: string) => ({ iss: idp.url, aud: 'openlife', sub: 'u-1', exp: Date.now() / 1000 + 300, iat: Date.now() / 1000, nonce, groups: ['family'], preferred_username: 'Zoé@home' })
afterAll(() => idp.close())
beforeEach(() => { elsewhere(); s = buildApp(openDb(':memory:'), { setupCode: 'SETUP12345' }); claims = base; make = c => jwt(c); info = {} })
const cookieOf = (h: Headers, name: string) => h.getSetCookie().find(c => c.startsWith(`${name}=`))?.split(';')[0] ?? ''
/** Leaves for the provider and comes back, the way a browser does. The provider's "code" carries the nonce. */
async function round(o: { q?: string, cookie?: string, drop?: boolean, state?: string } = {}) {
  const a = await call(`/api/auth/oidc/start${o.q ?? ''}`, { headers: { cookie: o.cookie ?? '' } }), u = new URL(a.h.get('location')!, 'https://life.test'); if (!u.searchParams.has('state')) return a
  challenge = u.searchParams.get('code_challenge')!; expect(u.searchParams.get('code_challenge_method')).toBe('S256')
  return call(`/api/auth/oidc/callback?state=${o.state ?? u.searchParams.get('state')}&code=${u.searchParams.get('nonce')}`, { headers: { cookie: o.drop ? '' : `${cookieOf(a.h, '__Host-ol-sso')}; ${o.cookie ?? ''}` } })
}
const to = (r: { h: Headers }) => r.h.get('location')
test('in, with an account made on the way, and the same account next time', async () => {
  expect(to(await round())).toBe('/?sso=setup'); await signup('ada', 'SETUP12345'); expect((await call('/api/info')).j.sso).toBe('Maison')
  const r = await round(); expect(to(r)).toBe('/?sso=ok'); const me = (await call('/api/me', { headers: { cookie: cookieOf(r.h, '__Host-ol') } })).j; expect(me.user).toMatchObject({ name: 'Zoé', admin: false })
  const again = await round({ q: '?next=/oauth/authorize?x=1' }); expect(to(again)).toBe('/oauth/authorize?x=1'); expect((await call('/api/me', { headers: { cookie: cookieOf(again.h, '__Host-ol') } })).j.user.id).toBe(me.user.id); expect(to(await round({ q: '?next=https://evil.test' }))).toBe('/?sso=ok')
})
test('a name already taken never opens somebody else’s account', async () => { await signup('ada', 'SETUP12345'); claims = n => ({ ...base(n), preferred_username: 'ada' }); const r = await round(); expect((await call('/api/me', { headers: { cookie: cookieOf(r.h, '__Host-ol') } })).j.user).toMatchObject({ name: 'ada-2', admin: false }) })
test('groups: from the token, or from the provider’s user page, never from another person’s', async () => {
  await signup('ada', 'SETUP12345'); claims = n => ({ ...base(n), groups: ['family-friends'] }); expect(to(await round())).toBe('/?sso=group')
  claims = n => { const { groups: _, ...x } = base(n); return x }; info = { sub: 'u-1', groups: ['gym'] }; expect(to(await round())).toBe('/?sso=ok'); info = { sub: 'u-9', groups: ['gym'] }; expect(to(await round())).toBe('/?sso=group')
  // Taken out of the group later: the known account no longer opens this way.
  claims = n => ({ ...base(n), groups: [] }); expect(to(await round())).toBe('/?sso=group')
})
test('state, browser and one use only', async () => {
  await signup('ada', 'SETUP12345'); expect(to(await round({ drop: true }))).toBe('/?sso=expired'); expect(to(await round({ state: 'made-up' }))).toBe('/?sso=expired')
  const a = await call('/api/auth/oidc/start'), u = new URL(to(a)!), c = cookieOf(a.h, '__Host-ol-sso'), go = () => call(`/api/auth/oidc/callback?state=${u.searchParams.get('state')}&code=${u.searchParams.get('nonce')}`, { headers: { cookie: c } }); challenge = u.searchParams.get('code_challenge')!
  expect(to(await go())).toBe('/?sso=ok'); expect(to(await go())).toBe('/?sso=expired')
})
test('a token that is not exactly right is refused', async () => {
  await signup('ada', 'SETUP12345')
  const bad: [string, () => void][] = [['nonce', () => { claims = () => base('other') }], ['issuer', () => { claims = n => ({ ...base(n), iss: 'https://evil.test' }) }], ['audience', () => { claims = n => ({ ...base(n), aud: 'someone-else' }) }], ['two audiences', () => { claims = n => ({ ...base(n), aud: ['openlife', 'x'] }) }], ['expired', () => { claims = n => ({ ...base(n), exp: Date.now() / 1000 - 600 }) }], ['no end', () => { claims = n => ({ ...base(n), exp: undefined }) }],
    ['another key', () => { make = c => jwt(c, { key: evil.privateKey }) }], ['unknown key', () => { make = c => jwt(c, { head: { kid: 'k2' } }) }], ['no algorithm', () => { make = c => `${b64({ alg: 'none' })}.${b64(c)}.` }], ['HMAC with the public key', () => { make = c => jwt(c, { head: { alg: 'HS256' } }) }], ['algorithm of an object', () => { make = c => jwt(c, { head: { alg: 'constructor' } }) }], ['changed after signing', () => { make = c => { const [h, , x] = jwt(c).split('.'); return `${h}.${b64({ ...c, sub: 'admin' })}.${x}` } }]]
  for (const [why, set] of bad) { claims = base; make = c => jwt(c); set(); elsewhere(); expect(to(await round()), why).toBe('/?sso=refused') }
  expect((s.store.db.prepare('SELECT count(*) n FROM users').get() as { n: number }).n).toBe(1)
})
test('joining an existing account, leaving it, and the code for the phone', async () => {
  await signup('ada', 'SETUP12345'); const cookie = cookieOf((await call('/api/auth/login', { body: { name: 'ada', password: 'long enough pass' } })).h, '__Host-ol'), site = { 'sec-fetch-site': 'cross-site' }
  expect(to(await call('/api/auth/oidc/start?link=1', { headers: { cookie, ...site } }))).toBe('/?sso=expired'); expect(to(await call('/api/auth/oidc/start?link=1'))).toBe('/?sso=expired')
  expect(to(await round({ q: '?link=1', cookie }))).toBe('/#/devices'); expect((await call('/api/auth/oidc', { headers: { cookie } })).j).toEqual({ name: 'Maison', linked: true, password: true })
  const r = await round(); expect((await call('/api/me', { headers: { cookie: cookieOf(r.h, '__Host-ol') } })).j.user.name).toBe('ada')
  const page = await round({ q: '?app=1' }), code = page.text.match(/<b>([A-Z0-9-]{9})<\/b>/)![1]; expect(cookieOf(page.h, '__Host-ol')).toBe(''); expect((await call('/api/auth/code', { body: { code, device: 'phone' } })).j.user.name).toBe('ada')
  expect((await call('/api/auth/oidc', { method: 'DELETE', headers: { cookie, origin: 'https://life.test' } })).status).toBe(200)
  // Made by the provider and without a password: it cannot be cut off, and a password can be chosen right after signing in.
  claims = n => ({ ...base(n), sub: 'u-2', preferred_username: 'neo' }); const n = await round(), c2 = cookieOf(n.h, '__Host-ol'), h = { cookie: c2, origin: 'https://life.test' }; expect((await call('/api/auth/oidc', { method: 'DELETE', headers: h })).status).toBe(409)
  s.store.db.prepare('UPDATE sessions SET created=1').run(); expect((await call('/api/me/password', { headers: h, body: { old: '', password: 'a brand new one' } })).j.error).toBe('sign_in_again')
  const c3 = cookieOf((await round()).h, '__Host-ol'); expect((await call('/api/me/password', { headers: { ...h, cookie: c3 }, body: { old: '', password: 'a brand new one' } })).status).toBe(200); expect((await call('/api/auth/login', { body: { name: 'neo', password: 'a brand new one' } })).status).toBe(200)
})
