import { Flame } from 'lucide-react'
import { useMemo, useState } from 'react'
import { workoutKcal } from '@openlife/shared/effort.ts'
import type { Workout } from '@openlife/shared/schema.ts'
import { useBody, useProfile, useSource } from '../../lib/derive.ts'
import { L, clock } from '../../lib/i18n.ts'
import { U } from '../../lib/units.ts'

const W = 340, H = 120, TOP = 12, LOW = 18
/** The pulse from start to end, with a mark where each set was ticked. A finger on it reads one moment. */
export function PulseCard({ w }: { w: Workout }) {
  const h = w.heart, [at, setAt] = useState<number | null>(null)
  const g = useMemo(() => {
    if (!h || h.line.length < 2) return null
    const end = Math.max(h.line.at(-1)![0], 60), lo = Math.floor((Math.min(...h.line.map(x => x[1])) - 5) / 10) * 10, hi = Math.ceil((h.max + 3) / 10) * 10, x = (s: number) => s / end * W, y = (v: number) => TOP + (1 - (v - lo) / (hi - lo)) * (H - TOP - LOW), from = Date.parse(w.start ?? '')
    const pts = h.line.map(([s, v]) => `${x(s).toFixed(1)},${y(v).toFixed(1)}`), sets = w.exercises.flatMap(e => e.sets.flatMap(s => s.done && s.at && from ? [(Date.parse(s.at) - from) / 1000] : [])).filter(s => s >= 0 && s <= end)
    return { end, lo, hi, x, y, line: `M${pts.join('L')}`, area: `M${x(h.line[0]![0]).toFixed(1)},${H - LOW}L${pts.join('L')}L${x(h.line.at(-1)![0]).toFixed(1)},${H - LOW}Z`, sets }
  }, [h, w.start, w.exercises])
  if (!h || !g) return null
  const near = at == null ? null : h.line.reduce((a, b) => Math.abs(b[0] - at) < Math.abs(a[0] - at) ? b : a), read = (e: { clientX: number, currentTarget: Element }) => { const r = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * g.end) }
  return <section className="card stack" style={{ gap: '.5rem' }}><div className="row between"><h2 style={{ margin: 0, fontSize: '1.08rem' }}>{L('Ton pouls', 'Your pulse')}</h2><span className="tn small">{near ? <><b style={{ color: 'var(--heart)' }}>{near[1]} bpm</b> <span className="soft">{L('à', 'at')} {clock(near[0])}</span></> : <span className="soft">{L(`moyenne ${h.avg}, max ${h.max}`, `average ${h.avg}, max ${h.max}`)}</span>}</span></div>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={L(`Pouls pendant la séance : ${h.avg} en moyenne, ${h.max} au plus haut`, `Pulse during the workout: ${h.avg} on average, ${h.max} at the highest`)} style={{ width: '100%', height: 'auto', touchAction: 'pan-y', overflow: 'visible' }} onPointerDown={read} onPointerMove={e => { if (e.pressure || e.pointerType === 'mouse') read(e) }} onPointerLeave={() => setAt(null)}>
      {[g.lo, (g.lo + g.hi) / 2, g.hi].map(v => <g key={v}><line x1={0} x2={W} y1={g.y(v)} y2={g.y(v)} stroke="var(--line)" /><text x={W} y={g.y(v) - 3} textAnchor="end" fontSize={10} fill="var(--soft)">{Math.round(v)}</text></g>)}
      <path d={g.area} fill="var(--heart)" opacity={0.14} /><path d={g.line} fill="none" stroke="var(--heart)" strokeWidth={2} strokeLinejoin="round" />
      {g.sets.map((s, i) => <circle key={i} cx={g.x(s)} cy={H - LOW + 7} r={2.4} fill="var(--sport)" />)}
      {near && <><line x1={g.x(near[0])} x2={g.x(near[0])} y1={TOP} y2={H - LOW} stroke="var(--ink)" strokeWidth={1} /><circle cx={g.x(near[0])} cy={g.y(near[1])} r={4} fill="var(--heart)" /></>}
    </svg>{g.sets.length > 0 && <p className="small soft row" style={{ gap: '.4rem' }}><i style={{ width: '.5rem', height: '.5rem', borderRadius: '50%', background: 'var(--sport)' }} />{L('Chaque point est une série cochée.', 'Each dot is a set ticked.')}</p>}</section>
}
/** Said with where it comes from, because two of the three ways are guesses. */
export function EnergyLine({ w }: { w: Workout }) {
  const s = useSource(), b = useBody(s), p = useProfile(), e = useMemo(() => workoutKcal(w, { kg: b.kg, year: +w.date.slice(0, 4), profile: p }), [w, b.kg, p]); if (!e || w.active) return null
  return <p className="small row" style={{ gap: '.4rem', alignItems: 'start' }}><Flame size={17} color="var(--food)" style={{ flex: 'none' }} /><span><b className="tn">{e.from === 'watch' ? '' : '≈ '}{U.kcal.s(e.kcal)}</b> <span className="soft">{e.from === 'watch' ? L('brûlées, comptées par ta montre.', 'burned, counted by your watch.') : e.from === 'pulse' ? L('brûlées, estimées d’après ton pouls.', 'burned, estimated from your pulse.') : L('brûlées, estimées d’après la durée.', 'burned, estimated from the time.')} {L('Déjà dans tes objectifs, rien à ajouter.', 'Already in your targets, nothing to add.')}</span></span></p>
}
