import { useMemo } from 'react'
import type { Muscle } from '@openlife/shared/schema.ts'
import { weekSets } from '@openlife/shared/training.ts'
import { useExercises, useProfile, useToday, useWorkouts } from '../../lib/derive.ts'
import { L, fmt } from '../../lib/i18n.ts'
import { useList, useRec } from '../../lib/store.ts'
import { muscleName } from '../train.tsx'

/** This week, muscle by muscle: the sets done, on top of what the plan holds. */
export function WeekSets() {
  const done = useWorkouts(), plan = useRec('plan', 'me'), routines = useList('routine'), { of } = useExercises(), today = useToday(), p = useProfile()
  const m = useMemo(() => weekSets({ plan, routine: id => routines.find(r => r.id === id)?.data, workouts: done, of, today, weekStart: p.weekStart, goal: p.weekGoal }), [plan, routines, done, of, today, p.weekStart, p.weekGoal])
  const l = (Object.entries(m) as [Muscle, { done: number, planned: number }][]).filter(([k, x]) => k !== 'cardio' && x.planned > 0).sort((a, b) => b[1].planned - a[1].planned || b[1].done - a[1].done), top = Math.max(1, ...l.map(x => x[1].planned)), total = l.reduce((a, [, x]) => ({ done: a.done + x.done, planned: a.planned + x.planned }), { done: 0, planned: 0 })
  if (!l.length) return <p className="soft">{L('Rien de fait ni de prévu cette semaine.', 'Nothing done or planned this week.')}</p>
  return <>{l.map(([k, x]) => <div key={k} className="row"><span className="small" style={{ width: '7.5rem' }}>{muscleName(k)}</span><div className="bar grow" role="img" aria-label={L(`${fmt(x.done, 1)} séries faites sur ${fmt(x.planned, 1)} prévues`, `${fmt(x.done, 1)} sets done of ${fmt(x.planned, 1)} planned`)} style={{ position: 'relative' }}><i style={{ position: 'absolute', inset: 0, width: `${x.planned / top * 100}%`, background: 'var(--sport)', opacity: .28 }} /><i style={{ position: 'relative', width: `${x.done / top * 100}%`, background: 'var(--sport)' }} /></div><span className="small tn" style={{ width: '4rem', textAlign: 'right' }}>{fmt(x.done, 1)}<span className="soft"> / {fmt(x.planned, 1)}</span></span></div>)}
    <p className="small soft">{total.done >= total.planned ? L('Tout ce qui était prévu cette semaine est fait.', 'Everything planned this week is done.') : L('Foncé : fait. Clair : encore prévu d’ici la fin de la semaine. Une demi-série quand le muscle aide seulement.', 'Dark: done. Light: still planned before the week ends. Half a set when the muscle only helps.')}</p></>
}
