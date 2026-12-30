import type { MiddlewareHandler } from 'hono'
import { clientIp, type Env } from './auth.ts'
import type { Db } from './db.ts'

const KEEP = 180 * 86400000
/** What the administrator can look back on: who signed in, and what changed around accounts and access. Never what is in the records. */
const ACTIONS: [RegExp, string][] = [
  [/^POST \/api\/auth\/register$/, 'account.created'], [/^POST \/api\/auth\/(login|code|passkey)$/, 'signin'], [/^GET \/api\/auth\/oidc\/callback$/, 'signin'], [/^POST \/api\/auth\/logout$/, 'signout'],
  [/^POST \/api\/me\/password$/, 'password.changed'], [/^POST \/api\/me\/delete$/, 'account.deleted'], [/^POST \/api\/devices\/code$/, 'device.code'], [/^DELETE \/api\/devices\//, 'device.removed'], [/^POST \/api\/passkeys$/, 'passkey.added'], [/^DELETE \/api\/passkeys\//, 'passkey.removed'],
  [/^POST \/api\/admin\/invite$/, 'invite.created'], [/^PUT \/api\/admin\/users\//, 'role.changed'], [/^(POST|PUT) \/api\/admin\/clubs/, 'club.changed'], [/^DELETE \/api\/admin\/clubs\//, 'club.deleted'], [/^POST \/api\/admin\/tables$/, 'foodtable.added'], [/^DELETE \/api\/admin\/tables\//, 'foodtable.removed'],
  [/^POST \/api\/tokens$/, 'token.created'], [/^DELETE \/api\/tokens\//, 'token.removed'], [/^POST \/api\/shares$/, 'share.created'], [/^DELETE \/api\/shares\//, 'share.removed'], [/^GET \/api\/export$/, 'export'],
  [/^POST \/api\/hooks$/, 'webhook.added'], [/^DELETE \/api\/hooks\/[^/]+$/, 'webhook.removed'], [/^PUT \/api\/backup$/, 'backup.connected'], [/^DELETE \/api\/backup$/, 'backup.removed'], [/^POST \/api\/backup\/restore$/, 'backup.restored'], [/^GET \/api\/strava\/callback$/, 'strava.connected'], [/^DELETE \/api\/strava$/, 'strava.removed'], [/^POST \/api\/calendar$/, 'calendar.created'], [/^DELETE \/api\/calendar$/, 'calendar.removed'],
  [/^POST \/api\/links$/, 'coach.joined'], [/^PUT \/api\/links\//, 'coach.sharing'], [/^DELETE \/api\/links\//, 'coach.left'], [/^(POST|PUT|DELETE) \/api\/coach\/members\//, 'coach.changed'],
]
export class Audit {
  db: Db
  constructor(db: Db) { this.db = db }
  add(action: string, who: { id: string, name: string } | null, note: string | null, ip: string | null) { this.db.prepare('INSERT INTO audit(at,user_id,name,action,note,ip) VALUES(?,?,?,?,?,?)').run(Date.now(), who?.id ?? null, who?.name ?? null, action, note?.slice(0, 200) ?? null, ip) }
  clean(now = Date.now()) { this.db.prepare('DELETE FROM audit WHERE at<?').run(now - KEEP) }
  list(before: number, n = 60) { return this.db.prepare('SELECT id,at,name,action,note,ip FROM audit WHERE id<? ORDER BY id DESC LIMIT ?').all(before, n) as { id: number, at: number, name: string | null, action: string, note: string | null, ip: string | null }[] }
  watch: MiddlewareHandler<Env> = async (c, next) => {
    await next()
    const a = ACTIONS.find(([r]) => r.test(`${c.req.method} ${c.req.path}`))?.[1]; if (!a) return
    if (a === 'backup.restored' && !c.get('note')) return
    const s = c.res.status, note = c.get('note') ?? null, u = c.get('user') ?? null
    // A name typed wrong could be a password typed in the wrong box: it is only kept when it is a real account.
    if (a === 'signin' && !u) this.add(s === 429 ? 'signin.slowed' : 'signin.failed', null, note, clientIp(c))
    else if (s < 400 && u) this.add(a, u, note, clientIp(c))
  }
}
