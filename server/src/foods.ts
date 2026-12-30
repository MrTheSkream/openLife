import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { fromOff, searchCatalog, toFood, type CatalogRow } from '@openlife/shared/foods.ts'
import type { Food } from '@openlife/shared/schema.ts'
import { config } from './config.ts'

export const catalogFile = fileURLToPath(new URL('../../shared/data/ciqual.json', import.meta.url))
export const catalog = JSON.parse(readFileSync(catalogFile, 'utf8')) as CatalogRow[]
export type Hit = Food & { id: string }
export const searchLocal = (q: string, limit = 20, lang: 'fr' | 'en' = 'fr'): Hit[] => searchCatalog(catalog, q, limit, lang).map(r => ({ id: `ciqual-${r[0]}`, ...toFood(r, lang) }))

const FIELDS = 'code,product_name,product_name_fr,product_name_en,brands,nutriments,serving_quantity,product_quantity,product_quantity_unit,nutriscore_grade,nova_group,allergens_tags'
const cache = new Map<string, { at: number, v: Hit[] }>()
/** Only the words typed or the barcode leave the server: never who asks. */
async function off(url: string, pick: (j: any) => any[]): Promise<Hit[]> {
  if (config.offline) return []
  const c = cache.get(url)
  if (c && Date.now() - c.at < 86400000) return c.v
  const r = await fetch(url, { headers: { 'user-agent': config.offUserAgent }, signal: AbortSignal.timeout(8000) })
  if (r.status === 404) return []
  if (!r.ok) throw new Error(`Open Food Facts ${r.status}`)
  const v = pick(await r.json()).flatMap(p => { const f = fromOff(p); return f ? [{ id: `off-${f.sourceId}`, ...f }] : [] })
  if (cache.size > 2000) cache.clear()
  cache.set(url, { at: Date.now(), v })
  return v
}
/** `country` is the Open Food Facts name ("france"); without one, or with "world", products of every country. */
export const searchOff = (q: string, limit = 20, country?: string) => off(`https://search.openfoodfacts.org/search?q=${encodeURIComponent(q.replace(/["\\:()[\]{}]/g, ' ').slice(0, 100) + (country && country !== 'world' && /^[a-z-]{2,40}$/.test(country) ? ` countries:"en:${country}"` : ''))}&langs=fr,en&page_size=${limit}&fields=${FIELDS}`, j => j.hits ?? [])
export const byBarcode = async (code: string) => (await off(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${FIELDS}`, j => j.status === 1 && j.product ? [{ code, ...j.product }] : []))[0] ?? null
