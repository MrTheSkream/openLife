import type { DiaryEntry, MealPlanItem, Rec, Recipe } from './schema.ts'
import { addDays, range, weekdayOf } from './dates.ts'

/** One entry per day and per planned food, whatever device ticks it. */
export const planEntryId = (date: string, item: string) => `plan-${date}-${item}`.slice(0, 80)
/** A day can be taken out of the weekly plan: a dinner out, a feast. */
export const planFor = (list: Rec<'mealPlan'>[], date: string, off?: readonly string[]) => off?.includes(date) ? [] : list.filter(x => x.data.day === weekdayOf(date))
export function planEntry(i: MealPlanItem, date: string): DiaryEntry { const { day: _, ...r } = i; return { ...r, date } }
export function planFromEntry(e: DiaryEntry, day: number): MealPlanItem {
  return { day, slot: e.slot, name: e.name, nutrients: e.nutrients, ...(e.foodId ? { foodId: e.foodId } : {}), ...(e.recipeId ? { recipeId: e.recipeId } : {}), ...(e.grams != null ? { grams: e.grams } : {}), ...(e.qty != null ? { qty: e.qty } : {}), ...(e.ml != null ? { ml: e.ml } : {}) }
}
/**
 * What to buy for the coming days: foods planned day by day, plus the weekly plan where it is not already ticked.
 * A recipe becomes its ingredients, for the number of servings planned.
 */
export function toBuy(o: { today: string, days?: number, diary: Rec<'diary'>[], plan: Rec<'mealPlan'>[], recipe: (id: string) => Recipe | undefined, off?: readonly string[] | undefined }): Map<string, number> {
  const out = new Map<string, number>(), to = addDays(o.today, (o.days ?? 7) - 1), add = (n: string, g = 0) => out.set(n, (out.get(n) ?? 0) + g)
  const take = (e: Pick<DiaryEntry, 'name' | 'grams' | 'recipeId' | 'qty'>) => { const r = e.recipeId && o.recipe(e.recipeId); if (r) for (const i of r.ingredients) add(i.name, (i.grams ?? 0) * (e.qty ?? 1) / r.servings); else add(e.name, e.grams) }
  const eaten = new Set(o.diary.map(d => d.id))
  for (const { data: d } of o.diary) if (d.planned && d.date >= o.today && d.date <= to) take(d)
  for (const date of range(o.today, to)) for (const x of planFor(o.plan, date, o.off)) if (!eaten.has(planEntryId(date, x.id))) take(x.data)
  return new Map([...out].map(([n, g]) => [n, Math.round(g)]))
}
