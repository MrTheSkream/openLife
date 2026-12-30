import { Hono, type MiddlewareHandler } from 'hono'
import { z } from 'zod'
import { Limiter, type Env } from './auth.ts'
import { config } from './config.ts'

/** Passes one page of the person's own Hevy history to their browser. The key is used for this request and never kept. */
export function hevy(need: MiddlewareHandler<Env>) {
  const app = new Hono<Env>(), pages = new Limiter(600, 3600000)
  app.post('/api/import/hevy', need, async c => {
    const b = z.object({ key: z.string().trim().min(8).max(200).regex(/^[\w-]+$/), page: z.number().int().min(1).max(2000) }).safeParse(await c.req.json().catch(() => null)); if (!b.success) return c.json({ error: 'key' }, 400)
    if (!pages.ok(c.var.user.id)) return c.json({ error: 'slow_down' }, 429)
    try {
      const r = await fetch(`${config.hevyUrl}/v1/workouts?page=${b.data.page}&pageSize=10`, { headers: { 'api-key': b.data.key, accept: 'application/json' }, redirect: 'error', signal: AbortSignal.timeout(15000) })
      if (r.status === 401 || r.status === 403) return c.json({ error: 'key' }, 400)
      // Hevy answers 404 past the last page.
      if (r.status === 404) return c.json({ workouts: [], pages: b.data.page - 1 })
      if (!r.ok) return c.json({ error: r.status === 429 ? 'slow_down' : 'unreachable' }, r.status === 429 ? 429 : 502)
      const j = await r.json() as any; return c.json({ workouts: Array.isArray(j?.workouts) ? j.workouts : [], pages: Number(j?.page_count) || b.data.page })
    } catch { return c.json({ error: 'unreachable' }, 502) }
  })
  return app
}
