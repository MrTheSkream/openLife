import { useEffect, useMemo, useState } from 'react'
import catalogUrl from '../../../shared/data/ciqual.json?url'
import { searchCatalog, searchFoods, toFood, type CatalogRow } from '@openlife/shared/foods.ts'
import type { DiaryEntry, Food, Nutrients, Rec } from '@openlife/shared/schema.ts'
import { scale } from '@openlife/shared/nutrition.ts'
import { api, isLocal } from './api.ts'
import { getLang } from './i18n.ts'
import { get, list, useList } from './store.ts'

export type Hit = Food & { id: string }
let rows: CatalogRow[] = [], loading: Promise<CatalogRow[]> | null = null
export const loadCatalog = () => loading ??= fetch(catalogUrl).then(r => r.json()).then(j => rows = j).catch(e => { loading = null; throw e })
export const searchLocal = (q: string, n = 30): Hit[] => searchCatalog(rows, q, n, getLang()).map(r => ({ id: `ciqual-${r[0]}`, ...toFood(r, getLang()) }))
export const catalogFood = (id: string): Hit | undefined => { const r = rows.find(x => `ciqual-${x[0]}` === id); return r && { id, ...toFood(r, getLang()) } }
export const foodById = (id: string): Hit | undefined => { const f = get('food', id); return f ? { id, ...f } : catalogFood(id) }

// The person's own foods can be a table of thousands: the list is only turned into foods when it changes.
const prepared = new WeakMap<Rec<'food'>[], Hit[]>()
const hitsOf = (l: Rec<'food'>[]) => { let h = prepared.get(l); if (!h) prepared.set(l, h = l.map(f => ({ id: f.id, ...f.data }))); return h }
export const searchOwn = (q: string, n = 10, l = list('food')): Hit[] => searchFoods(hitsOf(l), q, n)

// Tables the administrator shared stay on the server: they are asked only when there is one.
let shared: Promise<{ name: string, count: number }[]> | null = null, asked = 0
export const sharedTables = () => { if (isLocal()) return Promise.resolve([]); if (!shared || Date.now() - asked > 300000) { asked = Date.now(); shared = api<{ tables: { name: string, count: number }[] }>('/api/foods/tables').then(r => r.tables, () => { shared = null; return [] }) } return shared }
export const forgetTables = () => { shared = null }
export const searchShared = async (q: string): Promise<Hit[]> => q.trim().length > 1 && (await sharedTables()).length ? api<{ foods: Hit[] }>(`/api/foods/shared?lang=${getLang()}&q=${encodeURIComponent(q)}`).then(r => r.foods, () => []) : []

export function useFoodSearch(q: string, key = '') {
  const mine = useList('food'), [ready, setReady] = useState(rows.length > 0), [table, setTable] = useState<Hit[]>([]), [online, setOnline] = useState<{ q: string, foods: Hit[], state: 'idle' | 'busy' | 'done' | 'error' }>({ q: '', foods: [], state: 'idle' })
  useEffect(() => { loadCatalog().then(() => setReady(true), () => {}) }, [])
  useEffect(() => { let on = true; if (q.trim().length < 2) { setTable([]); return } const t = setTimeout(() => void searchShared(q).then(f => { if (on) setTable(f) }), 200); return () => { on = false; clearTimeout(t) } }, [q])
  const own = useMemo(() => q.trim() ? searchOwn(q, 10, mine) : [], [mine, q])
  const local = useMemo(() => ready && q.trim().length > 1 ? searchLocal(q) : [], [q, ready])
  const goOnline = async () => {
    const at = q + key; setOnline({ q: at, foods: [], state: 'busy' })
    try { const r = await api<{ foods: Hit[], error?: string }>(`/api/foods/search?q=${encodeURIComponent(q)}&country=${encodeURIComponent(get('profile', 'me')?.foodCountry ?? 'world')}`); setOnline({ q: at, foods: r.foods, state: r.error ? 'error' : 'done' }) } catch { setOnline({ q: at, foods: [], state: 'error' }) }
  }
  return { own, local, shared: table.filter(f => !own.some(o => o.id === f.id)), online: online.q === q + key ? online : { q, foods: [], state: 'idle' as const }, goOnline, canOnline: !isLocal(), ready }
}
/** Copies to keep with an entry that was found on the network. */
export const copyOf = (f: Hit) => { if (!isRemote(f) || get('food', f.id)) return []; const { id, ...data } = f; return [{ kind: 'food' as const, id, data }] }
/** Found on the network: a copy is kept, so that it is there next time without one. */
export const isRemote = (f: Food) => f.source === 'off' || f.source === 'server'
export const entryFrom = (f: Hit, grams: number, more: Pick<DiaryEntry, 'date' | 'slot'> & Partial<DiaryEntry>): DiaryEntry => ({ name: f.brand ? `${f.name} (${f.brand})`.slice(0, 200) : f.name, nutrients: scale(f.per100, grams / 100), foodId: f.id, grams, ...(f.liquid ? { ml: grams } : {}), ...more })
export const per = (n: Nutrients, k: keyof Nutrients) => n[k] ?? 0
