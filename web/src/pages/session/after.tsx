import { Play } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Workout } from '@openlife/shared/schema.ts'
import { changeKey, keepChanges, repRecords, resume, routineChanges, type Change } from '@openlife/shared/session.ts'
import { counts, forRecords, sessionsOf } from '@openlife/shared/training.ts'
import { useExercises, useProfile, useWorkouts } from '../../lib/derive.ts'
import { L, shortDay, timeOf } from '../../lib/i18n.ts'
import { Ux } from '../../lib/units.ts'
import { go } from '../../lib/router.ts'
import { get, list, put, useRec } from '../../lib/store.ts'
import { Btn, Switch, useUi } from '../../ui/kit.tsx'
import { claim } from './start.ts'
import { secs, timedName } from './text.tsx'

/** What was done differently from the routine, to keep or not. */
export function RoutineChanges({ w }: { w: Workout }) {
  const r = useRec('routine', w.routineId), { nameOf } = useExercises(), { toast } = useUi(), [keep, setKeep] = useState<string[]>([]), l = useMemo(() => r ? routineChanges(r, w) : [], [r, w])
  if (!r || !l.length) return null
  const say = (c: Change): [string, string] => {
    const n = 'exerciseId' in c ? nameOf(c.exerciseId) : '', u = Ux('exerciseId' in c ? c.exerciseId : undefined)
    return c.kind === 'added' ? [n, L('ajouté pendant la séance', 'added during the workout')] : c.kind === 'removed' ? [n, L('pas fait : le retirer de la séance type', 'not done: take it out of the routine')] : c.kind === 'replaced' ? [n, L(`remplacé par ${nameOf(c.by)}`, `replaced by ${nameOf(c.by)}`)] : c.kind === 'sets' ? [n, L(`${c.now} série${c.now > 1 ? 's' : ''} au lieu de ${c.was}`, `${c.now} set${c.now > 1 ? 's' : ''} instead of ${c.was}`)] : c.kind === 'rest' ? [n, L(`repos de ${secs(c.now)} au lieu de ${secs(c.was)}`, `${secs(c.now)} rest instead of ${secs(c.was)}`)] : c.kind === 'reps' ? [n, L(`${c.now} répétitions au lieu de ${c.was}`, `${c.now} reps instead of ${c.was}`)] : c.kind === 'load' ? [n, L(`${u.kg.s(c.now, 2)} au lieu de ${u.kg.n(c.was, 2)}`, `${u.kg.s(c.now, 2)} instead of ${u.kg.n(c.was, 2)}`)] : [L('Ordre des exercices', 'Order of the exercises'), L('changé', 'changed')]
  }
  const chosen = l.filter(c => keep.includes(changeKey(c)))
  return <section className="card stack"><div><h2 style={{ margin: 0 }}>{L('Différences avec ta séance type', 'Differences with your routine')}</h2><p className="small soft">{L('Choisis ce que « ', 'Pick what “')}{r.name}{L(' » doit garder pour la prochaine fois.', '” should keep for next time.')}</p></div>
    {l.map(c => { const k = changeKey(c), [a, b] = say(c), on = keep.includes(k); return <label className="row between" key={k}><span className="grow">{a}<small className="soft" style={{ display: 'block' }}>{b}</small></span><Switch label={`${a}, ${b}`} on={on} onChange={v => setKeep(v ? [...keep, k] : keep.filter(x => x !== k))} /></label> })}
    <Btn k="t" disabled={!chosen.length} onClick={() => { toast(L('Séance type mise à jour', 'Routine updated'), put('routine', w.routineId!, keepChanges(r, w, chosen))); setKeep([]) }}>{chosen.length ? chosen.length === 1 ? L('Garder ce changement', 'Keep this change') : L(`Garder ces ${chosen.length} changements`, `Keep these ${chosen.length} changes`) : L('Garder dans la séance type', 'Keep in the routine')}</Btn></section>
}
/** Shown on a session that ended by itself. */
export function AutoEnded({ id, w }: { id: string, w: Workout }) {
  if (!w.autoEnded) return null
  const left = w.exercises.reduce((a, e) => a + e.sets.filter(s => !s.done).length, 0)
  return <section className="card stack"><p>{w.end ? L(`Terminée toute seule, à l’heure de ta dernière série (${timeOf(w.end)}).`, `Finished by itself, at the time of your last set (${timeOf(w.end)}).`) : L('Terminée toute seule.', 'Finished by itself.')}{left > 0 && !w.timer && ` ${L(`${left} série${left > 1 ? 's' : ''} non cochée${left > 1 ? 's' : ''}, gardée${left > 1 ? 's' : ''} de côté.`, `${left} unticked set${left > 1 ? 's' : ''} kept aside.`)}`}</p><div className="row wrap">{!w.timer && <Btn sm k="p" onClick={() => { if (list('workout').some(x => x.data.active)) return go('/session'); claim(id); put('workout', id, resume(w, new Date())); go('/session') }}><Play size={17} />{L('Reprendre', 'Resume')}</Btn>}<Btn sm onClick={() => { const { autoEnded: _, ...x } = get('workout', id) ?? w; put('workout', id, { ...x, exercises: x.exercises.map(e => ({ ...e, sets: e.sets.filter(s => s.done) })).filter(e => e.sets.length) }) }}>{L('C’est bon, elle est finie', 'Fine, it is done')}</Btn></div></section>
}
export function TimedResult({ w }: { w: Workout }) {
  const t = w.timer; if (!t) return null
  const n = w.exercises.map(e => e.sets.filter(counts).length), extra = t.mode === 'amrap' ? Math.max(0, n.reduce((a, b) => a + b, 0) - t.rounds * n.length) : 0
  return <section className="card"><h2 style={{ marginBottom: '.2rem' }}>{timedName(t.mode)}</h2><p>{t.mode === 'amrap' ? `${L(`${t.rounds} tour${t.rounds > 1 ? 's' : ''} complet${t.rounds > 1 ? 's' : ''}`, `${t.rounds} full round${t.rounds > 1 ? 's' : ''}`)}${extra ? `, ${L(`et ${extra} exercice${extra > 1 ? 's' : ''}`, `and ${extra} exercise${extra > 1 ? 's' : ''}`)}` : ''} (${secs(t.totalSec ?? 600)})` : L(`${n.length ? Math.max(...n) : 0} tours sur ${t.rounds}`, `${n.length ? Math.max(...n) : 0} of ${t.rounds} rounds`)}</p></section>
}
/** Heaviest load for each number of reps, from 1 to 12. */
export function RepRecords({ id, sheet }: { id: string, sheet?: boolean }) {
  const done = useWorkouts(), since = useProfile().recordsFrom, l = useMemo(() => repRecords(sessionsOf(id, forRecords(done, since))), [id, done, since])
  if (!l.length) return null
  const body = <><h2 style={sheet ? { fontSize: '1.02rem' } : undefined}>{L('Records par répétitions', 'Records by reps')}</h2><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.5rem' }}>{l.map(r => <div key={r.reps} style={{ background: 'var(--bg)', borderRadius: '.8rem', padding: '.45rem .6rem' }}><span className="small soft">{r.reps} rep{r.reps > 1 ? 's' : ''}</span><b className="num" style={{ display: 'block' }}>{Ux(id).kg.s(r.kg, 2)}</b><span className="small soft">{shortDay(r.date)}</span></div>)}</div></>
  return sheet ? <div className="stack" style={{ gap: '.5rem' }}>{body}</div> : <section className="card">{body}</section>
}
