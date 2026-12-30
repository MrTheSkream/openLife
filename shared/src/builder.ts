import { apart, usual } from './exercises.ts'
import type { Exercise, Muscle, RoutineItem } from './schema.ts'

// A session made to measure: the muscles picked on the map, the minutes there are, the gear of the place.
export type Pick = { id: string, how?: string, mods?: string[], group?: string, type?: string } & Exercise
export type Ask = { muscles: Muscle[], minutes: 20 | 40 | 60, equipment?: string[], used?: Map<string, number>, recent?: Set<string>, skip?: Set<string>, seed?: number }
const SKIP = /stretch|cat-cow|child-pose|posture|étirement/i
const LIGHT = new Set<string>(['forearms', 'biceps', 'triceps', 'calves', 'sideDelts', 'rearDelts', 'abs', 'obliques', 'adductors', 'abductors', 'neck'])
/** Moves several joints: pays for more sets and longer rests, and goes first. */
export const compound = (e: Exercise) => e.secondary.length >= 2 && e.primary.some(m => !LIGHT.has(m))
export const canDo = (e: Exercise, equipment?: string[]) => !equipment || e.equipment.every(x => x === 'bodyweight' || x === 'other' || equipment.includes(x))
const secondsPerSet = (e: Exercise) => (e.measure === 'time' ? 40 : e.perSide ? 70 : 42)
export const restFor = (e: Exercise, minutes: number) => { const r = compound(e) ? 120 : 75; return minutes <= 20 ? Math.round(r * 0.6 / 15) * 15 : r }
/** Seconds one exercise takes, with half a minute to set it up. */
export const itemSeconds = (e: Exercise, i: RoutineItem) => 35 + i.sets.length * (secondsPerSet(e) + i.restSec)
export function itemFor(e: Pick, sets: number, minutes: number): RoutineItem {
  const heavy = compound(e) && e.equipment.some(x => x === 'barbell' || x === 'smith' || x === 'dumbbell' || x === 'machine'), t = e.measure === 'time'
  return { exerciseId: e.id, restSec: restFor(e, minutes), sets: Array.from({ length: sets }, () => ({ type: 'work' as const, ...(t ? { sec: 30 } : heavy ? { reps: 6, repsMax: 10 } : { reps: 10, repsMax: 15 }) })), progression: { rule: t ? 'time' : 'double', stepKg: e.equipment.includes('barbell') ? 2.5 : 1 } }
}
/** How well an exercise serves the muscles asked for. Things already known come first, those of the last days last. */
function score(e: Pick, want: Muscle[], a: Ask): number {
  const main = e.primary.filter(m => want.includes(m)).length, help = e.secondary.filter(m => want.includes(m)).length
  if (!main) return -1
  // A stable shuffle, so that "other ideas" really gives others.
  let h = a.seed ?? 0; for (const c of e.id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  // What everybody knows first, then the plain ones; a variant or a special kind of work only when the person already does it.
  const known = e.id.startsWith('my-') || a.used?.get(e.id) ? 4 : apart(e) ? -20 : [-8, 0, 4][usual(e)]!
  return known + main * 3 + help + (compound(e) ? 2.5 : 0) + Math.min(3, (a.used?.get(e.id) ?? 0) * 0.6) - (a.recent?.has(e.id) ? 1.5 : 0) + (h % 100) / (a.seed ? 30 : 200) - (e.measure === 'time' ? 1 : 0) - (/negative|assist|knee/i.test(e.id) && !a.used?.get(e.id) ? 2 : 0)
}
export function buildSession(all: Pick[], a: Ask): RoutineItem[] {
  const pool = all.filter(e => e.measure !== 'distanceTime' && e.type !== 'mobility' && !e.primary.includes('cardio') && !SKIP.test(e.id + e.name) && canDo(e, a.equipment) && !a.skip?.has(e.id)), budget = a.minutes * 60, out: { e: Pick, i: RoutineItem }[] = [], hits = new Map<Muscle, number>()
  const total = () => out.reduce((s, x) => s + itemSeconds(x.e, x.i), 0) - (out.at(-1)?.i.restSec ?? 0), base = a.minutes <= 20 ? 2 : 3
  for (let guard = 0; guard < 24; guard++) {
    // The muscle with the least work so far leads the next choice.
    const lead = [...a.muscles].sort((x, y) => (hits.get(x) ?? 0) - (hits.get(y) ?? 0)), next = lead.flatMap((m, k) => {
      const best = pool.filter(e => e.primary.includes(m) && !out.some(o => o.e.id === e.id || (e.anim && o.e.anim === e.anim && o.e.primary[0] === e.primary[0]))).sort((x, y) => score(y, a.muscles, a) - score(x, a.muscles, a))[0]
      return best ? [{ e: best, k }] : []
    })[0]
    if (!next) break
    const i = itemFor(next.e, base, a.minutes)
    if (out.length && total() + itemSeconds(next.e, i) > budget * 1.03) break
    out.push({ e: next.e, i }); for (const m of next.e.primary) hits.set(m, (hits.get(m) ?? 0) + i.sets.length); for (const m of next.e.secondary) hits.set(m, (hits.get(m) ?? 0) + i.sets.length / 2)
  }
  // Time left over goes to more sets on the big moves, then the others.
  for (let more = true; more;) {
    more = false
    for (const x of [...out].sort((p, q) => +compound(q.e) - +compound(p.e))) if (x.i.sets.length < 5 && total() + secondsPerSet(x.e) + x.i.restSec <= budget) { x.i.sets.push({ ...x.i.sets[0]! }); more = true }
  }
  return out.sort((x, y) => +compound(y.e) - +compound(x.e) || y.e.secondary.length - x.e.secondary.length).map(x => x.i)
}
/** Another exercise for the same muscle, for the swap button. */
export function swapFor(all: Pick[], items: RoutineItem[], at: number, a: Ask): Pick | undefined {
  const was = all.find(e => e.id === items[at]?.exerciseId), taken = new Set([...items.map(i => i.exerciseId), ...(a.skip ?? [])])
  return was && all.filter(e => !taken.has(e.id) && e.measure !== 'distanceTime' && e.type !== 'mobility' && !SKIP.test(e.id + e.name) && canDo(e, a.equipment) && e.primary[0] === was.primary[0]).sort((x, y) => score(y, a.muscles.length ? a.muscles : was.primary, a) - score(x, a.muscles.length ? a.muscles : was.primary, a))[0]
}
