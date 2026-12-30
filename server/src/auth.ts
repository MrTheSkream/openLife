import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import type { Context, MiddlewareHandler } from 'hono'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import { cleanGrants, type Grants } from '@openlife/shared/access.ts'
import { doorOpen } from './access.ts'
import { config } from './config.ts'
import type { Db } from './db.ts'

const kdf = promisify(scrypt) as (p: string, s: Buffer, n: number, o: object) => Promise<Buffer>
const COST = { N: 1 << 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 }
export const sha = (s: string) => createHash('sha256').update(s).digest('hex')
export const secret = (n = 32) => randomBytes(n).toString('base64url')
export async function hashPassword(p: string) { const s = randomBytes(16); return `s1$${s.toString('base64')}$${(await kdf(p.normalize('NFKC'), s, 32, COST)).toString('base64')}` }
const DUMMY = `s1$${randomBytes(16).toString('base64')}$${randomBytes(32).toString('base64')}`
/** Takes the same time whether or not the account exists. */
export async function checkPassword(p: string, stored: string | null | undefined) {
  const [, s, h] = (stored ?? DUMMY).split('$'), want = Buffer.from(h!, 'base64')
  return timingSafeEqual(await kdf(p.normalize('NFKC'), Buffer.from(s!, 'base64'), 32, COST), want) && !!stored
}

export type User = { id: string, name: string, admin: boolean }
export type SessionKind = 'web' | 'device' | 'mcp' | 'refresh'
/** `grants` is set for a limited token only; `note` is what the activity log adds to the line. */
export type Env = { Variables: { user: User, session: { hash: string, kind: SessionKind | 'token' }, grants?: Grants | undefined, note?: string | undefined } }
const COOKIE = config.https ? '__Host-ol' : 'ol'

export class Auth {
  db: Db
  constructor(db: Db) { this.db = db }
  issue(user: string, kind: SessionKind, label: string, ttlMs = config.sessionDays * 86400000, clientId: string | null = null) {
    const token = `ol_${secret()}`, now = Date.now()
    this.db.prepare('INSERT INTO sessions(hash,user_id,kind,label,client_id,created,used,expires) VALUES(?,?,?,?,?,?,?,?)').run(sha(token), user, kind, label.slice(0, 80), clientId, now, now, now + ttlMs)
    return token
  }
  find(token: string, kinds: SessionKind[]): { user: User, hash: string, kind: SessionKind, clientId: string | null } | null {
    const r = this.db.prepare('SELECT s.hash,s.kind,s.used,s.expires,s.client_id,u.id,u.name,u.admin FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.hash=?').get(sha(token)) as any
    if (!r || r.expires < Date.now() || !kinds.includes(r.kind)) return null
    if (Date.now() - r.used > 3600000) {
      const slide = r.kind === 'web' || r.kind === 'device'
      this.db.prepare('UPDATE sessions SET used=?, expires=? WHERE hash=?').run(Date.now(), slide ? Date.now() + config.sessionDays * 86400000 : r.expires, r.hash)
    }
    return { user: { id: r.id, name: r.name, admin: !!r.admin }, hash: r.hash, kind: r.kind, clientId: r.client_id }
  }
  /** A limited token made in Settings: the drawers it opens come with it, and it only opens those. */
  issueToken(user: string, label: string, grants: Grants, days: number | null) {
    const token = `olp_${secret()}`, now = Date.now()
    this.db.prepare('INSERT INTO api_tokens(hash,user_id,label,grants,created,expires) VALUES(?,?,?,?,?,?)').run(sha(token), user, label.slice(0, 60), JSON.stringify(grants), now, days ? now + days * 86400000 : null)
    return token
  }
  findToken(token: string): { user: User, hash: string, grants: Grants } | null {
    if (!token.startsWith('olp_')) return null
    const r = this.db.prepare('SELECT t.hash,t.grants,t.used,t.expires,u.id,u.name FROM api_tokens t JOIN users u ON u.id=t.user_id WHERE t.hash=?').get(sha(token)) as any
    if (!r || (r.expires && r.expires < Date.now())) return null
    if (Date.now() - (r.used ?? 0) > 60000) this.db.prepare('UPDATE api_tokens SET used=? WHERE hash=?').run(Date.now(), r.hash)
    // Never an administrator, whoever made it.
    return { user: { id: r.id, name: r.name, admin: false }, hash: r.hash, grants: cleanGrants(JSON.parse(r.grants)) }
  }
  revoke(hash: string) { this.db.prepare('DELETE FROM sessions WHERE hash=?').run(hash) }
  /** One-time secrets: sign-in codes, invites, OAuth codes, passkey challenges. Only their hash is stored. */
  code(kind: string, value: string, ttlMs: number, user: string | null = null, data: unknown = null) {
    this.db.prepare('DELETE FROM codes WHERE expires<?').run(Date.now())
    this.db.prepare('INSERT INTO codes(hash,kind,user_id,data,expires) VALUES(?,?,?,?,?)').run(sha(`${kind}:${value}`), kind, user, data == null ? null : JSON.stringify(data), Date.now() + ttlMs)
    return value
  }
  take(kind: string, value: string): { userId: string | null, data: any } | null {
    const r = this.db.prepare('DELETE FROM codes WHERE hash=? RETURNING user_id,data,expires').get(sha(`${kind}:${value}`)) as any
    return r && r.expires >= Date.now() ? { userId: r.user_id, data: r.data ? JSON.parse(r.data) : null } : null
  }
  userByName(name: string) { return this.db.prepare('SELECT id,name,pass,admin FROM users WHERE name=?').get(name) as { id: string, name: string, pass: string | null, admin: number } | undefined }
  count() { return (this.db.prepare('SELECT count(*) n FROM users').get() as { n: number }).n }

  setCookie(c: Context, token: string) { setCookie(c, COOKIE, token, { httpOnly: true, secure: config.https, sameSite: 'Lax', path: '/', maxAge: config.sessionDays * 86400 }) }
  clearCookie(c: Context) { deleteCookie(c, COOKIE, { path: '/', secure: config.https }) }
  fromCookie(c: Context) { const t = getCookie(c, COOKIE); return t ? this.find(t, ['web']) : null }

  required: MiddlewareHandler<Env> = async (c, next) => {
    const h = c.req.header('authorization'), bearer = h?.startsWith('Bearer ') ? h.slice(7) : null
    const t = bearer && this.findToken(bearer)
    if (t) {
      if (!doorOpen(c.req.method, c.req.path, t.grants)) return c.json({ error: 'scope' }, 403)
      c.set('user', t.user); c.set('session', { hash: t.hash, kind: 'token' }); c.set('grants', t.grants)
      return next()
    }
    const s = bearer ? this.find(bearer, ['device']) : this.fromCookie(c)
    if (!s) return c.json({ error: 'signed_out' }, 401)
    if (!bearer && !sameOrigin(c)) return c.json({ error: 'origin' }, 403)
    c.set('user', s.user); c.set('session', { hash: s.hash, kind: s.kind })
    await next()
  }
}
/** Cookies travel by themselves, so a change made with one must come from our own pages. */
export function sameOrigin(c: Context) {
  if (c.req.method === 'GET' || c.req.method === 'HEAD') return true
  return c.req.header('origin') === config.publicUrl
}
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const shortCode = (n = 8) => Array.from({ length: n }, () => LETTERS[randomInt(LETTERS.length)]).join('')
export const cleanCode = (s: unknown) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')

export function clientIp(c: Context): string {
  const f = config.trustProxy ? c.req.header('x-forwarded-for')?.split(',').at(-1)?.trim() : null
  return f || (c.env as any)?.incoming?.socket?.remoteAddress || 'local'
}
/** Sliding window kept in memory: `max` tries per `ms` for one key. */
export class Limiter {
  hits = new Map<string, number[]>(); max: number; ms: number
  constructor(max: number, ms: number) { this.max = max; this.ms = ms }
  ok(key: string) {
    const now = Date.now(), l = (this.hits.get(key) ?? []).filter(t => now - t < this.ms)
    if (this.hits.size > 5000) this.hits.clear()
    if (l.length >= this.max) { this.hits.set(key, l); return false }
    l.push(now); this.hits.set(key, l); return true
  }
}
