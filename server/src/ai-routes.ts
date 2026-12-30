import { Hono, type Context, type MiddlewareHandler } from 'hono'
import { z } from 'zod'
import { Ai, AiError, aiFail, aiSettings } from './ai.ts'
import type { Env } from './auth.ts'

/** Who answers, for everyone; how it is set up, for the administrator only. */
export function aiRoutes(ai: Ai, need: MiddlewareHandler<Env>) {
  const app = new Hono<Env>()
  const admin: MiddlewareHandler<Env> = async (c, next) => c.var.user.admin ? next() : c.json({ error: 'admin' }, 403)
  const tried = async (c: Context<Env>, f: () => Promise<Response>) => { try { return await f() } catch (e) { return aiFail(c, e) } }
  app.get('/api/ai', need, c => c.json(ai.status()))
  app.get('/api/admin/ai', need, admin, c => c.json(ai.settings()))
  app.put('/api/admin/ai', need, admin, c => tried(c, async () => {
    const p = aiSettings.safeParse(await c.req.json().catch(() => null)); if (!p.success) return c.json({ error: 'invalid' }, 400)
    ai.save(p.data); return c.json(ai.settings())
  }))
  app.delete('/api/admin/ai', need, admin, c => { ai.clear(); return c.json(ai.settings()) })
  app.get('/api/admin/ai/models', need, admin, c => tried(c, async () => c.json({ models: await ai.models() })))
  app.post('/api/admin/ai/test', need, admin, c => tried(c, async () => {
    const r = await ai.ask({ name: 'check', system: 'You check that a connection works.', messages: [{ role: 'user', content: 'Set "ok" to true.' }], schema: z.object({ ok: z.boolean() }), effort: 'low', maxTokens: 2000 })
    if (!r.ok) throw new AiError('bad_answer'); return c.json({ ok: true })
  }))
  return app
}
