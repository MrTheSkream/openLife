// What the coach may propose, and how a proposal becomes records. Nothing here is applied until the person accepts it.
import { z } from 'zod'
import { restingBurn } from './nutrition.ts'
import { STEPS_MAX, pyramidSets, usualReps } from './pyramid.ts'
import * as S from './schema.ts'
import { LB, jumpIn, unitsOf } from './units.ts'

// Every field is required and may be null: some providers refuse optional ones.
const item = z.object({
  exerciseId: z.string(), sets: z.number(), reps: z.number().nullable(), repsMax: z.number().nullable(), seconds: z.number().nullable(), kg: z.number().nullable(),
  restSec: z.number(), group: z.string().nullable(), rule: z.enum(['none', 'linear', 'double', 'steady', 'time']), stepKg: z.number().nullable(), note: z.string().nullable(),
  /** kg is then the heaviest set; an answer kept from before has no such field. */ pyramid: z.enum(['up', 'down', 'full']).nullable().catch(null),
})
export const proposal = z.discriminatedUnion('type', [
  z.object({ type: z.literal('routine'), why: z.string(), routineId: z.string().nullable(), name: z.string(), notes: z.string().nullable(), items: z.array(item) }),
  z.object({ type: z.literal('week'), why: z.string(), days: z.array(z.object({ weekday: z.number(), routines: z.array(z.string()) })) }),
  z.object({ type: z.literal('targets'), why: z.string(), kcal: z.number().nullable(), proteinG: z.number().nullable(), paceKgWeek: z.number().nullable() }),
])
export type Proposal = z.infer<typeof proposal>
export const coachAnswer = z.object({ reply: z.string(), proposals: z.array(proposal) })

type World = { exercise: (id: string) => boolean, routines: { id: string, name: string }[], profile: S.Profile, kg: number | null, year: number }
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
/**
 * Keeps what can be trusted and says what was thrown away. An exercise nobody has or a target below what a
 * body needs at rest never reaches the screen as something to accept.
 */
export function checkProposals(list: Proposal[], w: World): { good: Proposal[], dropped: number } {
  const good: Proposal[] = []; let dropped = 0
  // Loads a person can put on: quarters of a kilo, or steps of 2.5 lb for who counts in pounds.
  const lb = unitsOf(w.profile).kg === 'lb', load = (kg: number) => lb ? Math.round(Math.max(1, Math.round(kg / LB / 2.5)) * 2.5 * LB * 1e4) / 1e4 : Math.round(kg * 4) / 4
  const known = new Set([...w.routines.map(r => r.name.toLowerCase()), ...list.flatMap(p => p.type === 'routine' ? [p.name.trim().toLowerCase()] : [])])
  for (const p of list.slice(0, 12)) {
    if (p.type === 'routine') {
      const items = p.items.filter(i => w.exercise(i.exerciseId)).slice(0, 20).map(i => ({
        ...i, sets: clamp(Math.round(i.sets), 1, 10), restSec: clamp(Math.round(i.restSec), 0, 600), group: i.group?.trim().slice(0, 1).toUpperCase() || null, note: i.note?.slice(0, 300) || null,
        reps: i.reps && i.reps > 0 ? clamp(Math.round(i.reps), 1, 100) : null, repsMax: i.repsMax && i.reps && i.repsMax > i.reps ? clamp(Math.round(i.repsMax), 1, 100) : null, seconds: i.seconds && i.seconds > 0 ? clamp(Math.round(i.seconds), 5, 7200) : null,
        kg: i.kg && i.kg > 0 ? clamp(load(i.kg), 0.25, 500) : null, stepKg: i.stepKg && i.stepKg > 0 ? clamp(lb ? jumpIn('lb', i.stepKg) : i.stepKg, 0.25, 20) : null,
      })).filter(i => i.reps || i.seconds).map(i => ({ ...i, pyramid: i.pyramid && i.reps && i.sets > 1 ? i.pyramid : null }))
      dropped += p.items.length - items.length
      const id = p.routineId && w.routines.some(r => r.id === p.routineId) ? p.routineId : null
      if (items.length && p.name.trim()) good.push({ ...p, routineId: id, name: p.name.trim().slice(0, 120), notes: p.notes?.slice(0, 1000) || null, items }); else dropped++
    } else if (p.type === 'week') {
      const days = p.days.filter(d => Number.isInteger(d.weekday) && d.weekday >= 0 && d.weekday <= 6).map(d => ({ weekday: d.weekday, routines: d.routines.filter(n => known.has(n.trim().toLowerCase())).slice(0, 3) }))
      if (days.some(d => d.routines.length)) good.push({ ...p, days }); else dropped++
    } else {
      const low = Math.max(1200, w.kg ? restingBurn(w.profile, w.kg, w.year) * 0.95 : 1500)
      const kcal = p.kcal && p.kcal >= low && p.kcal <= 6000 ? Math.round(p.kcal / 10) * 10 : null, proteinG = p.proteinG && w.kg && p.proteinG >= w.kg * 0.8 && p.proteinG <= w.kg * 3 ? Math.round(p.proteinG) : null
      const paceKgWeek = p.paceKgWeek && w.kg && p.paceKgWeek > 0 && p.paceKgWeek <= w.kg * 0.01 ? Math.round(p.paceKgWeek * 20) / 20 : null
      if ([[p.kcal, kcal], [p.proteinG, proteinG], [p.paceKgWeek, paceKgWeek]].some(([a, b]) => a && !b)) dropped++
      if (kcal || proteinG || paceKgWeek) good.push({ ...p, kcal, proteinG, paceKgWeek })
    }
  }
  return { good, dropped }
}
export const routineOf = (p: Extract<Proposal, { type: 'routine' }>, old?: S.Routine): S.Routine => ({
  ...old, name: p.name, ...(p.notes ? { notes: p.notes } : {}),
  items: p.items.map(i => {
    // An exercise that stays keeps the settings the coach knows nothing about.
    const was = old?.items.find(x => x.exerciseId === i.exerciseId), steps = Math.max(2, Math.min(STEPS_MAX, i.pyramid === 'full' ? Math.ceil((i.sets + 1) / 2) : i.sets))
    return { ...was, exerciseId: i.exerciseId, restSec: i.restSec, ...(i.note ? { note: i.note } : {}), ...(i.group ? { group: i.group } : {}),
      sets: i.pyramid ? pyramidSets({ shape: i.pyramid, steps, by: { pct: 10 }, reps: usualReps(i.reps!, steps), ...(i.kg ? { topKg: i.kg } : {}) }, undefined, i.repsMax ?? undefined) : Array.from({ length: i.sets }, () => ({ type: 'work' as const, ...(i.seconds && !i.reps ? { sec: i.seconds } : { reps: i.reps! }), ...(i.repsMax ? { repsMax: i.repsMax } : {}), ...(i.kg ? { kg: i.kg } : {}) })),
      progression: was?.progression && was.progression.rule === i.rule ? was.progression : { rule: i.rule, ...(i.stepKg ? { stepKg: i.stepKg } : {}) } }
  }),
})
type Edit = { kind: S.Kind, id: string, data?: unknown }
/** Records to save once the person accepted. Routines come first, so a week can point at the ones just made. */
export function applyProposals(list: Proposal[], w: { routines: { id: string, data: S.Routine }[], plan: S.Plan | undefined, profile: S.Profile }): Edit[] {
  const edits: Edit[] = [], byName = new Map(w.routines.map(r => [r.data.name.toLowerCase(), r.id]))
  for (const p of list) if (p.type === 'routine') { const old = w.routines.find(r => r.id === p.routineId), id = old?.id ?? S.newId(); edits.push({ kind: 'routine', id, data: routineOf(p, old?.data) }); byName.set(p.name.toLowerCase(), id) }
  for (const p of list) {
    if (p.type === 'week') { const week = Object.fromEntries(p.days.flatMap(d => { const ids = d.routines.flatMap(n => byName.get(n.trim().toLowerCase()) ?? []); return ids.length ? [[d.weekday, ids]] : [] })); edits.push({ kind: 'plan', id: 'me', data: { ...(w.plan ?? S.plan.parse({ mode: 'week' })), mode: 'week', week, weeks: undefined, weeksFrom: undefined } }) }
    if (p.type === 'targets') edits.push({ kind: 'profile', id: 'me', data: { ...w.profile, ...(p.kcal ? { kcalOverride: p.kcal } : {}), ...(p.proteinG ? { proteinG: p.proteinG } : {}), ...(p.paceKgWeek ? { paceKgWeek: p.paceKgWeek, pacePctWeek: undefined } : {}) } })
  }
  return edits
}
export const SHARES = ['training', 'food', 'body', 'health', 'notes'] as const
export type Share = typeof SHARES[number]
/** Training and food are shared unless switched off; the more personal parts only once switched on. */
export const shares = (p: S.Profile, s: Share) => p.coach?.share?.[s] ?? (s === 'training' || s === 'food')
