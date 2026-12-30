import { createHash, createPublicKey, verify } from 'node:crypto'
import { Hono, type Context } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { html } from 'hono/html'
import { newId } from '@openlife/shared/schema.ts'
import { Limiter, clientIp, secret, sha, shortCode, type Auth, type Env } from './auth.ts'
import { config } from './config.ts'
import { send } from './fetch.ts'

type Conf = NonNullable<typeof config.oidc>
type Doc = { issuer: string, authorization_endpoint: string, token_endpoint: string, jwks_uri: string, userinfo_endpoint?: string, token_endpoint_auth_methods_supported?: string[] }
type Claims = Record<string, any>
export class Refused extends Error {}
const ALGS: Record<string, { hash: string | null, kty: string, opt?: object }> = { RS256: { hash: 'sha256', kty: 'RSA' }, RS384: { hash: 'sha384', kty: 'RSA' }, RS512: { hash: 'sha512', kty: 'RSA' }, PS256: { hash: 'sha256', kty: 'RSA', opt: { padding: 6, saltLength: 32 } }, ES256: { hash: 'sha256', kty: 'EC', opt: { dsaEncoding: 'ieee-p1363' } }, ES384: { hash: 'sha384', kty: 'EC', opt: { dsaEncoding: 'ieee-p1363' } }, EdDSA: { hash: null, kty: 'OKP' } }
const part = (s: string | undefined): Claims => { try { const x = JSON.parse(Buffer.from(s ?? '', 'base64url').toString('utf8')); if (x && typeof x === 'object') return x } catch { /* said below */ } throw new Refused('token') }

/** What we need of OpenID Connect: discovery, PKCE, state, nonce, and a token signed by the provider's own keys. */
export class Provider {
  c: Conf; doc: { at: number, v: Doc } | null = null; keys: { at: number, v: (JsonWebKey & { kid?: string, use?: string, alg?: string })[] } | null = null
  constructor(c: Conf) { this.c = c }
  private async json(url: string) { const r = await send(url, { trusted: true, max: 2e6 }); if (r.status !== 200) throw new Error(`http ${r.status}`); return JSON.parse(r.body.toString('utf8')) }
  async discover(): Promise<Doc> {
    if (this.doc && Date.now() - this.doc.at < 3600000) return this.doc.v
    const v = await this.json(`${this.c.issuer.replace(/\/+$/, '')}/.well-known/openid-configuration`) as Doc
    if (v.issuer !== this.c.issuer) throw new Refused('issuer')
    this.doc = { at: Date.now(), v }; return v
  }
  private async key(kid: string | undefined, kty: string) {
    const find = () => this.keys?.v.filter(k => k.kty === kty && (!k.use || k.use === 'sig') && (kid == null || k.kid === kid)) ?? []
    let l = find()
    // The provider changed its keys: look again, though not at every bad token.
    if (!l.length && (!this.keys || Date.now() - this.keys.at > 30000)) { this.keys = { at: Date.now(), v: (await this.json((await this.discover()).jwks_uri)).keys ?? [] }; l = find() }
    if (l.length !== 1) throw new Refused('key')
    return l[0]!
  }
  async check(token: string, nonce: string, now = Date.now()): Promise<Claims> {
    const [h, p, s, extra] = token.split('.'), head = part(h), alg = Object.hasOwn(ALGS, String(head.alg)) ? ALGS[head.alg]! : null
    if (!alg || !s || extra !== undefined || head.crit) throw new Refused('algorithm')
    const jwk = await this.key(head.kid, alg.kty); if (jwk.alg && jwk.alg !== head.alg) throw new Refused('algorithm')
    if (!verify(alg.hash, Buffer.from(`${h}.${p}`), { key: createPublicKey({ key: jwk as never, format: 'jwk' }), ...alg.opt }, Buffer.from(s, 'base64url'))) throw new Refused('signature')
    const x = part(p), t = now / 1000, aud = [x.aud].flat()
    if (x.iss !== this.c.issuer || !aud.includes(this.c.clientId) || (aud.length > 1 && x.azp !== this.c.clientId) || (x.azp != null && x.azp !== this.c.clientId)) throw new Refused('audience')
    if (typeof x.exp !== 'number' || x.exp < t - 60 || (typeof x.iat === 'number' && x.iat > t + 300) || (typeof x.nbf === 'number' && x.nbf > t + 60)) throw new Refused('expired')
    if (x.nonce !== nonce) throw new Refused('nonce')
    if (typeof x.sub !== 'string' || !x.sub) throw new Refused('token')
    return x
  }
  async trade(code: string, verifier: string, redirect: string, nonce: string): Promise<Claims> {
    const d = await this.discover(), basic = this.c.clientSecret && !(d.token_endpoint_auth_methods_supported && !d.token_endpoint_auth_methods_supported.includes('client_secret_basic')), enc = (s: string) => encodeURIComponent(s)
    const r = await send(d.token_endpoint, { method: 'POST', trusted: true, headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json', ...(basic ? { authorization: `Basic ${Buffer.from(`${enc(this.c.clientId)}:${enc(this.c.clientSecret!)}`).toString('base64')}` } : {}) },
      body: new URLSearchParams({ grant_type: 'authorization_code', code, code_verifier: verifier, redirect_uri: redirect, client_id: this.c.clientId, ...(this.c.clientSecret && !basic ? { client_secret: this.c.clientSecret } : {}) }).toString() })
    if (r.status !== 200) throw new Refused('code')
    const j = JSON.parse(r.body.toString('utf8')), claims = await this.check(String(j.id_token ?? ''), nonce)
    // Some providers only give groups and names here.
    if (d.userinfo_endpoint && j.access_token && ((this.c.groups.length && claims[this.c.groupsClaim] == null) || !claims.preferred_username)) {
      const u = await send(d.userinfo_endpoint, { trusted: true, headers: { authorization: `Bearer ${j.access_token}`, accept: 'application/json' } }).catch(() => null)
      if (u?.status === 200) try { const more = JSON.parse(u.body.toString('utf8')); if (more.sub === claims.sub) return { ...more, ...claims } } catch { /* the token alone is enough */ }
    }
    return claims
  }
  inGroup(x: Claims) { if (!this.c.groups.length) return true; const v = x[this.c.groupsClaim], l = Array.isArray(v) ? v.map(String) : typeof v === 'string' ? v.split(/[\s,]+/) : []; return this.c.groups.some(g => l.includes(g)) }
}

export function oidc(auth: Auth, enter: (c: Context<Env>, u: { id: string, name: string, admin: boolean }) => void) {
  const app = new Hono<Env>(), conf = config.oidc; if (!conf) return app
  const p = new Provider(conf), tries = new Limiter(30, 15 * 60000), COOKIE = config.https ? '__Host-ol-sso' : 'ol-sso', redirect = `${config.publicUrl}/api/auth/oidc/callback`, home = (c: Context, q: string) => c.redirect(`/?${q}`, 302)
  app.get('/api/auth/oidc/start', async c => {
    if (!tries.ok(clientIp(c))) return home(c, 'sso=slow_down')
    // Joining an account needs its own page to ask, not a link somebody else made.
    const me = c.req.query('link') ? auth.fromCookie(c) : null; if (c.req.query('link') && (!me || (c.req.header('sec-fetch-site') ?? 'same-origin') !== 'same-origin')) return home(c, 'sso=expired')
    try {
      const d = await p.discover(), state = secret(), nonce = secret(), verifier = secret(48), bind = secret(), next = c.req.query('next')
      auth.code('oidc', state, 600000, me?.user.id ?? null, { nonce, verifier, bind: sha(bind), app: !!c.req.query('app'), next: next?.startsWith('/oauth/authorize?') ? next : null })
      setCookie(c, COOKIE, bind, { httpOnly: true, secure: config.https, sameSite: 'Lax', path: '/', maxAge: 600 })
      const u = new URL(d.authorization_endpoint); for (const [k, v] of Object.entries({ response_type: 'code', client_id: conf.clientId, redirect_uri: redirect, scope: conf.scopes, state, nonce, code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256' })) u.searchParams.set(k, v)
      return c.redirect(u.href, 302)
    } catch (e) { console.error('oidc', (e as Error).message); return home(c, 'sso=unreachable') }
  })
  app.get('/api/auth/oidc/callback', async c => {
    const bind = getCookie(c, COOKIE); deleteCookie(c, COOKIE, { path: '/', secure: config.https })
    if (!tries.ok(clientIp(c))) return home(c, 'sso=slow_down')
    const r = auth.take('oidc', c.req.query('state') ?? '')
    // The browser that comes back must be the one that left.
    if (!r || !bind || sha(bind) !== r.data.bind) return home(c, 'sso=expired')
    const code = c.req.query('code'); if (!code) return home(c, 'sso=refused')
    let x: Claims; try { x = await p.trade(code, r.data.verifier, redirect, r.data.nonce) } catch (e) { console.error('oidc', (e as Error).message); return home(c, e instanceof Refused ? 'sso=refused' : 'sso=unreachable') }
    if (!p.inGroup(x)) return home(c, 'sso=group')
    const db = auth.db, known = db.prepare('SELECT u.id,u.name,u.admin FROM oidc_ids o JOIN users u ON u.id=o.user_id WHERE o.issuer=? AND o.sub=?').get(conf.issuer, x.sub) as { id: string, name: string, admin: number } | undefined
    if (r.userId) {
      if (known && known.id !== r.userId) return home(c, 'sso=taken')
      if (!known) db.prepare('INSERT INTO oidc_ids(issuer,sub,user_id,created) VALUES(?,?,?,?)').run(conf.issuer, x.sub, r.userId, Date.now())
      c.set('user', { id: r.userId, name: (db.prepare('SELECT name FROM users WHERE id=?').get(r.userId) as { name: string }).name, admin: false }); c.set('note', `${conf.name} +`)
      return c.redirect('/#/devices', 302)
    }
    let u = known && { ...known, admin: !!known.admin }
    if (!u) {
      // Everybody at a public provider could come in, so a new account needs a group, or a clear yes from the owner.
      if (auth.count() === 0) return home(c, 'sso=setup')
      if (!conf.groups.length && !conf.signup && config.registration !== 'open') return home(c, 'sso=unknown')
      const base = String(x.preferred_username ?? x.name ?? '').replace(/@.*$/, '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 34) || 'user'; let name = base.length < 2 ? `${base}-1` : base
      for (let i = 2; auth.userByName(name); i++) name = `${base}-${i}`
      u = { id: newId(), name, admin: false }
      db.prepare('INSERT INTO users(id,name,pass,admin,created) VALUES(?,?,NULL,0,?)').run(u.id, u.name, Date.now()); db.prepare('INSERT INTO oidc_ids(issuer,sub,user_id,created) VALUES(?,?,?,?)').run(conf.issuer, x.sub, u.id, Date.now())
    }
    c.set('user', u); c.set('note', conf.name)
    if (r.data.app) {
      const pair = shortCode(); auth.code('pair', pair, 600000, u.id)
      c.header('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
      return c.html(html`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>openLife</title><style>:root{color-scheme:light dark}body{font:17px/1.5 system-ui;margin:0;min-height:100dvh;display:grid;place-items:center;background:light-dark(#eef1f6,#0d111c);color:light-dark(#141a2a,#edf1fa);text-align:center}main{padding:2rem}b{display:block;font:700 2.2rem ui-monospace,monospace;letter-spacing:.12em;margin:1rem 0;user-select:all}</style><main>${u.name}<b>${pair.slice(0, 4)}-${pair.slice(4)}</b>Tape ce code dans l’app openLife.<br>Type this code in the openLife app.</main></html>`)
    }
    enter(c, u); return c.redirect(r.data.next ?? '/?sso=ok', 302)
  })
  app.get('/api/auth/oidc', auth.required, c => c.json({ name: conf.name, linked: !!auth.db.prepare('SELECT 1 FROM oidc_ids WHERE user_id=? AND issuer=?').get(c.var.user.id, conf.issuer), password: !!auth.userByName(c.var.user.name)?.pass }))
  app.delete('/api/auth/oidc', auth.required, c => {
    // Never leave somebody without a way back in.
    if (!auth.userByName(c.var.user.name)?.pass && !auth.db.prepare('SELECT 1 FROM passkeys WHERE user_id=?').get(c.var.user.id)) return c.json({ error: 'password_first' }, 409)
    auth.db.prepare('DELETE FROM oidc_ids WHERE user_id=? AND issuer=?').run(c.var.user.id, conf.issuer); return c.json({ ok: true })
  })
  return app
}
