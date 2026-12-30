import { useEffect, useMemo, useState } from 'react'
import catalogUrl from '../../../shared/data/ciqual.json?url'
import { searchCatalog, toFood, type CatalogRow } from '@openlife/shared/foods.ts'
import { findExercises } from '@openlife/shared/exercises.ts'
import type { DiaryEntry, Food, Nutrients } from '@openlife/shared/schema.ts'
import { scale } from '@openlife/shared/nutrition.ts'
import { api, isLocal } from './api.ts'
import { getLang } from './i18n.ts'
import { get, useList } from './store.ts'

export type Hit = Food & { id: string }
let rows: CatalogRow[] = [], loading: Promise<CatalogRow[]> | null = null
export const loadCatalog = () => loading ??= fetch(catalogUrl).then(r => r.json()).then(j => rows = j).catch(e => { loading = null; throw e })
export const searchLocal = (q: string, n = 30): Hit[] => searchCatalog(rows, q, n, getLang()).map(r => ({ id: `ciqual-${r[0]}`, ...toFood(r, getLang()) }))
export const catalogFood = (id: string): Hit | undefined => { const r = rows.find(x => `ciqual-${x[0]}` === id); return r && { id, ...toFood(r, getLang()) } }

export function useFoodSearch(q: string, key = '') {
  const mine = useList('food'), [ready, setReady] = useState(rows.length > 0), [online, setOnline] = useState<{ q: string, foods: Hit[], state: 'idle' | 'busy' | 'done' | 'error' }>({ q: '', foods: [], state: 'idle' })
  useEffect(() => { loadCatalog().then(() => setReady(true), () => {}) }, [])
  const own = useMemo(() => q.trim() ? findExercises(mine.map(f => ({ id: f.id, ...f.data })), q).slice(0, 10) : [], [mine, q])
  const local = useMemo(() => ready && q.trim().length > 1 ? searchLocal(q) : [], [q, ready])
  const goOnline = async () => {
    const at = q + key; setOnline({ q: at, foods: [], state: 'busy' })
    try { const r = await api<{ foods: Hit[], error?: string }>(`/api/foods/search?q=${encodeURIComponent(q)}&country=${encodeURIComponent(get('profile', 'me')?.foodCountry ?? 'world')}`); setOnline({ q: at, foods: r.foods, state: r.error ? 'error' : 'done' }) } catch { setOnline({ q: at, foods: [], state: 'error' }) }
  }
  return { own, local, online: online.q === q + key ? online : { q, foods: [], state: 'idle' as const }, goOnline, canOnline: !isLocal(), ready }
}
export const entryFrom = (f: Hit, grams: number, more: Pick<DiaryEntry, 'date' | 'slot'> & Partial<DiaryEntry>): DiaryEntry => ({ name: f.brand ? `${f.name} (${f.brand})`.slice(0, 200) : f.name, nutrients: scale(f.per100, grams / 100), foodId: f.id, grams, ...(f.liquid ? { ml: grams } : {}), ...more })
export const per = (n: Nutrients, k: keyof Nutrients) => n[k] ?? 0
