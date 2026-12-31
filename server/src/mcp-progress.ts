import { z } from 'zod'
import { ACTIVITIES, allActivities, freshness, isRecovery } from '@openlife/shared/activities.ts'
import { addDays } from '@openlife/shared/dates.ts'
import { exerciseById } from '@openlife/shared/exercises.ts'
import { findLinks, formRows, todayForm } from '@openlife/shared/form.ts'
import { goalState, validGoal } from '@openlife/shared/goals.ts'
import { motivation, type Log } from '@openlife/shared/motivation.ts'
import { dots, ipfGl, liftBalance, lifts, muscleBalance, total, weeklyLoad, wilks } from '@openlife/shared/progress.ts'
import { journal, pressureClass, recap } from '@openlife/shared/recap.ts'
import * as S from '@openlife/shared/schema.ts'
import { bodyOf, type Source } from '@openlife/shared/summary.ts'
import { forRecords } from '@openlife/shared/training.ts'
import { Invalid, type Store } from './store.ts'

type Tool = <T extends z.ZodRawShape>(name: string, description: string, shape: T, kind: 'read' | 'write' | 'delete', f: (a: z.infer<z.ZodObject<T>>) => unknown) => void
/** Progress, recovery, sports, recaps and notes. */
export function progressTools(tool: Tool, store: Store, user: string, source: () => Source, today: () => string, check: { instant: (d: string, v: string | undefined, what: string) => string | undefined, notYet: (d: string | undefined, what: string) => void }) {
  const customs = () => new Map(store.list(user, 'exercise').map(r => [r.id, r.data])), all = <K extends S.Kind>(k: K, o = {}) => store.list(user, k, o)
  const log = (): Log => {
    const s = source(), mine = customs(), workouts = s.workouts.map(w => w.data), health = all('health')
    return { profile: s.profile, today: s.today, workouts, activities: allActivities(all('activity'), health, workouts), pauses: all('pause').map(p => p.data), health, diary: all('diary'), challenges: all('challenge').map(c => c.data), trend: bodyOf(s).trend, of: id => mine.get(id) ?? exerciseById.get(id) }
  }
  const types = Object.keys(ACTIVITIES) as [string, ...string[]]
  tool('get_progress', 'Strength and motivation: key lifts with their estimated 1RM range and level at the body weight of the day, total and points (DOTS, Wilks, IPF GL), balance between lifts and muscles, volume and effort by week, week streak, level, monthly challenges, trophies won, and the goals set on exercises with how close they are. Levels are a share of what 100 IPF GL points ask at that weight, cut in steps of 15 %: say so when you quote them.', { weeks: z.number().int().min(1).max(52).optional() }, 'read', a => {
    const l = log(), done = l.workouts.filter(w => !w.active), t = total({ ...l, workouts: done }), m = motivation(l), sex = l.profile.sex
    return {
      lifts: lifts({ ...l, workouts: forRecords(done, l.profile.recordsFrom) }).map(x => ({ ...x, name: l.of(x.exerciseId)?.name })), total: { ...t, points: t.total && t.body && sex !== 'other' ? { dots: dots(sex, t.body, t.total), wilks: wilks(sex, t.body, t.total), ipfGl: ipfGl(sex, t.body, t.total) } : null },
      liftBalance: liftBalance(t, sex), muscleBalance: muscleBalance(done, l.of, addDays(l.today, -27), l.today), weeks: weeklyLoad(done, l.today, a.weeks ?? 12, l.profile.weekStart),
      streak: { ...m.streak, history: m.streak.history.slice(-12) }, points: m.points, challenges: m.challenges, trophies: m.trophies.filter(x => x.date), recentRecords: m.hits.slice(-10),
      goals: all('exercisePref').flatMap(({ id, data: { goal } }) => validGoal(goal) ? [{ exerciseId: id, name: l.of(id)?.name, ...goalState(goal, id, done, l.profile.oneRm) }] : []),
    }
  })
  tool('get_recovery', 'Estimated hours before each muscle is ready again after workouts and sports, today\'s form (check-in, sleep, resting pulse against the last four weeks), and whether sleep or feelings go with better workouts. Only state a link when its state is "link", and call it a link, not a cause.', {}, 'read', () => {
    const l = log(), notes = all('dayNote')
    return { muscles: freshness(l.workouts, l.activities, l.of, new Date()), today: todayForm(l.today, notes, l.health), links: findLinks(formRows(l.workouts, notes, l.health, l.profile.oneRm)) }
  })
  tool('get_recap', 'Numbers of a whole week, month or year: workouts, records, sports, steps, sleep, trophies.', { period: z.enum(['week', 'month', 'year']), date: S.isoDate.optional().describe('Any day inside the period, today by default') }, 'read', a => { const { byMonth, ...r } = recap(log(), a.period, a.date ?? today()); return { ...r, ...(byMonth ? { workoutsByMonth: byMonth } : {}) } })
  tool('list_activities', 'Sports and recovery sessions, typed in or sent by the phone, each once.', { from: S.isoDate.optional(), to: S.isoDate.optional() }, 'read', a => { const to = a.to ?? today(), from = a.from ?? addDays(to, -29); return allActivities(all('activity', { from, to }), all('health', { from, to }), all('workout', { from, to }).map(w => w.data)).map(x => ({ ...x, label: ACTIVITIES[x.type]?.en, recovery: isRecovery(x.type) })).reverse() })
  const fields = { type: z.enum(types).describe('sauna, massage, cold, stretch, yoga, roller, breath and physio are recovery sessions'), date: S.isoDate.optional(), start: z.string().max(40).optional().describe('Such as 18:30, or an ISO instant'), min: z.number().min(1).max(2880).describe('Duration in minutes'), distanceKm: z.number().min(0).max(1000).optional(), effort: z.enum(['easy', 'medium', 'hard']).optional(), name: z.string().max(120).optional(), note: z.string().max(1000).optional() }
  tool('log_activity', 'Log a run, a match, a ride, or a recovery session such as a sauna. Weight training goes to log_workout. Check list_activities first: the phone may have sent it already.', fields, 'write', ({ distanceKm, ...a }) => { check.notYet(a.date, 'a sport'); const id = S.newId(), d = a.date ?? today(); return { id, ...store.put(user, 'activity', id, { ...a, date: d, ...(a.start ? { start: check.instant(d, a.start, 'start') } : {}), ...(distanceKm ? { distanceM: distanceKm * 1000 } : {}) }) } })
  tool('update_activity', 'Correct a sport or recovery session that was typed in.', { id: z.string(), changes: z.object(fields).partial() }, 'write', a => { const old = store.get(user, 'activity', a.id); if (!old) throw new Invalid('Activity not found'); const { distanceKm, ...c } = a.changes; check.notYet(c.date, 'a sport'); return store.put(user, 'activity', a.id, { ...old, ...c, ...(c.start ? { start: check.instant(c.date ?? old.date, c.start, 'start') } : {}), ...(distanceKm != null ? { distanceM: distanceKm * 1000 } : {}) }) })
  tool('get_notes', 'Every note written anywhere (days, workouts, exercises, food, weight, photos, sports), newest first.', { from: S.isoDate.optional(), to: S.isoDate.optional(), query: z.string().max(100).optional() }, 'read', a => { const o = { from: a.from, to: a.to }, q = a.query?.toLowerCase(); return journal({ dayNote: all('dayNote', o), workout: all('workout', o), diary: all('diary', o), weight: all('weight', o), measurement: all('measurement', o), photo: all('photo', o), activity: all('activity', o), pressure: all('pressure', o), pause: all('pause') }).filter(n => (!a.from || n.date >= a.from) && (!a.to || n.date <= a.to) && (!q || `${n.title} ${n.text}`.toLowerCase().includes(q))).slice(0, 200).map(({ href: _, ...n }) => n) })
  tool('get_blood_pressure', 'Blood pressure readings with the category of the 2024 European guidelines (home readings). Never a diagnosis.', { from: S.isoDate.optional(), to: S.isoDate.optional() }, 'read', a => all('pressure', { from: a.from, to: a.to }).map(r => ({ id: r.id, ...r.data, category: pressureClass(r.data.sys, r.data.dia) })))
}
/** Days a measuring reminder is due: it counts from the last measure, not from a weekday. */
export const lastMeasure = (store: Store, user: string, k: 'measure' | 'photo' | 'pressure') => store.list(user, k === 'measure' ? 'measurement' : k).at(-1)?.data.date ?? null
