import { useState } from 'react'
import type { CatalogExercise } from '@openlife/shared/exercises.ts'
import { mostSteps, orderOf, pyramidOf, pyramidSets, topFrom, usualReps, type Pyramid, type Shape } from '@openlife/shared/pyramid.ts'
import type { RoutineItem, TargetSet } from '@openlife/shared/schema.ts'
import { inUnitOf, loadNear, stepOf } from '@openlife/shared/training.ts'
import { gearOf } from '../../lib/loads.ts'
import { L, fmt } from '../../lib/i18n.ts'
import { Ux } from '../../lib/units.ts'
import { Btn, Num, Seg, Sheet, Stepper } from '../../ui/kit.tsx'
import { UStepper } from '../../ui/units.tsx'
import { Group } from './sets.tsx'

const shapeName = (s: Shape) => ({ up: L('Montante', 'Ascending'), down: L('Descendante', 'Descending'), full: L('Triangle', 'Triangle') })[s]
const shapeHelp = (s: Shape) => ({ up: L('De plus en plus lourd, avec de moins en moins de répétitions.', 'Heavier and heavier, with fewer and fewer reps.'), down: L('Tu commences par la plus lourde, échauffé, puis tu allèges.', 'You start with the heaviest, warmed up, then go lighter.'), full: L('Tu montes jusqu’à la plus lourde, puis tu redescends.', 'You climb to the heaviest, then come back down.') })[s]
/** Small bars that show the shape at a glance. */
const Bars = ({ order, steps }: { order: number[], steps: number }) => <div className="pyr" aria-hidden="true">{order.map((d, i) => <i key={i} className={d ? '' : 'hi'} style={{ height: `${100 - d / steps * 62}%` }} />)}</div>
/** Builds the sets of a pyramid with a preview, on loads that exist where the person trains. */
export function PyramidSheet({ item, ex, kg, onSave, onClose }: { item: RoutineItem, ex: CatalogExercise | undefined, /** the load to start from, when the history gives one */ kg?: number | undefined, onSave: (sets: TargetSet[]) => void, onClose: () => void }) {
  const u = Ux(item.exerciseId), loaded = (ex?.measure ?? 'weightReps') === 'weightReps', jump = inUnitOf(item.exerciseId, () => stepOf(5)), lead = item.sets.find(s => s.type === 'work' && !s.ramp), was = pyramidOf(item.sets)
  const [p, setP] = useState<Pyramid>(() => was ?? { shape: 'up', steps: 4, by: { pct: 10 }, reps: usualReps(lead?.reps ?? 6, 6), ...(kg || lead?.kg ? { topKg: kg ?? lead!.kg! } : {}) }), [from, setFrom] = useState<'top' | 'start'>('top'), [low, setLow] = useState<number | null>(null)
  const near = (x: number) => loadNear(x, item), set = (c: Partial<Pyramid>, l: number | null = null) => { setLow(l); setP(o => { const n = { ...o, ...c }, steps = Math.min(n.steps, mostSteps(n)); return { ...n, steps } }) }
  const order = orderOf(p.shape, p.steps), sets = pyramidSets(p, near, was ? lead?.repsMax : undefined), light = sets[order.indexOf(p.steps - 1)]?.kg, most = mostSteps(p), byPct = 'pct' in p.by, reps = [...p.reps, ...usualReps((p.reps.at(-1) ?? 8) + 2, 6)]
  /** Typing the first load moves the top, so that the lightest step lands on it. */
  const start = (x: number) => x > 0 && set({ topKg: near(topFrom(x, p)) }, x), twice = loaded && sets.some((s, i) => i > 0 && s.kg != null && s.kg === sets[i - 1]!.kg)
  const gear = gearOf(item.exerciseId, ex), blind = loaded && ex?.equipment.some(x => x === 'dumbbell' ? !gear.gym?.dumbbells.length : (x === 'machine' || x === 'cable') && !gear.stackKg)
  return <Sheet title={L('Pyramide', 'Pyramid')} onClose={onClose}>
    <Seg label={L('Forme de la pyramide', 'Shape of the pyramid')} value={p.shape} onValue={shape => set({ shape })} options={(['up', 'down', 'full'] as const).map(s => [s, shapeName(s)])} />
    <div className="row"><p className="small soft grow">{shapeHelp(p.shape)}</p><Bars order={order} steps={p.steps} /></div>
    <Group label={L('Nombre de paliers', 'Number of steps')} hint={p.shape === 'full' ? L(`${order.length} séries : ${p.steps - 1} pour monter, la plus lourde, ${p.steps - 1} pour redescendre.`, `${order.length} sets: ${p.steps - 1} up, the heaviest, ${p.steps - 1} down.`) : undefined}><Stepper label={L('Nombre de paliers', 'Number of steps')} value={p.steps} min={2} max={most} onValue={v => set({ steps: Math.round(v) })} /></Group>
    {loaded && <><Group label={L('Je connais le poids de', 'I know the load of')}><div className="stack" style={{ gap: '.5rem' }}><Seg label={L('Partir de', 'Start from')} value={from} onValue={setFrom} options={[['top', L('La plus lourde', 'The heaviest')], ['start', L('La plus légère', 'The lightest')]]} />
      {from === 'top' ? <UStepper q="kg" u={u} label={L('Série la plus lourde', 'Heaviest set')} value={p.topKg ?? 0} step={[2.5, 5]} max={1000} onValue={v => set({ topKg: v || undefined } as Partial<Pyramid>)} /> : <UStepper q="kg" u={u} label={L('Série la plus légère', 'Lightest set')} value={low ?? light ?? 0} step={[2.5, 5]} max={1000} onValue={start} />}</div></Group>
      <Group label={L('Écart entre deux paliers', 'Gap between two steps')}><div className="stack" style={{ gap: '.5rem' }}><Seg label={L('Écart', 'Gap')} value={byPct ? 'pct' : 'kg'} onValue={v => set({ by: v === 'pct' ? { pct: 10 } : { kg: jump } })} options={[['pct', L('En pourcentage', 'As a percentage')], ['kg', L(`En ${u.kg.u()}`, `In ${u.kg.u()}`)]]} />
        {'pct' in p.by ? <Stepper label={L('Écart en pourcentage', 'Gap as a percentage')} unit="%" value={p.by.pct} step={5} min={5} max={40} onValue={v => set({ by: { pct: Math.round(v) } })} /> : <UStepper q="kg" u={u} label={L('Écart en poids', 'Gap in weight')} value={p.by.kg} step={[2.5, 5]} min={0.5} max={200} onValue={v => set({ by: { kg: v } })} />}</div></Group></>}
    <div className="stack" style={{ gap: '.4rem' }}><div className="row between"><b>{L('Tes séries', 'Your sets')}</b><span className="small soft">{L('Touche les répétitions pour les changer', 'Tap the reps to change them')}</span></div>
      {sets.map((s, i) => { const d = order[i]!; return <div key={i} className={`pyrset ${d ? '' : 'hi'}`}><span className="soft tn">{i + 1}</span><Num int aria-label={L(`Répétitions de la série ${i + 1}`, `Reps of set ${i + 1}`)} value={reps[d]} onValue={v => { if (v) set({ reps: reps.map((r, k) => k === d ? Math.min(100, v) : r).slice(0, 6) }) }} /><span className="grow">{L('rép.', 'reps')}{s.kg ? <> × <b className="tn">{u.kg.s(s.kg, 2)}</b></> : null}</span><span className="small soft tn">{!loaded ? '' : !d ? L('la plus lourde', 'the heaviest') : s.pct ? `${fmt(s.pct)} %` : `− ${u.kg.s(s.underKg, 2)}`}</span></div> })}</div>
    {loaded && !p.topKg && <p className="small soft">{L('Sans poids, les paliers se rempliront quand tu noteras ta première série la plus lourde.', 'Without a load, the steps fill in once you log your first heaviest set.')}</p>}
    {twice && <p className="small bad">{L('Deux séries tombent sur le même poids. Augmente l’écart, ou enlève un palier.', 'Two sets land on the same load. Widen the gap, or drop a step.')}</p>}
    {blind && !!p.topKg && <p className="small soft">{ex?.equipment.includes('dumbbell') ? L('Arrondi au plus simple. Donne tes haltères dans « Mon matériel » pour tomber juste.', 'Rounded simply. Give your dumbbells under “My equipment” to land exactly.') : L('Arrondi au plus simple. Donne l’écart entre deux poids de cette machine sur la page de l’exercice pour tomber juste.', 'Rounded simply. Give the gap between two loads of this machine on the exercise page to land exactly.')}</p>}
    <p className="small soft">{L('La plus lourde fait avancer ta progression, les autres la suivent. Tes séries d’échauffement restent.', 'The heaviest set drives your progression and the others follow. Your warm-up sets stay.')}</p>
    <Btn k="p" wide onClick={() => { onSave([...item.sets.filter(s => s.type === 'warmup'), ...sets.map(s => ({ ...s, ...(lead?.band ? { band: lead.band } : {}) }))]); onClose() }}>{L('Utiliser cette pyramide', 'Use this pyramid')}</Btn></Sheet>
}
