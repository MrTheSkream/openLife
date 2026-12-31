import { Pencil, Target } from 'lucide-react'
import { useMemo, useState } from 'react'
import { goalState, validGoal, type Goal } from '@openlife/shared/goals.ts'
import type { Exercise } from '@openlife/shared/schema.ts'
import { tidy } from '@openlife/shared/session.ts'
import { useExercises, useProfile, useToday, useWorkouts } from '../lib/derive.ts'
import { L, clock, fmt, shortDay } from '../lib/i18n.ts'
import { get, put, useList, useRec } from '../lib/store.ts'
import { Ux } from '../lib/units.ts'
import { Btn, Field, Input, Item, Sheet } from '../ui/kit.tsx'
import { UNum } from '../ui/units.tsx'

const value = (id: string, g: Goal, n: number) => g.kg != null ? Ux(id).kg.s(n, 2) : g.sec ? n >= 120 ? clock(n) : `${fmt(n)} s` : `${fmt(n)} reps`
/** The goal in a few words: 100 kg × 1. */
export const goalText = (id: string, g: Goal) => `${value(id, g, g.kg ?? g.sec ?? g.reps ?? 0)}${g.kg != null && (g.reps ?? 1) > 1 ? ` × ${g.reps}` : ''}`
const setGoal = (id: string, goal: Goal | undefined) => put('exercisePref', id, tidy({ ...get('exercisePref', id), goal }))
function useGoal(id: string) { const g = useRec('exercisePref', id)?.goal, done = useWorkouts(), p = useProfile(); return useMemo(() => validGoal(g) ? goalState(g, id, done, p.oneRm) : null, [g, id, done, p.oneRm]) }

/** What the person aims for on one exercise, and how close they are. */
export function GoalCard({ id, ex }: { id: string, ex: Pick<Exercise, 'measure'> }) {
  const s = useGoal(id), [edit, setEdit] = useState(false); if (ex.measure === 'distanceTime') return null
  return <>{s ? <section className="card stack" style={{ gap: '.55rem' }}><div className="row between"><h2 className="row" style={{ margin: 0, gap: '.4rem', fontSize: '1.08rem' }}><Target size={19} />{L('Mon objectif', 'My goal')}</h2><button type="button" className="ib" aria-label={L('Modifier l’objectif', 'Change the goal')} onClick={() => setEdit(true)}><Pencil size={18} /></button></div>
    <p className="num" style={{ fontSize: '1.4rem' }}>{goalText(id, s.goal)}{s.goal.by && <small className="soft"> {L('avant le', 'by')} {shortDay(s.goal.by)}</small>}</p>
    <div className="bar" role="img" aria-label={`${Math.round(s.share * 100)} %`}><i style={{ width: `${s.share * 100}%`, background: s.reached ? 'var(--ok)' : 'var(--sport)' }} /></div>
    <p className="small">{s.reached ? <b className="ok">{L(`Atteint le ${shortDay(s.reached)} !`, `Reached on ${shortDay(s.reached)}!`)}</b> : <>{s.best ? `${L('Ton meilleur', 'Your best')} : ${value(id, s.goal, s.best)}` : L('Pas encore fait avec autant de répétitions.', 'Not done yet for that many reps.')}{s.likely != null && s.likely > (s.best ?? 0) && <span className="soft"> · {L(`tes séries en promettent ${value(id, s.goal, s.likely)}`, `your sets point to ${value(id, s.goal, s.likely)}`)}</span>}</>}</p></section>
    : <Btn onClick={() => setEdit(true)}><Target size={18} />{L('Me fixer un objectif', 'Set a goal')}</Btn>}
    {edit && <GoalSheet id={id} ex={ex} onClose={() => setEdit(false)} />}</>
}
function GoalSheet({ id, ex, onClose }: { id: string, ex: Pick<Exercise, 'measure'>, onClose: () => void }) {
  const today = useToday(), old = get('exercisePref', id)?.goal, u = Ux(id), time = ex.measure === 'time', [g, setG] = useState<Goal>(old ?? (time ? {} : { reps: 1 })), put1 = (c: Partial<Record<keyof Goal, number | string | undefined>>) => setG(x => tidy({ ...x, ...c }) as Goal)
  const ok = time ? !!g.sec : g.kg != null || !!g.reps
  return <Sheet title={L('Mon objectif', 'My goal')} onClose={onClose}>
    {time ? <Field label={L('Tenir (secondes)', 'Hold (seconds)')}><UNum q="g" value={g.sec} onValue={v => put1({ sec: v })} /></Field> : <div className="row" style={{ alignItems: 'start' }}><div className="grow"><Field label={`${ex.measure === 'reps' ? L('Lest', 'Added weight') : L('Poids', 'Weight')} (${u.kg.u()})`}><UNum q="kg" u={u} value={g.kg} onValue={v => put1({ kg: v })} /></Field></div><div className="grow"><Field label={L('Répétitions', 'Reps')}><UNum q="g" value={g.reps} onValue={v => put1({ reps: v ? Math.max(1, Math.round(v)) : undefined })} /></Field></div></div>}
    {!time && <p className="small soft">{L('Sans poids, l’objectif est un nombre de répétitions : 10 tractions, par exemple.', 'Without a weight, the goal is a number of reps: 10 pull-ups, for example.')}</p>}
    <Field label={L('Avant le (facultatif)', 'By (optional)')}><Input type="date" min={today} value={g.by ?? ''} onChange={e => put1({ by: e.target.value || undefined })} /></Field>
    <Btn k="p" wide disabled={!ok} onClick={() => { setGoal(id, { ...g, set: old?.set ?? today }); onClose() }}>{L('Enregistrer', 'Save')}</Btn>{old && <Btn k="d" onClick={() => { setGoal(id, undefined); onClose() }}>{L('Retirer l’objectif', 'Remove the goal')}</Btn>}</Sheet>
}
/** Every goal set, the closest first. */
export function Goals() {
  const prefs = useList('exercisePref'), done = useWorkouts(), p = useProfile(), { nameOf } = useExercises()
  const l = useMemo(() => prefs.flatMap(r => validGoal(r.data.goal) ? [{ id: r.id, s: goalState(r.data.goal, r.id, done, p.oneRm) }] : []).sort((a, b) => +!!a.s.reached - +!!b.s.reached || b.s.share - a.s.share), [prefs, done, p.oneRm])
  if (!l.length) return null
  return <><h2 className="sec">{L('Mes objectifs', 'My goals')}</h2><div className="list">{l.map(({ id, s }) => <Item key={id} href={`/exercise/${id}`} icon={<Target size={20} color={s.reached ? 'var(--ok)' : 'var(--sport)'} />} title={nameOf(id)} sub={s.reached ? L(`Atteint le ${shortDay(s.reached)}`, `Reached on ${shortDay(s.reached)}`) : s.best ? `${L('Ton meilleur', 'Your best')} : ${value(id, s.goal, s.best)}` : L('Pas encore commencé', 'Not started yet')} value={goalText(id, s.goal)} />)}</div></>
}
