// The numbers of the phone's widgets. The app and the server work them out with the same rules, so they never disagree.
import type { DataOf, Rec } from './schema.ts'
import { allActivities } from './activities.ts'
import { addDays, range, startOfWeek } from './dates.ts'
import { drinkSum } from './drinks.ts'
import { streak } from './motivation.ts'
import { bodyOf, dayTotals, targetsOn, type Body, type Source } from './summary.ts'
import { plannedFor } from './training.ts'
import { sportMinutes, waterGoal } from './water.ts'

export type Glance = {
  date: string, kcal: number, kcalTarget: number, protein: number, proteinTarget: number, carbs: number, carbsTarget: number, fat: number, fatTarget: number, steps: number, stepsTarget: number, energyUnit: string,
  workout: string, workoutDone: boolean, /** routine to start, when one is still to be done */ workoutId: string, waterMl: number, waterGoal: number, imperial: boolean, pounds: boolean,
  /** seven letters from the first day of the week: d done, p planned, r rest */ week: string, weekStart: number, weekDone: number, weekGoal: number, streak: number,
  /** weight trend over 30 days, oldest first, in kg */ weights: number[], weight: number | null, weightChange: number | null, weightGoal: number | null,
}
export function glanceOf(s: Source, o: { routineName: (id: string) => string | undefined, health: Rec<'health'>[], water: Rec<'water'>[], activity: Rec<'activity'>[], pauses: DataOf<'pause'>[], body?: Body }): Glance {
  const p = s.profile, today = s.today, b = o.body ?? bodyOf(s), t = targetsOn(s, b, today), diary = s.diary.filter(d => d.data.date === today).map(d => d.data), eat = dayTotals(diary).eaten, all = s.workouts.map(w => w.data), done = all.filter(w => !w.active), mine = done.filter(w => w.date === today)
  const next = plannedFor(s.plan, today, all).ids.filter(id => !all.some(w => w.date === today && w.routineId === id) && o.routineName(id)), acts = allActivities(o.activity, o.health, all), first = startOfWeek(today, p.weekStart)
  const week = range(first, addDays(first, 6)).map(d => { if (done.some(w => w.date === d)) return 'd'; const x = plannedFor(s.plan, d, all); return d >= today && x.ids.some(id => o.routineName(id)) && (x.from !== 'rotation' || d === today) ? 'p' : 'r' }).join('')
  const st = streak({ profile: p, today, workouts: done, activities: acts, pauses: o.pauses }), line = b.trend.filter(x => x.date >= addDays(today, -30)).map(x => Math.round(x.kg * 10) / 10), r = (n: number | undefined) => Math.round(n ?? 0)
  const drunk = o.water.reduce((a, w) => a + (w.data.date === today ? w.data.ml : 0), 0) + (p.waterFromDrinks ? drinkSum(diary).waterMl : 0), sport = sportMinutes({ workouts: all.filter(w => w.date === today), activities: acts.filter(a => a.date === today), planned: next.length })
  return {
    date: today, kcal: r(eat.energy), kcalTarget: t?.kcal ?? 0, protein: r(eat.protein), proteinTarget: t?.protein ?? 0, carbs: r(eat.carbs), carbsTarget: t?.carbs ?? 0, fat: r(eat.fat), fatTarget: t?.fat ?? 0, steps: o.health.find(h => h.id === today)?.data.steps ?? 0, stepsTarget: p.stepsGoal, energyUnit: p.energyUnit,
    workout: o.routineName(next[0] ?? '') ?? mine[0]?.name ?? '', workoutDone: !next.length && mine.length > 0, workoutId: next[0] ?? '', waterMl: r(drunk), waterGoal: waterGoal(p, b.kg, sport).ml, imperial: (p.volumeUnit ?? (p.units === 'imperial' ? 'fl oz' : 'ml')) === 'fl oz', pounds: (p.weightUnit ?? (p.units === 'imperial' ? 'lb' : 'kg')) === 'lb',
    week, weekStart: p.weekStart, weekDone: st.doneThisWeek, weekGoal: st.goal, streak: st.weeks, weights: line.slice(-31), weight: line.at(-1) ?? null, weightChange: line.length > 1 ? Math.round((line.at(-1)! - line[0]!) * 10) / 10 : null, weightGoal: p.goalKg ?? null,
  }
}
