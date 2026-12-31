import type { DoneSet, Player, Timed, Workout } from './schema.ts'
import { lastActivity } from './session.ts'

// A timed session is a row of segments. The player only stores which one it is on and when that one began, so the
// clock is worked out from the time of day and is right after a reload, a locked phone or hours offline.
export type Seg = { kind: 'prep' | 'work' | 'rest' | 'round' | 'warmup' | 'cooldown', station: number, round: number, sec?: number }
export type Station = { exerciseId: string, reps?: number, sec?: number, kg?: number }
/** `station` of a rest is the one coming next. In run/walk, station 0 runs and station 1 walks. */
export function segments(t: Timed, stations: Station[]): Seg[] {
  const out: Seg[] = [], n = Math.max(1, stations.length), prep = () => { if (t.prepSec) out.push({ kind: 'prep', station: 0, round: 1, sec: t.prepSec }) }
  if (t.mode === 'runwalk') {
    prep(); if (t.warmupSec) out.push({ kind: 'warmup', station: 1, round: 1, sec: t.warmupSec })
    for (let r = 1; r <= t.rounds; r++) { out.push({ kind: 'work', station: 0, round: r, sec: t.workSec ?? 60 }); if (t.restSec && (r < t.rounds || !t.cooldownSec)) out.push({ kind: 'work', station: 1, round: r, sec: t.restSec }) }
    if (t.cooldownSec) out.push({ kind: 'cooldown', station: 1, round: t.rounds, sec: t.cooldownSec })
    return out
  }
  prep()
  if (t.mode === 'emom') { for (let r = 0; r < t.rounds; r++) out.push({ kind: 'work', station: r % n, round: r + 1, sec: t.everySec ?? 60 }); return out }
  // As many rounds as possible has no last round; the time cap ends it long before these run out.
  const rounds = t.mode === 'amrap' ? Math.ceil(2000 / n) : t.rounds
  for (let r = 1; r <= rounds; r++) for (let k = 0; k < n; k++) {
    const sec = t.mode === 'amrap' ? stations[k]?.sec : t.mode === 'intervals' ? t.workSec ?? 20 : t.workSec ?? stations[k]?.sec
    out.push({ kind: 'work', station: k, round: r, ...(sec ? { sec } : {}) })
    if (t.mode === 'amrap') continue
    const lastOne = r === rounds && k === n - 1, turn = k === n - 1, pause = turn && t.roundRestSec ? t.roundRestSec : t.restSec
    if (!lastOne && pause) out.push({ kind: turn && t.roundRestSec ? 'round' : 'rest', station: (k + 1) % n, round: turn ? r + 1 : r, sec: pause })
  }
  return out
}
export type At = { i: number, since: number, elapsed: number, left?: number, over: boolean, capLeft?: number }
/** Where the player stands at an instant: timed segments run out by themselves, the others wait for a tap. */
export function playAt(segs: Seg[], p: Player, now: number): At {
  const t = p.paused ? Date.parse(p.paused) : now, cap = p.mode === 'amrap' ? Date.parse(p.begun) + (p.prepSec + (p.totalSec ?? 600)) * 1000 : undefined, stop = cap != null ? Math.min(t, cap) : t
  let i = p.i, since = Date.parse(p.since)
  while (i < segs.length && segs[i]!.sec != null && since + segs[i]!.sec! * 1000 <= stop) { since += segs[i]!.sec! * 1000; i++ }
  const over = i >= segs.length || (cap != null && t >= cap), s = segs[i], elapsed = Math.max(0, stop - since) / 1000
  return { i, since, elapsed: over && i >= segs.length ? 0 : elapsed, ...(s?.sec != null && !over ? { left: Math.max(0, s.sec - elapsed) } : {}), over, ...(cap != null ? { capLeft: Math.max(0, (cap - t) / 1000) } : {}) }
}
/** On to another segment. The clock keeps the time already won or lost: only this segment starts afresh. */
export const jump = (p: Player, i: number, now: number): Player => { const { paused: _, ...x } = p, at = p.paused ? Date.parse(p.paused) : now, late = now - at; return { ...x, i: Math.max(0, i), since: new Date(now).toISOString(), begun: new Date(Date.parse(p.begun) + late).toISOString() } }
export const pause = (p: Player, now: number): Player => p.paused ? p : { ...p, paused: new Date(now).toISOString() }
export function unpause(p: Player, now: number): Player {
  if (!p.paused) return p
  const { paused, ...x } = p, late = now - Date.parse(paused), move = (s: string) => new Date(Date.parse(s) + late).toISOString()
  return { ...x, since: move(p.since), begun: move(p.begun) }
}
export const startPlayer = (t: Timed, now: number): Player => ({ ...t, i: 0, since: new Date(now).toISOString(), begun: new Date(now).toISOString(), got: {} })
/** Seconds the whole thing takes, counting 40 s for a station that waits for a tap. */
export function lengthOf(t: Timed, stations: Station[]): number { return t.mode === 'amrap' ? (t.totalSec ?? 600) + t.prepSec : segments(t, stations).reduce((a, s) => a + (s.sec ?? 40), 0) }

/** What was done so far, as the ordinary sets of an ordinary workout. */
export function playedSets(w: Workout, now: number): { exercises: Workout['exercises'], rounds: number, end: number } {
  const p = w.timer!, stations: Station[] = w.exercises.map(e => ({ exerciseId: e.exerciseId, ...e.sets[0] })), segs = segments(p, stations), at = playAt(segs, p, now), sets: DoneSet[][] = w.exercises.map(() => [])
  let end = Date.parse(p.begun), rounds = 0
  const free = p.mode === 'runwalk' ? 1 : stations.length
  segs.slice(0, at.i + 1).forEach((s, i) => {
    if (s.kind === 'prep' || s.kind === 'rest' || s.kind === 'round') return
    const st = stations[s.station], got = p.got[i], current = i === at.i, timed = s.sec != null && p.mode !== 'emom'
    if (!st || got?.skip) return
    // The segment still running counts for the time or the reps really done in it.
    if (current && (timed ? at.elapsed < 5 : !got?.reps)) return
    const { done: _, ...plan } = w.exercises[s.station]!.sets[0] ?? { type: 'work' as const, done: false }, { reps: _r, sec: _s, ...rest } = plan
    const reps = got?.reps ?? (timed ? undefined : st.reps), sec = timed ? Math.round(current ? at.elapsed : got?.sec ?? s.sec!) : st.sec
    sets[s.station]!.push({ ...rest, ...(reps != null ? { reps } : {}), ...(sec != null ? { sec } : {}), done: true })
    if (s.station === free - 1 && !current) rounds++
  })
  end = at.over ? at.since + (at.i < segs.length ? at.elapsed * 1000 : 0) : p.paused ? Date.parse(p.paused) : now
  return { exercises: w.exercises.flatMap((e, k) => sets[k]!.length ? [{ ...e, sets: sets[k]!.slice(0, 100) }] : []), rounds, end }
}
/** Closes a timed session, finished or not. */
export function endPlayer(w: Workout, now: number): Workout {
  const { active: _, seenAt: _s, ...x } = w, r = playedSets(w, now), start = Date.parse(w.start ?? w.timer!.begun)
  return { ...x, exercises: r.exercises, timer: { ...w.timer!, rounds: w.timer!.mode === 'amrap' ? r.rounds : w.timer!.rounds }, end: new Date(r.end).toISOString(), durationSec: Math.min(172800, Math.max(1, Math.round((r.end - start) / 1000))) }
}
/** Milliseconds without a sign of life. A segment that runs by itself is one. */
export function idle(w: Workout, now: number): number {
  // A pause is a sign of life for two hours; after that it was forgotten.
  if (!w.timer) return w.pausedAt ? Math.max(0, now - Date.parse(w.pausedAt) - 2 * 3600000) : now - lastActivity(w)
  const at = playAt(segments(w.timer, w.exercises.map(e => ({ exerciseId: e.exerciseId, ...e.sets[0] }))), w.timer, now), seen = w.seenAt ? Date.parse(w.seenAt) : 0
  return w.timer.paused ? now - Math.max(seen, Date.parse(w.timer.paused)) : at.over ? now - Math.max(seen, at.since + at.elapsed * 1000) : at.left != null ? 0 : now - Math.max(seen, at.since)
}
