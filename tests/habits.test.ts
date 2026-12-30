import { expect, test } from 'vitest'
import { copyFood, fillGaps, per100From } from '@openlife/shared/complete.ts'
import { DRINKS, alcoholG, caffeineAt, drinkNutrients, drinkSum, glasses } from '@openlife/shared/drinks.ts'
import { foodStats, weekBalance } from '@openlife/shared/foodstats.ts'
import { habits, usuallyWith, whatFits } from '@openlife/shared/habits.ts'
import { mealTargets, targets } from '@openlife/shared/nutrition.ts'
import { isQuiet } from '@openlife/shared/quiet.ts'
import { food, nutrients, profile, type DiaryEntry, type Profile, type Rec } from '@openlife/shared/schema.ts'
import { bodyOf, isTraining, targetsOn, type Source } from '@openlife/shared/summary.ts'
import { planEntryId, planFor, planFromEntry, toBuy } from '@openlife/shared/weekplan.ts'
import { addDays } from '@openlife/shared/dates.ts'
const e = (date: string, slot: string, name: string, kcal: number, protein: number, grams?: number, more: Partial<DiaryEntry> = {}): DiaryEntry => ({ date, slot, name, nutrients: { energy: kcal, protein, carbs: 10, fat: 5 }, ...(grams ? { grams } : {}), ...more })
const today = '2026-03-10', p = (x: Partial<Profile> = {}) => profile.parse({ sex: 'male', birthYear: 1990, heightCm: 180, ...x })

const log = [e('2026-03-01', 'breakfast', 'Skyr', 120, 20, 200), e('2026-03-01', 'breakfast', 'Banane', 107, 1, 120), e('2026-03-02', 'breakfast', 'Skyr', 90, 15, 150), e('2026-03-02', 'breakfast', 'Banane', 107, 1, 120), e('2026-03-03', 'breakfast', 'Skyr', 120, 20, 200), e('2026-03-03', 'dinner', 'Poulet', 250, 46, 150), e('2026-03-09', 'dinner', 'Pizza', 1100, 45, 400), e('2026-01-01', 'dinner', 'Poulet', 250, 46, 150), e('2026-01-02', 'dinner', 'Poulet', 250, 46, 150), e('2026-01-03', 'dinner', 'Poulet', 250, 46, 150), e('2026-03-12', 'dinner', 'Prévu', 1, 1, 1, { planned: true })]
test('three orders of habits', () => {
  const names = (o: 'usual' | 'count' | 'recent', slot?: string) => habits(log, { today, order: o, slot }).map(h => h.e.name)
  expect(names('usual', 'breakfast')[0]).toBe('Skyr'); expect(names('count')[0]).toBe('Poulet'); expect(names('recent')[0]).toBe('Pizza'); expect(names('usual')).not.toContain('Prévu'); expect(habits(log, { today }).find(h => h.key === 'skyr')!.e.grams).toBe(200)
})
test('usually with', () => { expect(usuallyWith(log, new Set(['skyr'])).map(x => [x.e.name, x.times, x.of])).toEqual([['Banane', 2, 3]]); expect(usuallyWith(log, new Set(['pizza']))).toEqual([]); expect(usuallyWith(log, new Set())).toEqual([]) })
test('what still fits stays inside what is left', () => {
  const l = whatFits(habits(log, { today }), { kcal: 300, protein: 45, carbs: 40, fat: 20 }); expect(l[0]!.e.name).toBe('Poulet'); expect(l.every(x => x.e.nutrients.energy! <= 306)).toBe(true); expect(l.map(x => x.e.name)).not.toContain('Pizza'); expect(l.every(x => x.e.grams! % 5 === 0)).toBe(true)
  expect(whatFits(habits(log, { today }), { kcal: 20, protein: 0, carbs: 0, fat: 0 })).toEqual([])
})
test('drinks', () => {
  expect(alcoholG(250, 5)).toBe(9.9); expect(glasses(alcoholG(125, 12.5))).toBe(1.2); for (const d of DRINKS) { expect(nutrients.safeParse(drinkNutrients(d)).success).toBe(true); const n = drinkNutrients(d), sure = (n.protein! + n.carbs!) * 4 + n.fat! * 9 + n.alcohol! * 7; expect(Math.abs(sure - n.energy!), d.id).toBeLessThan(12) }
  const beer = DRINKS.find(d => d.id === 'beer')!; expect(drinkNutrients(beer, 500)).toMatchObject({ energy: 210, alcohol: 19.7 })
  const l = [e(today, 'snacks', 'Café', 2, 0, 60, { ml: 60, nutrients: { energy: 2, caffeineMg: 80 }, time: '2026-03-10T08:00:00.000Z' }), e(today, 'snacks', 'Bière', 105, 1, 250, { ml: 250, nutrients: drinkNutrients(beer) })]; expect(drinkSum(l)).toMatchObject({ ml: 310, waterMl: 60, alcohol: 9.9, caffeineMg: 80, count: 2 }); expect(caffeineAt(l, Date.parse('2026-03-10T13:00:00Z'))).toBe(40); expect(caffeineAt(l, Date.parse('2026-03-10T07:00:00Z'))).toBe(0)
})
test('quiet hours may pass midnight', () => { const q = { on: true, from: '22:00', to: '07:00' }; expect(['21:59', '22:00', '03:00', '06:59', '07:00'].map(t => isQuiet(q, t))).toEqual([false, true, true, true, false]); expect(isQuiet({ on: true, from: '13:00', to: '14:00' }, '13:30')).toBe(true); expect(isQuiet({ ...q, on: false }, '23:00')).toBe(false); expect(isQuiet(undefined, '23:00')).toBe(false) })
test('macros in percent, keto, measured resting burn, dated targets', () => {
  const o = { burn: 2500, kg: 80, date: today }, t = (x: Partial<Profile>) => targets(p(x), o)
  expect(t({ macroPct: { protein: 30, carbs: 40, fat: 30 } })).toMatchObject({ kcal: 2500, protein: 188, carbs: 250, fat: 83 }); const k = t({ ketoCarbsG: 25 }); expect(k.carbs).toBe(25); expect(Math.abs(k.protein * 4 + 100 + k.fat * 9 - 2500)).toBeLessThan(6)
  expect(t({ macroPct: { protein: 30, carbs: 40, fat: 30 }, proteinG: 150 })).toMatchObject({ protein: 150, carbs: 288 })
  const low = targets(p({ goal: 'lose', paceKgWeek: 2, restingKcal: 2000 }), o); expect(low).toMatchObject({ kcal: 1900, floor: true })
  const dated = p({ goal: 'lose', paceKgWeek: 0.5, datedTargets: [{ from: '2026-03-01', to: '2026-03-07', hold: true }, { from: '2026-03-10', kcal: 2100, protein: 170 }] }); expect(targets(dated, { ...o, date: '2026-03-05' })).toMatchObject({ kcal: 2500, pacePerWeek: 0 }); expect(targets(dated, { ...o, date: '2026-03-08' }).kcal).toBe(1950); expect(targets(dated, o)).toMatchObject({ kcal: 2100, protein: 170, floor: false })
  expect([...mealTargets([{ id: 'a', share: 25 }, { id: 'b', proteinG: 40 }, { id: 'c' }], { kcal: 2100, protein: 160 })]).toEqual([['a', { kcal: 530, protein: 40 }], ['b', { protein: 40 }]])
})
const rec = <T>(kind: string, data: T, i: number): any => ({ kind, id: `${kind}${i}`, updatedAt: 1, data })
const src = (x: Partial<Profile>, diary: DiaryEntry[]): Source => ({ profile: p({ expenditure: 2500, ...x }), plan: undefined, today, diary: diary.map((d, i) => rec('diary', d, i)), weights: [rec('weight', { date: '2026-03-01', kg: 80 }, 0)], workouts: [] })
test('a day moved by hand between training and rest', () => { const s = src({ trainingDayKcal: 200, dayTypes: { [today]: 'training' } }, []); s.plan = { mode: 'week', week: { '1': ['a'], '3': ['a'] }, rotation: [], overrides: {} } as any; const b = bodyOf(s); expect(isTraining(s, today)).toBe(true); expect(targetsOn(s, b, today)!.kcal).toBe(2700); s.profile.dayTypes = {}; expect(targetsOn(s, b, today)!.kcal).toBe(2420) })
test('the week so far', () => {
  // Tuesday: only Monday is over. It went 500 over, shared out over the six days left.
  const s = src({}, [e('2026-03-09', 'lunch', 'x', 3000, 100)]), w = weekBalance(s, bodyOf(s)); expect(w).toMatchObject({ sum: 500, counted: 1, daysLeft: 6, perDay: 2420 }); expect(w.days.map(d => d.diff)).toEqual([500, null, null, null, null, null, null])
  const st = foodStats(src({}, [e('2026-03-08', 'lunch', 'Riz', 2400, 120), e('2026-03-09', 'lunch', 'Riz', 3000, 150)]), bodyOf(s), '2026-03-01', '2026-03-09')!; expect(st).toMatchObject({ logged: 2, kcal: 2700, onTarget: 1, foods: 1 }); expect(st.topTimes[0]).toEqual({ name: 'Riz', kcal: 5400, times: 2 }); expect(foodStats(s, bodyOf(s), '2026-01-01', '2026-01-05')).toBeNull()
})
test('weekly plan and shopping', () => {
  const it = planFromEntry(e(today, 'lunch', 'Riz', 200, 5, 150, { time: 'x', group: 'g' }), 2); expect(it).not.toHaveProperty('time'); const plan = [rec('mealPlan', it, 1), rec('mealPlan', { ...it, day: 4, recipeId: 'r', name: 'Chili', qty: 2 }, 2)] as Rec<'mealPlan'>[]
  expect(planFor(plan, today)).toHaveLength(1); const recipe = { name: 'Chili', servings: 4, type: 'recipe' as const, ingredients: [{ name: 'Haricots', grams: 400, nutrients: {} }] }, buy = (d: any[]) => Object.fromEntries(toBuy({ today, diary: d, plan, recipe: () => recipe }))
  expect(buy([])).toEqual({ Riz: 150, Haricots: 200 }); expect(buy([{ kind: 'diary', id: planEntryId(today, 'mealPlan1'), updatedAt: 1, data: e(today, 'lunch', 'Riz', 200, 5, 150) }])).toEqual({ Haricots: 200 }); expect(buy([rec('diary', e(addDays(today, 1), 'lunch', 'Riz', 1, 1, 50, { planned: true }), 9)]).Riz).toBe(200)
})
test('a food with gaps, a label per serving', () => {
  const f = food.parse({ name: 'Pain', per100: { energy: 250, protein: 8 }, sourceId: '1', source: 'off', barcode: '123' }), c = fillGaps(copyFood({ ...f, id: 'off-1' }), { energy: 999, fiber: 6, ironMg: 2 }); expect(c.per100).toEqual({ energy: 250, protein: 8, fiber: 6, ironMg: 2 }); expect(c.filled).toEqual(['fiber', 'ironMg']); expect(c.source).toBe('own'); expect(c.barcode).toBe('123'); expect(food.safeParse(c).success).toBe(true); expect(per100From({ energy: 120, protein: 6 }, 40)).toEqual({ energy: 300, protein: 15 })
})
