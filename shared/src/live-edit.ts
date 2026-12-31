// The running workout, changed by an assistant while the phone has it too. Each change is a small order kept in the
// workout (`asked`): when a phone that had not heard of it sends its own version, the server puts the order back on top.
import type { DoneSet, LiveAct, Workout } from './schema.ts'
import { goOn, pauseWorkout, tidy } from './session.ts'

type Asked = NonNullable<Workout['asked']>[number]
/** Why an order cannot be carried out, in words for the assistant. */
export class Cannot extends Error {}
const VALUES = ['reps', 'repsRight', 'kg', 'sec', 'distanceM', 'rir'] as const
const valuesOf = (a: Partial<Record<typeof VALUES[number], number | undefined>>): Partial<DoneSet> => Object.fromEntries(VALUES.flatMap(k => a[k] === undefined ? [] : [[k, a[k]]]))

/** Which exercise is meant. The list may have moved since the assistant read it, so the id decides when there is one. */
function find(w: Workout, a: { ex?: number | undefined, exerciseId?: string | undefined }): number {
  const l = w.exercises, k = (a.ex ?? 0) - 1
  if (a.exerciseId) {
    if (l[k]?.exerciseId === a.exerciseId) return k
    const all = l.flatMap((e, i) => e.exerciseId === a.exerciseId ? [i] : []); if (!all.length) throw new Cannot(`${a.exerciseId} is not in the running workout`)
    // The same exercise twice: the first one with something left to do.
    return all.find(i => l[i]!.sets.some(s => !s.done)) ?? all[0]!
  }
  if (!l[k]) throw new Cannot(a.ex ? `There is no exercise ${a.ex}: the workout has ${l.length}` : 'Say which exercise: ex (its place, from 1) or exerciseId')
  return k
}
/** Carries out one order. Never touches the workout it is given. */
export function applyAct(w: Workout, a: LiveAct, at: string): Workout {
  const put = (k: number, f: (e: Workout['exercises'][number]) => Workout['exercises'][number]) => ({ ...w, exercises: w.exercises.map((e, i) => i === k ? f(e) : e) })
  if (a.type === 'note' && !a.ex && !a.exerciseId) return tidy({ ...w, notes: a.text || undefined })
  if (a.type === 'pause') return a.on ? pauseWorkout(w, new Date(at)) : goOn(w, new Date(at))
  if (a.type === 'add') { const l = [...w.exercises]; if (l.length >= 60) throw new Cannot('A workout holds 60 exercises at most'); l.splice(a.before ? Math.min(l.length, a.before - 1) : l.length, 0, { exerciseId: a.exerciseId, name: a.name ?? a.exerciseId, sets: a.sets ?? [{ type: 'work', done: false }] }); return { ...w, exercises: l } }
  const k = find(w, a), e = w.exercises[k]!, at0 = (n: number) => { if (!e.sets[n - 1]) throw new Cannot(`${e.name} has ${e.sets.length} sets, not ${n}`); return n - 1 }
  switch (a.type) {
    case 'done': { const n = at0(a.set); w = goOn(w, new Date(at)); return put(k, x => ({ ...x, sets: x.sets.map((s, i) => i !== n ? s : a.undo ? tidy({ ...s, done: false, at: undefined, hr: undefined }) : { ...s, ...valuesOf(a), done: true, at: s.done && s.at ? s.at : at }) })) }
    case 'set': { const n = a.set == null ? null : at0(a.set), v = valuesOf(a); return put(k, x => ({ ...x, sets: x.sets.map((s, i) => (n == null ? s.done || s.type === 'warmup' : i !== n) ? s : tidy({ ...s, ...v, ...(v.kg != null ? { pct: undefined, underKg: undefined } : {}) })) })) }
    case 'addSet': return put(k, x => { const { done: _, at: _a, hr: _h, mini: _m, ...last } = x.sets.at(-1) ?? { type: 'work' as const, done: false }; return { ...x, sets: [...x.sets, { ...last, ...valuesOf(a), done: false }].slice(0, 100) } })
    case 'removeSet': { const n = at0(a.set); return put(k, x => ({ ...x, sets: x.sets.filter((_, i) => i !== n) })) }
    case 'replace': {
      const fresh = tidy({ exerciseId: a.by, name: a.name ?? a.by, sets: a.sets ?? e.sets.filter(s => !s.done).map(({ kg: _, band: _b, ...s }) => s), restSec: e.restSec, group: e.group, groupRestSec: e.groupRestSec, planned: e.planned ?? e.exerciseId }), kept = e.sets.filter(s => s.done)
      const l = [...w.exercises]; l.splice(k, 1, ...(kept.length ? [{ ...e, sets: kept }] : []), fresh); return { ...w, exercises: l.slice(0, 60) }
    }
    case 'remove': return { ...w, exercises: w.exercises.filter((_, i) => i !== k) }
    case 'move': { const l = w.exercises.filter((_, i) => i !== k); l.splice(Math.min(l.length, a.to - 1), 0, e); return { ...w, exercises: l } }
    case 'note': return put(k, x => tidy({ ...x, note: a.text || undefined }))
    case 'rest': return put(k, x => ({ ...x, restSec: a.sec }))
  }
}
/** Carries out orders and remembers them in the workout. */
export function ask(w: Workout, l: Asked[]): Workout {
  let out = w; for (const x of l) out = applyAct(out, x.do, x.at)
  return { ...out, asked: [...(w.asked ?? []), ...l].slice(-60) }
}
/**
 * Two versions of the running workout that did not know of each other: `now` is what the server has, `sent` what a
 * device just sent. Null when neither holds anything the other should have, which is nearly always.
 */
export function mergeLive(now: Workout, sent: Workout, sentIsNewer: boolean): Workout | null {
  const known = new Set(sent.asked?.map(x => x.id)), missing = (now.asked ?? []).filter(x => !known.has(x.id))
  if (!missing.length || !now.active || !sent.active) return null
  if (sentIsNewer) { let out = sent; for (const x of missing) try { out = applyAct(out, x.do, x.at) } catch { /* what it was about is gone */ } return { ...out, asked: [...(sent.asked ?? []), ...missing].slice(-60) } }
  // The device ticked sets before the order reached it: they are added to what the server has.
  const seen = new Set(now.exercises.flatMap(e => e.sets.flatMap(s => s.done && s.at ? [s.at] : []))); let changed = false
  const exercises = now.exercises.map(e => ({ ...e, sets: [...e.sets] }))
  sent.exercises.forEach((e, k) => e.sets.forEach((s, i) => {
    if (!s.done || !s.at || seen.has(s.at)) return
    const to = exercises[k]?.exerciseId === e.exerciseId ? exercises[k] : exercises.find(x => x.exerciseId === e.exerciseId); changed = true
    if (!to) exercises.push({ ...e, sets: [s] }); else if (to.sets[i] && !to.sets[i]!.done) to.sets[i] = s; else to.sets.push(s)
  }))
  return changed ? { ...now, exercises } : null
}
