import { useMemo, useState, type CSSProperties } from 'react'
import { freshness } from '@openlife/shared/activities.ts'
import type { Exercise, Muscle } from '@openlife/shared/schema.ts'
import { counts, plannedFor } from '@openlife/shared/training.ts'
import { useExercises, useSource, useWorkouts } from '../../lib/derive.ts'
import { L } from '../../lib/i18n.ts'
import { get } from '../../lib/store.ts'
import { BodyMap } from '../../ui/Figure.tsx'
import { muscleName } from '../train.tsx'
import { useActivities } from './common.tsx'

/** The body of a day: what was trained, else what is planned, else what is still recovering. */
export function DayMuscles({ date }: { date: string }) {
  const s = useSource(), done = useWorkouts(), activities = useActivities(), { of } = useExercises(), [now] = useState(() => new Date()), isToday = date === s.today
  const day = useMemo(() => {
    const real = (l: (Exercise | undefined)[]) => l.filter(x => !!x), split = (l: Exercise[]) => { const main = [...new Set(l.flatMap(x => x.primary))].filter(m => m !== 'cardio'); return { main, aid: [...new Set(l.flatMap(x => x.secondary))].filter(m => m !== 'cardio' && !main.includes(m)) } }
    // The workout under way counts too: the body fills up set after set.
    const did = split(real(s.workouts.filter(w => w.data.date === date).flatMap(w => w.data.exercises).filter(e => e.sets.some(counts)).map(e => of(e.exerciseId))))
    if (did.main.length + did.aid.length) return { kind: 'did' as const, ...did }
    if (date < s.today) return null
    const next = split(real(plannedFor(s.plan, date, done).ids.flatMap(id => get('routine', id)?.items ?? []).map(i => of(i.exerciseId))))
    if (next.main.length + next.aid.length) return { kind: 'next' as const, ...next }
    if (!isToday) return null
    const tired = freshness(done, activities, of, now), left = (Object.keys(tired) as Muscle[]).filter(m => m !== 'cardio' && tired[m]!.hoursLeft > 0).sort((a, b) => tired[b]!.hoursLeft - tired[a]!.hoursLeft)
    return { kind: 'rest' as const, main: left, aid: [] }
  }, [s, done, activities, of, now, date, isToday])
  if (!day) return null
  const { kind, main, aid } = day, color = kind === 'rest' ? 'var(--sleep)' : 'var(--hot)', title = kind === 'did' ? L('Muscles travaillés', 'Muscles worked') : kind === 'next' ? L('Muscles prévus', 'Muscles planned') : L('Repos, encore en récupération', 'Rest, still recovering'), helps = L('Muscles qui aident', 'Helper muscles'), names = (l: Muscle[]) => l.map(m => muscleName(m)).join(', '), shown = main.slice(0, 6)
  return <section className="card worked"><BodyMap hatch color={color} values={Object.fromEntries([...aid.map(m => [m, 0.5]), ...main.map(m => [m, 1])])} label={[main.length ? `${title} : ${names(main)}` : L('Repos, tout est récupéré', 'Rest, everything has recovered'), aid.length && `${helps} : ${names(aid)}`].filter(Boolean).join('. ')} />
    <dl style={kind === 'rest' ? { '--hot': color } as CSSProperties : undefined}>{main.length ? <><dt>{title}</dt>{shown.map(m => <dd key={m}><i />{muscleName(m)}</dd>)}{main.length > shown.length && <dd className="small soft">{L(`et ${main.length - shown.length} de plus`, `and ${main.length - shown.length} more`)}</dd>}</> : <><dt>{L('Repos', 'Rest')}</dt><dd>{L('Tout est récupéré', 'Everything has recovered')}</dd></>}
      {aid.length > 0 && <><dt>{helps}</dt><dd className="small" style={{ fontWeight: 500 }}>{names(aid)}</dd></>}</dl></section>
}
