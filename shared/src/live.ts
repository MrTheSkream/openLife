import { goOn } from './session.ts'
import type { DoneSet, Profile, Workout } from './schema.ts'

/** One set still to do, with what a notification or a watch needs to show and tick it without the app. */
export type Step = { k: string, title: string, sub: string, n: string, rest: number, set: Partial<DoneSet> }
export type Live = { id: string, name: string, start: number, done: number, total: number, steps: Step[], restEnd: number, restTotal: number, /** since when it is paused, 0 when it runs */ paused?: number, locker?: string }
/** Something done outside the app: a set ticked, a rest skipped or made longer. */
export type LiveEvent = { id: string, workout: string, type: 'done' | 'skip' | 'add', k?: string, title?: string, set?: Partial<DoneSet>, /** Seconds added to a rest, or really held in a timed set. */ sec?: number, at: number, hr?: number }
type Ex = Workout['exercises'][number]
export const keyOf = (e: Ex, ex: number, set: number) => `${ex}:${set}:${e.exerciseId}`

type Pace = Pick<NonNullable<Profile['training']>, 'warmRestSec' | 'nextRestSec'> | undefined
/** Warm-ups are light: a minute is plenty, unless the person says otherwise. */
export const WARM_REST = 60
/** Seconds to rest after a set. What was said for this very set comes first, then a warm-up, then a change of exercise. */
export function restAfter(e: Ex, s: DoneSet, moving: boolean, t: Pace): number {
  const own = e.restSec ?? 90
  if (s.restSec != null) return s.restSec
  if (s.type === 'warmup') return t?.warmRestSec === 0 ? own : t?.warmRestSec ?? Math.min(own, WARM_REST)
  return moving && t?.nextRestSec ? t.nextRestSec : own
}
/** The sets left, in the order they will be done: a superset goes round by round, and we go on from the last set ticked. */
export function stepsOf(w: Workout, say: { title: (e: Ex) => string, sub: (s: DoneSet, e: Ex) => string }, pace?: Pace): Step[] {
  const order: { ex: number, set: number, last: boolean }[] = [], seen = new Set<number>()
  w.exercises.forEach((e, i) => {
    if (seen.has(i)) return
    const mates = e.group ? w.exercises.flatMap((x, k) => x.group === e.group ? [k] : []) : [i]; mates.forEach(k => seen.add(k))
    for (let r = 0; r < Math.max(0, ...mates.map(k => w.exercises[k]!.sets.length)); r++) { const round = mates.filter(k => w.exercises[k]!.sets[r]); round.forEach((ex, k) => order.push({ ex, set: r, last: k === round.length - 1 })) }
  })
  const setAt = (o: { ex: number, set: number }) => w.exercises[o.ex]!.sets[o.set]!
  let from = -1, latest = ''; order.forEach((o, i) => { const s = setAt(o); if (s.done && (s.at ?? '') >= latest) { latest = s.at ?? latest; from = i } })
  const left = [...order.slice(from + 1), ...order.slice(0, from + 1)].filter(o => !setAt(o).done)
  return left.map((o, i) => {
    const e = w.exercises[o.ex]!, s = setAt(o)
    return { k: keyOf(e, o.ex, o.set), title: say.title(e), sub: say.sub(s, e), n: `${o.set + 1}/${e.sets.length}`, rest: i === left.length - 1 || !o.last || s.type === 'drop' ? 0 : restAfter(e, s, !left.slice(i + 1).some(x => x.ex === o.ex || (!!e.group && w.exercises[x.ex]!.group === e.group)), pace), set: Object.fromEntries((['type', 'reps', 'repsRight', 'kg', 'sec', 'distanceM', 'assisted'] as const).flatMap(k => s[k] === undefined ? [] : [[k, s[k]]])) }
  })
}
/** Ticks the set a notification or a watch reported. Null when it is already ticked or no longer there. */
export function applyDone(w: Workout, ev: LiveEvent): Workout | null {
  const [a, b, ...id] = (ev.k ?? '').split(':'), exerciseId = id.join(':'), set = Number(b), at = new Date(ev.at).toISOString(), hr = ev.hr && ev.hr >= 20 && ev.hr <= 260 ? { hr: Math.round(ev.hr) } : {}, held = ev.sec && ev.sec > 0 && ev.sec <= 86400 ? { sec: Math.round(ev.sec) } : {}; let ex = Number(a)
  if (!w.active) {
    // The workout was finished before a watch out of reach could say this: sets never ticked were dropped, so this one is added back.
    if (!exerciseId || !ev.set || w.exercises.some(e => e.sets.some(s => s.at === at))) return null
    const add: DoneSet = { type: 'work', ...ev.set, ...held, done: true, at, ...hr }, i = w.exercises.findIndex(e => e.exerciseId === exerciseId)
    return { ...w, exercises: i < 0 ? [...w.exercises, { exerciseId, name: (ev.title || exerciseId).slice(0, 120), sets: [add] }] : w.exercises.map((e, k) => k === i ? { ...e, sets: [...e.sets, add] } : e) }
  }
  // The list may have been reordered since: the exercise decides, not its place.
  if (w.exercises[ex]?.exerciseId !== exerciseId) { const l = w.exercises.flatMap((e, i) => e.exerciseId === exerciseId ? [i] : []); if (l.length !== 1) return null; ex = l[0]! }
  const s = w.exercises[ex]?.sets[set]; if (!s || s.done) return null
  return { ...goOn(w, new Date(ev.at)), exercises: w.exercises.map((e, i) => i !== ex ? e : { ...e, sets: e.sets.map((x, k) => k !== set ? x : { ...x, ...held, done: true, at, ...hr }) }) }
}
