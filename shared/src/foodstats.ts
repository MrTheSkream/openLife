import type { DiaryEntry, Nutrients } from './schema.ts'
import { addDays, range, startOfWeek, weekdayOf } from './dates.ts'
import { habitKey } from './habits.ts'
import { dayTotals, targetsOn, type Body, type Source } from './summary.ts'

/** A day with less was not really logged. */
const LOGGED = 500
export type DayFood = { date: string, n: Nutrients, kcal: number, protein: number, target: number | null, proteinTarget: number | null, logged: boolean }
export function foodDays(s: Source, b: Body, from: string, to: string): DayFood[] {
  const by = new Map<string, DiaryEntry[]>()
  for (const { data: e } of s.diary) if (e.date >= from && e.date <= to) { const l = by.get(e.date); if (l) l.push(e); else by.set(e.date, [e]) }
  return range(from, to).map(date => { const n = dayTotals(by.get(date) ?? []).eaten, t = targetsOn(s, b, date), kcal = n.energy ?? 0; return { date, n, kcal, protein: n.protein ?? 0, target: t?.kcal ?? null, proteinTarget: t?.protein ?? null, logged: kcal >= LOGGED } })
}
export type Balance = { days: (DayFood & { burn: number, diff: number | null, today: boolean, future: boolean })[], sum: number, counted: number, kg: number, perDay: number | null, daysLeft: number }
/**
 * The week so far: eaten minus burned for each finished and logged day. `perDay` is what is left to eat on each day to come,
 * today included, for the week to end on its target.
 */
export function weekBalance(s: Source, b: Body, weekStart: 0 | 1 = 1, date = s.today): Balance {
  const from = startOfWeek(date, weekStart), days = foodDays(s, b, from, addDays(from, 6)).map(d => ({ ...d, burn: b.burn.value, today: d.date === s.today, future: d.date > s.today, diff: d.date < s.today && d.logged ? Math.round(d.kcal - b.burn.value) : null }))
  const done = days.filter(d => d.diff != null), sum = done.reduce((a, d) => a + d.diff!, 0), open = days.filter(d => d.date >= s.today)
  // Only the days really logged weigh on what is left; the others are taken as on target.
  const extra = done.reduce((a, d) => a + (d.kcal - (d.target ?? d.kcal)), 0), want = open.reduce((a, d) => a + (d.target ?? 0), 0)
  return { days, sum, counted: done.length, kg: Math.round(sum / 7700 * 100) / 100, daysLeft: open.length, perDay: open.length && open.every(d => d.target != null) ? Math.round((want - extra) / open.length / 10) * 10 : null }
}
export type FoodStats = {
  days: number, logged: number, kcal: number, protein: number, carbs: number, fat: number, fiber: number, sugar: number, onTarget: number, proteinOk: number, split: { protein: number, carbs: number, fat: number, alcohol: number },
  bySlot: { slot: string, kcal: number }[], byWeekday: { day: number, kcal: number | null }[], topKcal: { name: string, kcal: number, times: number }[], topTimes: { name: string, kcal: number, times: number }[], foods: number,
}
export function foodStats(s: Source, b: Body, from: string, to: string): FoodStats | null {
  const days = foodDays(s, b, from, to), full = days.filter(d => d.logged), k = full.length; if (!k) return null
  const on = new Set(full.map(d => d.date)), avg = (f: keyof Nutrients) => Math.round(full.reduce((a, d) => a + (d.n[f] ?? 0), 0) / k * 10) / 10
  const p = avg('protein') * 4, c = avg('carbs') * 4, f = avg('fat') * 9, a = avg('alcohol') * 7, all = p + c + f + a || 1, pct = (x: number) => Math.round(x / all * 100)
  const slots = new Map<string, number>(), foods = new Map<string, { name: string, kcal: number, times: number }>()
  for (const { data: e } of s.diary) if (on.has(e.date) && !e.planned) { const v = e.nutrients.energy ?? 0, key = habitKey(e), x = foods.get(key) ?? { name: e.name, kcal: 0, times: 0 }; slots.set(e.slot, (slots.get(e.slot) ?? 0) + v); x.kcal += v; x.times++; foods.set(key, x) }
  const list = [...foods.values()].map(x => ({ ...x, kcal: Math.round(x.kcal) }))
  return {
    days: days.length, logged: k, kcal: Math.round(avg('energy')), protein: avg('protein'), carbs: avg('carbs'), fat: avg('fat'), fiber: avg('fiber'), sugar: avg('sugar'),
    onTarget: full.filter(d => d.target && Math.abs(d.kcal / d.target - 1) <= 0.1).length, proteinOk: full.filter(d => d.proteinTarget && d.protein >= d.proteinTarget * 0.9).length,
    split: { protein: pct(p), carbs: pct(c), fat: pct(f), alcohol: pct(a) }, bySlot: [...slots].map(([slot, v]) => ({ slot, kcal: Math.round(v / k) })),
    byWeekday: [1, 2, 3, 4, 5, 6, 0].map(day => { const l = full.filter(d => weekdayOf(d.date) === day); return { day, kcal: l.length ? Math.round(l.reduce((x, d) => x + d.kcal, 0) / l.length) : null } }),
    topKcal: [...list].sort((x, y) => y.kcal - x.kcal).slice(0, 8), topTimes: [...list].sort((x, y) => y.times - x.times || y.kcal - x.kcal).slice(0, 8), foods: foods.size,
  }
}
