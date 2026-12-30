// The app opens with the everyday exercises (shared/src/catalog/first.ts). The thousands of others, their moves included,
// come right after, from files the service worker keeps for a gym without network.
import { useSyncExternalStore } from 'react'
import { FIRST } from '@openlife/shared/catalog/first.ts'
import { EXERCISES, addExercises, exerciseById, readyToSearch, type CatalogExercise } from '@openlife/shared/exercises.ts'
import { addMoves } from '../anim/resolve.ts'
import { all } from './store.ts'

const KEPT = 'ol.exercises', first = new Set(FIRST.map(e => e.id))
let version = 0, whole = false, loading: Promise<void> | null = null
const subs = new Set<() => void>(), breathe = () => new Promise<void>(ok => setTimeout(ok)), watch = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
/** Changes when exercises have been added. */
export const useCatalog = () => useSyncExternalStore(watch, () => version)
export const isWhole = () => whole
// The few rare exercises this person uses are kept beside, so that their names are there from the first frame.
try { addExercises(JSON.parse(localStorage.getItem(KEPT) ?? '[]') as CatalogExercise[]) } catch { /* they come with the others */ }
/** Every exercise named in what the person keeps: workouts, routines, favourites, copies. */
function usedIds(): Set<string> {
  const out = new Set<string>()
  for (const w of all('workout')) for (const e of w.data.exercises) out.add(e.exerciseId)
  for (const r of all('routine')) for (const i of r.data.items) out.add(i.exerciseId)
  for (const p of all('exercisePref')) out.add(p.id)
  for (const e of all('exercise')) { out.delete(e.id); if (e.data.baseId) out.add(e.data.baseId) }
  return out
}
function keep() { try { localStorage.setItem(KEPT, JSON.stringify([...usedIds()].filter(id => !first.has(id)).flatMap(id => exerciseById.get(id) ?? []).slice(-500))) } catch { /* private window: the names come a moment later */ } }
/** Fetches and builds the rest, a little at a time so that the screen never stops. */
export function loadCatalog(): Promise<void> {
  return loading ??= (async () => {
    const [{ buildSlowly }, { MORE }] = await Promise.all([import('@openlife/shared/catalog/tables.ts'), import('../anim/more-moves.ts')]), l = await buildSlowly(breathe)
    addMoves(MORE); addExercises(l, true); whole = true; version++; subs.forEach(f => f())
    keep(); document.addEventListener('visibilitychange', () => { if (document.hidden) keep() })
    void (async () => { for (let i = 0; i < EXERCISES.length; i += 100) { await breathe(); readyToSearch(i, i + 100) } })()
  })().catch(e => { loading = null; throw e })
}
/** For a page that needs all of them; without a network it goes on with what is there. */
export const wantCatalog = () => loadCatalog().catch(() => {})
/** Is a name missing? After a first sign-in, or once after the update that brought this file. */
export const missingNames = () => !whole && [...usedIds()].some(id => id && !exerciseById.has(id) && !id.startsWith('my-'))
