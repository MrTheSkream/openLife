import { Hono, type MiddlewareHandler } from 'hono'
import { z } from 'zod'
import { plain, searchCatalog, type CatalogRow } from '@openlife/shared/foods.ts'
import { TABLE_LIMIT, foodOf, keyOf, rowOf, type TableFood } from '@openlife/shared/foodtable.ts'
import { newId, nutrients } from '@openlife/shared/schema.ts'
import { Limiter, type Env } from './auth.ts'
import { tx, type Db } from './db.ts'
import type { Hit } from './foods.ts'

/** Everything is searched in memory: these limits keep a small server small. */
const MAX_TABLES = 20, MAX_FOODS = 40000
export const tableFood = z.object({ name: z.string().trim().min(1).max(200), en: z.string().max(200).optional(), brand: z.string().max(120).optional(), barcode: z.string().regex(/^\d{6,14}$/).optional(), portion: z.number().min(0.1).max(10000).optional(), per100: nutrients.refine(n => n.energy != null && n.energy <= 950) })
export type TableInfo = { id: string, name: string, source: string, count: number, created: number, by: string }
type Line = { food: TableFood, from: string }
export class TooMany extends Error {}

/** Tables of foods shared by everybody on this server. Only the administrator adds or removes them. */
export class FoodTables {
  db: Db; private memo: { rows: CatalogRow[], of: Map<string, Line> } | null = null
  constructor(db: Db) { this.db = db }
  list(): TableInfo[] { return this.db.prepare('SELECT id,name,source,count,created,by_name AS "by" FROM food_tables ORDER BY name COLLATE NOCASE').all() as TableInfo[] }
  private all() {
    if (this.memo) return this.memo
    const rows: CatalogRow[] = [], of = new Map<string, Line>()
    for (const r of this.db.prepare('SELECT f.table_id t,f.key k,f.data d,x.name n FROM table_foods f JOIN food_tables x ON x.id=f.table_id').iterate() as Iterable<{ t: string, k: string, d: string, n: string }>) { const food = JSON.parse(r.d) as TableFood, id = `srv-${r.t}-${r.k}`; of.set(id, { food, from: r.n }); rows.push(rowOf(food, id)) }
    return this.memo = { rows, of }
  }
  private hit = (id: string, l: Line, lang: 'fr' | 'en'): Hit => ({ id, ...foodOf(l.food, lang, { source: 'server', from: l.from }) })
  search(q: string, limit = 20, lang: 'fr' | 'en' = 'fr'): Hit[] { const { rows, of } = this.all(); return rows.length && plain(q).length > 1 ? searchCatalog(rows, q, limit, lang).map(r => this.hit(r[0], of.get(r[0])!, lang)) : [] }
  get(id: string, lang: 'fr' | 'en' = 'fr'): Hit | undefined { const l = this.all().of.get(id); return l && this.hit(id, l, lang) }
  byBarcode(code: string, lang: 'fr' | 'en' = 'fr'): Hit | undefined { const r = this.db.prepare('SELECT table_id t,key k FROM table_foods WHERE barcode=? LIMIT 1').get(code) as { t: string, k: string } | undefined; return r && this.get(`srv-${r.t}-${r.k}`, lang) }
  /** A table that comes back under the same name takes the place of the old one; foods that stayed keep their id. */
  add(name: string, source: string, foods: TableFood[], by: string): TableInfo & { replaced: boolean } {
    const old = this.db.prepare('SELECT id,count FROM food_tables WHERE name=?').get(name) as { id: string, count: number } | undefined, id = old?.id ?? newId(), lines = new Map(foods.map(f => [keyOf(f), f]))
    const { n, total } = this.db.prepare('SELECT count(*) n,coalesce(sum(count),0) total FROM food_tables').get() as { n: number, total: number }
    if ((!old && n >= MAX_TABLES) || total - (old?.count ?? 0) + lines.size > MAX_FOODS) throw new TooMany()
    const t = { id, name, source, count: lines.size, created: Date.now(), by }
    tx(this.db, () => {
      if (old) this.db.prepare('DELETE FROM food_tables WHERE id=?').run(id)
      this.db.prepare('INSERT INTO food_tables(id,name,source,count,created,by_name) VALUES(?,?,?,?,?,?)').run(id, name, source, lines.size, t.created, by)
      const put = this.db.prepare('INSERT INTO table_foods(table_id,key,barcode,data) VALUES(?,?,?,?)'); for (const [k, f] of lines) put.run(id, k, f.barcode ?? null, JSON.stringify(f))
    })
    this.memo = null; return { ...t, replaced: !!old }
  }
  remove(id: string): string | null { const t = this.db.prepare('SELECT name FROM food_tables WHERE id=?').get(id) as { name: string } | undefined; if (!t) return null; this.db.prepare('DELETE FROM food_tables WHERE id=?').run(id); this.memo = null; return t.name }
}
export function tableRoutes(tables: FoodTables, need: MiddlewareHandler<Env>) {
  const app = new Hono<Env>(), hits = new Limiter(400, 60000), admin: MiddlewareHandler<Env> = async (c, next) => c.var.user.admin && !c.get('grants') ? next() : c.json({ error: 'admin' }, 403)
  app.get('/api/foods/tables', need, c => c.json({ tables: tables.list().map(({ id, name, source, count }) => ({ id, name, source, count })) }))
  app.get('/api/foods/shared', need, c => {
    if (!hits.ok(c.var.user.id)) return c.json({ error: 'slow_down' }, 429)
    return c.json({ foods: tables.search((c.req.query('q') ?? '').slice(0, 100), 20, c.req.query('lang') === 'en' ? 'en' : 'fr') })
  })
  app.get('/api/admin/tables', need, admin, c => c.json({ tables: tables.list(), max: MAX_FOODS }))
  app.post('/api/admin/tables', need, admin, async c => {
    const b = z.object({ name: z.string().trim().min(2).max(80), source: z.string().trim().max(200).default(''), foods: z.array(tableFood).min(1).max(TABLE_LIMIT) }).safeParse(await c.req.json().catch(() => null)); if (!b.success) return c.json({ error: 'invalid' }, 400)
    try { const t = tables.add(b.data.name, b.data.source, b.data.foods as TableFood[], c.var.user.name); c.set('note', `${t.name} (${t.count})`); return c.json(t) } catch (e) { if (e instanceof TooMany) return c.json({ error: 'full' }, 409); throw e }
  })
  app.delete('/api/admin/tables/:id', need, admin, c => { const n = tables.remove(c.req.param('id')); if (!n) return c.json({ error: 'missing' }, 404); c.set('note', n); return c.json({ ok: true }) })
  return app
}
