import { drinkSum } from '@openlife/shared/drinks.ts'
import { plannedFor } from '@openlife/shared/training.ts'
import { sportMinutes, waterGoal, type WaterGoal } from '@openlife/shared/water.ts'
import { useActivities } from '../pages/progress/common.tsx'
import { useBody, useSource } from './derive.ts'
import { useList } from './store.ts'

/** What was drunk on a day, and what to aim for. */
export function useWater(date: string): WaterGoal & { drunk: number } {
  const s = useSource(), b = useBody(s), p = s.profile, water = useList('water'), activities = useActivities(), workouts = s.workouts.filter(w => w.data.date === date).map(w => w.data)
  const planned = date >= s.today ? plannedFor(s.plan, date, s.workouts.map(w => w.data)).ids.length : 0
  const drunk = water.reduce((a, w) => a + (w.data.date === date ? w.data.ml : 0), 0) + (p.waterFromDrinks ? drinkSum(s.diary.filter(d => d.data.date === date).map(d => d.data)).waterMl : 0)
  return { ...waterGoal(p, b.kg, sportMinutes({ workouts, activities: activities.filter(a => a.date === date), planned })), drunk }
}
