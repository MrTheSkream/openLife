// What a person really eats, read from their own diary: usual foods, what goes with what, and what still fits today.
import type { DiaryEntry, Nutrients } from './schema.ts'
import { daysBetween } from './dates.ts'
import { scale } from './nutrition.ts'

export type HabitOrder = 'usual' | 'count' | 'recent'
export type Habit = { key: string, e: DiaryEntry, times: number, score: number, /** middle amount of all the times, so one big day does not change the habit */ usualG?: number | undefined }
export const habitKey = (e: Pick<DiaryEntry, 'foodId' | 'recipeId' | 'name'>) => e.foodId ?? e.recipeId ?? e.name.toLowerCase()
/** Usual: often and lately, with this meal counted double. Count: how many times in six months. Recent: last eaten first. */
export function habits(diary: DiaryEntry[], o: { today: string, slot?: string | undefined, order?: HabitOrder, limit?: number }): Habit[] {
  const m = new Map<string, Habit & { last: string, all: number[] }>()
  for (const e of diary) {
    if (e.planned) continue
    const age = Math.max(0, daysBetween(e.date, o.today)); if (o.order === 'count' && age > 182) continue
    const key = habitKey(e), at = e.time ?? e.date, s = o.order === 'count' ? 1 : 0.5 ** (age / 21) * (o.slot && e.slot === o.slot ? 2 : 1), h = m.get(key)
    if (!h) m.set(key, { key, e, times: 1, score: s, last: at, all: e.grams ? [e.grams] : [] })
    else { h.times++; h.score += s; if (e.grams) h.all.push(e.grams); if (e.date > h.e.date || (e.date === h.e.date && at >= h.last)) { h.e = e; h.last = at } }
  }
  const l = [...m.values()]
  l.sort(o.order === 'recent' ? (a, b) => a.e.date !== b.e.date ? (a.e.date < b.e.date ? 1 : -1) : a.last < b.last ? 1 : -1 : (a, b) => b.score - a.score || (a.e.date < b.e.date ? 1 : -1))
  return l.slice(0, o.limit ?? 40).map(({ all, last: _, ...h }) => ({ ...h, usualG: all.sort((a, b) => a - b)[Math.floor(all.length / 2)] }))
}
/** Foods eaten in the same meals as the ones just chosen: at least twice, and in a third of those meals. */
export function usuallyWith(diary: DiaryEntry[], chosen: Set<string>, limit = 5): { e: DiaryEntry, times: number, of: number }[] {
  if (!chosen.size) return []
  const meals = new Map<string, DiaryEntry[]>()
  for (const e of diary) if (!e.planned) { const k = `${e.date}|${e.slot}`, l = meals.get(k); if (l) l.push(e); else meals.set(k, [e]) }
  const m = new Map<string, { e: DiaryEntry, times: number }>(); let of = 0
  for (const l of meals.values()) {
    if (!l.some(e => chosen.has(habitKey(e)))) continue
    of++
    for (const e of new Map(l.map(x => [habitKey(x), x])).values()) { const k = habitKey(e); if (chosen.has(k)) continue; const c = m.get(k); if (!c) m.set(k, { e, times: 1 }); else { c.times++; if (e.date >= c.e.date) c.e = e } }
  }
  return [...m.values()].filter(x => x.times >= 2 && x.times / of >= 1 / 3).sort((a, b) => b.times - a.times).slice(0, limit).map(x => ({ ...x, of }))
}
export type Left = { kcal: number, protein: number, carbs: number, fat: number }
/**
 * Foods this person knows that fit in what is left. The amount moves between half and one and a half of the usual one,
 * rounded to 5 g; a food without a weight is taken as it is. Those that close the protein gap come first.
 */
export function whatFits(list: Habit[], left: Left, limit = 6): { e: DiaryEntry, over: boolean }[] {
  if (left.kcal < 40) return []
  const out: { e: DiaryEntry, over: boolean, s: number }[] = []
  for (const h of list) {
    const g = h.e.grams && h.usualG, n = g ? scale(h.e.nutrients, g / h.e.grams!) : h.e.nutrients, k = n.energy ?? 0; if (k < 25 || h.e.ml != null || n.alcohol) continue
    const want = Math.min(1.5, Math.max(0.5, Math.min(left.kcal / k, n.protein && left.protein > 0 ? Math.max(1, left.protein / n.protein) : 1)))
    const amount = g ? Math.max(5, Math.floor(g * want / 5) * 5) : undefined, f = amount ? amount / g! : 1
    if (k * f > left.kcal * 1.02) continue
    const x: Nutrients = scale(n, f), over = (x.fat ?? 0) > Math.max(5, left.fat + 5) || (x.carbs ?? 0) > Math.max(10, left.carbs + 10)
    const protein = left.protein > 5 ? Math.min(1, (x.protein ?? 0) / left.protein) * 2 + Math.min(1, (x.protein ?? 0) * 4 / (x.energy || 1)) : 0
    out.push({ over, s: protein + Math.min(1, (x.energy ?? 0) / left.kcal) * 0.6 + Math.log2(1 + h.times) * 0.15 - (over ? 1 : 0), e: { ...h.e, nutrients: x, ...(amount ? { grams: amount } : {}) } })
  }
  return out.sort((a, b) => b.s - a.s).slice(0, limit).map(({ e, over }) => ({ e, over }))
}
